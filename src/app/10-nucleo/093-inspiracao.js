/* ================= INSPIRAÇÃO QUANDO O TESTE FALHA =================
   A marca "Inspiração" da ficha (ficha.insp) é oferecida depois de um d20 ruim:
   - quando o site sabe que falhou (salvaguarda, concentração, morte, ataque contra um alvo, agarrar, esconder), ele pergunta na hora;
   - quando só o mestre sabe a CD (perícia, atributo...), o resultado traz o botão "Falhou? Usar Inspiração".
   2024 (Inspiração Heroica): rola de novo e vale o novo. 2014 e SW5e: a Inspiração dá vantagem, então rola mais um d20 e vale o maior; por
   isso não aparece para quem já rolou com vantagem. Pela regra escrita de 2014 ela se gasta antes de rolar; aqui dá para decidir depois.
   Quem não quer a pergunta escolhe "Não oferecer" nas reações da ficha. */
const nomeDaInspiracao = ficha => (ficha.sis === '2014' ? 'Inspiração' : 'Inspiração Heroica');
/* modo: 1 rolou com vantagem, -1 com desvantagem, 0 normal */
function podeUsarInspiracao(ficha, modo) {
  if (!ficha || !ficha.insp || ehCpr(ficha)) return false;
  if (ficha.sis === '2014' && modo > 0) return false;
  return modoDaReacao(ficha, nomeDaInspiracao(ficha)) !== 'n';
}
const textoDaInspiracao = ficha => (ficha.sis === '2014' ? 'rola mais um d20 · vale o maior' : 'rola o d20 de novo · vale o novo resultado');
/* teste: { nat: o d20 que valeu, outro: o outro d20 (vantagem ou desvantagem), modo }. Devolve { novo: o dado que saiu, nat: o que passa a valer } */
function rolaComInspiracao(ficha, { nat, outro, modo = 0 }, minimo = 0) {
  const novo = Math.max(minimo, sorteiaFace(20));
  if (ficha.sis === '2014' || modo > 0) return { novo, nat: Math.max(nat, novo) };
  if (modo < 0 && outro != null) return { novo, nat: Math.min(outro, novo) }; // troca o pior dado; continua valendo o menor dos dois
  return { novo, nat: novo };
}
function gastaInspiracao(ficha) {
  ficha.insp = false;
  vigorAmani(ficha); // 40-ficha/242
  salvaFicha(ficha);
  if ((view === 'ficha' || (SESSAO && FICHA_RAPIDA.ab)) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
}

/* de quem é a rolagem, quando é de uma ficha minha; null para monstro, d20 solto e fichas dos outros */
function fichaDaRolagem({ extra, src }) {
  if (extra.daFicha) return fichas[extra.daFicha] || null;
  if (!extra.ataque) return null;
  if (SESSAO && src) return src.membro === usuarioLogado.id ? minhaFicha() : null;
  return view === 'ficha' || (SESSAO && FICHA_RAPIDA.ab) ? fichaAberta() : null;
}
/* o botão do resultado (ofereceDepoisDoD20, 090-dados): só quando o site não sabe se deu certo */
let testeParaInspiracao = null;
function inspiracaoNoResultado(rolagem, after) {
  const { label, modo, a, b, bonus, alvos, minimo, critico } = rolagem;
  const ficha = alvos.length ? null : fichaDaRolagem(rolagem);
  const nat = rolagem.dadoNoModo(modo);
  if (nat === 20 || !podeUsarInspiracao(ficha, modo)) return null;
  const outro = b == null ? null : a === nat ? b : a;
  return {
    ficha: ficha.id,
    refaz(dona) {
      const teste = rolaComInspiracao(dona, { nat, outro, modo }, minimo);
      mostraRolagem({
        label: label + ' · ' + nomeDaInspiracao(dona),
        total: teste.nat + bonus,
        det: `novo d20[${teste.novo}] ${comSinal(bonus)} (antes: ${nat + bonus})`,
        nat: teste.nat,
        isCrit: !!rolagem.extra.ataque && teste.nat >= critico,
        after
      });
    }
  };
}
function botaoDaInspiracaoHTML(oferta) {
  const ficha = fichas[oferta.ficha];
  return ficha
    ? `<button class="btn sm" data-a="inspusa" style="white-space:nowrap" title="${esc(nomeDaInspiracao(ficha) + ': ' + textoDaInspiracao(ficha))}">✨ Falhou? Usar Inspiração</button>`
    : '';
}
function usaInspiracaoNoResultado() {
  const oferta = testeParaInspiracao;
  testeParaInspiracao = null;
  const ficha = oferta && fichas[oferta.ficha];
  if (!ficha || !ficha.insp) return;
  gastaInspiracao(ficha);
  oferta.refaz(ficha);
}

/* ataque que errou um alvo: o que a janela de "errou" precisa para rolar de novo; null se não dá */
function inspiracaoNoAtaque(rolagem, doAlvo, refaz) {
  const ficha = fichaDaRolagem(rolagem);
  if (!doAlvo || !podeUsarInspiracao(ficha, doAlvo.m)) return null;
  const { a, b } = rolagem;
  const teste = { nat: doAlvo.n, outro: b == null ? null : a === doAlvo.n ? b : a, modo: doAlvo.m };
  return {
    ficha,
    usa() {
      gastaInspiracao(ficha);
      const { novo, nat } = rolaComInspiracao(ficha, teste, rolagem.minimo);
      refaz(nat - teste.nat, `${nomeDaInspiracao(ficha)} d20[${novo}]`, nat);
    }
  };
}
function usaInspiracaoNoAtaque() {
  const inspiracao = COMBATE.inspAtaque;
  COMBATE.inspAtaque = null;
  fechaJanela();
  if (inspiracao && inspiracao.ficha.insp) inspiracao.usa();
}
const botaoDaInspiracaoNoAtaque = inspiracao =>
  `<button class="btn" data-a="inspataque" style="justify-content:space-between"><span>✨ ${nomeDaInspiracao(inspiracao.ficha)}</span>` +
  `<small class="mute">${textoDaInspiracao(inspiracao.ficha)}</small></button>`;
