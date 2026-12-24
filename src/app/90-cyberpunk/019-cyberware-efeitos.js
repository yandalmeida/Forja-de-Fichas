/* exported cpEfeitoDaMunicao */
/* ================= EFEITOS DO CYBERWARE (C1 da análise) =================
   O cyberware da ficha fica guardado pelo nome (f.cp.cyber[].n). Aqui o nome vira a chave do catálogo (CPR.CYBER) e cada chave
   vira efeito de verdade:
   - TCO: Enxerto Muscular e Malha Óssea (+2 cada, até 10) e Frame Linear Sigma/Beta (TCO 12/14), com PV, Gravemente Ferido e
     Resistência à Morte acompanhando (cpCalcula);
   - perícias: bônus somados na rolagem e na base da perícia (o maior de cada perícia; bônus de cyberware não se somam entre si);
     Chip de Perícia leva a perícia escrita na anotação dele ao nível 3;
   - Editor de Dor: sem a penalidade de Gravemente Ferido;
   - armadura subdérmica e malha subdérmica: entram como armadura da cabeça e do corpo (vale a maior entre ela e a vestida);
   - armas embutidas: viram arma da ficha uma vez, quando o cyberware entra (apagar a arma não traz de volta). */

/* nome do catálogo (sem acento, minúsculo) → chave; feito uma vez */
let cpCyberPorNome = null;
function cpCyberChaveDoNome(nome) {
  if (!cpCyberPorNome) {
    cpCyberPorNome = new Map(((window.CPR && CPR.CYBER) || []).map(y => [tiraAcentos(String(y[1]).toLowerCase()), y[0]]));
  }
  return (
    cpCyberPorNome.get(
      tiraAcentos(
        String(nome || '')
          .toLowerCase()
          .trim()
      )
    ) || ''
  );
}
/* quantas vezes cada chave está instalada */
function cpCyberContagem(ficha) {
  const contagem = {};
  (ficha.cp.cyber || []).forEach(item => {
    const chave = cpCyberChaveDoNome(item.n);
    if (chave) contagem[chave] = (contagem[chave] || 0) + 1;
  });
  return contagem;
}

/* ---------- TCO ---------- */
function cpTcoDoCyber(ficha) {
  const base = +ficha.cp.at.tco || 0;
  const tem = cpCyberContagem(ficha);
  const enxertos = tem.enxerto || 0;
  let tco = base < 10 ? Math.min(10, base + 2 * enxertos) : base;
  if (tem.frame_beta && base >= 8 && enxertos >= 2) tco = Math.max(tco, 14);
  else if (tem.frame_sigma && base >= 6 && enxertos >= 1) tco = Math.max(tco, 12);
  return tco;
}
const cpCyberSemDorGrave = ficha => !!cpCyberContagem(ficha).editor_dor || (ficha.cp.efx || []).some(e => e.semGrave);

/* ---------- armadura subdérmica: escolhas a mais no seletor de armadura ---------- */
const CP_ARMADURA_SUB = [
  ['malha_sub', 'Malha Subdérmica (cyberware)', 7, 0, 0],
  ['armadura_sub', 'Armadura Subdérmica (cyberware)', 11, 0, 0]
];
const cpArmaduraSubDe = chave => CP_ARMADURA_SUB.find(a => a[0] === chave) || null;

/* ---------- armas embutidas ---------- */
/* chave do cyberware → arma do catálogo (CPR.ARMAS) e, se for de um tiro, a capacidade */
const CP_CYBER_ARMAS = {
  cybervibora: ['branca_mpesada'],
  vampiros: ['branca_leve'],
  soqueira: ['branca_media'],
  estripadores: ['branca_media'],
  arranhadores: ['branca_leve'],
  slice: ['branca_media'],
  wolvers: ['branca_pesada'],
  lamina_pe: ['branca_leve'],
  branca_emb: ['branca_media'],
  gorilla: ['gorila'],
  mantis_blades: ['mantis'],
  monowire: ['monofio'],
  dist_emb: ['pistola_p'],
  lanca_gran_emb: ['lanca_granadas', 1]
};
function cpCyberArmaDoItem(item) {
  const chave = cpCyberChaveDoNome(item.n);
  const regra = CP_CYBER_ARMAS[chave];
  const base = regra && CPR.ARMAS.find(a => a[0] === regra[0]);
  if (!base) return null;
  const capacidade = regra[1] != null ? regra[1] : parseInt(base[3]) || 0;
  const troca = chave === 'branca_emb' || chave === 'dist_emb' ? ' Troque o tipo se a instalada for outra.' : '';
  return {
    n: item.n + ' (embutida)',
    k: base[0],
    dano: base[2],
    mun: capacidade,
    cap: capacidade,
    cdt: base[4],
    per: base[8],
    nt: 'Cyberware: escondida no corpo.' + troca + (base[9] ? ' ' + base[9] : '')
  };
}

/* chamada pelo cpArrumaFicha: cyberware novo põe a arma e a armadura subdérmica na ficha (uma vez por item; marca item.fx) */
function cpCyberAplicaNovos(cp) {
  (cp.cyber || []).forEach(item => {
    if (item.fx) return;
    const chave = cpCyberChaveDoNome(item.n);
    if (!chave) return;
    item.fx = 1;
    const arma = cpCyberArmaDoItem(item);
    if (arma) cp.armas.push(arma);
    const sub = cpArmaduraSubDe(chave);
    if (sub) {
      ['cabeca', 'corpo'].forEach(local => {
        const vestida = cp.armad[local];
        const pbVestida = vestida && vestida.k ? +vestida.pbAt || 0 : 0;
        if (pbVestida < sub[2]) cp.armad[local] = { k: sub[0], n: sub[1], pb: sub[2], pbAt: sub[2] };
      });
    }
  });
}

/* ================= DROGAS DE RUA E VÍCIOS (C7–C9; o cartão fica no módulo cpr-abas, 025-saude-mente) =================
   efx: o que vale enquanto o efeito primário dura (o cpCalcula aplica at; semGrave e per são lidos abaixo); vicio: o que pesa viciado,
   quando a droga não está fazendo efeito. */
const CP_DROGAS_RUA = {
  blacklace: { n: 'Black Lace', dv: 17, efx: { semGrave: 1 }, hum: '2d6', vicio: { at: { ref: -2 } }, tx: 'ignora Gravemente Ferido' },
  blueglass: { n: 'Blue Glass', dv: 15, efx: {}, vicio: {}, tx: 'alucina em surtos; às vezes perde a Ação do turno (o mestre avisa)' },
  boost: { n: 'Boost', dv: 17, efx: { at: { int: 2 } }, vicio: { at: { int: -2 } }, tx: '+2 em INT' },
  smash: {
    n: 'Smash',
    dv: 15,
    efx: { per: { dancar: 2, contorcionismo: 2, oratoria: 2, perc_humana: 2, persuasao: 2, atuacao: 2 } },
    vicio: { per: { dancar: -2, contorcionismo: -2, oratoria: -2, perc_humana: -2, persuasao: -2, atuacao: -2 } },
    tx: '+2 em Dançar, Contorcionismo, Oratória, Percepção Humana, Persuasão e Atuação'
  },
  synthcoke: { n: 'Synthcoke', dv: 15, efx: { at: { ref: 1 } }, vicio: { at: { ref: -2 } }, tx: '+1 em REF e paranoia' }
};
const cpDrogaAtiva = (ficha, chave) => (ficha.cp.efx || []).some(e => e.droga === chave);
/* atributos que o vício tira (quando a droga não está fazendo efeito) */
function cpVicioAtributos(ficha) {
  const at = {};
  (ficha.cp.vicio || []).forEach(k => {
    const d = CP_DROGAS_RUA[k];
    if (!d || !d.vicio.at || cpDrogaAtiva(ficha, k)) return;
    Object.entries(d.vicio.at).forEach(([a, v]) => (at[a] = (at[a] || 0) + v));
  });
  return at;
}
