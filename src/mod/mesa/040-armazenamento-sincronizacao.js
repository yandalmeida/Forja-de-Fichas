/* ---- fichas dos outros ----
   O aviso "fm" diz que a ficha de alguém mudou. Quem pode ler a ficha busca só ela; numa ficha privada, os colegas buscam o cartão (nome, foto e
   vida), que só vem na lista de membros, no máximo a cada 3 s */
const ESPERA_DA_FICHA = 250;
const INTERVALO_DOS_CARTOES = 3000;
const buscasDeFicha = {};
let relogioDosCartoes = 0;
function fichaOuve(recado) {
  if (!recado || !SESSAO || recado.u === (usuarioLogado || {}).id) return;
  const membro = membrosDaMesa.find(x => x.user_id === recado.u);
  if (membro && membro.ficha && (!membro.privada || SESSAO.souMestre)) {
    clearTimeout(buscasDeFicha[recado.u]);
    buscasDeFicha[recado.u] = setTimeout(buscaFichaDoMembro, ESPERA_DA_FICHA, recado.u);
    return;
  }
  if (relogioDosCartoes) return;
  const falta = INTERVALO_DOS_CARTOES - (Date.now() - relogioDosMembros);
  relogioDosCartoes = setTimeout(
    () => {
      relogioDosCartoes = 0;
      if (SESSAO) puxaMembros();
    },
    Math.max(ESPERA_DA_FICHA, falta) + Math.random() * 400
  );
}
async function buscaFichaDoMembro(quem) {
  const mesa = SESSAO;
  if (!mesa) return;
  let resposta;
  try {
    resposta = await SUPABASE.rpc('ficha_da_sessao', { p_sessao: mesa.id, p_user: quem });
  } catch (e) {
    return;
  }
  const membro = membrosDaMesa.find(x => x.user_id === quem);
  if (!resposta || resposta.error || SESSAO !== mesa || !membro) return;
  if (!resposta.data || resposta.data.id !== membro.ficha_id) {
    puxaMembros(); // trocou de personagem ou fechou a ficha nesse meio-tempo
    return;
  }
  membro.ficha = resposta.data;
  mantemPvRecente(membro);
  delete fichasEmCache[quem];
  if (view === 'sessao') desenhaMesa(true);
}
/* a ficha do banco pode ser mais velha que o último aviso de PV e concentração */
function mantemPvRecente(membro) {
  const ultimo = PV_REGISTRADO.get(membro.user_id);
  if (!ultimo || !membro.ficha || Date.now() - ultimo.t >= 4000) return;
  pvForcadoAplica(membro.ficha, ultimo.p);
  delete fichasEmCache[membro.user_id];
}
/* troca o personagem com que a pessoa joga nesta mesa. A ficha sobe antes: se a mesa olhasse sem ela no banco, o personagem apareceria vazio */
async function escolhePersonagemDaMesa(idDaFicha) {
  const mesa = SESSAO;
  if (!mesa) return;
  await enviaFichasPendentes();
  let resposta;
  try {
    resposta = await SUPABASE.from('sessao_membros')
      .update({ ficha_id: idDaFicha || null, nick: meuApelido() })
      .eq('sessao', mesa.id)
      .eq('user_id', usuarioLogado.id);
  } catch (erro) {
    resposta = { error: erro };
  }
  if (SESSAO !== mesa) return;
  if (resposta && resposta.error) {
    avisaNaMesa('Não foi possível trocar o personagem: ' + (resposta.error.message || 'confira a internet.'));
    return;
  }
  mandaParaMesa('mb', {});
  puxaMembros();
}
/* o mais recente entre mestre, mapa e ficha */
function horizonteUltimo() {
  if (!SESSAO) return null;
  const lista = [],
    d = desfazerUltimo(),
    o = objetosParaDesfazer(),
    ficha = !SESSAO.souMestre && minhaFicha(),
    copia = copiaParaDesfazer(),
    u = ficha && ultimaMudanca(ficha.id);
  if (d) lista.push({ t: d.ini ? Math.max(d.t, d.h) : d.t, tx: desfazerTexto(d), fn: () => desfazerVolta(1) });
  if (o.length) lista.push({ t: o[o.length - 1].t, tx: o[o.length - 1].rot, fn: desfazObjeto });
  if (copia) lista.push({ t: copia.t, tx: copia.ids.length > 1 ? 'tokens colados' : 'token colado', fn: desfazCopia });
  if (u) lista.push({ t: u.t, tx: textoDaMudanca(u), fn: () => desfazNaFicha(ficha.id) });
  return lista.sort((a, b) => b.t - a.t)[0] || null;
}
