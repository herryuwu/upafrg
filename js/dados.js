// =====================================================================
// UPA Controle — acesso ao banco (Supabase)
//
// O app trabalha com cada paciente como um objeto só:
//   { id, nome, dn, internamento, status, liberadoEm, excluidoEm,
//     meds: [{ id, nome, pos, inicio, dias, suspenso,
//              doses: [{ id, d, h, por }] }],
//     hist: [{ id, t, a }] }
// Este arquivo converte esse formato para as tabelas do banco e grava
// só o que mudou (insere, atualiza ou apaga linha por linha).
// =====================================================================
window.Dados = (() => {
  const cfg = window.UPA_CONFIG || {};
  let sb = null;
  let canal = null;

  // ---------- "Manter conectado": sessão no localStorage ou só nesta aba ----------
  const guarda = {
    getItem(k) { try { return sessionStorage.getItem(k) ?? localStorage.getItem(k); } catch (e) { return null; } },
    setItem(k, v) {
      try {
        const manter = localStorage.getItem('upa-manter') === '1';
        (manter ? localStorage : sessionStorage).setItem(k, v);
        (manter ? sessionStorage : localStorage).removeItem(k);
      } catch (e) { /* navegador sem armazenamento */ }
    },
    removeItem(k) { try { sessionStorage.removeItem(k); localStorage.removeItem(k); } catch (e) {} }
  };

  // ---------- Mensagens de erro em português ----------
  function traduz(e) {
    const m = String((e && (e.message || e.error_description || e.msg)) || e || '');
    let txt = m;
    if (/invalid login credentials/i.test(m)) txt = 'E-mail ou senha incorretos.';
    else if (/banned/i.test(m)) txt = 'Seu usuário está desativado. Fale com o farmacêutico responsável.';
    else if (/email not confirmed/i.test(m)) txt = 'Este e-mail ainda não foi confirmado.';
    else if (/failed to fetch|network|load failed/i.test(m)) txt = 'Sem conexão com o servidor. Verifique a internet e tente de novo.';
    else if (/row-level security|permission denied|violates row/i.test(m)) txt = 'Seu perfil não tem permissão para isso.';
    else if (/should be different/i.test(m)) txt = 'A senha nova precisa ser diferente da atual.';
    else if (/at least (\d+) characters/i.test(m)) txt = 'A senha precisa ter pelo menos ' + m.match(/at least (\d+)/i)[1] + ' caracteres.';
    else if (/weak|pwned|leaked/i.test(m)) txt = 'Essa senha é fraca ou já vazou em outros sites. Escolha outra.';
    else if (/jwt|session.*(missing|expired)|refresh token/i.test(m)) txt = 'Sua sessão expirou. Entre de novo.';
    else if (/rate limit|too many/i.test(m)) txt = 'Muitas tentativas. Espere um pouco e tente de novo.';
    const erro = new Error(txt || 'Algo deu errado. Tente de novo.');
    erro.original = m;
    return erro;
  }
  const ok = async (promessa) => {
    const r = await promessa;
    if (r.error) throw traduz(r.error);
    return r.data;
  };

  // ---------- Conversões de data ----------
  const pad = n => String(n).padStart(2, '0');
  // timestamptz do banco → "AAAA-MM-DD HH:MM" no horário local
  const local = iso => {
    const d = new Date(iso);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  };
  // "AAAA-MM-DD HH:MM" local → ISO com fuso
  const iso = s => {
    const [d, h = '00:00'] = String(s).split(' ');
    const [a, m, dia] = d.split('-').map(Number);
    const [hh, mm] = h.split(':').map(Number);
    return new Date(a, m - 1, dia, hh, mm).toISOString();
  };

  // ---------- Linha do banco → objeto do app ----------
  function dePaciente(r) {
    const p = {
      id: r.id, nome: r.nome, dn: r.dn || '', internamento: r.internamento || '',
      status: r.status, criadoEm: r.criado_em,
      meds: (r.medicamentos || [])
        .slice().sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)))
        .map(m => ({
          id: m.id, nome: m.nome, pos: m.posologia || '', inicio: m.inicio, dias: m.dias, suspenso: !!m.suspenso,
          doses: (m.doses || [])
            .map(d => ({ id: d.id, d: d.data, h: String(d.hora).slice(0, 5), por: d.registrado_por }))
            .sort((a, b) => (a.d + a.h).localeCompare(b.d + b.h))
        })),
      hist: (r.historico || [])
        .slice().sort((a, b) => String(a.em).localeCompare(String(b.em)) || a.id - b.id)
        .map(x => ({ id: x.id, t: local(x.em), a: x.acao + (x.usuario_nome ? ' — ' + x.usuario_nome : '') }))
    };
    if (r.liberado_em) p.liberadoEm = r.liberado_em;
    if (r.excluido_em) p.excluidoEm = local(r.excluido_em);
    return p;
  }

  // ---------- Objeto do app → colunas ----------
  const colPaciente = p => ({
    nome: p.nome, dn: p.dn || null, internamento: p.internamento || null,
    status: p.status === 'liberado' ? 'liberado' : 'ativo',
    liberado_em: p.liberadoEm || null,
    excluido_em: p.excluidoEm ? iso(p.excluidoEm) : null
  });
  const colMed = m => ({ nome: m.nome, posologia: m.pos || '', inicio: m.inicio, dias: m.dias, suspenso: !!m.suspenso });
  const igual = (a, b) => Object.keys(a).every(k => (a[k] ?? null) === (b[k] ?? null));

  return {
    configurado() {
      return /^https:\/\/[^\s/]+\.supabase\.(co|in)\/?$/.test(cfg.SUPABASE_URL || '')
        && String(cfg.SUPABASE_ANON_KEY || '').length > 20 && !!window.supabase;
    },
    iniciar() {
      if (!this.configurado()) return false;
      sb = window.supabase.createClient(cfg.SUPABASE_URL.replace(/\/$/, ''), cfg.SUPABASE_ANON_KEY, {
        auth: { storage: guarda, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
      });
      return true;
    },

    // ---------- Login ----------
    async sessao() { return (await ok(sb.auth.getSession())).session; },
    aoMudarSessao(fn) { sb.auth.onAuthStateChange((evento, sessao) => fn(evento, sessao)); },
    async entrar(email, senha, manter) {
      try { localStorage.setItem('upa-manter', manter ? '1' : '0'); } catch (e) {}
      return (await ok(sb.auth.signInWithPassword({ email, password: senha }))).session;
    },
    async sair() {
      this.pararTempoReal();
      try { await sb.auth.signOut(); } catch (e) { /* mesmo offline, limpa a sessão local */ }
    },
    async perfil(id) { return ok(sb.from('perfis').select('*').eq('id', id).maybeSingle()); },
    async trocarSenha(nova) {
      await ok(sb.auth.updateUser({ password: nova }));
      await ok(sb.rpc('senha_trocada'));
    },

    // ---------- Fichas ----------
    async carregar() {
      const lista = [];
      const passo = 500;
      for (let de = 0; ; de += passo) {
        const pagina = await ok(sb.from('pacientes')
          .select('*, medicamentos(*, doses(*)), historico(*)')
          .order('criado_em', { ascending: true })
          .range(de, de + passo - 1));
        lista.push(...pagina);
        if (pagina.length < passo) break;
      }
      return lista.map(dePaciente);
    },

    // Grava as diferenças entre a versão nova (p) e a anterior (a; null se é ficha nova).
    async salvar(p, a) {
      const cp = colPaciente(p);
      const novoPaciente = !a;
      if (novoPaciente) {
        // Ficha nova sempre entra como "ativa"; se veio de um backup já liberada
        // ou na lixeira, o status é ajustado logo abaixo (só farmacêutico).
        await ok(sb.from('pacientes').insert({ id: p.id, ...cp, status: 'ativo', liberado_em: null, excluido_em: null }));
      }

      const antigos = new Map(((a && a.meds) || []).map(m => [m.id, m]));
      const atuais = new Set(p.meds.map(m => m.id));

      const medsNovos = p.meds.filter(m => !antigos.has(m.id));
      if (medsNovos.length) {
        await ok(sb.from('medicamentos').insert(medsNovos.map(m => ({ id: m.id, paciente_id: p.id, ...colMed(m) }))));
      }

      const dosesNovas = [];
      const dosesApagadas = [];
      for (const m of p.meds) {
        const velho = antigos.get(m.id);
        const idsVelhos = new Set(((velho && velho.doses) || []).map(d => d.id));
        const idsNovos = new Set(m.doses.map(d => d.id));
        m.doses.filter(d => !idsVelhos.has(d.id)).forEach(d => dosesNovas.push({ id: d.id, medicamento_id: m.id, data: d.d, hora: d.h }));
        if (velho) velho.doses.filter(d => !idsNovos.has(d.id)).forEach(d => dosesApagadas.push(d.id));
      }
      if (dosesNovas.length) await ok(sb.from('doses').insert(dosesNovas));

      for (const m of p.meds) {
        const velho = antigos.get(m.id);
        if (velho && !igual(colMed(m), colMed(velho))) {
          await ok(sb.from('medicamentos').update(colMed(m)).eq('id', m.id));
        }
      }
      if (dosesApagadas.length) await ok(sb.from('doses').delete().in('id', dosesApagadas));

      const medsRemovidos = [...antigos.keys()].filter(id => !atuais.has(id));
      if (medsRemovidos.length) await ok(sb.from('medicamentos').delete().in('id', medsRemovidos));

      const base = novoPaciente ? { ...cp, status: 'ativo', liberado_em: null, excluido_em: null } : colPaciente(a);
      if (!igual(cp, base)) await ok(sb.from('pacientes').update(cp).eq('id', p.id));

      // Histórico: só as entradas que ainda não estão no banco.
      const novas = (p.hist || []).filter(x => x.id == null && !x._salvo);
      if (novas.length) {
        await ok(sb.from('historico').insert(novas.map(x => x.imp
          ? { paciente_id: p.id, acao: x.a, origem: 'importacao', em: iso(x.t) }
          : { paciente_id: p.id, acao: x.a })));
      }
    },

    async excluir(id) { await ok(sb.from('pacientes').delete().eq('id', id)); },

    // Avisa quando qualquer pessoa muda alguma coisa.
    tempoReal(aoMudar) {
      this.pararTempoReal();
      canal = sb.channel('upa-fichas');
      ['pacientes', 'medicamentos', 'doses', 'historico'].forEach(t =>
        canal.on('postgres_changes', { event: '*', schema: 'public', table: t }, () => aoMudar()));
      canal.subscribe();
    },
    pararTempoReal() { if (canal) { try { sb.removeChannel(canal); } catch (e) {} canal = null; } },

    // ---------- Usuários (só farmacêutico) ----------
    async usuarios() { return ok(sb.from('perfis').select('*').order('nome')); },
    async adminUsuarios(corpo) {
      const { data, error } = await sb.functions.invoke('admin-usuarios', { body: corpo });
      if (error) {
        let msg = error.message;
        try { const j = await error.context.json(); if (j && j.erro) msg = j.erro; } catch (e) {}
        if (/failed to send|fetch/i.test(msg)) msg = 'Não foi possível falar com a função de usuários. Ela foi publicada no Supabase?';
        throw new Error(msg);
      }
      if (data && data.erro) throw new Error(data.erro);
      return data;
    }
  };
})();
