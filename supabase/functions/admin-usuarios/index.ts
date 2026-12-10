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

// Lê uma chave do ambiente: a nova (JSON por nome, ex. {"default": "sb_..."})
// ou a antiga (JWT). O Supabase preenche essas variáveis sozinho.
function lerChave(nova: string, antiga: string): { valor?: string; origem: string } {
  try {
    const bruto = Deno.env.get(nova);
    if (bruto) {
      const j = JSON.parse(bruto);
      for (const c of [j?.default, ...Object.values(j ?? {})]) {
        const v = typeof c === "string" ? c
          : (c && typeof c === "object" ? ((c as Record<string, unknown>).api_key ?? (c as Record<string, unknown>).key) : undefined);
        if (typeof v === "string" && v) return { valor: v, origem: nova };
      }
    }
  } catch { /* segue para a chave antiga */ }
  const v = Deno.env.get(antiga);
  return v ? { valor: v, origem: antiga } : { origem: "nenhuma" };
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

  // 1) Quem está chamando? Conferido com o login da própria pessoa,
  //    do mesmo jeito que o app faz (chave pública + token de login).
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token || token.startsWith("sb_")) return erro("Entre no sistema para usar esta função.", 401);
  const publica = req.headers.get("apikey") || lerChave("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY").valor;
  if (!publica) return erro("A função não encontrou a chave pública do projeto.", 500);
  const comoUsuario = createClient(url, publica, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: sessao, error: erroSessao } = await comoUsuario.auth.getUser(token);
  const eu = sessao?.user;
  if (erroSessao || !eu) return erro("Sessão expirada. Entre de novo.", 401);

  const { data: meuPapel, error: erroPapel } = await comoUsuario.rpc("papel_atual");
  if (erroPapel) {
    console.error("papel_atual falhou:", erroPapel.message);
    return erro("Não foi possível conferir o seu papel: " + erroPapel.message, 500);
  }
  if (meuPapel !== "farmaceutico") return erro("Só farmacêuticos podem gerenciar usuários.", 403);

  // 2) Para criar e alterar usuários, a função usa a chave secreta do projeto.
  const secreta = lerChave("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
  console.log("chave secreta lida de:", secreta.origem);
  if (!secreta.valor) return erro("A função não encontrou a chave secreta do projeto.", 500);
  const admin = createClient(url, secreta.valor, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const falhaAdmin = (etapa: string, e: { message?: string } | null) => {
    console.error(etapa + ":", e?.message);
    const chave = /api key|apikey|jwt|unauthori|forbidden|not allowed|permission/i.test(e?.message ?? "");
    return erro(chave
      ? "A chave secreta do projeto não foi aceita (" + etapa + "): " + e?.message
      : "Falha ao " + etapa + ": " + (e?.message ?? "erro desconhecido"), 500);
  };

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
        if (/already|registered|exists/i.test(error.message)) return erro("Já existe um usuário com esse e-mail.");
        return falhaAdmin("criar o usuário", error);
      }
      // O perfil nasce pelo gatilho do banco; aqui garantimos nome, papel e a troca de senha.
      const { error: erroPerfil } = await admin.from("perfis")
        .upsert({ id: data.user.id, email, nome, papel, ativo: true, troca_senha: true });
      if (erroPerfil) return falhaAdmin("gravar o perfil", erroPerfil);
      return resposta({ ok: true, id: data.user.id });
    }

    case "redefinir": {
      const id = texto(corpo.id);
      if (!id) return erro("Usuário não informado.");
      const { error } = await admin.auth.admin.updateUserById(id, { password: SENHA_PADRAO });
      if (error) return falhaAdmin("redefinir a senha", error);
      const { error: erroPerfil } = await admin.from("perfis").update({ troca_senha: true }).eq("id", id);
      if (erroPerfil) return falhaAdmin("gravar o perfil", erroPerfil);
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
      if (error) return falhaAdmin("gravar o perfil", error);

      // Usuário desativado também fica bloqueado no login.
      if (mudancas.ativo !== undefined) {
        const { error: erroBan } = await admin.auth.admin.updateUserById(id, {
          ban_duration: mudancas.ativo ? "none" : "876000h",
        });
        if (erroBan) return falhaAdmin("bloquear ou desbloquear o login", erroBan);
      }
      return resposta({ ok: true });
    }

    default:
      return erro("Ação desconhecida.");
  }
});
