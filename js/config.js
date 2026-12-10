// =====================================================================
// Configuração do Supabase
//
// Onde achar no painel do Supabase:
//   URL:   botão "Connect" no topo do projeto (sem o "/rest/v1/" no fim)
//   Chave: Settings → API Keys → "Publishable key" (sb_publishable_...)
//
// A chave publishable pode ficar aqui: ela é pública por natureza e
// sozinha não dá acesso a nada (as regras do banco exigem login).
// NUNCA coloque aqui a "secret key" (sb_secret_...) nem a "service_role".
// =====================================================================
window.UPA_CONFIG = {
  SUPABASE_URL: "https://gtclhqqhgihuzetvviqg.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_vQtP5-2D6wLHJjpMTr0qwg_8ifBPdN0"
};
