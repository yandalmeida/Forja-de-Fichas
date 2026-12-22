# Frente: Conta (login)

- **Esqueci minha senha** (22/12/2026, conta 2): botão na tela de entrada (modo Entrar) e no "Entrar na sua conta" (`act.esquecisenha` →
  `pedirNovaSenha` em `10-nucleo/040-armazenamento-sincronizacao.js`): `SB.auth.resetPasswordForEmail(email, {redirectTo: endereço do site})`,
  mesma resposta exista ou não a conta. Ao voltar pelo link (`#...type=recovery`, lido em `RECUPERACAO_DE_SENHA` antes do Supabase limpar o
  endereço), a pessoa já entra e abre `senhaNovaModal` (`act.salvasenhanova` → `updateUser({password})`). Link vencido (`#error=...otp_expired`)
  volta para a entrada com aviso. Teste: `testes/conta_senha.py`.
- No Supabase: Authentication → URL Configuration → **Site URL** = `https://forja-de-fichas.vercel.app` (e a prévia local, se quiser testar,
  em Redirect URLs: `http://localhost:8080/**`). O texto do e-mail fica em Authentication → Emails → Reset Password.
