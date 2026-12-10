// =====================================================================
// UPA Controle — função "admin-usuarios" (Supabase Edge Function)
//
// Só farmacêuticos ativos podem chamar. Ações:
//   criar      { acao, nome, email, papel }   cria com a senha padrão
//   redefinir  { acao, id }                   volta a senha para a padrão
//   atualizar  { acao, id, nome?, papel?, ativo? }
//
// Toda conta criada ou redefinida fica marcada para trocar a senha no
// próximo login. A senha padrão vem do segredo SENHA_PADRAO; se ele não
// existir, usa UPACONTROLE2026.
//
// Publique com "Verify JWT" DESLIGADO: a própria função confere o login
// de quem chama (o verificador automático não entende as chaves novas
// sb_publishable_ / sb_secret_).
// =====================================================================

import { createClient } from "npm:@supabase/supabase-js@2";

const SENHA_PADRAO = Deno.env.get("SENHA_PADRAO") ?? "UPACONTROLE2026";
const PAPEIS = ["farmaceutico", "tecnico", "coordenacao"];

// Chave de servidor: a nova (SUPABASE_SECRET_KEYS, um JSON por nome) ou a
// antiga (SUPABASE_SERVICE_ROLE_KEY). O Supabase preenche as duas sozinho.
function chaveServidor(): string | undefined {
  try {
    const novas = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    const k = novas.default ?? Object.values(novas)[0];
    if (typeof k === "string" && k) return k;
  } catch { /* segue para a chave antiga */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || undefined;
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const resposta = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

const erro = (mensagem: string, status = 400) => resposta({ erro: mensagem }, status);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return erro("Método não permitido.", 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const servico = chaveServidor();
  if (!servico) return erro("A função não encontrou a chave secreta do projeto.", 500);
  const admin = createClient(url, servico, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Quem está chamando? O app manda o token de login no cabeçalho Authorization.
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token || token.startsWith("sb_")) return erro("Entre no sistema para usar esta função.", 401);
  const { data: sessao, error: erroSessao } = await admin.auth.getUser(token);
  const eu = sessao?.user;
  if (erroSessao || !eu) return erro("Sessão expirada. Entre de novo.", 401);
  const { data: meuPerfil } = await admin
    .from("perfis").select("papel, ativo").eq("id", eu.id).maybeSingle();
  if (!meuPerfil?.ativo || meuPerfil.papel !== "farmaceutico") {
    return erro("Só farmacêuticos podem gerenciar usuários.", 403);
  }

  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return erro("Pedido inválido.");
  }

  const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  switch (corpo.acao) {
    case "criar": {
      const nome = texto(corpo.nome);
      const email = texto(corpo.email).toLowerCase();
      const papel = texto(corpo.papel);
      if (!nome || nome.length > 120) return erro("Informe o nome.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return erro("E-mail inválido.");
      if (!PAPEIS.includes(papel)) return erro("Papel inválido.");

      const { data, error } = await admin.auth.admin.createUser({
        email,
        password: SENHA_PADRAO,
        email_confirm: true,
        user_metadata: { nome, papel },
      });
      if (error) {
        const jaExiste = /already|registered|exists/i.test(error.message);
        return erro(jaExiste ? "Já existe um usuário com esse e-mail." : error.message);
      }
      // O perfil nasce pelo gatilho do banco; aqui garantimos nome, papel e a troca de senha.
      await admin.from("perfis")
        .update({ nome, papel, ativo: true, troca_senha: true })
        .eq("id", data.user.id);
      return resposta({ ok: true, id: data.user.id });
    }

    case "redefinir": {
      const id = texto(corpo.id);
      if (!id) return erro("Usuário não informado.");
      const { error } = await admin.auth.admin.updateUserById(id, { password: SENHA_PADRAO });
      if (error) return erro(error.message);
      await admin.from("perfis").update({ troca_senha: true }).eq("id", id);
      return resposta({ ok: true });
    }

    case "atualizar": {
      const id = texto(corpo.id);
      if (!id) return erro("Usuário não informado.");
      const mudancas: Record<string, unknown> = {};
      if (corpo.nome !== undefined) {
        const nome = texto(corpo.nome);
        if (!nome || nome.length > 120) return erro("Nome inválido.");
        mudancas.nome = nome;
      }
      if (corpo.papel !== undefined) {
        if (!PAPEIS.includes(texto(corpo.papel))) return erro("Papel inválido.");
        mudancas.papel = texto(corpo.papel);
      }
      if (corpo.ativo !== undefined) mudancas.ativo = corpo.ativo === true;

      // Ninguém tira o próprio acesso de farmacêutico (evita ficar sem administrador).
      if (id === eu.id && (mudancas.ativo === false ||
          (mudancas.papel !== undefined && mudancas.papel !== "farmaceutico"))) {
        return erro("Você não pode tirar o seu próprio acesso de farmacêutico.");
      }

      const { error } = await admin.from("perfis").update(mudancas).eq("id", id);
      if (error) return erro(error.message);

      // Usuário desativado também fica bloqueado no login.
      if (mudancas.ativo !== undefined) {
        await admin.auth.admin.updateUserById(id, {
          ban_duration: mudancas.ativo ? "none" : "876000h",
        });
      }
      return resposta({ ok: true });
    }

    default:
      return erro("Ação desconhecida.");
  }
});
