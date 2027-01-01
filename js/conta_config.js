// Endereço do projeto Supabase do Mini War (público de propósito).
// O dono preenche estes 2 campos quando criar o projeto: Project Settings → API.
//   url: o "Project URL" (termina em .supabase.co)
//   chave: a chave "publishable" (sb_publishable_...) ou "anon public". NUNCA a "secret"/"service_role".
// A proteção dos dados é feita pelas regras (RLS) e funções do banco (pasta supabase/migrations), não por esconder esta chave.
// Enquanto estiver vazio, o jogo funciona como antes (tudo só no aparelho) e os botões de login ficam escondidos.
window.MW_SUPABASE = {
  url: 'https://tgdrmpoyikdkzklcdsby.supabase.co',
  chave: 'sb_publishable_EJCnlPxXUMv1TfpfJbdk-g_i_Nm2VNQ',
  // botões "Entrar com Google" / "Convidado" na tela de início. false = escondidos (Google ainda não configurado);
  // para testar antes: abrir o jogo com ?login=1
  botoes: false
};
// liga os botões "Entrar com Google" / "Jogar como convidado" na tela de início
if (window.MW_SUPABASE.url && window.MW_SUPABASE.chave && window.MW_SUPABASE.botoes) window.MW_LOGIN = true;
