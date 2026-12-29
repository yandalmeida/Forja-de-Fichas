/* ---------- Editar a área de uma magia ou habilidade (botão 🎯 da ficha; conta em 40-ficha/236) ----------
   Guarda em ficha.areas[chave] = { f, m, w } no formato dos campos de área (cone, linha, esfera, cilindro, cubo, emanacao,
   muralha, quadrado; '' = sem área). A magia usa por areaDaMagia (mod/ficha/160); a habilidade, ao abrir a mira (comecaArea, mod/mesa/100). */

/* texto de uma habilidade da ficha pelo nome: classe, subclasse, característica própria ou traço da espécie */
function textoDaHabilidade(ficha, nome) {
  const chave = chaveDaArea(nome);
  const daClasse = opcoesDeFeitico(ficha).find(item => chaveDaArea(item.n) === chave);
  if (daClasse) return daClasse.t;
  const traco = ((tracosDe(ficha) || {}).tr || []).find(item => chaveDaArea(item[0]) === chave);
  if (traco) return ((ficha.txt || {})['e:' + ficha.especie + ':' + traco[0]] ?? traco[1]) || '';
  return '';
}
/* área sem a edição do jogador, para mostrar "do livro: ..." e voltar ao original */
function areaOriginal(ficha, nome, grupo) {
  const semEdicao = { ...ficha, areas: {} };
  if (grupo === 'm') {
    const magia = (ficha.magias || []).find(item => chaveDaArea(item.nome) === chaveDaArea(nome)) || { nome };
    return areaDaMagia(semEdicao, magiaDoCatalogo(ficha, magia.nome), magia);
  }
  if (grupo === 'v') return (ficha.areasVistas || {})[chaveDaArea(nome)] || null;
  return areaDe(textoDaHabilidade(ficha, nome), nome) || (ficha.areasVistas || {})[chaveDaArea(nome)] || null;
}
/* guarda a área de uma habilidade (não magia) na primeira vez que ela abre a mira, para aparecer em "Áreas usadas no mapa" */
function lembraAreaUsada(ficha, opcoes) {
  const chave = chaveDaArea(opcoes.nome);
  if (opcoes.mg || (ficha.areasVistas || {})[chave]) return;
  const { f, m, w, em, livre, muro, lab, nome: n } = opcoes;
  mudaFicha(alvo => {
    alvo.areasVistas = alvo.areasVistas || {};
    alvo.areasVistas[chave] = JSON.parse(JSON.stringify({ n, f, m, w, em, livre, muro, lab }));
  });
}
/* área do mapa (f 'circ', em, livre, muro) para o nome do campo da janela */
function campoDaArea(area) {
  if (!area) return { f: '', m: '', w: '' };
  const forma = area.muro
    ? 'muralha'
    : area.f === 'circ'
      ? area.em
        ? 'emanacao'
        : /^cilindro/i.test(area.lab || '')
          ? 'cilindro'
          : 'esfera'
      : area.f === 'cubo'
        ? area.livre
          ? 'quadrado'
          : 'cubo'
        : area.f;
  return { f: forma, m: area.m || '', w: area.w || '' };
}
const metrosDoCampoDaArea = valor => +String(valor || '').replace(',', '.') || 0;
const metrosNaJanela = valor => (valor === '' || valor == null ? '' : String(valor));
function janelaDaAreaHTML(ficha, nome, grupo) {
  const original = areaOriginal(ficha, nome, grupo);
  const atual = areaAjustada(ficha, nome) || campoDaArea(original);
  const comLargura = ['linha', 'muralha'].includes(atual.f);
  return (
    `<h3>🎯 Área de ${esc(nome)}</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 8px">Do livro: <b>${original ? esc(original.lab) : 'nenhuma'}</b>. ` +
    `Mude a forma ou o tamanho (por Metamagia, um item, uma regra da mesa). A mira do mapa já abre com a área nova.</p>` +
    `<div class="mini"><div><label for="ae-f">Forma</label><select id="ae-f" data-aef>` +
    MASMORRA_AREAS.map(([chave, rotulo]) => `<option value="${chave}"${atual.f === chave ? ' selected' : ''}>${rotulo}</option>`).join('') +
    `</select></div><div id="ae-mw"${atual.f ? '' : ' hidden'}><label for="ae-m" id="ae-ml">${MASMORRA_ALAB[atual.f] || 'Tamanho (m)'}</label>` +
    `<input id="ae-m" type="number" inputmode="decimal" step="1.5" min="0" value="${esc(metrosNaJanela(atual.m))}" placeholder="6"></div>` +
    `<div id="ae-ww"${comLargura ? '' : ' hidden'}><label for="ae-w">Largura (m)</label>` +
    `<input id="ae-w" type="number" inputmode="decimal" step="0.3" min="0" value="${esc(metrosNaJanela(atual.w))}" placeholder="1,5"></div></div>` +
    `<p class="mute" id="ae-st" role="status" style="font-size:14px;margin:6px 0 0"></p>` +
    `<div class="row" style="gap:8px;margin-top:12px;justify-content:flex-end;flex-wrap:wrap">` +
    (areaAjustada(ficha, nome) ? `<button class="btn ghost" data-a="areaorig" data-n="${esc(nome)}">Voltar ao do livro</button>` : '') +
    `<button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="areaok" data-n="${esc(nome)}" data-g="${esc(grupo)}">Salvar</button></div>`
  );
}
/* área editada aplicada a uma mira que sai desta ficha; mira de monstro (outro token) fica como veio */
function areaComAjuste(opcoes) {
  const ficha = fichaAberta();
  // mover uma zona e o covil do mestre não são áreas de habilidade
  if (!ficha || !opcoes || !opcoes.nome || opcoes.zmov || /^Covil · /.test(opcoes.nome)) return opcoes;
  const eu = tokenDaFichaAberta();
  if (opcoes.tok && (!eu || opcoes.tok !== eu.id)) return opcoes;
  const editada = areaAjustada(ficha, opcoes.nome);
  // o mestre com a ficha de um jogador aberta não grava nada nela
  const minha = !(SESSAO && SESSAO.souMestre) || (eu && eu.membro === usuarioLogado.id);
  if (!editada && minha) lembraAreaUsada(ficha, opcoes);
  const nova = editada && editada.f && areaDaDefesa(editada);
  if (!nova) return opcoes;
  const { em, livre, muro, w, anel, ...resto } = opcoes;
  return { ...resto, ...nova };
}

Object.assign(act, {
  miraquem(botao) {
    const ligado = !botao.classList.contains('on');
    botao.classList.toggle('on', ligado);
    botao.setAttribute('aria-pressed', String(ligado));
  },
  miraconta() {
    const escolhidos = [...document.querySelectorAll('[data-a=miraquem].on')].map(botao => botao.dataset.v);
    if (!escolhidos.length) return ($('#mq-st').textContent = 'Ninguém escolhido: ponha pelo menos um ou cancele.');
    MAPA.alvos = new Set(escolhidos);
    desenhaMapaTokens();
    fechaJanela();
    const segue = continuacaoDaMira;
    continuacaoDaMira = null;
    if (segue) segue();
  },
  areaed({ dataset }) {
    const ficha = fichaAberta();
    if (ficha) abreJanela(janelaDaAreaHTML(ficha, dataset.n, dataset.g || 'h'));
  },
  areaok({ dataset }) {
    const forma = $('#ae-f').value;
    const metros = metrosDoCampoDaArea($('#ae-m').value);
    const largura = metrosDoCampoDaArea($('#ae-w').value);
    if (forma && !(metros > 0)) {
      $('#ae-st').textContent = 'Diga o tamanho em metros.';
      return $('#ae-m').focus();
    }
    mudaFicha(ficha => {
      ficha.areas = ficha.areas || {};
      ficha.areas[chaveDaArea(dataset.n)] = forma ? { f: forma, m: metros, ...(largura > 0 ? { w: largura } : {}) } : { f: '' };
    });
    fechaJanela();
    mostraAviso('Área de ' + dataset.n + ' salva na ficha.');
  },
  areaorig({ dataset }) {
    mudaFicha(ficha => {
      if (ficha.areas) delete ficha.areas[chaveDaArea(dataset.n)];
    });
    fechaJanela();
    mostraAviso('Área de ' + dataset.n + ' voltou à do livro.');
  }
});

/* trocar a forma mostra o campo de tamanho certo (e a largura, na linha e na muralha) */
document.addEventListener('change', evento => {
  if (!evento.target || evento.target.id !== 'ae-f') return;
  const forma = evento.target.value;
  $('#ae-mw').hidden = !forma;
  $('#ae-ww').hidden = !['linha', 'muralha'].includes(forma);
  $('#ae-ml').textContent = MASMORRA_ALAB[forma] || 'Tamanho (m)';
});

/* Convocar Relâmpagos: a caixa "numa tempestade" da janela de conjurar fica guardada na ficha (comTempestade, mod/ficha/161) */
document.addEventListener('change', evento => {
  if (!evento.target || evento.target.id !== 'cm-tempestade') return;
  const marcada = evento.target.checked;
  mudaFicha(ficha => {
    if (marcada) ficha.relampagoTempestade = true;
    else delete ficha.relampagoTempestade;
  });
});

/* ---- habilidade que pede alvos marcados: sem ninguém marcado, abre a mira do mapa. Ao confirmar, os atingidos ficam marcados
   (aoeok, mod/mesa/901) e a habilidade segue do começo, agora com alvos. A área editada na ficha vale aqui (areaComAjuste). */
function miraParaMarcar(nome, area, segue) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu || !area || !$('#mapa')) return false;
  // area.escolhe(token, eu): a habilidade vale só para parte dos atingidos; a pessoa confere a lista antes de seguir
  const depois = (alvos, posta) => (area.escolhe ? perguntaQuemConta(nome, alvos, token => area.escolhe(token, eu), segue) : segue(alvos, posta));
  return comecaArea({ ...area, nome, quem: eu.id, inst: true, depois }) !== false;
}
/* tipos de criatura que contam (Abjurar o Extraplanar, Encantar Feras e Plantas) */
const deUmDosTipos = tipos => token => tipos.some(tipo => ehDoTipo(tipoDaCriaturaDoToken(token), tipo));
let continuacaoDaMira = null;
function perguntaQuemConta(nome, alvos, conta, segue) {
  continuacaoDaMira = segue;
  abreJanela(
    `<h3>🎯 ${esc(nome)}</h3><p class="mute">Quem conta? Já vêm marcados os que a habilidade pega; toque para tirar ou pôr.</p>` +
      `<div class="chips">` +
      alvos
        .map(token => {
          const vale = !!conta(token);
          return `<button class="chip${vale ? ' on' : ''}" data-a="miraquem" data-v="${esc(token.id)}" aria-pressed="${vale}">${esc(infoDoToken(token).nome || '?')}</button>`;
        })
        .join('') +
      `</div><p class="mute" id="mq-st" role="status" style="font-size:14px;margin:6px 0 0"></p>` +
      `<div class="row" style="gap:8px;justify-content:flex-end;margin-top:12px">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="miraconta">Usar</button></div>`
  );
}
