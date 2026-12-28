/* ================= TESTES DE CONCENTRAÇÃO QUE FALTAM =================
   Cada golpe pede o seu teste, com a sua CD. O botão fica no aviso do dano, que some em segundos ou é coberto pelo golpe seguinte;
   por isso cada teste espera aqui, no painel do combate (pendenteHTML, mod/mesa/080), até ser rolado ou a concentração acabar. */
let testesDeConcentracao = [];
function testesQueFaltam() {
  const { conc } = minhaFicha() || {};
  testesDeConcentracao = testesDeConcentracao.filter(teste => conc && teste.magia === conc);
  return testesDeConcentracao;
}
/* devolve o "after" do aviso (danoNaFicha, 131) */
function pedeTesteDeConcentracao(cd, magia, de) {
  const teste = { kind: 'sconc', id: uid(), dc: cd, magia, de: de || '', matador: feridoPorMatadorDeMagos() };
  testesQueFaltam().push(teste);
  setTimeout(desenhaIniciativa, 0);
  return teste;
}
async function rolaTesteDeConcentracao(teste) {
  testesDeConcentracao = testesDeConcentracao.filter(outro => outro.id !== teste.id);
  danoEsperando = null;
  await semConcentracaoRola(teste.dc, teste.matador);
  desenhaIniciativa();
  const [proximo] = testesQueFaltam();
  if (proximo) setTimeout(() => testesQueFaltam().includes(proximo) && lembraTesteDeConcentracao(proximo), 2500);
}
function lembraTesteDeConcentracao(teste) {
  mostraRolagem({
    label: 'Falta um teste de concentração',
    total: 'CD ' + teste.dc,
    det: 'Concentrando em ' + esc(teste.magia) + (teste.de ? ' · golpe: ' + esc(teste.de) : ''),
    mudo: true,
    after: teste
  });
}
function testesDeConcentracaoHTML() {
  if (!SESSAO || SESSAO.souMestre) return '';
  return testesQueFaltam()
    .map(
      teste =>
        `<div class="itpw" style="margin-top:8px"><span><b>🎯 Teste de concentração</b> <small>CD ${+teste.dc}${teste.de ? ' · ' + esc(teste.de) : ''}</small></span>` +
        `<button class="btn sm pri" data-a="concpend" data-v="${esc(teste.id)}">Rolar</button></div>`
    )
    .join('');
}
Object.assign(act, {
  concpend({ dataset }) {
    const teste = testesDeConcentracao.find(({ id }) => id === dataset.v);
    if (teste) rolaTesteDeConcentracao(teste);
  }
});
