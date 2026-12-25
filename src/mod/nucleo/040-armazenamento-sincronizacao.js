async function pedirNovaSenha() {
  const campo = $('#cx-e');
  const msg = $('#cx-msg');
  const email = ((campo && campo.value) || '').trim().toLowerCase();
  if (!msg) return;
  if (!SUPABASE) {
    msg.textContent = 'Sem conexão com o servidor. Verifique a internet.';
    return;
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    msg.textContent = 'Escreva o e-mail da sua conta no campo acima e toque de novo em "Esqueci minha senha".';
    if (campo) campo.focus();
    return;
  }
  msg.textContent = 'Enviando…';
  try {
    const r = await SUPABASE.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    if (r && r.error) {
      const detalhe = String(r.error.message || r.error.code || '');
      msg.textContent = /security purposes|rate limit|after \d+ seconds/i.test(detalhe)
        ? 'Pedido feito há pouco. Espere um minuto antes de pedir de novo.'
        : 'Não foi possível enviar agora. Detalhe: ' + detalhe;
      return;
    }
    msg.textContent = 'Se houver uma conta com esse e-mail, chega um link para criar uma senha nova. Confira também o spam.';
  } catch (e) {
    msg.textContent = 'Não foi possível conectar. Verifique a internet.';
  }
}
async function sairSupabase() {
  clearTimeout(relogioDoPerfil);
  await enviaPerfil().catch(() => {});
  await enviaFichasPendentes().catch(() => {});
  try {
    await SUPABASE.auth.signOut();
  } catch (e) {}
  try {
    delete PERFIL.foto;
    delete PERFIL.dono;
    localStorage.setItem(CHAVE_DO_PERFIL, JSON.stringify(PERFIL));
    localStorage.removeItem('forja.semconta');
    localStorage.removeItem(CHAVE_DA_SESSAO);
  } catch (e) {}
  usuarioLogado = null;
  nuvemDasFichas = null;
  fichas = {};
  CRIACOES = {};
  GRAVACAO.textos.clear();
  gravaAgora(); // sem esperar: as fichas desta conta não ficam no aparelho
  gravaCriacoes();
  registraCriacoes();
  fechaJanela();
  // quem sai da conta volta à apresentação da Forja (30-telas/015)
  history.replaceState(null, '', location.pathname + location.search + '#entrada');
  location.reload();
}
