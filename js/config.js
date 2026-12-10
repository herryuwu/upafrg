// =====================================================================
// Configuração do Supabase
//
// Pegue os dois valores no painel do Supabase:
//   Project Settings → API → "Project URL" e "anon public"
//
// A chave "anon public" pode ficar aqui: ela é pública por natureza e
// sozinha não dá acesso a nada (as regras do banco exigem login).
// NUNCA coloque aqui a chave "service_role".
// =====================================================================
window.UPA_CONFIG = {
  SUPABASE_URL: "",       // ex.: "https://abcdefghijkl.supabase.co"
  SUPABASE_ANON_KEY: ""   // ex.: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
};
