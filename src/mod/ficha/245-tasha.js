/* ================= CALDEIRÃO DE TASHA: o que os botões de 40-ficha/245 fazem ================= */

/* ---- Inspiração Infalível (Eloquência 6º): o dado marcado com bif volta se o teste ainda falhou ----
   marcaDaInspiracao entra no efeito dado pelo bardo (act.bidar, 901); ofereceODadoDeVolta vem depois de somar (act.biusa, mod/nucleo/900) */
const marcaDaInspiracao = ficha => (deSuplemento('bardo', 'eloquencia', 6)(ficha) ? { bif: 1 } : {});
let dadoInfalivel = null;
function ofereceODadoDeVolta(token, efeito) {
  if (!efeito.bif) return;
  dadoInfalivel = { token: token.id, efeito };
  abreJanela(
    `<h3>✨ Inspiração Infalível</h3><p>Se mesmo com o dado o teste falhou, ele continua com você.</p>` +
      `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="fechamodal">Deu certo</button>` +
      `<button class="btn pri" data-a="dadodevolta">Falhou: ficar com o dado</button></div>`
  );
}
Object.assign(act, {
  dadodevolta() {
    fechaJanela();
    if (!dadoInfalivel) return;
    const { id: _, n: nome, r: rodadas, cond = [], ...resto } = dadoInfalivel.efeito;
    pedeCondicoes([dadoInfalivel.token], cond, nome, { ...resto, ...(rodadas ? { n: rodadas } : {}) });
    dadoInfalivel = null;
  },
  desejalista({ dataset }) {
    mostraMagiasDoDesejo(+dataset.v);
  },
  desejafaz() {
    const escolhida = ($('#desejo-magia') || {}).value;
    fechaJanela();
    if (escolhida) conjuraODesejo(escolhida);
  }
});

/* ---- Desejo Limitado (Gênio 14º): círculo, depois a magia ---- */
const CIRCULOS_DO_DESEJO = [1, 2, 3, 4, 5, 6];
const magiasDoDesejo = circulo =>
  Object.values(MAGIAS_DND.porNome)
    .filter((magia, i, todas) => +magia.nv === circulo && todas.indexOf(magia) === i && tipoDeAcaoDaMagia(magia) === 'ac')
    .sort((a, b) => a.n.localeCompare(b.n, 'pt'));
function mostraMagiasDoDesejo(circulo) {
  const circulos = CIRCULOS_DO_DESEJO.map(
    nivel => `<button class="chip${nivel === circulo ? ' on' : ''}" data-a="desejalista" data-v="${nivel}">${nivel}º</button>`
  ).join('');
  const opcoes = magiasDoDesejo(circulo).map(({ n: nome }) => `<option value="${esc(nome)}">${esc(nome)}</option>`);
  abreJanela(
    `<h3>✨ Desejo Limitado</h3><p>Qualquer magia de até 6º círculo e tempo 1 ação, sem espaço nem componentes.</p>` +
      `<div class="chips">${circulos}</div><label for="desejo-magia">Magia</label><select id="desejo-magia">${opcoes.join('')}</select>` +
      `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="desejafaz">Conjurar</button></div>`
  );
}
const DO_DESEJO = 'Desejo Limitado';
function conjuraODesejo(nome) {
  const ficha = fichaAberta();
  const recurso = recursoPorNome(ficha, [DO_DESEJO]);
  if (!recurso || usosQueSobram(ficha, recurso) < 1) return mostraAviso(DO_DESEJO + ': já usado. Volta depois de 1d4 descansos longos.');
  const magia = MAGIAS_DND.porNome[nome.toLowerCase()];
  const jaTem = ({ nome: outra }) => nomeSimples(outra) === nomeSimples(nome);
  gastaRecurso(recurso.id);
  mudaFicha(dados => {
    // a do desejo anterior sai da lista
    dados.magias = (dados.magias || []).filter(outra => outra.tag !== DO_DESEJO);
    if (!dados.magias.some(jaTem)) dados.magias.push({ nome: magia.n, nv: +magia.nv, dano: '', prep: true, ab: 'car', tag: DO_DESEJO });
  });
  // com a ação já escolhida, conjurar segue o caminho de qualquer magia (alvo, área, salvaguarda)
  const eu = SESSAO && tokenDaFichaAberta();
  const conjura = gasto => {
    if (gasto && eu) gastaAcao(gasto, eu);
    conjuraMagia(fichaAberta().magias.findIndex(jaTem), 'free', +magia.nv);
  };
  if (eu && economiaLigada(eu)) pedeAcao('ac', conjura, { src: eu, nome: DO_DESEJO });
  else conjura(null);
}

/* ---- Encarnação da Lei (Ordem 6º): o próximo encantamento com espaço sai como ação bônus (tempoDaSubclasse, mod/ficha/243) ---- */
const leiServe = (ficha, magia) => !!ficha.leiPronta && +magia.nv >= 1 && /^enc/i.test(magia.esc || '');
function gastaALei(ficha, magia) {
  if (leiServe(ficha, magiaDoCatalogo(ficha, magia.nome) || {})) delete ficha.leiPronta; // pagaMagia, mod/ficha/161: muda a ficha recebida
}

/* ---- Vínculo Protetor e Dispersão do Enxame ---- */
function sofreNoLugar(clerigo, protegido, valor, tipo) {
  aplicaDanoDe(null, clerigo.id, valor, tipo || '', 'Vínculo Protetor');
  if (podeMexerNoToken(clerigo)) comecaTeleporte(clerigo, metrosEntre(clerigo, protegido) + 1.5, 'Vínculo Protetor');
}
function dispersaOEnxame() {
  const eu = SESSAO && meuTokenNaCena();
  if (eu) comecaTeleporte(eu, 9, 'Dispersão do Enxame');
}

const ENXAME = 'Enxame Reunido';
const usaOEnxame = ({ eu }) => situacaoMarca(eu, 'enxame');
const enxameLivre = ({ eu }) => (iniciativaLigada() && situacaoUsou(eu, 'enxame') ? 'o enxame já agiu neste turno.' : '');
const enxameForte = ficha => nivelNaClasse(ficha, 'patrulheiro') >= 11;
/* tipos de dano das outras magias de mago da ficha */
const tiposDoGrimorio = ficha => [...new Set((ficha.magias || []).flatMap(({ nome }) => tiposDe((magiaDoCatalogo(ficha, nome) || {}).tipo || '')))].sort();
const magiasDoEscriba = ficha =>
  (ficha.magias || []).filter(magia => {
    const doLivro = magiaDoCatalogo(ficha, magia.nome);
    return magia.tag !== DO_ESCRIBA && doLivro && [1, 2].includes(+doLivro.nv) && tipoDeAcaoDaMagia(doLivro) === 'ac';
  });
const DO_ESCRIBA = 'Mestre Escriba';

Object.assign(PASSOS_DOS_LIVROS, {
  leiencarnada: {
    faz: () =>
      mudaFicha(ficha => {
        ficha.leiPronta = 1;
      })
  },
  enxamemove: {
    mesa: true,
    impede: situacao => enxameLivre(situacao) || umMarcado(180)(situacao),
    faz(situacao) {
      const { eu, ficha } = situacao;
      usaOEnxame(situacao);
      const cond = enxameForte(ficha) ? ['caido'] : [];
      testeDe(situacao, [umInimigoPerto(eu, 180)], 'sab', { at: 'for', nome: ENXAME, cond, ef: empurraoDe(eu, 4.5) });
    }
  },
  enxameleva: {
    mesa: true,
    impede: enxameLivre,
    faz(situacao) {
      const { eu, ficha } = situacao;
      usaOEnxame(situacao);
      if (enxameForte(ficha)) pedeCondicoes([eu.id], [], 'Enxame Poderoso', { ...ateMeuProximoTurno(eu), ca: 2, nt: 'meia cobertura' });
      comecaTeleporte(eu, 1.5, ENXAME); // não gasta deslocamento nem provoca ataques
    }
  },
  guardaamuleto: {
    eco: 're',
    impede: ({ ficha, contas }) => ((+ficha.amuletos || 0) < contas.pb ? '' : 'você já tem amuletos iguais à sua proficiência.'),
    faz: () =>
      mudaFicha(ficha => {
        ficha.amuletos = (+ficha.amuletos || 0) + 1;
      })
  },
  quebraamuleto: {
    escolhas: () => [
      ['lamento', 'Lamentos do Túmulo sem gastar uso'],
      ['pergunta', 'Uma pergunta ao espírito (ação)']
    ],
    eco: ({ escolha }) => (escolha === 'pergunta' ? 'ac' : ''),
    faz({ ficha, escolha }) {
      const lamentos = escolha === 'lamento' && recursoPorNome(ficha, ['Lamentos do Túmulo']);
      mudaFicha(dados => {
        dados.amuletos = Math.max(0, (+dados.amuletos || 0) - 1);
        // devolve o uso antes: o Lamento que vem a seguir sai de graça
        if (lamentos) dados.res = { ...(dados.res || {}), [lamentos.id]: (+(dados.res || {})[lamentos.id] || 0) - 1 };
      });
      mostraAviso(lamentos ? '💀 Amuleto quebrado: use os Lamentos do Túmulo agora, este não conta.' : '💀 Amuleto quebrado: faça uma pergunta ao espírito.');
    }
  },
  grimoriodesp: {
    mesa: true,
    impede: ({ ficha }) => (tiposDoGrimorio(ficha).length > 1 ? '' : 'precisa de magias com tipos de dano diferentes na lista.'),
    escolhas: ({ ficha }) => tiposDoGrimorio(ficha).map(tipo => [tipo, tipo]),
    faz: ({ eu, escolha }) => armaConversao(eu, { tipo: escolha, comEspaco: 1 }, 'Grimório Desperto')
  },
  mestreescriba: {
    impede: ({ ficha }) => (magiasDoEscriba(ficha).length ? '' : 'precisa de uma magia de 1º ou 2º círculo, de tempo 1 ação, na lista.'),
    escolhas: ({ ficha }) => magiasDoEscriba(ficha).map(({ nome }) => [nome, nome]),
    faz({ ficha, escolha }) {
      const { nv } = magiaDoCatalogo(ficha, escolha);
      mudaFicha(dados => {
        dados.magias = dados.magias.filter(({ tag }) => tag !== DO_ESCRIBA);
        dados.magias.push({ nome: escolha, nv: +nv + 1, dano: '', prep: true, ab: 'int', tag: DO_ESCRIBA, usos: { n: 1, u: 0, r: 'nunca' } });
      });
      mostraAviso('📜 Pergaminho de ' + escolha + ', como de ' + (+nv + 1) + 'º círculo, na lista de magias.');
    }
  },
  puxaguardiao: {
    eco: 're',
    mesa: true,
    impede: umMarcado(9),
    faz: situacao =>
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'int', { at: 'for', nome: 'Puxão do Guardião', cond: [], ef: empurraoDe(situacao.eu, -7.5) })
  },
  brilhoarm: {
    mesa: true,
    impede: umMarcado(90),
    faz({ eu }) {
      const alvo = umInimigoPerto(eu, 90);
      pedeCondicoes([alvo.id], [], 'Lançador de Raios', { ...ateMeuProximoTurno(eu), dsrc: 1, nt: 'brilha: desvantagem para atacar quem o acertou' });
      pedeCondicoes([alvo.id], [], 'Brilho do Lançador', { ...ateMeuProximoTurno(eu), vx: 1, uma: 1 });
      pedeCondicoes([alvo.id], [], 'Choque do Lançador', { ...ateMeuProximoTurno(eu), hxq: '1d6', hxt: 'elétrico', hxu: 1 });
    }
  }
});
/* o desejo tem janela própria: o recurso só sai ao conjurar */
PASSOS_DOS_LIVROS.desejolimit = { custo: () => 0, faz: () => mostraMagiasDoDesejo(6) };

/* descanso longo (act.longo, mod/ficha/900): muda a ficha recebida */
function descansoDeTasha(ficha) {
  delete ficha.leiPronta;
  ficha.magias = (ficha.magias || []).filter(({ tag }) => tag !== DO_ESCRIBA && tag !== DO_DESEJO);
}

/* exported marcaDaInspiracao, ofereceODadoDeVolta, leiServe, gastaALei, sofreNoLugar, dispersaOEnxame, descansoDeTasha */

/* Gigante Rúnico (Cavaleiro Rúnico, 18º): Enorme com o Poder Gigante, + 1,5 m corpo a corpo (alcanceDoGolpe, mod/ficha/221) */
const alcanceDoGigante = (ficha, alcance) =>
  alcance.t === 'cac' && (ficha.dmgX || {}).gigante && deSuplemento('guerreiro', 'runico', 18)(ficha) ? { ...alcance, n: alcance.n + 1.5 } : alcance;
