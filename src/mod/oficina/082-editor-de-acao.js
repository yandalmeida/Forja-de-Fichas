/* ---------- O editor de uma ação de monstro: campos de escolha que o combate entende (081-campos-de-combate) ----------
   Cada cartão termina com "No combate:", o que a mesa vai fazer sozinha com aquela ação, lido do mesmo jeito que o combate lê. */
const JEITOS_DE_FUNCIONAR = {
  atk: 'Ataque',
  sv: 'Salvaguarda ou área',
  mg: 'Lança uma magia',
  ata: 'Repete um ataque',
  inv: 'Chama criaturas',
  aura: 'Aura em volta',
  zona: 'Muda o terreno',
  tx: 'Só texto'
};
const jeitosDoGrupo = grupo => ({ tr: ['tx', 'aura'], cov: ['sv', 'zona', 'inv', 'tx'] })[grupo] || ['atk', 'sv', 'mg', 'ata', 'inv', 'tx'];
const USOS_DA_ACAO = [
  ['', 'À vontade', ''],
  ['r4', 'Recarrega com 4 a 6', 'Recarga 4–6'],
  ['r5', 'Recarrega com 5 ou 6', 'Recarga 5–6'],
  ['r6', 'Recarrega com 6', 'Recarga 6'],
  ['d1', '1 por dia', '1/dia'],
  ['d2', '2 por dia', '2/dia'],
  ['d3', '3 por dia', '3/dia']
];
/* os usos moram no nome ("Sopro (Recarga 5–6)"), que é onde a mesa os lê */
const usosNoNome = nome => {
  const { rec, dia } = usosDoMonstro({ n: nome });
  const chave = rec ? 'r' + rec : dia ? 'd' + dia : '';
  return USOS_DA_ACAO.some(([k]) => k === chave) ? chave : 'outro';
};
const nomeComUsos = (nome, chave) => {
  const limpo = String(nome || '').replace(/\s*\((?:recarga|\d+\s*\/\s*dia)[^)]*\)/i, '');
  const uso = (USOS_DA_ACAO.find(([k]) => k === chave) || [])[2];
  return limpo + (uso ? ` (${uso})` : '');
};
const cdSugerida = (monstro, acao) => 8 + proficienciaDoDesafio(monstro.nd) + modificadorDoMonstro(monstro, acao.a || 'for');

/* ---- pedaços de formulário ---- */
const opcoesDoCampoHTML = (opcoes, atual) =>
  opcoes.map(([valor, nome]) => `<option value="${esc(valor)}"${String(atual ?? '') === String(valor) ? ' selected' : ''}>${esc(nome)}</option>`).join('');
const campoEscolhe = (caminho, rotulo, opcoes, atual) =>
  `<div><label>${rotulo}</label><select data-hbl="${caminho}" aria-label="${rotulo}">${opcoesDoCampoHTML(opcoes, atual)}</select></div>`;
const campoEscreve = (caminho, rotulo, valor, exemplo, extra = '') =>
  `<div><label>${rotulo}</label><input data-hbl="${caminho}" value="${esc(valor ?? '')}" placeholder="${exemplo}" aria-label="${rotulo}"${extra}></div>`;
const NUMERICO = ' inputmode="decimal"';
const opcoesDeAtributo = vazio => [...(vazio ? [['', vazio]] : []), ...ATRIBUTOS.map(a => [a, NOME_DO_ATRIBUTO[a]])];
const chipsDaAcao = (caminho, opcoes, atuais) =>
  `<div class="chips" role="group">${opcoes
    .map(([valor, nome]) => {
      const ligado = separaPorVirgula(atuais).includes(valor);
      return `<button type="button" class="chip ${ligado ? 'on' : ''}" data-a="acaochip" data-p="${caminho}" data-v="${valor}" aria-pressed="${ligado}">${nome}</button>`;
    })
    .join('')}</div>`;

function camposDaAreaHTML(campo, acao, semEmanacao) {
  const formas = MASMORRA_AREAS.filter(([k]) => k !== 'muralha' && !(semEmanacao && k === 'emanacao'));
  return (
    campoEscolhe(campo('arF'), 'Área', acao.k === 'zona' ? formas.slice(1) : [['', 'Sem área (alvo marcado)'], ...formas.slice(1)], acao.arF) +
    (acao.arF ? campoEscreve(campo('arM'), MASMORRA_ALAB[acao.arF], acao.arM, '6', NUMERICO) : '') +
    (acao.arF === 'linha' ? campoEscreve(campo('arW'), 'Largura (m)', acao.arW, '1,5', NUMERICO) : '')
  );
}
const camposDoDanoHTML = (campo, acao, sufixo = '', rotulo = 'Dano') =>
  campoEscreve(campo('dano' + sufixo), rotulo, acao['dano' + sufixo], '2d6+mod') +
  `<div><label>Tipo${sufixo ? ' do extra' : ' de dano'}</label><select data-hbl="${campo('td' + sufixo)}" aria-label="Tipo de dano">${opcoesDeTipoDeDano(acao['td' + sufixo])}</select></div>`;
const camposDaSalvaguardaHTML = (campo, acao, vazio) =>
  campoEscolhe(campo('sv'), vazio ? 'Salvaguarda ao acertar' : 'Salvaguarda de', opcoesDeAtributo(vazio), acao.sv) +
  (acao.sv || !vazio ? campoEscreve(campo('cd'), 'CD', acao.cd, String(cdSugerida(criacaoAberta, acao)), NUMERICO) : '');

/* condições e outros efeitos no alvo */
function efeitosDaAcaoHTML(campo, acao) {
  const temEfeito = separaPorVirgula(acao.cond).some(c => c !== 'caido' && c !== 'exausto') || separaPorVirgula(acao.mais).length;
  const quando = acao.k === 'atk' && !acao.sv ? 'Quem for acertado' : 'Quem falhar';
  return (
    `<details${acao.cond || acao.mais || acao.emp ? ' open' : ''}><summary style="cursor:pointer;font-size:14px">🎭 ${quando} também sofre…</summary>` +
    `<div style="display:grid;gap:8px;margin-top:6px">${chipsDaAcao(campo('cond'), Object.entries(CONDICOES_ESCRITAS), acao.cond)}` +
    chipsDaAcao(
      campo('mais'),
      Object.entries(OUTROS_EFEITOS).map(([k, [nome]]) => [k, nome]),
      acao.mais
    ) +
    `<div class="mini">` +
    (temEfeito
      ? campoEscolhe(
          campo('dur'),
          'Por quanto tempo',
          Object.entries(PRAZOS_DO_EFEITO).map(([k, [nome]]) => [k, nome]),
          acao.dur
        ) + (acao.sv ? simOuNao(campo('rep'), 'Repete no fim do turno', acao.rep) : '')
      : '') +
    (separaPorVirgula(acao.cond).includes('agarrado') ? campoEscreve(campo('fuga'), 'CD para escapar', acao.fuga, '13', NUMERICO) : '') +
    campoEscreve(campo('emp'), 'Empurra (m; − puxa)', acao.emp, '3') +
    `</div></div></details>`
  );
}
const camposDoJeito = {
  atk: (campo, acao) =>
    `<div class="mini">` +
    campoEscolhe(
      campo('atk'),
      'Bônus de ataque',
      [
        ['auto', 'Automático (mod + prof.)'],
        ['fixo', 'Fixo']
      ],
      acao.atk === 'auto' || acao.atk == null || acao.atk === '' ? 'auto' : 'fixo'
    ) +
    (acao.atk && acao.atk !== 'auto' ? campoEscreve(campo('atk'), 'Bônus', acao.atk === 'fixo' ? '' : acao.atk, '7', ' type="number"') : '') +
    campoEscolhe(campo('a'), 'Atributo', opcoesDeAtributo(), acao.a || 'for') +
    campoEscolhe(
      campo('alT'),
      'Alcance',
      [
        ['cac', 'Corpo a corpo'],
        ['dist', 'À distância'],
        ['amb', 'Os dois']
      ],
      acao.alT
    ) +
    (acao.alT !== 'dist' ? campoEscreve(campo('alN'), 'Alcance (m)', acao.alN, '1,5', NUMERICO) : '') +
    (acao.alT && acao.alT !== 'cac' ? campoEscreve(campo('alD'), 'Distância (m)', acao.alD, '24/96') : '') +
    camposDoDanoHTML(campo, acao) +
    camposDoDanoHTML(campo, acao, '2', 'Dano extra') +
    camposDaSalvaguardaHTML(campo, acao, 'Nenhuma') +
    `</div>${efeitosDaAcaoHTML(campo, acao)}`,
  sv: (campo, acao, grupo) =>
    `<div class="mini">` +
    camposDaSalvaguardaHTML(campo, acao) +
    camposDaAreaHTML(campo, acao, grupo === 'cov') +
    (acao.arF && !['esfera', 'cilindro', 'cubo', 'quadrado'].includes(acao.arF)
      ? ''
      : campoEscreve(campo('ate'), 'A até quantos metros', acao.ate, '18', NUMERICO)) +
    (acao.arF
      ? campoEscolhe(
          campo('quem'),
          'Quem é atingido',
          [
            ['', 'Todos na área'],
            ['inimigos', 'Só os inimigos dele']
          ],
          acao.quem
        )
      : '') +
    camposDoDanoHTML(campo, acao) +
    campoEscolhe(
      campo('met'),
      'Quem passa',
      [
        ['metade', 'Sofre metade do dano'],
        ['nada', 'Não sofre nada']
      ],
      acao.met || 'metade'
    ) +
    `</div>${efeitosDaAcaoHTML(campo, acao)}`,
  mg: (campo, acao) =>
    `<div class="mini">` +
    campoEscreve(campo('mag'), 'Magia', acao.mag, 'Bola de Fogo', ' list="hb-maglist"') +
    campoEscreve(campo('magLv'), 'Lançada no círculo', acao.magLv, 'o da magia', NUMERICO) +
    campoEscreve(campo('cd'), 'CD (vazio: a dele)', acao.cd, String(cdDasMagias(criacaoAberta)), NUMERICO) +
    `</div>`,
  ata: (campo, acao) =>
    `<div class="mini">` +
    campoEscolhe(
      campo('rAt'),
      'Qual ataque',
      [
        ['', 'Escolha…'],
        ...(criacaoAberta.ac || [])
          .filter(x => x.n && (x.k === 'atk' || (x.atk !== '' && x.atk != null)))
          .map(x => [x.n.replace(/\s*\(.*/, ''), x.n.replace(/\s*\(.*/, '')])
      ],
      acao.rAt
    ) +
    campoEscolhe(
      campo('rN'),
      'Quantas vezes',
      [1, 2, 3].map(n => [n, n]),
      acao.rN || 1
    ) +
    `</div>`,
  inv: (campo, acao) =>
    `<div class="mini">` +
    campoEscreve(campo('invQ'), 'Quantas', acao.invQ, '1d4') +
    campoEscreve(campo('inv'), 'Criatura', acao.inv, 'Esqueleto', ' list="tab-criaturas"') +
    simOuNao(campo('some'), 'Somem se ele cair', acao.some) +
    `</div>`,
  aura: (campo, acao) =>
    `<div class="mini">` +
    campoEscreve(campo('arM'), 'Raio (m)', acao.arM, '3', NUMERICO) +
    campoEscolhe(
      campo('auQ'),
      'Quando age',
      [
        ['fimDoMonstro', 'No fim do turno do monstro'],
        ['ini', 'Em quem começa o turno nela'],
        ['fim', 'Em quem termina o turno nela']
      ],
      acao.auQ
    ) +
    campoEscolhe(
      campo('quem'),
      'Em quem',
      [
        ['', 'Todos'],
        ['inimigos', 'Só os inimigos dele']
      ],
      acao.quem
    ) +
    camposDoDanoHTML(campo, acao) +
    camposDaSalvaguardaHTML(campo, acao, 'Nenhuma') +
    (acao.sv ? simOuNao(campo('imune'), 'Quem passa fica imune', acao.imune) : '') +
    `</div>${acao.sv ? efeitosDaAcaoHTML(campo, acao) : ''}`,
  zona: (campo, acao) =>
    `<div class="mini">` +
    campoEscolhe(
      campo('zona'),
      'A área vira',
      [
        ['dif', 'Terreno difícil'],
        ['escuro', 'Escuridão']
      ],
      acao.zona
    ) +
    camposDaAreaHTML(campo, acao, true) +
    `</div>`,
  tx: () => ''
};

/* ---- "No combate:" ---- */
function leituraHTML(acao, grupo) {
  const { faz, falta, espera } = leituraDoCombate(criacaoAberta, acao, grupo);
  if (falta.length) return `<b style="color:var(--acc)">⚠ Falta ${esc(comVirgulas(falta))}.</b>`;
  if (faz.length) return `⚙ <b>No combate:</b> ${esc(faz.join(' · '))}`;
  return espera ? '…' : '📖 Só texto: na mesa, o mestre resolve à mão.';
}
const idDaLeitura = (grupo, i) => `leitura-${grupo}-${i}`;
function atualizaLeituras() {
  if (!criacaoAberta || criacaoAberta.tipo !== 'mon') return;
  const nomes = document.getElementById('tab-criaturas'); // vem da mesa: chega depois da primeira tela
  if (nomes && !nomes.children.length) nomes.outerHTML = listaDeCriaturasHTML();
  [...GRUPOS_DE_MONSTRO.map(([grupo]) => grupo), 'cov'].forEach(grupo =>
    (criacaoAberta[grupo] || []).forEach((acao, i) => {
      const linha = document.getElementById(idDaLeitura(grupo, i));
      if (linha) linha.innerHTML = leituraHTML(acao, grupo);
    })
  );
}

function acaoEditorHTML(grupo, acao, i, monstro) {
  const campo = chave => `${grupo}.${i}.${chave}`;
  const doLivro = !acao.k; // veio com o texto regrado de um livro: o combate já lê
  const usos = usosNoNome(acao.n);
  const exemplos = { tr: 'Faro Aguçado', re: 'Aparar', cov: 'Gêiser de lava' };
  const cabecalho =
    `<div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
    `<input data-hbl="${campo('n')}" value="${esc(acao.n || '')}" placeholder="Nome (ex.: ${exemplos[grupo] || 'Mordida'})" aria-label="Nome">` +
    `<button class="x" data-a="hbrm" data-k="${grupo}" data-v="${i}" aria-label="Remover">×</button></div>`;
  const jeito = doLivro
    ? ''
    : `<div class="mini">${campoEscolhe(
        campo('k'),
        'Como funciona',
        jeitosDoGrupo(grupo).map(k => [k, JEITOS_DE_FUNCIONAR[k]]),
        acao.k
      )}` +
      (grupo === 'tr' || grupo === 'cov'
        ? ''
        : campoEscolhe(
            campo('uso'),
            'Usos',
            [...USOS_DA_ACAO.map(([k, nome]) => [k, nome]), ...(usos === 'outro' ? [['outro', 'Como está no nome']] : [])],
            usos
          )) +
      `</div>${(camposDoJeito[acao.k] || camposDoJeito.tx)(campo, acao, grupo)}`;
  const texto = doLivro ? 't' : 'nt';
  const dica = acao.k && acao.k !== 'tx' ? 'Descrição (opcional): os campos acima já escrevem a regra' : 'O que faz';
  return (
    `<div class="card" style="padding:10px;display:grid;gap:8px">${cabecalho}${jeito}` +
    `<textarea data-hbl="${campo(texto)}" style="min-height:${doLivro || acao.k === 'tx' ? 56 : 40}px" placeholder="${dica}" aria-label="Descrição">${esc(acao[texto] || '')}</textarea>` +
    (doLivro ? `<div><button class="btn sm ghost" data-a="acaocampos" data-p="${grupo}.${i}">Trocar o texto por campos</button></div>` : '') +
    (acao.t0 ? `<div><button class="btn sm ghost" data-a="acaotexto" data-p="${grupo}.${i}">Voltar ao texto de antes</button></div>` : '') +
    (grupo === 'cov' ? '' : acaoDeChefeHTML(grupo, acao, i, monstro)) +
    `<p id="${idDaLeitura(grupo, i)}" class="mute" style="font-size:13px;margin:0" aria-live="polite">${leituraHTML(acao, grupo)}</p></div>`
  );
}

/* ---- lista de magias da criatura ---- */
function magiasDoMonstroHTML(monstro) {
  const doTexto = !monstro.mags.length && monstroMagias(monstro);
  const linhas = monstro.mags
    .map(
      (magia, i) =>
        `<div class="cr" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) 32px;margin:0">` +
        `<input data-hbl="mags.${i}.n" list="hb-maglist" value="${esc(magia.n || '')}" placeholder="Magia do catálogo" aria-label="Magia">` +
        `<select data-hbl="mags.${i}.u" aria-label="Usos">${opcoesDoCampoHTML(
          [
            ['', 'À vontade'],
            ['1', '1/dia'],
            ['2', '2/dia'],
            ['3', '3/dia']
          ],
          magia.u
        )}</select>` +
        `<input data-hbl="mags.${i}.lv" value="${esc(magia.lv || '')}" placeholder="círculo" inputmode="numeric" aria-label="Lançada no círculo">` +
        `<button class="x" data-a="hbrm" data-k="mags" data-v="${i}" aria-label="Remover">×</button></div>`
    )
    .join('');
  return (
    `<label style="margin-top:6px">✨ Magias <span class="mute" style="font-weight:500">(cada uma vira um botão na mesa)</span></label>` +
    (doTexto
      ? `<p class="mute" style="font-size:13px;margin:0">Esta criatura já lança ${doTexto.L.length} magias, escritas na ação Conjuração.</p>` +
        `<div><button class="btn sm ghost" data-a="magstexto">Trocar o texto por uma lista</button></div>`
      : '') +
    (monstro.mags.length
      ? `<div class="mini"><div><label for="hb-magA">Atributo de conjuração</label><select id="hb-magA" data-hb="magA">${opcoesDoCampoHTML(
          ['int', 'sab', 'car', 'con'].map(a => [a, NOME_DO_ATRIBUTO[a]]),
          monstro.magA || 'int'
        )}</select></div>` +
        `<div><label for="hb-magCd">CD (vazio: automática)</label><input id="hb-magCd" data-hb="magCd" inputmode="numeric" value="${esc(monstro.magCd || '')}" placeholder="${cdDasMagias({ ...monstro, magCd: '' })}"></div></div>`
      : '') +
    linhas +
    `<button class="btn sm" data-a="hbadd" data-k="mags">+ Magia</button>`
  );
}

/* ---- respostas aos campos ---- */
const acaoDoCaminho = caminho => {
  const [grupo, i] = caminho.split('.');
  return { grupo, i: +i, acao: (criacaoAberta[grupo] || [])[+i] };
};
/* escolher o jeito de funcionar já deixa os campos num ponto de partida que funciona */
function comecaJeito(acao, jeito) {
  if (jeito === 'atk') Object.assign(acao, { atk: 'auto', sv: '', cd: '', alT: acao.alT || 'cac', alN: acao.alN || '1,5' });
  else acao.atk = '';
  if (jeito === 'sv') Object.assign(acao, { sv: acao.sv || 'des', met: acao.met || 'metade' });
  if (jeito === 'aura') Object.assign(acao, { auQ: acao.auQ || 'fimDoMonstro', arM: acao.arM || '3' });
  if (jeito === 'inv') Object.assign(acao, { invQ: acao.invQ || '1d4', sv: '', cd: '' });
  if (jeito === 'zona') Object.assign(acao, { zona: acao.zona || 'dif', arF: acao.arF || 'esfera', arM: acao.arM || '6' });
  if (acao.dur === undefined) acao.dur = 'fimAlvo';
}
document.addEventListener('change', evento => {
  const campo = evento.target;
  // a tela pode já ter sido redesenhada por 60-acoes/030: o campo sai do lugar, mas o dataset continua valendo
  if (!criacaoAberta || criacaoAberta.tipo !== 'mon') return;
  const caminho = campo.dataset.hbl;
  if (!caminho) return atualizaLeituras();
  const { acao } = acaoDoCaminho(caminho);
  const chave = caminho.split('.')[2];
  if (!acao || (!acao.k && chave !== 'uso')) return atualizaLeituras();
  if (chave === 'uso') {
    if (acao.uso !== 'outro') acao.n = nomeComUsos(acao.n, acao.uso);
    delete acao.uso;
  }
  if (chave === 'k') comecaJeito(acao, acao.k);
  if (['k', 'sv'].includes(chave) && acao.sv && !acao.cd) acao.cd = String(cdSugerida(criacaoAberta, acao));
  if (['uso', 'k', 'sv'].includes(chave)) desenhaEditorDeCriacao();
  atualizaLeituras();
});
Object.assign(act, {
  acaochip(botao) {
    const { acao } = acaoDoCaminho(botao.dataset.p);
    const chave = botao.dataset.p.split('.')[2];
    const antes = separaPorVirgula(acao[chave]);
    const valor = botao.dataset.v;
    acao[chave] = (antes.includes(valor) ? antes.filter(x => x !== valor) : [...antes, valor]).join(',');
    if (acao.dur === undefined) acao.dur = 'fimAlvo';
    if (valor === 'agarrado' && !acao.fuga) acao.fuga = String(cdSugerida(criacaoAberta, acao));
    desenhaEditorDeCriacao();
    const mesmo = $(`#modalroot [data-a=acaochip][data-p="${botao.dataset.p}"][data-v="${valor}"]`);
    if (mesmo) mesmo.focus({ preventScroll: true });
  },
  acaocampos(botao) {
    carregaMesa().then(() => {
      const { grupo, i, acao } = acaoDoCaminho(botao.dataset.p);
      criacaoAberta[grupo][i] = textoViraCampos(acao, grupo);
      desenhaEditorDeCriacao();
    });
  },
  acaotexto(botao) {
    const { grupo, i, acao } = acaoDoCaminho(botao.dataset.p);
    const { k, t0, nt, ...resto } = acao;
    criacaoAberta[grupo][i] = { ...resto, t: t0 };
    desenhaEditorDeCriacao();
  },
  magstexto() {
    const lidas = monstroMagias(criacaoAberta);
    if (!lidas) return;
    criacaoAberta.mags = lidas.L.map(magia => ({
      n: magia.n,
      u: magia.max ? String(Math.min(3, magia.max)) : '',
      lv: magia.lv > magia.nv ? String(magia.lv) : ''
    }));
    criacaoAberta.magCd = lidas.cd ? String(lidas.cd) : '';
    const daLista = acao => /conjura/i.test(acao.n || '') && /à vontade|\/\s*dia/i.test(acao.t || '');
    ['ac', 'tr'].forEach(grupo => (criacaoAberta[grupo] = criacaoAberta[grupo].filter(acao => !daLista(acao))));
    desenhaEditorDeCriacao();
  }
});
