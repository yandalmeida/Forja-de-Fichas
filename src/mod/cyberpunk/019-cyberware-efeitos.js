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
  const p = cpPericiaDe(pericia);
  if (!p) return null;
  const nomeDaPericia = tiraAcentos(p[1].toLowerCase());
  const temChip = (ficha.cp.cyber || []).some(
    item => cpCyberChaveDoNome(item.n) === 'chip_pericia' && tiraAcentos(String(item.nt || '').toLowerCase()).includes(nomeDaPericia)
  );
  const nivel = +ficha.cp.per[pericia] || 0;
  return temChip && nivel < 3 ? ['Chip de Perícia', 3 - nivel] : null;
}
function cpArmaduraSubDisponiveis(ficha) {
  const tem = cpCyberContagem(ficha);
  return CP_ARMADURA_SUB.filter(a => tem[a[0]]);
}

/* ================= TIPOS DE MUNIÇÃO (C2 da análise) =================
   A arma guarda o tipo carregado em armas[].mt (vazio = básica). O tipo vai junto do ataque e muda o dano:
   anti-blindagem gasta 2 de PB, borracha não fere de verdade, incendiária põe fogo, expansiva dobra o Objeto Estranho.
   As de flecha (venenosa, biotoxina, sonífera) e a inteligente mostram o efeito para o mestre aplicar. */
const CP_MUNICAO_TIPOS = [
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
const cpTipoDeMunicao = chave => CP_MUNICAO_TIPOS.find(m => m[0] === chave) || CP_MUNICAO_TIPOS[0];
const cpMunicaoTexto = chave => ((window.CPR && CPR.MERCADO.find(m => m[0] === cpTipoDeMunicao(chave)[2])) || [])[4] || '';
/* tipos que cabem na arma: flechas só no arco; anti-blindagem não existe em cartucho de escopeta */
function cpMunicaoTiposDaArma(arma) {
  const arco = arma.k === 'arco' || arma.per === 'arqueirismo';
  return CP_MUNICAO_TIPOS.filter(m => {
    if (m[3] === 'flecha') return arco;
    if (m[0] === 'ap' && arma.k === 'escopeta') return false;
    return true;
  });
}
/* o que a munição põe no ataque (lido em cpDanoMesa / cpDanoAtaqueFicha / cpDanoAtaqueToken) */
function cpEfeitoDaMunicao(arma) {
  const tipo = cpTipoDeMunicao(arma.mt || '');
  if (!tipo[0]) return {};
  const efeitos = { ap: { ap: 1 }, borracha: { bor: 1 }, inc: { inc: 1 }, exp: { expm: 1 } };
  const soTexto = ['smart', 'ven', 'bio', 'sono'].includes(tipo[0]);
  return {
    mt: tipo[0],
    mtn: tipo[1],
    ...(efeitos[tipo[0]] || {}),
    ...(soTexto ? { efe: 'Munição ' + tipo[1].toLowerCase() + ': ' + cpMunicaoTexto(tipo[0]) } : {})
  };
}
function cpMunicaoSelectHTML(arma, i) {
  if (!arma.cap || CP_CORPO_A_CORPO[cpArmaTipo(arma)]) return '';
  const opcoes = cpMunicaoTiposDaArma(arma)
    .map(m => `<option value="${m[0]}"${(arma.mt || '') === m[0] ? ' selected' : ''}>${m[1]}</option>`)
    .join('');
  return (
    `<select class="cpmunt" data-cp="armas.${i}.mt" aria-label="Munição carregada em ${esc(arma.n || 'arma')}"` +
    ` title="${esc(cpMunicaoTexto(arma.mt || ''))}"${soLeitura ? ' disabled' : ''}>${opcoes}</select>`
  );
}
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

/* tudo o que soma ou tira numa perícia além do nível e do atributo: o maior bônus de cyberware, drogas ativas e vícios */
function cpPericiaExtras(ficha, pericia) {
  const cy = cpCyberBonusPericia(ficha, pericia);
  return [...(cy ? [cy] : []), ...cpDrogasPericia(ficha, pericia)];
}
