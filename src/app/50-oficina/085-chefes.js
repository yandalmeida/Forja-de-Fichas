/* ---------- Chefes: fases e dano contínuo dos monstros (a parte que a ficha do monstro mostra) ----------
   monstro.fases: [{ n, quando, pv, fala, ca, desl, tam, res, imu, dm, rl, limpa, img, arte }] — cada uma acontece uma vez, na ordem.
     quando: 'zero' (cairia a 0 PV), 'metade' (chegou à metade) ou 'manual' (o mestre toca no botão)
     pv: '200' volta a 200 · '+100' recupera 100 · vazio não muda · dm: dado de dano a mais nos ataques
     img: imagem enviada, que o token passa a mostrar · arte: nome de uma arte pronta (TOKENS_GENERICOS), usada quando não há img
   acao.fase: '1' = só aparece a partir da 1ª virada de fase · '1s' = só enquanto ela durar
   monstro.covil: ações de covil, uma por linha ("Nome: o que faz")
   acao.contE: dano contínuo (dado). contT tipo ('' = perde PV) · contN nome · contC condições ('envenenado,contido') · contSv e contCd: salvaguarda
     pedida depois do acerto · contRep: repete a salvaguarda (contAt, se o acerto não pede uma) no fim do turno · contCura: fecha com cura · contMin: dura 1 minuto · contOk: também quem passa
   Na mesa: mod/mesa/160-chefes.js. Para montar um chefe: mod/oficina/085-chefes.js. */
const QUANDO_VIRA_A_FASE = { zero: 'quando cairia a 0 PV', metade: 'ao chegar à metade dos PV', manual: 'quando o mestre tocar no botão' };
const imagemDaFase = (fase, lado) => imagemSegura(fase.img) || (fase.arte && imagemGenerica(tokenGenericoN(fase.arte), lado)) || '';
const faseDaAcao = acao => parseInt(acao.fase, 10) || 0;
const acaoSoNaFase = acao => /s$/.test(String(acao.fase || ''));
const seloDaFase = acao => {
  const fase = faseDaAcao(acao);
  return fase ? ` <span class="mute" style="font-size:12px">(${acaoSoNaFase(acao) ? 'só na' : 'a partir da'} fase ${fase + 1})</span>` : '';
};
const retratoDaFase = (fase, lado) => {
  const imagem = imagemDaFase(fase, 112);
  return imagem
    ? `<img src="${imagem}" alt="" style="width:${lado}px;height:${lado}px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:8px">`
    : '';
};
function fasesDoMonstroHTML(monstro) {
  const fases = (monstro.fases || []).filter(fase => fase.n);
  const titulo = texto => `<h3 style="margin:14px 0 4px;border-bottom:1px solid var(--line)">${texto}</h3>`;
  const muda = fase =>
    [
      fase.pv && (String(fase.pv).startsWith('+') ? 'recupera ' + String(fase.pv).slice(1) + ' PV' : 'volta com ' + fase.pv + ' PV'),
      fase.ca && 'CA ' + fase.ca,
      fase.desl && 'deslocamento ' + fase.desl,
      fase.tam && 'tamanho ' + fase.tam,
      fase.res && 'resistência a ' + fase.res,
      fase.imu && 'imunidade a ' + fase.imu,
      fase.dm && '+' + fase.dm + ' de dano nos ataques',
      fase.rl && 'recupera a Resistência Lendária',
      fase.limpa && 'livra-se das condições'
    ]
      .filter(Boolean)
      .join(' · ');
  const covil = String(monstro.covil || '')
    .split('\n')
    .filter(linha => linha.trim());
  return (
    (fases.length
      ? titulo('Fases') +
        fases
          .map(
            (fase, i) =>
              `<p style="margin:6px 0">${retratoDaFase(fase, 36)}<b><i>Fase ${i + 2}: ${esc(fase.n)}</i></b>, ${QUANDO_VIRA_A_FASE[fase.quando] || QUANDO_VIRA_A_FASE.zero}. ${esc(muda(fase))}</p>`
          )
          .join('')
      : '') + (covil.length ? titulo('Ações de covil') + covil.map(linha => `<p style="margin:6px 0">${esc(linha)}</p>`).join('') : '')
  );
}
/* o efeito que fica no alvo (dano no começo de cada turno dele); null se a ação não tem. atributo e cd: os da salvaguarda que ele repete */
function efeitoContinuo(acao, src, atributo, cd) {
  if (!acao || !acao.contE) return null;
  return {
    src,
    per: { q: 'ini', e: String(acao.contE), tp: acao.contT || '' },
    ...(acao.contRep && atributo ? { rep: { at: atributo, cd: +cd || 10, q: 'fim' } } : {}),
    ...(acao.contMin ? { n: 10, q: 'ini', anc: 'alvo' } : {}),
    ...(acao.contCura ? { fch: 1 } : {}),
    ...(acao.contNt ? { nt: acao.contNt } : {})
  };
}
const condicoesDoContinuo = acao => (acao && acao.contE ? String(acao.contC || '').split(',').map(c => tiraAcentos(c.trim()).toLowerCase()).filter(Boolean) : []); // prettier-ignore
/* o que um ataque de monstro leva para a rolagem: efeito direto no acerto ou salvaguarda pedida depois (efeitosDoAcerto, 10-nucleo/092) */
function continuoDoAtaque(acao, src) {
  const efeito = efeitoContinuo(acao, src, acao.contSv || acao.contAt || acao.sv, acao.contCd || acao.cd);
  if (!efeito) return {};
  const nome = acao.contN || acao.n;
  if (!acao.contSv) return { cond: condicoesDoContinuo(acao), ef: efeito, efn: nome };
  return { feridaNoAcerto: { at: acao.contSv, cd: +acao.contCd || 10, nome, cond: condicoesDoContinuo(acao), ef: efeito, src } };
}
/* quem já tem a ferida não ganha outra */
function pedeSalvaguardaDaFerida(pedido, atingidos) {
  const alvos = atingidos.filter(id => !efeitosDoToken(MAPA.toks.get(id)).some(efeito => efeito.n === pedido.nome));
  if (alvos.length) pedeSalvaguarda({ ...pedido, alvos });
}
