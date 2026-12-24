/* exported cpMunNoAtaque */
/* ================= EFEITOS DO CYBERWARE (C1 da análise) =================
   O cyberware da ficha fica guardado pelo nome (f.cp.cyber[].n). Aqui o nome vira a chave do catálogo (CPR.CYBER) e cada chave
   vira efeito de verdade:
   - TCO: Enxerto Muscular e Malha Óssea (+2 cada, até 10) e Frame Linear Sigma/Beta (TCO 12/14), com PV, Gravemente Ferido e
     Resistência à Morte acompanhando (cpCalc);
   - perícias: bônus somados na rolagem e na base da perícia (o maior de cada perícia; bônus de cyberware não se somam entre si);
     Chip de Perícia leva a perícia escrita na anotação dele ao nível 3;
   - Editor de Dor: sem a penalidade de Gravemente Ferido;
   - armadura subdérmica e malha subdérmica: entram como armadura da cabeça e do corpo (vale a maior entre ela e a vestida);
   - armas embutidas: viram arma da ficha uma vez, quando o cyberware entra (apagar a arma não traz de volta). */

/* nome do catálogo (sem acento, minúsculo) → chave; feito uma vez */
let cpCyberPorNome = null;
function cpCyberChaveDoNome(nome) {
  if (!cpCyberPorNome) {
    cpCyberPorNome = new Map(((window.CPR && CPR.CYBER) || []).map(y => [semAc(String(y[1]).toLowerCase()), y[0]]));
  }
  return (
    cpCyberPorNome.get(
      semAc(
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
function cpCyberTco(ficha) {
  const base = +ficha.cp.at.tco || 0;
  const tem = cpCyberContagem(ficha);
  const enxertos = tem.enxerto || 0;
  let tco = base < 10 ? Math.min(10, base + 2 * enxertos) : base;
  if (tem.frame_beta && base >= 8 && enxertos >= 2) tco = Math.max(tco, 14);
  else if (tem.frame_sigma && base >= 6 && enxertos >= 1) tco = Math.max(tco, 12);
  return tco;
}
const cpCyberSemDorGrave = ficha => !!cpCyberContagem(ficha).editor_dor || (ficha.cp.efx || []).some(e => e.semGrave);

/* ---------- perícias ---------- */
const CP_CYBER_PERICIAS = {
  imagem_apr: { percepcao: 2, leitura_labial: 2, ocultar: 2 },
  estresse_voz: { perc_humana: 2, interrogatorio: 2 },
  aglutinador: { res_tortura: 2 },
  medscanner: { primeiros_socorros: 2, medicamentos: 2 },
  techscanner: { tec_basica: 2, cibertec: 2, tec_terrestre: 2, tec_maritimo: 2, tec_aereo: 2, eletronica: 2, armeiro: 2 },
  cob_cromo: { roupa_estilo: 2 }
};
const cpCyberNome = chave => ((window.CPR && CPR.CYBER.find(y => y[0] === chave)) || [chave, chave])[1];
/* bônus de cyberware numa perícia: [nome, valor] do maior, ou null */
function cpCyberBonusPericia(ficha, pericia) {
  const tem = cpCyberContagem(ficha);
  const fontes = Object.entries(CP_CYBER_PERICIAS)
    .filter(([chave, bonus]) => tem[chave] && bonus[pericia])
    .map(([chave, bonus]) => [cpCyberNome(chave), bonus[pericia]]);
  if (pericia === 'cuidados' && tem.chemskin && tem.techcabelo) fontes.push(['Pigmentação Química + Techcabelo', 2]);
  if (pericia === 'roupa_estilo' && (tem.tatuagem_luz || 0) >= 3) fontes.push(['Tatuagens Luminosas', 2]);
  const chip = cpCyberChipDePericia(ficha, pericia);
  if (chip) fontes.push(chip);
  return fontes.sort((a, b) => b[1] - a[1])[0] || null;
}
/* Chip de Perícia: a anotação do chip diz qual perícia; ela conta como nível 3 se for menor */
function cpCyberChipDePericia(ficha, pericia) {
  const p = cpPerDe(pericia);
  if (!p) return null;
  const nomeDaPericia = semAc(p[1].toLowerCase());
  const temChip = (ficha.cp.cyber || []).some(
    item => cpCyberChaveDoNome(item.n) === 'chip_pericia' && semAc(String(item.nt || '').toLowerCase()).includes(nomeDaPericia)
  );
  const nivel = +ficha.cp.per[pericia] || 0;
  return temChip && nivel < 3 ? ['Chip de Perícia', 3 - nivel] : null;
}

/* ---------- armadura subdérmica: escolhas a mais no seletor de armadura ---------- */
const CP_ARMAD_SUB = [
  ['malha_sub', 'Malha Subdérmica (cyberware)', 7, 0, 0],
  ['armadura_sub', 'Armadura Subdérmica (cyberware)', 11, 0, 0]
];
const cpArmadSubDe = chave => CP_ARMAD_SUB.find(a => a[0] === chave) || null;
function cpArmadSubDisponiveis(ficha) {
  const tem = cpCyberContagem(ficha);
  return CP_ARMAD_SUB.filter(a => tem[a[0]]);
}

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

/* chamada pelo cpNorm: cyberware novo põe a arma e a armadura subdérmica na ficha (uma vez por item; marca item.fx) */
function cpCyberAplicaNovos(cp) {
  (cp.cyber || []).forEach(item => {
    if (item.fx) return;
    const chave = cpCyberChaveDoNome(item.n);
    if (!chave) return;
    item.fx = 1;
    const arma = cpCyberArmaDoItem(item);
    if (arma) cp.armas.push(arma);
    const sub = cpArmadSubDe(chave);
    if (sub) {
      ['cabeca', 'corpo'].forEach(local => {
        const vestida = cp.armad[local];
        const pbVestida = vestida && vestida.k ? +vestida.pbAt || 0 : 0;
        if (pbVestida < sub[2]) cp.armad[local] = { k: sub[0], n: sub[1], pb: sub[2], pbAt: sub[2] };
      });
    }
  });
}

/* ================= TIPOS DE MUNIÇÃO (C2 da análise) =================
   A arma guarda o tipo carregado em armas[].mt (vazio = básica). O tipo vai junto do ataque e muda o dano:
   anti-blindagem gasta 2 de PB, borracha não fere de verdade, incendiária põe fogo, expansiva dobra o Objeto Estranho.
   As de flecha (venenosa, biotoxina, sonífera) e a inteligente mostram o efeito para o mestre aplicar. */
const CP_MUN_TIPOS = [
  ['', 'Básica', 'mun_basica'],
  ['ap', 'Anti-blindagem', 'mun_ap'],
  ['exp', 'Expansiva', 'mun_exp'],
  ['inc', 'Incendiária', 'mun_inc'],
  ['borracha', 'Borracha', 'mun_borracha'],
  ['smart', 'Inteligente', 'mun_smart'],
  ['ven', 'Venenosa', 'mun_ven', 'flecha'],
  ['bio', 'Biotoxina', 'mun_bio', 'flecha'],
  ['sono', 'Sonífera', 'mun_sono', 'flecha']
];
const cpMunDe = chave => CP_MUN_TIPOS.find(m => m[0] === chave) || CP_MUN_TIPOS[0];
const cpMunTexto = chave => ((window.CPR && CPR.MERCADO.find(m => m[0] === cpMunDe(chave)[2])) || [])[4] || '';
/* tipos que cabem na arma: flechas só no arco; anti-blindagem não existe em cartucho de escopeta */
function cpMunTiposDaArma(arma) {
  const arco = arma.k === 'arco' || arma.per === 'arqueirismo';
  return CP_MUN_TIPOS.filter(m => {
    if (m[3] === 'flecha') return arco;
    if (m[0] === 'ap' && arma.k === 'escopeta') return false;
    return true;
  });
}
/* o que a munição põe no ataque (lido em cpDanoMesa / cpDanoAtqFicha / cpDanoAtqTok) */
function cpMunNoAtaque(arma) {
  const tipo = cpMunDe(arma.mt || '');
  if (!tipo[0]) return {};
  const efeitos = { ap: { ap: 1 }, borracha: { bor: 1 }, inc: { inc: 1 }, exp: { expm: 1 } };
  const soTexto = ['smart', 'ven', 'bio', 'sono'].includes(tipo[0]);
  return {
    mt: tipo[0],
    mtn: tipo[1],
    ...(efeitos[tipo[0]] || {}),
    ...(soTexto ? { efe: 'Munição ' + tipo[1].toLowerCase() + ': ' + cpMunTexto(tipo[0]) } : {})
  };
}
function cpMunSelectHTML(arma, i) {
  if (!arma.cap || CP_CC[cpArmaTipo(arma)]) return '';
  const opcoes = cpMunTiposDaArma(arma)
    .map(m => `<option value="${m[0]}"${(arma.mt || '') === m[0] ? ' selected' : ''}>${m[1]}</option>`)
    .join('');
  return (
    `<select class="cpmunt" data-cp="armas.${i}.mt" aria-label="Munição carregada em ${esc(arma.n || 'arma')}" title="` +
    `${esc(cpMunTexto(arma.mt || ''))}"${RO ? ' disabled' : ''}>${opcoes}</select>`
  );
}

/* ================= DROGAS DE RUA E VÍCIOS (C7–C9; o cartão fica no módulo cpr-abas, 025-saude-mente) =================
   efx: o que vale enquanto o efeito primário dura (o cpCalc aplica at; semGrave e per são lidos abaixo); vicio: o que pesa viciado,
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
/* o que as drogas e os vícios mudam nas perícias (lido pelo app em cpPericiaExtras) */
function cpDrogasPericia(ficha, pericia) {
  const lista = [];
  (ficha.cp.efx || []).forEach(e => {
    if (e.per && e.per[pericia]) lista.push([e.n, e.per[pericia]]);
  });
  (ficha.cp.vicio || []).forEach(k => {
    const d = CP_DROGAS_RUA[k];
    if (d && d.vicio.per && d.vicio.per[pericia] && !cpDrogaAtiva(ficha, k)) lista.push(['Vício em ' + d.n, d.vicio.per[pericia]]);
  });
  return lista;
}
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

/* tudo o que soma ou tira numa perícia além do nível e do atributo: o maior bônus de cyberware, drogas ativas e vícios */
function cpPericiaExtras(ficha, pericia) {
  const cy = cpCyberBonusPericia(ficha, pericia);
  return [...(cy ? [cy] : []), ...cpDrogasPericia(ficha, pericia)];
}
