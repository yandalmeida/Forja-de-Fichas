/* ================= FICHA DE CYBERPUNK: barra lateral e cartões que recolhem =================
   Mesmo desenho da ficha de D&D: no computador largo, a coluna da esquerda mostra o tempo todo PV, iniciativa, evasão,
   MOV, armadura, os 10 atributos (toque para rolar) e os recursos (Sorte, Humanidade, Habilidade do Papel, PM).
   Em telas menores ela abre num quadro pelo botão "Resumo". Os cartões das abas recolhem tocando no título,
   e a escolha fica guardada no aparelho (chave própria, para não misturar com os cartões do D&D). */

/* estado de ferimento: [classe, nome, efeito] */
function cpEstadoVida(calculo) {
  if (calculo.ferido === 'mortal') return ['mortal', 'Mortalmente ferido', '−4 em tudo e −6 em MOV. Role a Resistência à Morte no começo de cada turno.'];
  if (calculo.ferido === 'grave') return ['grave', 'Gravemente ferido', '−2 em todas as ações.'];
  if (calculo.ferido === 'leve') return ['leve', 'Ferido', 'Sem penalidade até ficar gravemente ferido.'];
  return ['ok', 'Em pé', 'Sem penalidade de ferimento.'];
}

/* valor base de uma perícia (atributo + nível + modificadores de ferimento) */
function cpBasePericia(ficha, calculo, chave) {
  const pericia = cpPerDe(chave);
  return pericia ? calculo.at[pericia[3]] + (+ficha.cp.per[chave] || 0) + calculo.mod : 0;
}

function cpLadoPvHTML(ficha, calculo) {
  const atual = +ficha.pv.atual;
  const maximo = calculo.pv;
  const porcento = Math.max(0, Math.min(100, maximo ? (atual / maximo) * 100 : 0));
  const [classe, nome] = cpEstadoVida(calculo);
  const protecao = parte => {
    const armadura = ficha.cp.armad[parte];
    return armadura && armadura.k ? armadura.pbAt : 0;
  };
  const editar = RO
    ? ''
    : `<div class="fl-hp cplv-hp">
      <input class="fl-v" type="number" inputmode="numeric" min="0" placeholder="Valor" aria-label="Valor` +
      ` de dano ou cura">
      <select class="cplv-l" aria-label="Onde acertou">
        <option value="corpo">Corpo (PB ${protecao('corpo')})</option>
` +
      `        <option value="cabeca">Cabeça (PB ${protecao('cabeca')}, ×2)</option>
        <option value="direto">Direto nos PV</option>
` +
      `      </select>
      <button class="btn sm" data-a="cpLadoPv" data-v="d" style="color:var(--acc)">Dano</button>
      <button class="btn` +
      ` sm" data-a="cpLadoPv" data-v="c" style="color:var(--sup)">Cura</button>
      <button class="btn sm" data-a="cpMorte" title="Resistência` +
      ` à Morte (${calculo.rm})">💀 ${calculo.rm}</button>
    </div>`;
  return (
    `<div class="fl-b fl-pv cplv-pv cp-${classe}">
    <div class="row" style="justify-content:space-between;align-items:baseline">` +
    `<small>Pontos de Vida</small><span class="cpest">${nome}</span></div>
    <b class="fl-pvn">${atual}<span>/${maximo}</span>` +
    `</b>
    <div class="cphpbar" style="--gf:${maximo ? (calculo.gf / maximo) * 100 : 50}%"><i style="width:${porcento}%">` +
    `</i></div>
    <small class="cplv-gf">Gravemente ferido em ${calculo.gf}</small>
    ${editar}
  </div>`
  );
}

function cpLadoNumerosHTML(ficha, calculo) {
  const protecao = parte => {
    const armadura = ficha.cp.armad[parte];
    return armadura && armadura.k ? armadura.pbAt : 0;
  };
  const bonusIniciativa = cpIniBonus(ficha) + (ficha.cp.papel === 'solo' ? ficha.cp.sol.ini || 0 : 0);
  return (
    `<div class="fl-st cplv-st">
    <button data-a="cpIni" title="Rolar iniciativa"><small>Inic.</small><b>${calculo.at.ref + bonusIniciativa}</b>` +
    `</button>
    <button data-a="cpRola" data-k="evasao" title="Rolar Evasão"><small>Evasão</small><b>${cpBasePericia(ficha, calculo, 'evasao')}</b>` +
    `</button>
    <div title="Metros por turno: MOV × 2"><small>MOV</small><b>${calculo.at.mov}</b></div>
    <div title="Proteção da armadura` +
    ` da cabeça"><small>PB cabeça</small><b>${protecao('cabeca')}</b></div>
    <div title="Proteção da armadura do corpo">` +
    `<small>PB corpo</small><b>${protecao('corpo')}</b></div>
    <div title="Humanidade atual / máxima (EMP × 10)">` +
    `<small>Humanidade</small><b>${calculo.hum}</b></div>
  </div>`
  );
}

function cpLadoAtributosHTML(ficha, calculo) {
  const botoes = window.CPR.AT.map(([chave, sigla, nome]) => {
    const efetivo = calculo.at[chave];
    const mudou = efetivo !== ficha.cp.at[chave];
    return (
      `<button class="cplv-at${mudou ? ' mud' : ''}" data-a="cpRola" data-k="@${chave}" aria-label="Rolar ${esc(nome)}" title="${esc(nome)}">
` + `      <span>${sigla}</span><b>${efetivo}</b></button>`
    );
  }).join('');
  return `<div class="fl-b"><h4>Atributos <small>toque para rolar</small></h4><div class="cplv-ats">${botoes}</div></div>`;
}

function cpLadoRecursosHTML(ficha, calculo) {
  const dados = ficha.cp;
  const papel = window.CPR.PAPEIS[dados.papel];
  const sorte = dados.at.sor - dados.sorUsada;
  const linhaSorte =
    `<div class="fl-rs"><span>Sorte</span><span class="fl-n">
      ${RO ? '' : `<button data-a="cpSor" data-v="1" aria-label="Gastar 1 de Sorte">−</button>`}<b>${sorte}<i>/${dados.at.sor}</i>` +
    `</b>
      ${RO ? '' : `<button data-a="cpSor" data-v="0" aria-label="Repor a Sorte" title="Repor no começo da sessão">↺</button>`}</span>` +
    `</div>`;
  const linhaPapel = papel
    ? `<div class="fl-rs"><span title="${esc(papel.habTx)}">${esc(papel.hab)}</span>
      <button class="btn sm" data-a="cpRola" data-k="@hab"` + ` aria-label="Rolar ${esc(papel.hab)}">🎲 ${dados.hab}</button></div>`
    : '';
  return (
    `<div class="fl-b"><h4>Recursos</h4>${linhaSorte}${linhaPapel}
    <div class="fl-rs"><span>Pontos de Melhoria</span>` +
    `<b>${dados.pm}</b></div>
    <div class="fl-rs"><span>Dinheiro</span><b>${dados.eb} eb</b></div>
  </div>`
  );
}

function cpLadoHTML(ficha, calculo) {
  return (
    `<aside class="flado cplado" aria-label="Resumo de ${esc(ficha.nome || '')}">
    ${cpLadoPvHTML(ficha, calculo)}` +
    `${cpLadoEfeitosHTML(ficha)}${cpLadoNumerosHTML(ficha, calculo)}${cpLadoAtributosHTML(ficha, calculo)}` +
    `${cpLadoRecursosHTML(ficha, calculo)}
` +
    `  </aside>`
  );
}

/* efeitos que passam (Liche, Scorpion, fogo do Hellhound): aparecem no topo da barra com o tempo que falta */
function cpLadoEfeitosHTML(ficha) {
  const ativos = (ficha.cp.efx || []).filter(e => !e.ate || e.ate > Date.now());
  if (!ativos.length) return '';
  const NOMES = { int: 'INT', ref: 'REF', des: 'DES', mov: 'MOV' };
  const linhas = ativos
    .map((efeito, i) => {
      const mudancas = Object.entries(efeito.at || {})
        .map(([k, v]) => `${NOMES[k] || k} ${v}`)
        .join(', ');
      const tempo = efeito.ate ? ` · ${Math.max(1, Math.round((efeito.ate - Date.now()) / 60000))} min` : '';
      const texto = efeito.fogo ? '🔥 Pegando fogo: 2 de dano por turno' : `${esc(efeito.n)}: ${mudancas}${tempo}`;
      const tirar = RO ? '' : `<button class="x" data-a="cpEfeitoTira" data-i="${i}" aria-label="Tirar o efeito ${esc(efeito.n)}">✕</button>`;
      return `<div class="cpefx">${texto}${tirar}</div>`;
    })
    .join('');
  return `<div class="card cpefxs" aria-label="Efeitos em curso">${linhas}</div>`;
}
Object.assign(act, {
  cpEfeitoTira(botao) {
    const ficha = F();
    if (!ficha || !ehCpr(ficha) || RO) return;
    const ativos = (ficha.cp.efx || []).filter(e => !e.ate || e.ate > Date.now());
    ativos.splice(+botao.dataset.i, 1);
    ficha.cp.efx = ativos;
    cpSalva(ficha);
  }
});

/* perícias em 2 colunas quando a barra lateral ocupa a esquerda (ou em tela média); 3 só quando sobra largura */
function cpColunasDePericia() {
  /* no painel da ficha ao lado do mapa (estreito), uma coluna só */
  if (typeof FR !== 'undefined' && FR.ab && view === 'sessao' && $('#fichaRapB')) return 1;
  const comBarra = matchMedia('(min-width:1180px)').matches;
  const media = matchMedia('(max-width:1000px)').matches;
  return comBarra || media ? 2 : 3;
}

/* ---------- cartões que recolhem ---------- */
const CP_CARTOES_FECHADOS = (() => {
  try {
    return new Set(JSON.parse(localStorage.getItem('forja.cpCardMin') || '[]'));
  } catch (erro) {
    return new Set();
  }
})();
function cpChaveCartao(cartao) {
  const titulo = cartao.querySelector(':scope>h3');
  if (!titulo) return '';
  const texto = ((titulo.childNodes[0] && titulo.childNodes[0].textContent) || titulo.textContent).trim();
  return cpTab + '|' + texto.slice(0, 40);
}
function cpCartoesRecolhem(raiz) {
  if (!raiz) return;
  raiz.querySelectorAll('.cpmain .card').forEach(cartao => {
    const chave = cpChaveCartao(cartao);
    if (!chave) return;
    cartao.classList.add('cprcl');
    cartao.classList.toggle('min', CP_CARTOES_FECHADOS.has(chave));
    const titulo = cartao.querySelector(':scope>h3');
    titulo.setAttribute('role', 'button');
    titulo.setAttribute('tabindex', '0');
    titulo.setAttribute('aria-expanded', String(!CP_CARTOES_FECHADOS.has(chave)));
  });
}
function cpAlternaCartao(titulo) {
  const cartao = titulo.parentElement;
  const chave = cpChaveCartao(cartao);
  if (!chave) return;
  if (CP_CARTOES_FECHADOS.has(chave)) CP_CARTOES_FECHADOS.delete(chave);
  else CP_CARTOES_FECHADOS.add(chave);
  try {
    localStorage.setItem('forja.cpCardMin', JSON.stringify([...CP_CARTOES_FECHADOS]));
  } catch (erro) {
    /* aparelho sem espaço: só não guarda */
  }
  cartao.classList.toggle('min', CP_CARTOES_FECHADOS.has(chave));
  titulo.setAttribute('aria-expanded', String(!CP_CARTOES_FECHADOS.has(chave)));
}
document.addEventListener('click', evento => {
  const titulo = evento.target.closest && evento.target.closest('#v-ficha .card.cprcl>h3');
  if (!titulo || evento.target.closest('button,a,input,select,label')) return;
  cpAlternaCartao(titulo);
});
document.addEventListener('keydown', evento => {
  if (evento.key !== 'Enter' && evento.key !== ' ') return;
  const titulo = evento.target.closest && evento.target.closest('#v-ficha .card.cprcl>h3');
  if (!titulo || evento.target !== titulo) return;
  evento.preventDefault();
  cpAlternaCartao(titulo);
});

/* depois de desenhar a ficha: recolhe cartões e atualiza o Resumo aberto num quadro */
function cpDepoisDeDesenhar(raiz, ficha, calculo) {
  cpCartoesRecolhem(raiz);
  const noQuadro = $('#modalroot .cplado');
  if (noQuadro) noQuadro.outerHTML = cpLadoHTML(ficha, calculo);
}

/* dano recebido pela barra lateral ou pela aba Combate: tira a PB do local (metade contra arma branca),
   desgasta a armadura em 1 se passou dano e dobra o que passou na cabeça */
function cpAplicaDano(ficha, valor, local, armaBranca) {
  let passou = valor;
  let texto = valor + ' direto nos PV';
  if (local !== 'direto') {
    const armadura = ficha.cp.armad[local];
    const temArmadura = !!(armadura && armadura.k);
    const protecaoCheia = temArmadura ? armadura.pbAt : 0;
    const protecao = armaBranca ? Math.ceil(protecaoCheia / 2) : protecaoCheia;
    passou = Math.max(0, valor - protecao);
    const desgasta = passou > 0 && temArmadura && armadura.pbAt > 0;
    if (desgasta) armadura.pbAt--;
    if (local === 'cabeca') passou *= 2;
    texto =
      valor +
      ' contra PB ' +
      protecao +
      (armaBranca ? ' (metade, arma branca)' : '') +
      (local === 'cabeca' ? ' na cabeça, ×2' : '') +
      (desgasta ? '; a armadura perde 1' : '');
  }
  ficha.pv.atual = Math.max(-99, (+ficha.pv.atual || 0) - passou);
  cpSalva(ficha);
  show({ label: 'Dano recebido', total: '−' + passou, det: esc(texto) });
}

Object.assign(act, {
  cpLadoPv(botao) {
    if (RO) return;
    const lado = botao.closest('.cplado');
    const valor = Math.max(0, +((lado && lado.querySelector('.fl-v')) || {}).value || 0);
    if (!valor) return;
    const ficha = F();
    if (botao.dataset.v === 'c') {
      ficha.pv.atual = Math.min(cpCalc(ficha).pv, (+ficha.pv.atual || 0) + valor);
      cpSalva(ficha);
      return;
    }
    cpAplicaDano(ficha, valor, (lado.querySelector('.cplv-l') || {}).value || 'corpo', false);
  },
  cpLadoAbre() {
    const ficha = F();
    if (!ficha || !ehCpr(ficha)) return;
    modal(cpLadoHTML(ficha, cpCalc(ficha)));
  }
});
