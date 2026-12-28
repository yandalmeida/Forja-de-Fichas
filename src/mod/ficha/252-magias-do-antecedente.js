/* ================= MAGIAS QUE ENTRAM NA LISTA DA CLASSE =================
   Quem conjura e tem um antecedente de guilda (Ravnica) ou de faculdade (Strixhaven), de 2014, ganha as magias dela na lista de
   cada classe conjuradora: pode aprender ou preparar como se fossem da classe. A marca do dragão (40-ficha/230) faz o mesmo.
   As tabelas ficam em MAG14 (catalogos/conteudo.js): "círculo nome, nome; círculo nome". */
function magiasDoAntecedente(ficha) {
  const tabela = ficha.sis === '2014' && window.CONT.MAG14[ficha.bg];
  return tabela ? tabela.split('; ').flatMap(circulo => circulo.slice(2).split(', ')) : [];
}
const magiasAMaisNaLista = ficha => [...magiasDaListaDaMarca(ficha), ...magiasDoAntecedente(ficha)];

/* ================= MAGIAS DE STRIXHAVEN =================
   Passo Cinético é um efeito comum (EFEITO_MAGIA, mod/ficha/060). Farpas Prateadas: app/40-ficha/252. O que depende do mapa: mod/mesa/252. */
const acimaDoSegundo = circulo => Math.max(0, (+circulo || 2) - 2);
const metrosDaDobra = circulo => 27 + 9 * acimaDoSegundo(circulo);

/* chamada por resolveMagiaQueFaltava (mod/ficha/061); true = a magia já foi resolvida */
function magiaDeStrixhaven(nome, conj) {
  if (nome === 'conhecimento emprestado') setTimeout(escolhePericiaEmprestada, 300);
  if (nome === 'murchar e florescer') setTimeout(() => ofereceFlorescer(1 + acimaDoSegundo(conj.lv), +conj.st.md || 0), 300);
  if (nome === 'farpas prateadas' && SESSAO && conj.token) setTimeout(() => window.escolheQuemGanhaFarpas(conj.token), 300);
  if (nome !== 'dobra do vórtice' || !SESSAO || !conj.token) return false;
  // aliado falha de propósito: vai direto, sem salvaguarda
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
  if (alvos.length !== 1 || ladoDe(alvos[0]) !== ladoDe(conj.token)) return false;
  window.levaPelaDobra([alvos[0].id], conj.efM);
  return true;
}

function escolhePericiaEmprestada() {
  const ficha = fichaAberta();
  const semTreino = PERICIAS.filter(([chave]) => !ficha.skills[chave]);
  abreJanela(
    '<h3>📖 Conhecimento Emprestado</h3><label>Em qual perícia você fica proficiente por 1 hora?</label><div class="chips">' +
      semTreino.map(([chave]) => `<button class="chip" data-a="periciaemp" data-v="${chave}">${esc(NOME_DA_PERICIA[chave])}</button>`).join('') +
      '</div><p class="mute" style="font-size:13px">Sai sozinha no próximo descanso, ou quando você conjurar de novo.</p>'
  );
}

/* o dado de vida de Murchar e Florescer. Na mesa, você escolhe a criatura e o app dela pergunta quantos dados gastar (mod/mesa/252) */
function ofereceFlorescer(quantos, modificador) {
  if (SESSAO && tokenDaFichaAberta()) return window.escolheQuemFloresce(tokenDaFichaAberta(), quantos, modificador);
  const livres = Math.min(quantos, dadosDeVidaSobrando(fichaAberta()));
  if (!livres) return;
  const botoes = Array.from({ length: livres }, (_, i) => `<button class="btn" data-a="floresce" data-v="${i + 1}" data-m="${modificador}">${i + 1}</button>`);
  abreJanela(
    '<h3>🌿 Murchar e Florescer</h3><p>Se você está na área, quantos dados de vida quer gastar para se curar?</p><div class="row" style="gap:8px">' +
      botoes.join('') +
      '<button class="btn ghost" data-a="fechamodal">Nenhum</button></div>'
  );
}
/* gasta os dados da ficha aberta e devolve a cura; null se faltarem dados */
function curaDoFlorescer(quantos, modificador) {
  const rolado = rolaDadosDeVida(quantos);
  return rolado == null ? null : Math.max(1, rolado + modificador);
}
Object.assign(act, {
  periciaemp(botao) {
    mudaFicha(ficha => (ficha.periciaEmprestada = botao.dataset.v));
    fechaJanela();
    mostraAviso('📖 Proficiente em ' + NOME_DA_PERICIA[botao.dataset.v] + ' por 1 hora.');
  },
  floresce(botao) {
    fechaJanela();
    const cura = curaDoFlorescer(+botao.dataset.v, +botao.dataset.m || 0);
    if (cura == null) return;
    const maximo = calcula(fichaAberta()).pv;
    mudaFicha(ficha => (ficha.pv.atual = Math.min(maximo, (+ficha.pv.atual || 0) + cura)));
    mostraRolagem({ label: 'Murchar e Florescer · cura', total: cura, det: 'dados de vida gastos: ' + botao.dataset.v });
  }
});
