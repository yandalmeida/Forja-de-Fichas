# Fotos de token mais nítidas (30/12/2026)
- A foto enviada para o token era reduzida a 160 px e apareceria borrada quando o token cresce no mapa. Agora sai com 512 px (e cai de qualidade só se passar do limite de 200 mil letras do banco). Código: `comprimeFotoDoToken` em `src/mod/mesa/108-fotos-dos-tokens.js`, usado nos 5 pontos de envio de foto de token em `140-criar-salvar.js`. Teste: `testes/token_qualidade.py` (6 ok; com o tamanho antigo, falha 2).
- Fotos já enviadas antes continuam com 160 px: quem quiser nitidez precisa trocar a imagem do token de novo.
