/* ---------- Destruições em magia (Colérica, Cegante, Trovejante, Banidora, Resplandecente, Abrasadora, Atordoante) ----------
   Em 2024 a magia é conjurada com a ação bônus logo depois de acertar; em 2014 ela é conjurada antes e o próximo acerto leva o dano.
   Na mesa as duas viram uma "oportunidade de dano" (situacaoOpcoes, 10-nucleo/080): ao acertar, a pessoa escolhe o espaço e o dano entra
   no golpe junto com o efeito. Quem conjurou pela ficha antes (2014) fica com a magia guardada em f.destPend e o acerto não gasta outro espaço. */

/* efeito de cada uma; `corpo`: só arma corpo a corpo (ou ataque desarmado) */
const DESTRUICOES = {
  'destruição colérica': { corpo: true, at: 'sab', cond: ['amedrontado'], aviso: 'quem falhar fica amedrontado enquanto a magia durar' },
  'destruição cegante': { corpo: true, at: 'con', cond: ['cego'], aviso: 'quem falhar fica cego enquanto a magia durar' },
  'destruição trovejante': { corpo: true, at: 'for', cond: ['caido'], empurra: 3, aviso: 'quem falhar é empurrado 3 m e cai' },
  'destruição atordoante': { corpo: true, at: 'sab', cond: ['atordoado'], so2024: true, aviso: 'quem falhar fica atordoado até o fim do seu próximo turno' },
  'destruição abrasadora': { corpo: true, aviso: 'o alvo pega fogo: no começo de cada turno dele, faz CON ou sofre 1d6 de fogo' },
  'destruição banidora': { corpo: true, aviso: 'se ficar com 50 PV ou menos, o alvo faz CAR ou é banido enquanto a magia durar' },
  'destruição resplandecente': { corpo: false, aviso: 'o alvo brilha, não fica invisível e os ataques contra ele têm vantagem' }
};
const destruicaoDe = nome => DESTRUICOES[String(nome || '').toLowerCase()] || null;
const idDaDestruicao = nome => 'dm_' + tiraAcentos(String(nome).toLowerCase()).replace(/[^a-z]/g, '');

/* opções para o quadro de oportunidades de dano, uma por destruição que a ficha tem preparada */
function destruicoesNoAcerto(ficha, contas, arma, src, livres) {
  const v14 = ficha.sis === '2014';
  const pendente = ficha.destPend && destruicaoDe(ficha.destPend.n) ? ficha.destPend : null;
  const opcoes = [];
  for (const magia of ficha.magias || []) {
    const efeito = destruicaoDe(magia.nome);
    if (!efeito || magia.prep === false || (efeito.corpo && !arma.corpo)) continue;
    const id = idDaDestruicao(magia.nome);
    if (modoDaOportunidade(ficha, id) === 'n') continue;
    const def = magiaDoCatalogo(ficha, magia.nome) || {};
    const danoNo = nivel => danoDaMagia(magia, def, contas, { md: 0 }, nivel);
    const tipo = tiposDe(def.tipo || '')[0] || '';
    const jaConjurada = pendente && pendente.n === magia.nome;
    if (jaConjurada) {
      opcoes.push({ id, n: magia.nome, tp: tipo, mot: 'já conjurada: o acerto leva o dano', op: [{ v: 'j', n: pendente.nv + 'º', e: danoNo(pendente.nv) }] });
      continue;
    }
    // em 2024 gasta a ação bônus, que precisa estar livre e ser a sua vez
    if (!v14 && (!ehAVezDoToken(src) || (economiaLigada(src) && economiaDe(src).bo))) continue;
    const espacos = livres.map(l => ({ l, nivel: String(l)[0] === 'p' ? +String(l).slice(1) : +l })).filter(x => x.nivel >= +magia.nv);
    if (!espacos.length) continue;
    opcoes.push({
      id,
      n: magia.nome,
      tp: tipo,
      mot: v14 ? 'gasta um espaço de magia' : 'gasta um espaço e a ação bônus',
      op: espacos.map(x => ({ v: String(x.l), n: (String(x.l)[0] === 'p' ? 'Pacto ' : '') + x.nivel + 'º', e: danoNo(x.nivel) })),
      modo: modoDaOportunidade(ficha, id)
    });
  }
  return opcoes;
}

/* depois de escolhida: concentração, ação bônus e o efeito nos alvos */
function destruicaoAplica(pendente, escolha, src, alvos) {
  const ficha = fichaAberta();
  const efeito = destruicaoDe(pendente.n);
  if (!ficha || !efeito) return;
  const def = magiaDoCatalogo(ficha, pendente.n) || {};
  const v14 = ficha.sis === '2014';
  if (escolha.v === 'j') delete ficha.destPend;
  else if (!v14 && src && idDoTurnoAtual(src)) gravaEconomia(src, { bo: 1 });
  if (def.conc && ficha.conc !== pendente.n) {
    if (ficha.conc) avisaNaMesa('Concentração: ' + esc(ficha.conc) + ' acabou.');
    ficha.conc = pendente.n;
  }
  salvaFicha(ficha);
  const preso = def.conc && src ? { conc: 1, mag: pendente.n } : {};
  const sp = (ficha.magias || []).find(m => m.nome === pendente.n) || {};
  const cd = contaDaMagia(ficha, calcula(ficha), sp).dc;
  golpeDeWarcraftAplica(efeito, pendente.n, parseInt(String(escolha.n || '').replace(/\D/g, ''), 10) || +sp.nv || 1, cd, src, alvos); // mod/ficha/222
  if (efeito.at && !(efeito.so2024 && v14)) {
    const empurra = efeito.empurra ? { emp: 1, mt: efeito.empurra } : {};
    setTimeout(
      () =>
        pedeSalvaguarda({
          alvos: alvos.slice(),
          at: efeito.at,
          cd,
          nome: pendente.n,
          cond: efeito.cond,
          src: src ? src.id : undefined,
          ef: src
            ? {
                src: src.id,
                ...empurra,
                ...(efeito.so2024 ? { n: 1, q: 'fim', anc: 'alvo' } : preso),
                ...(efeito.repete ? { n: 10, q: 'fim', anc: 'alvo', rep: { at: efeito.at, cd, q: 'fim' } } : {})
              }
            : null
        }),
      500
    );
    return;
  }
  avisaNaMesa('✦ ' + esc(pendente.n) + ': ' + efeito.aviso + '.');
}

/* conjurada pela ficha fora do golpe: não rola dano agora; o próximo acerto leva (sem gastar outro espaço) */
