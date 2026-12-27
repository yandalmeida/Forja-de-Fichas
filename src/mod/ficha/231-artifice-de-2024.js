/* ---------- Artífice de 2024: criar, ajustar e desfazer itens, e os botões da classe ----------
   As contas, o cartão dos planos e os botões estão em app/40-ficha/231. */
const nomeDoItemDoPlano = chave => (TALENTOS_E_ITENS.I[chave] || {}).n || '';

/* ---- aprender planos: a janela com busca ---- */
let buscaDePlano = '';
function linhasDosPlanosHTML(ficha) {
  const tem = ficha.planosArt || [],
    busca = tiraAcentos(buscaDePlano.toLowerCase());
  // a vaga a mais do Armeiro Aprimorado é só para armadura
  const soArmadura = armeiroAprimorado(ficha) && tem.length === planosConhecidos(ficha) - 1 && !tem.some(planoDeArmadura);
  const serve = chave => {
    if (tem.includes(chave) || (soArmadura && !planoDeArmadura(chave))) return false;
    return !busca || tiraAcentos((nomeDoItemDoPlano(chave) + ' ' + nomeEmIngles('item', chave)).toLowerCase()).includes(busca);
  };
  const achados = planosPossiveis(ficha).filter(serve);
  const linhas = achados.slice(0, 80).map(chave => {
    const item = TALENTOS_E_ITENS.I[chave];
    const ingles = nomeEmIngles('item', chave).split(' / ')[0];
    return (
      `<button class="card" data-a="planoaprende" data-v="${esc(chave)}" style="text-align:left;padding:10px"><b>${esc(item.n)}</b> ` +
      `<span class="mute" style="font-size:13px">${esc([raridadeDoItem(chave), item.sint ? 'sintonização' : '', ingles].filter(Boolean).join(' · '))}</span>` +
      `<br><small class="mute">${esc(item.r || '')}</small></button>`
    );
  });
  const sobra = achados.length > 80 ? `<p class="mute">Mais ${achados.length - 80}: procure pelo nome.</p>` : '';
  return (
    (soArmadura ? '<p class="mute">Este plano, do Armeiro Aprimorado, precisa ser de armadura.</p>' : '') +
    (linhas.join('') || '<p class="mute">Nada com esse nome.</p>') +
    sobra
  );
}
function abreEscolhaDePlano() {
  buscaDePlano = '';
  abreJanela(
    `<h3>Aprender plano</h3><input id="planoq" type="search" placeholder="Buscar item (português ou inglês)" aria-label="Buscar item">` +
      `<div id="planolista" class="grid" style="gap:8px;margin-top:10px">${linhasDosPlanosHTML(fichaAberta())}</div>`
  );
}
document.addEventListener('input', evento => {
  if (evento.target.id !== 'planoq') return;
  buscaDePlano = evento.target.value;
  $('#planolista').innerHTML = linhasDosPlanosHTML(fichaAberta());
});

/* ---- criar e desfazer ---- */
function desfazItemCriado(ficha, id) {
  ['itens', 'armas', 'defesa'].forEach(onde => (ficha[onde] = (ficha[onde] || []).filter(x => !(x.art && x.art.id === id))));
}
/* que base o plano pede: [[valor, nome]], ou null */
function basesDoPlano(chave) {
  const item = TALENTOS_E_ITENS.I[chave] || {};
  if (/^arm\d$/.test(chave))
    return Object.entries(ARMADURAS)
      .filter(([k, a]) => ['l', 'm', 'p'].includes(a[2]) && !/^sw/.test(k))
      .map(([k, a]) => [k, a[0]]);
  if (item.arma === undefined || item.fixa) return null;
  const pede = { m_ef_tiro_repetido: 'municao', m_ef_arma_retorno: 'arremesso' }[chave];
  return ARMAS_DND.map((arma, i) => [i, arma[0]]).filter(([, nome]) => !pede || propriedadesDaArma(nome).includes(pede));
}
/* põe na ficha o item do plano, já sintonizado se couber, e tira o mais antigo se passar do limite */
function poeItemDoPlano(ficha, chave, base) {
  const antes = new Set(tudoDaFicha(ficha));
  ganhaItemDoCatalogo(ficha, chave, base);
  const art = { k: chave, id: uid(), ts: Date.now() };
  tudoDaFicha(ficha)
    .filter(x => !antes.has(x))
    .forEach(x => {
      x.art = art;
      const pede = !!(x.sintReq || (TALENTOS_E_ITENS.I[chave] || {}).sint);
      if (pede && itensSintonizados(ficha) < limiteDeSintonia(ficha)) x.sint = true;
      if ('eq' in x) x.eq = true;
    });
  let sumiu = '';
  while (itensCriados(ficha).length > itensAoMesmoTempo(ficha)) {
    const velho = itensCriados(ficha)[0];
    sumiu = nomeDoItemDoPlano(velho.k);
    desfazItemCriado(ficha, velho.id);
  }
  return sumiu;
}
function criaDoPlano(chave, base, transmuta) {
  const ficha = fichaAberta();
  if (!ficha || !(ficha.planosArt || []).includes(chave)) return;
  if (itensCriados(ficha).some(art => art.k === chave)) return mostraAviso('Já existe um item deste plano.');
  // dois por descanso longo; o Armeiro Aprimorado cria mais um, de armadura
  const porDescanso = 2 + (armeiroAprimorado(ficha) && planoDeArmadura(chave) ? 1 : 0);
  if (!transmuta && (+ficha.artFeitos || 0) >= porDescanso) return mostraAviso('Você já criou os itens deste descanso longo.');
  const bases = base === undefined ? basesDoPlano(chave) : null;
  if (bases && bases.length)
    return abreJanela(
      `<h3>${esc(nomeDoItemDoPlano(chave))}</h3><label for="planobase">Feito em</label><select id="planobase">` +
        bases.map(([valor, nome]) => `<option value="${esc(String(valor))}">${esc(nome)}</option>`).join('') +
        `</select><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn pri" data-a="planobase" data-v="${esc(chave)}" data-t="${transmuta || ''}">Criar</button></div>`
    );
  const cria = () => {
    let sumiu = '';
    mudaFicha(f => {
      if (transmuta) {
        desfazItemCriado(f, transmuta);
        f.res = { ...(f.res || {}), transmutar: 1 };
      } else f.artFeitos = (+f.artFeitos || 0) + 1;
      sumiu = poeItemDoPlano(f, chave, base);
    });
    mostraAviso(`✦ ${nomeDoItemDoPlano(chave)} criado.${sumiu ? ' Sumiu o mais antigo: ' + sumiu + '.' : ''}`);
  };
  if (transmuta) comAcaoDoArtifice('ac', cria);
  else cria();
}

/* ---- Ajustar Item Mágico (6º) ---- */
/* as cargas de um item: as do próprio item ou os usos dos poderes dele. Devolve quantas faltam */
const cargasGastas = (ficha, item) =>
  +item.max > 0
    ? +item.max - (+item.cg || 0)
    : (item.pw || []).reduce((soma, poder) => soma + (+poder.max > 0 ? +(ficha.res || {})['ip_' + poder.id] || 0 : 0), 0);
function devolveCargas(ficha, item, quantas) {
  if (+item.max > 0) return void (item.cg = Math.min(+item.max, (+item.cg || 0) + quantas));
  (item.pw || []).forEach(poder => {
    const gastas = +(ficha.res || {})['ip_' + poder.id] || 0,
      volta = Math.min(gastas, quantas);
    if (!volta) return;
    ficha.res['ip_' + poder.id] = gastas - volta;
    quantas -= volta;
  });
}
const itemDoArt = (ficha, id) => tudoDaFicha(ficha).filter(x => x.art && x.art.id === id);
const sobraDoAjuste = (ficha, id) => {
  const recurso = recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === id);
  return recurso ? usosQueSobram(ficha, recurso) : 0;
};
function janelaDoAjuste(modo) {
  const ficha = fichaAberta(),
    contas = calcula(ficha);
  if (modo !== 'carregar' && sobraDoAjuste(ficha, modo) < 1) return mostraAviso('Já usado: volta no descanso longo.');
  const botao = (texto, dados) =>
    `<button class="btn" ${Object.entries(dados)
      .map(([k, v]) => `data-${k}="${esc(String(v))}"`)
      .join(' ')}>${esc(texto)}</button>`;
  const criados = itensCriados(ficha);
  let titulo = 'Drenar qual item?',
    botoes = criados.map(art =>
      botao(nomeDoItemDoPlano(art.k) + ' → espaço de ' + (raridadeDoItem(art.k) === 'comum' ? 1 : 2) + 'º', { a: 'planodrena', v: art.id })
    );
  if (modo === 'carregar') {
    titulo = 'Gastar qual espaço em qual item?';
    const circulos = contas.slots.map((q, i) => [i + 1, q - (+ficha.slots[i + 1] || 0)]).filter(([, livres]) => livres > 0);
    botoes = criados
      .filter(art => itemDoArt(ficha, art.id).some(item => cargasGastas(ficha, item) > 0))
      .flatMap(art => circulos.map(([circulo]) => botao(nomeDoItemDoPlano(art.k) + ' · ' + circulo + 'º', { a: 'planocarrega', v: art.id, l: circulo })));
    if (!botoes.length) return mostraAviso(circulos.length ? 'Nenhum item criado gastou cargas.' : 'Sem espaços de magia.');
  }
  if (modo === 'transmutar') {
    titulo = 'Trocar o quê pelo quê?';
    const livres = (ficha.planosArt || []).filter(chave => !criados.some(art => art.k === chave));
    botoes = criados.flatMap(art =>
      livres.map(chave => botao(nomeDoItemDoPlano(art.k) + ' → ' + nomeDoItemDoPlano(chave), { a: 'planotroca', v: art.id, k: chave }))
    );
    if (!botoes.length) return mostraAviso('Você não conhece outro plano livre.');
  }
  abreJanela(`<h3>${titulo}</h3><div style="display:grid;gap:8px">${botoes.join('')}</div>`);
}

/* Enganar a Morte (20º): gasta o item criado incomum ou raro mais antigo e fica com 20 PV (quedaDosLivros, mod/ficha/208) */
function enganaAMorte(ficha, contas) {
  if (!window.ARTIF.novo(ficha) || nivelDeArtifice(ficha) < 20) return null;
  const art = itensCriados(ficha).find(x => ['incomum', 'raro'].includes(raridadeDoItem(x.k)));
  if (!art) return null;
  desfazItemCriado(ficha, art.id);
  return { hp: Math.min(20, contas.pv), tx: 'Enganar a Morte: ' + nomeDoItemDoPlano(art.k) + ' se desfez, e você ficou com 20 PV' };
}

/* ---- botões da classe ---- */
const ferido = (ficha, contas) => (+ficha.pv.atual || 0) <= contas.pv / 2;
function mudaTamanho(tamanho) {
  mudaFicha(f => {
    if (tamanho) {
      f.artGigante = { antes: f.tokTam || 0 };
      f.tokTam = tamanho;
    } else {
      f.tokTam = f.artGigante.antes || '';
      delete f.artGigante;
    }
  });
  const ficha = fichaAberta();
  sincronizaArmasDaArmadura(ficha); // o alcance do Demolidor muda junto
  if (SESSAO) tamanhoSegueNaMesa(ficha);
  desenhaFicha();
}
Object.assign(PASSOS_DOS_LIVROS, {
  funileiro: {
    eco: 'ac',
    escolhas: () => window.ARTIF.MIUDEZAS.filter(chave => TALENTOS_E_ITENS.I[chave]).map(chave => [chave, TALENTOS_E_ITENS.I[chave].n]),
    faz({ escolha }) {
      mudaFicha(f => {
        const doCatalogo = TALENTOS_E_ITENS.I[escolha];
        f.itens.push({ k: escolha, n: doCatalogo.n + ' (Funileiro)', q: 1, kg: doCatalogo.kg || 0, eq: false, sint: false, max: 0, cg: 0, artTemp: 1 });
      });
      mostraAviso('✦ ' + TALENTOS_E_ITENS.I[escolha].n + ' na mochila até o próximo descanso longo.');
    }
  },
  erupcao: {
    mesa: true,
    impede: ({ eu }) =>
      situacaoUsou(eu, 'erupcao') ? 'só uma vez por turno.' : tokensMarcados().some(t => t.id !== eu.id) ? '' : 'marque (🎯) quem sofreu o dano da magia.',
    faz({ eu }) {
      const alvo = tokensMarcados().find(t => t.id !== eu.id);
      const rolagem = rolaExpressao('2d8');
      situacaoMarca(eu, 'erupcao');
      aplicaDanoDe(eu.id, alvo.id, rolagem.total, 'energia', 'Erupção Alquímica');
      mostraRolagem({ label: 'Erupção Alquímica · ' + nomeVisto(alvo), total: rolagem.total, det: rolagem.det + ' de energia' });
    }
  },
  campo24: {
    eco: 'bo',
    impede: ({ ficha, contas }) => (ferido(ficha, contas) ? '' : 'só com metade dos PV ou menos.'),
    faz({ ficha }) {
      const nivel = nivelDeArtifice(ficha);
      let texto = '';
      mudaFicha(f => (texto = ganhaPvTemporario(f, nivel, 'Campo Defensivo').txt));
      mostraRolagem({ label: '🛡 Campo Defensivo', total: nivel, det: esc(texto) });
    }
  },
  gigante: {
    eco: 'bo',
    impede: ({ ficha }) => (ficha.artGigante ? 'você já está assim.' : ''),
    escolhas: ({ ficha }) =>
      nivelDeArtifice(ficha) >= 15
        ? [
            ['2', 'Grande'],
            ['3', 'Enorme']
          ]
        : [['2', 'Grande']],
    faz({ ficha, eu, escolha }) {
      if (eu && nivelDeArtifice(ficha) >= 15) pedeCondicoes([eu.id], [], 'Estatura Gigante', { src: eu.id, tp: 'for', n: 10, q: 'ini', anc: 'src' });
      mudaTamanho(+escolha);
      mostraAviso('🛡 Estatura Gigante por 1 minuto. Para encerrar: Voltar ao tamanho normal.');
    }
  },
  desgigante: { faz: () => mudaTamanho(0) },
  vooinfiltrador: {
    eco: 'bo',
    mesa: true,
    faz({ eu, contas }) {
      const voo = 2 * (+contas.desl || 9);
      pedeCondicoes([eu.id], [], 'Voo do Infiltrador', { src: eu.id, vv: voo, n: 1, q: 'fim', anc: 'src', nt: 'voo de ' + textoEmMetros(voo) });
    }
  }
});

/* ---- Demolidor de Força (Encouraçado): empurra ou puxa até 3 m quem for menor (armaduraAcertou, 40-ficha/204) ---- */
function ofereceEmpurrao(eu, acertados) {
  const menores = acertados.map(id => MAPA.toks.get(id)).filter(alvo => alvo && (+alvo.tam || 1) < (+eu.tam || 1));
  if (!menores.length) return;
  const ids = menores.map(t => t.id).join(',');
  abreJanela(
    `<h3>Demolidor de Força</h3><p>${esc(nomesDosTokens(menores))}: menor que você.</p><div class="row" style="gap:8px;flex-wrap:wrap">` +
      `<button class="btn pri" data-a="artempurra" data-v="${esc(ids)}" data-m="3">Empurrar 3 m</button>` +
      `<button class="btn pri" data-a="artempurra" data-v="${esc(ids)}" data-m="-3">Puxar 3 m</button>` +
      `<button class="btn ghost" data-a="fechamodal">Não mover</button></div>`
  );
}

/* ---- Canhão Explosivo (Artilheiro, 9º): o canhão sofreu dano, a mesa pergunta se você detona (invocacaoVigia, mod/mesa/150) ---- */
const PV_DOS_CANHOES = new Map();
function canhaoSofreuDano(eu, ficha) {
  if (!ehArtifice(ficha, 'ef24_artilheiro', 9)) return;
  criaturasDoArtifice(ficha, 'canhao').forEach(canhao => {
    const antes = PV_DOS_CANHOES.get(canhao.id),
      agora = pvDaCriatura(canhao);
    PV_DOS_CANHOES.set(canhao.id, agora);
    if (antes === undefined || agora >= antes || antes <= 0 || metrosEntre(eu, canhao) > 18.01 || (economiaLigada(eu) && economiaDe(eu).re)) return;
    abreJanela(
      `<h3>🔥 O canhão sofreu dano</h3><p>Usar a reação para detoná-lo? Cada criatura a até 6 m faz DES e sofre 3d10 de energia, ou metade se passar.</p>` +
        `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Agora não</button>` +
        `<button class="btn pri" data-a="artdetona" data-k="${esc(canhao.id)}">Detonar</button></div>`
    );
  });
}

Object.assign(act, {
  planoabre: abreEscolhaDePlano,
  planoaprende({ dataset }) {
    fechaJanela();
    mudaFicha(f => (f.planosArt = [...new Set([...(f.planosArt || []), dataset.v])]));
  },
  planotira({ dataset }) {
    mudaFicha(f => {
      f.planosArt = (f.planosArt || []).filter(chave => chave !== dataset.v);
      itensCriados(f)
        .filter(art => art.k === dataset.v)
        .forEach(art => desfazItemCriado(f, art.id));
    });
  },
  planocria: ({ dataset }) => criaDoPlano(dataset.v),
  planobase({ dataset }) {
    const valor = $('#planobase').value;
    fechaJanela();
    criaDoPlano(dataset.v, /^\d+$/.test(valor) ? +valor : valor, dataset.t);
  },
  planodesfaz({ dataset }) {
    mudaFicha(f =>
      itensCriados(f)
        .filter(art => art.k === dataset.v)
        .forEach(art => desfazItemCriado(f, art.id))
    );
  },
  planoajusta: ({ dataset }) => janelaDoAjuste(dataset.v),
  planocarrega({ dataset }) {
    fechaJanela();
    comAcaoDoArtifice('bo', () => {
      const circulo = +dataset.l;
      mudaFicha(f => {
        f.slots[circulo] = (+f.slots[circulo] || 0) + 1;
        const item = itemDoArt(f, dataset.v).find(x => cargasGastas(f, x) > 0);
        if (item) devolveCargas(f, item, circulo);
      });
      mostraAviso('✦ O item recuperou até ' + circulo + (circulo > 1 ? ' cargas.' : ' carga.'));
    });
  },
  planodrena({ dataset }) {
    fechaJanela();
    comAcaoDoArtifice('bo', () => {
      const art = itensCriados(fichaAberta()).find(x => x.id === dataset.v);
      if (!art) return;
      const circulo = raridadeDoItem(art.k) === 'comum' ? 1 : 2;
      mudaFicha(f => {
        desfazItemCriado(f, art.id);
        f.res = { ...(f.res || {}), drenar: 1 };
        f.slots[circulo] = (+f.slots[circulo] || 0) - 1; // abaixo de zero = espaço a mais, até o descanso longo
      });
      mostraAviso('✦ ' + nomeDoItemDoPlano(art.k) + ' virou um espaço de ' + circulo + 'º círculo.');
    });
  },
  planotroca({ dataset }) {
    fechaJanela();
    criaDoPlano(dataset.k, undefined, dataset.v);
  },
  artempurra({ dataset }) {
    fechaJanela();
    const eu = tokenDaFichaAberta();
    if (eu) pedeCondicoes(dataset.v.split(','), [], 'Demolidor de Força', { src: eu.id, emp: 1, mt: +dataset.m });
  }
});

const planoDeArmadura = chave => /^arm\d$|^m_arm_/.test(chave) || /^(armadura|cota|couro)/i.test((TALENTOS_E_ITENS.I[chave] || {}).n || '');
/* o que não é "item maravilhoso": armas, armaduras, escudos, anéis, varinhas, bastões, cajados, poções e pergaminhos */
const NAO_E_MARAVILHOSO = /^(anel|varinha|cajado|bastão|poção|óleo|elixir|filtro|pergaminho|munição|flecha|virote|armadura|cota|couro|placas|escudo|arma) ?/i;
const ehMaravilhoso = item => item.arma === undefined && item.escudo === undefined && !item.uso && !NAO_E_MARAVILHOSO.test(item.n);
/* os planos que a ficha pode aprender: a lista do nível e os abertos, pela raridade */
function planosPossiveis(ficha) {
  const nivel = nivelDeArtifice(ficha);
  const daLista = Object.entries(window.ARTIF.PLANOS).flatMap(([minimo, chaves]) => (nivel >= +minimo ? chaves : []));
  const aberto = (chave, item) => {
    if (
      item.cat !== 'Mágico' ||
      item.oculto ||
      ehPacoteSw(item.pk) ||
      !(item.pk === 'dmg' || pacoteLiberado(ficha, item, true)) ||
      /maldi[çt]/i.test(item.r || '')
    )
      return false;
    if (item.rar === 'comum') return !item.uso && !/^(poção|pergaminho)/i.test(item.n);
    return ehMaravilhoso(item) && ((item.rar === 'incomum' && nivel >= 10) || (item.rar === 'raro' && nivel >= 14));
  };
  const abertos = nivel >= 2 ? Object.keys(TALENTOS_E_ITENS.I).filter(chave => aberto(chave, TALENTOS_E_ITENS.I[chave])) : [];
  return [...new Set([...daLista, ...abertos])].filter(chave => TALENTOS_E_ITENS.I[chave]);
}
