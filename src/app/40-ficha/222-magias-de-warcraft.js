/* ---------- World of Warcraft: magias e o que faltava das classes (frente automacao-dnd) ----------
   Catálogo em catalogos/warcraft.js; o que cada magia faz na mesa em mod/ficha/222. */

Object.assign(MAGIA_EM_INGLES, window.WARCRAFT.EN);
/* o dano destas não cai à metade para quem passa (metadeNoSucesso, mod/ficha/080) */
['nova do caos', 'maldição da agonia'].forEach(nome => (MAGIAS_DND.porNome[nome].met = 2));

/* magias que o livro dá só a uma subclasse (cavaleiro da morte, caçador de demônios): fora dela, não aparecem no catálogo da ficha */
function magiaServeNaSubclasse(ficha, nome) {
  const subclasse = window.WARCRAFT.SO[nome];
  return !subclasse || ficha.sis === 'hb' || (ficha.classes || []).some(classe => classe.sk === subclasse);
}

/* golpes conjurados logo depois de acertar: entram no quadro de dano do acerto (DESTRUICOES, 40-ficha/165) */
Object.assign(DESTRUICOES, {
  'golpe da runa': { corpo: true, aviso: 'o golpe leva a energia da runa (contra celestial, some 1d8)' },
  'golpe sanguessuga': { corpo: true, cura: 4, aviso: 'você recupera PV com o golpe' }, // d4: um dado por círculo do espaço
  'golpe do flagelo': { corpo: true, at: 'con', cond: ['envenenado'], repete: true, aviso: 'quem falhar fica envenenado por 1 minuto' },
  'picada da serpente': { corpo: false, veneno: '2d6', aviso: 'o alvo fica envenenado; no fim de cada turno, CON ou mais 2d6 de veneno' }
});

/* reações em magia de quem sofre o dano (reacaoFicha, 20-mesa/080) */
function reacoesEmMagiaDoWarcraft(ficha, contas, dano) {
  const opcoes = [];
  const escudo = magiaMaisBarata(ficha, contas, 'escudo divino');
  if (escudo)
    opcoes.push({
      n: 'Escudo Divino',
      d: 'imune a todo dano até o começo do seu próximo turno · gasta ' + escudo.tx,
      fx: () => 0,
      mag: escudo,
      cast: 1,
      apos: () => protegeComEscudoDivino()
    });
  const tempo = magiaMaisBarata(ficha, contas, 'dilatação temporal');
  if (tempo)
    opcoes.push({
      n: 'Dilatação Temporal',
      d: 'reduz 4d8; depois, você perde 1d8 no fim de cada um dos próximos 4 turnos · gasta ' + tempo.tx,
      fx: valor => {
        const rolagem = rolaExpressao('4d8');
        return { v: Math.max(0, valor - rolagem.total), tx: 'reduziu ' + rolagem.total + ' · ' + rolagem.det };
      },
      mag: tempo,
      cast: 1,
      apos: () => cobraODanoAdiado()
    });
  const sangrando = (+ficha.pv.atual || 0) - (+dano || 0) <= contas.pv / 2;
  const prece = sangrando && (+ficha.pv.atual || 0) > (+dano || 0) && magiaMaisBarata(ficha, contas, 'prece guiada');
  if (prece) opcoes.push({ n: 'Prece Guiada', d: 'sofre o dano e recupera 8d4 + modificador', fx: valor => valor, depois: prece.i });
  return opcoes;
}
function protegeComEscudoDivino() {
  const eu = meuTokenNaCena();
  if (eu) pedeCondicoes([eu.id], [], 'Escudo Divino', { src: eu.id, imu: 'todos', n: 1, q: 'ini', anc: 'src', nt: 'nada o empurra nem o deixa lento' });
}
function cobraODanoAdiado() {
  const eu = meuTokenNaCena();
  if (eu) pedeCondicoes([eu.id], [], 'Dilatação Temporal', { src: eu.id, per: { q: 'fim', e: '1d8', tp: '' }, n: 4, q: 'fim', anc: 'alvo' });
}

/* ataques com as armas do livro que somam dano (FONTES_DE_DANO_EXTRA) */
const DANO_DAS_ARMAS_WARCRAFT = {
  ww_crematoria: ['Crematória', '1d10', 'fogo', 'mais 2d10 contra mortos-vivos'],
  ww_martelo: ['Martelo da Perdição', '1d8', 'elétrico', ''],
  ww_gelida: ['Gélido Lamento', '2d12', 'frio', ''],
  ww_shalamayne: ['Shalamayne', '2d12', 'energia', ''],
  ww_sulfuras: ['Sulfuras', '1d10', 'fogo', 'o alvo também queima: 1d10 por turno']
};
function danosDasArmasWarcraft({ ficha }, add) {
  Object.entries(DANO_DAS_ARMAS_WARCRAFT).forEach(([chave, [n, e, tp, nota]]) => {
    if (temArmaDoCatalogo(ficha, chave))
      add({
        id: chave.replace('_', ''),
        n,
        e,
        tp,
        sempre: true,
        w: W => ehArmaDoCatalogo(W.arma, chave),
        q: 'em todo acerto · ' + tp + (nota ? ' · ' + nota : '')
      });
  });
  if (temArmaDoCatalogo(ficha, 'ww_azzinoth'))
    add({
      id: 'wwazz',
      n: 'Lâminas de Azzinoth',
      e: '2d8',
      tp: 'psíquico',
      w: W => ehArmaDoCatalogo(W.arma, 'ww_azzinoth'),
      q: 'contra corruptores · psíquico'
    });
  if (temArmaDoCatalogo(ficha, 'ww_presa'))
    add({
      id: 'wwpresa',
      n: 'Marca do Worgen',
      e: '2d6',
      tp: 'necrótico',
      w: W => ehArmaDoCatalogo(W.arma, 'ww_presa'),
      q: 'só sob o céu da noite · necrótico'
    });
}
FONTES_DE_DANO_EXTRA.push(danosDasArmasWarcraft);

const temTotens = ficha => ehWarcraft('barbaro', 'elementos', 3)(ficha) || ehWarcraft('barbaro', 'guardiaoesp', 3)(ficha);
ACOES_DOS_LIVROS.push(
  {
    id: 'totem',
    n: 'Totem',
    dica: 'Ação bônus para fincar (1 minuto); depois, use no fim de cada turno seu, sem gastar nada: pulsa em 9 m',
    quando: temTotens
  },
  {
    id: 'runasangue',
    n: 'Runa do Sangue',
    dica: 'Ao terminar um descanso longo ou derrubar um inimigo com a arma gravada: CAR + nível de paladino em PV temporários',
    quando: ehWarcraft('paladino', 'ebano', 3)
  },
  {
    id: 'podersangue',
    n: 'Poder do Sangue',
    dica: 'Logo depois do Golpe da Runa: gasta Canalizar Divindade e recupera o dano necrótico dele',
    quando: ehWarcraft('paladino', 'ebano', 3),
    recurso: 'canal_p'
  },
  {
    id: 'glaivealma',
    n: 'Glaive com fragmento',
    dica: 'Ação bônus, 1 fragmento: Arremessar Glaive sem espaço no alvo marcado',
    quando: ehWarcraft('patrulheiro', 'demonios', 11),
    recurso: 'Fragmentos de Alma'
  },
  {
    id: 'funilvida',
    n: 'Funil de Vida',
    dica: 'Ação bônus: gasta Dados de Vida; o corruptor aliado marcado ganha os dados + CAR em cada um, em PV temporários',
    quando: ficha => (ficha.inv || []).includes('wwfunil')
  },
  {
    id: 'lacaios',
    n: 'Lacaios Descartáveis',
    dica: 'Quando uma criatura sua morre: você ou o aliado marcado a até 18 m recupera nível de bruxo + CAR PV',
    quando: ficha => (ficha.inv || []).includes('wwlacaios')
  }
);

/* exported magiaServeNaSubclasse, reacoesEmMagiaDoWarcraft */
