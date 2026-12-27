/* ---------- O que acontece depois das reações de talento, espécie e item (as tabelas estão em app/40-ficha/232) ----------
   Os ataques de resposta e o que se usa quando erram a pessoa ou ela passa numa salvaguarda estão em mod/mesa/232.
   s: { ficha, contas, eu, autor, ataque, dano, tipo } */

/* o atributo do aumento do talento manda na CD */
function atributoDoAumento(ficha, chave, opcoes) {
  const { a } = (ficha.tl || []).find(talento => talento.k === chave) || {};
  return opcoes.includes(a) ? a : opcoes.reduce((melhor, at) => ((+ficha.attr[at] || 0) > (+ficha.attr[melhor] || 0) ? at : melhor));
}
const cdDoTalento = (ficha, contas, chave, opcoes) => 8 + contas.pb + contas.m[atributoDoAumento(ficha, chave, opcoes)];

const umaSalvaguardaDoAutor = (s, pedido) => pedeSalvaguarda({ alvos: [s.autor.id], src: s.eu.id, ...pedido });
const teleportaAte = (metros, nome) => s => comecaTeleporte(s.eu, metros, nome);

const DEPOIS_DA_REACAO = {
  desvanecer: ({ eu }) => pedeCondicoes([eu.id], ['invisivel'], 'Desvanecer', { ...ateMeuProximoTurno(eu, true), atk: 2 }),
  represaliaTelecinetica: s =>
    umaSalvaguardaDoAutor(s, {
      at: 'for',
      cd: cdDoTalento(s.ficha, s.contas, 'ftd_gema', ['int', 'sab', 'car']),
      nome: 'Represália Telecinética',
      dano: { expr: '2d8', tipo: 'energia', metade: true },
      ef: { src: s.eu.id, emp: 1, mt: 3 }
    }),
  retaliacaoGelida: s =>
    umaSalvaguardaDoAutor(s, {
      at: 'con',
      cd: cdDoTalento(s.ficha, s.contas, 'bgg_furia', ['for', 'con', 'sab']),
      nome: 'Retaliação Gélida',
      dano: { expr: '1d8' + comSinal(s.contas.pb), tipo: 'frio', metade: false },
      ef: { src: s.eu.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo' }
    }),
  devolveEnergia: s =>
    umaSalvaguardaDoAutor(s, {
      at: 'des',
      cd: 8 + s.contas.m.con + s.contas.pb,
      nome: 'Dádiva da Resistência a Energia',
      dano: { expr: '2d12' + comSinal(s.contas.m.con), tipo: s.tipo, metade: false }
    }),
  defesasSedutoras: s =>
    s.dano > 0 &&
    umaSalvaguardaDoAutor(s, {
      at: 'sab',
      cd: 8 + s.contas.m.car + s.contas.pb,
      nome: 'Defesas Sedutoras',
      dano: { expr: String(s.dano), tipo: 'psíquico', metade: false }
    }),
  ofuscaCeu: s => umaSalvaguardaDoAutor(s, { at: 'sab', cd: 15, nome: 'Cajado Ofusca-Céu', cond: ['cego'], ef: { src: s.eu.id, n: 1, q: 'fim', anc: 'alvo' } }),
  teleporte9: teleportaAte(9, 'Fuga Nebulosa'),
  teleporte4: teleportaAte(4.5, 'Passo da Névoa'),
  teleporte3: teleportaAte(3, 'Atlas dos Horizontes Sem Fim'),
  carneEndurecida: ({ eu }) => pedeCondicoes([eu.id], [], 'Carne Endurecida', { ...ateMeuProximoTurno(eu), res: 'contundente,cortante,perfurante' }),
  medalhaDaTartaruga: ({ eu }) => pedeCondicoes([eu.id], [], 'Medalha da Tartaruga', { ...ateMeuProximoTurno(eu), ca: 5 }),
  brilhoDeSafira: ({ eu, autor }) =>
    pedeCondicoes([autor.id], [], 'Broquel de Safira', { ...porUmMinuto(eu), nt: 'brilha: não pode se esconder nem ficar invisível' }),
  esquiva({ eu }) {
    gravaEconomia(eu, { esq: 1 });
    avisaNaMesa('🛡 Lutador Esquivo: ataques contra você têm desvantagem até o começo do seu próximo turno.');
  },
  /* o dado sai da ficha guardada, não da cópia que montou o botão */
  dadoDeVida({ eu, contas }) {
    const ficha = minhaFicha();
    const dado = ficha && (+ficha.pv.atual || 0) > 0 && maiorDadoDeVida(ficha);
    if (!dado) return;
    gastaUmDadoDeVida(ficha);
    salvaFicha(ficha);
    const total = Math.max(1, sorteiaFace(dado.faces) + contas.m.con);
    aplicaDanoDe(eu.id, eu.id, total, 'cura', 'Dado de vida', true);
  },
  passaODano(s) {
    const perto = [...MAPA.toks.values()].filter(token => token.id !== s.eu.id && !token.oculto && !semVida(token) && metrosEntre(s.eu, token) <= 18.01);
    if (!perto.length) return avisaNaMesa('Anel da Perfídia: não há ninguém a até 18 m para receber o dano.');
    const azarado = perto[Math.floor(Math.random() * perto.length)];
    aplicaDanoDe(s.eu.id, azarado.id, s.dano, s.tipo, 'Anel da Perfídia');
  }
};
function depoisDaReacao(chave, situacao) {
  if (SESSAO && situacao.eu) DEPOIS_DA_REACAO[chave](situacao);
}
