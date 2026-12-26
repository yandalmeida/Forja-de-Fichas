/* ---------- Criar chefe (Oficina) ----------
   Parte de um monstro pronto (do bestiário ou seu) e soma o que um chefe precisa para enfrentar um grupo sozinho: mais vida dividida em fases,
   ações lendárias, Resistência Lendária e covil, no tema escolhido. O resultado abre no editor de monstro, onde tudo pode ser mudado.
   Os números são sugestão do site, tirados do nível de desafio; não vêm de livro nenhum. O formato das fases está em 50-oficina/085. */

/* tema: [nome, tipo de dano, salvaguarda da explosão, nome da explosão, o que faz a mais, nomes das fases, falas, covil] */
const TEMAS_DE_CHEFE = {
  fogo: {
    n: 'Fogo',
    td: 'Fogo',
    sv: 'des',
    golpe: ['Explosão de Chamas', ''],
    fases: ['Corpo em Chamas', 'Coração do Vulcão'],
    falas: ['O calor racha o chão em volta.', 'Tudo o que toca vira brasa.'],
    covil: ['Gêiser de lava', 'Fumaça sufocante: até a próxima iniciativa 20, um círculo de 6 m de raio fica Totalmente Obscurecido.']
  },
  gelo: {
    n: 'Gelo',
    td: 'Frio',
    sv: 'con',
    golpe: ['Nevasca', ', e o Deslocamento do alvo cai 3 m até o fim do próximo turno dele'],
    fases: ['Armadura de Gelo', 'Inverno Eterno'],
    falas: ['O ar congela a cada respiração.', 'O silêncio da neve cobre o campo.'],
    covil: ['Lanças de gelo', 'Chão congelado: até a próxima iniciativa 20, um círculo de 6 m de raio é Terreno Difícil.']
  },
  raio: {
    n: 'Tempestade',
    td: 'Elétrico',
    sv: 'des',
    golpe: ['Descarga', ', e o alvo não pode usar Reações até o fim do próximo turno dele'],
    fases: ['Olho da Tempestade', 'Fúria dos Céus'],
    falas: ['Faíscas correm pela pele.', 'O trovão responde a cada passo.'],
    covil: ['Raio do alto', 'Vento cortante: ataques à distância com arma têm Desvantagem até a próxima iniciativa 20.']
  },
  sombra: {
    n: 'Sombras e morte',
    td: 'Necrótico',
    sv: 'con',
    golpe: ['Onda de Trevas', ', e o alvo não pode recuperar PV até o fim do próximo turno dele'],
    fases: ['Véu da Morte', 'Fome sem Fim'],
    falas: ['As sombras se erguem do chão.', 'A luz foge do lugar.'],
    covil: ['Mãos do túmulo', 'Escuridão viva: até a próxima iniciativa 20, uma Esfera de 6 m de raio fica em Escuridão mágica.']
  },
  veneno: {
    n: 'Veneno',
    td: 'Veneno',
    sv: 'con',
    golpe: ['Nuvem Tóxica', ', e o alvo fica com a condição Envenenado até o fim do próximo turno dele'],
    fases: ['Sangue Corrosivo', 'Praga Viva'],
    falas: ['As feridas soltam um vapor verde.', 'O chão apodrece onde ele pisa.'],
    covil: ['Esporos', 'Gás rasteiro: até a próxima iniciativa 20, quem começa o turno no chão tem Desvantagem no primeiro ataque.']
  },
  mente: {
    n: 'Mente',
    td: 'Psíquico',
    sv: 'sab',
    golpe: ['Grito Mental', ', e o alvo tem Desvantagem no próximo ataque que fizer até o fim do próximo turno dele'],
    fases: ['Mente Partida', 'Pesadelo Desperto'],
    falas: ['Uma voz fala dentro da cabeça de todos.', 'A sala deixa de fazer sentido.'],
    covil: ['Lembrança cruel', 'Ilusões: até a próxima iniciativa 20, ninguém tem Vantagem em testes de Percepção.']
  },
  sagrado: {
    n: 'Luz sagrada',
    td: 'Radiante',
    sv: 'con',
    golpe: ['Clarão', ', e o alvo fica com a condição Cego até o fim do próximo turno dele'],
    fases: ['Asas de Luz', 'Julgamento Final'],
    falas: ['Uma luz dura apaga as sombras.', 'A sentença ecoa por toda parte.'],
    covil: ['Coluna de luz', 'Terra santa: até a próxima iniciativa 20, ninguém pode ficar Invisível.']
  },
  bruto: {
    n: 'Força bruta',
    td: 'Concussão',
    sv: 'for',
    golpe: ['Pisada Esmagadora', ', e o alvo fica com a condição Caído'],
    fases: ['Sangue Quente', 'Último Fôlego'],
    falas: ['A dor só o deixa mais furioso.', 'Ele luta como quem não tem amanhã.'],
    covil: ['Desabamento', 'Tremor: até a próxima iniciativa 20, o chão a até 18 m é Terreno Difícil.']
  }
};
const VIDA_DO_CHEFE = [
  [1, 'Normal'],
  [1.5, '×1,5'],
  [2, '×2'],
  [3, '×3']
];
let chefeNovo = null;

const desafioDoMonstro = monstro => ({ '1/8': 0.125, '1/4': 0.25, '1/2': 0.5 })[monstro.nd] ?? (+monstro.nd || 0);
const dadosDoChefe = monstro => Math.min(16, Math.max(2, Math.round(2 + desafioDoMonstro(monstro) * 0.6)));
const cdDoChefe = monstro => 8 + proficienciaDoDesafio(monstro.nd) + Math.max(...ATRIBUTOS.map(a => modificadorDoMonstro(monstro, a)));
/* vida de cada fase: o total dividido por igual */
const vidaPorFase = ({ base, vida, fases }) => Math.max(1, Math.round((pvDoMonstro(base) * vida) / (fases + 1)));
const mediaDosDados = quantos => Math.floor(quantos * 3.5);
const danoEscrito = (quantos, tipo) => `${mediaDosDados(quantos)} (${quantos}d6) de dano ${/^(Fogo|Frio|Veneno|Concussão)$/.test(tipo) ? 'de ' : ''}${tipo}`;

/* explosão em volta do chefe: ação lendária desde o começo; na 2ª fase, uma versão maior com recarga */
function explosaoDoTema(tema, monstro, quantos, metros, extras) {
  const cd = cdDoChefe(monstro);
  return {
    n: tema.golpe[0],
    atk: '',
    a: 'for',
    al: '',
    dano: quantos + 'd6',
    td: tema.td,
    sv: tema.sv,
    cd,
    t:
      `Salvaguarda de ${NOME_DO_ATRIBUTO[tema.sv]}: CD ${cd}, cada criatura à escolha do chefe numa Emanação de ${metros} m a partir dele. ` +
      `Falha: ${danoEscrito(quantos, tema.td)}${tema.golpe[1]}. Sucesso: Apenas metade do dano.` +
      (extras.t || ''),
    ...extras.campos
  };
}
function lendariasDoChefe(monstro, tema) {
  const ataque = (monstro.ac || []).find(acao => acao.n && ataqueDoMonstro(monstro, acao) != null);
  const simples = (n, t) => ({ n, atk: '', a: 'for', al: '', dano: '', td: '', cd: '', sv: '', t });
  return [
    ...(ataque ? [simples('Golpe Rápido', 'O chefe faz um ataque de ' + ataque.n + '.')] : []),
    simples('Reposicionar', 'O chefe anda até metade do Deslocamento dele sem provocar Ataques de Oportunidade.'),
    explosaoDoTema(tema, monstro, Math.max(2, Math.round(dadosDoChefe(monstro) / 2)), 3, {
      t: ' Falha ou Sucesso: O chefe não pode usar esta ação de novo até o início do próximo turno dele.'
    })
  ];
}
function fasesDoTema({ base, tema, fases, ...resto }) {
  const pv = String(vidaPorFase({ base, fases, ...resto }));
  return TEMAS_DE_CHEFE[tema].fases.slice(0, fases).map((n, i) => ({
    n,
    quando: 'zero',
    pv,
    fala: TEMAS_DE_CHEFE[tema].falas[i],
    res: i === 0 ? TEMAS_DE_CHEFE[tema].td : '',
    dm: i === 1 ? '1d6' : '',
    rl: '1',
    limpa: i === 1 ? '1' : ''
  }));
}
function covilDoTema(tema, monstro) {
  const quantos = Math.max(2, Math.round(dadosDoChefe(monstro) / 2));
  return [
    `${tema.covil[0]}: uma criatura a até 18 m do chefe faz uma salvaguarda de ${NOME_DO_ATRIBUTO[tema.sv]} CD ${cdDoChefe(monstro)} ou sofre ${danoEscrito(quantos, tema.td)}.`,
    tema.covil[1],
    'Reforços: um ou dois capangas fracos aparecem na borda do mapa (o mestre escolhe quais).'
  ].join('\n');
}
/* o monstro pronto, para o editor */
function montaChefe(pedido) {
  const { base, fases, lendarias, resistencias, covil, nome } = pedido;
  const tema = TEMAS_DE_CHEFE[pedido.tema];
  const chefe = { ...monstroVazio(), ...clone(base), at: { ...monstroVazio().at, ...(base.at || {}) }, id: uid(), tipo: 'mon', updatedAt: Date.now() };
  ['en', 'fonte', 'origem', 'compartilhada', 'deleted', 'pasta'].forEach(chave => delete chefe[chave]);
  if (modoDoSite() === 'sw5e') chefe.mundo = 'sw5e';
  // a base pode já ser um chefe: as fases dela saem, e as ações que dependiam delas passam a valer sempre
  ['tr', 'ac', 'bo', 're', 'le'].forEach(grupo => (chefe[grupo] = (chefe[grupo] || []).map(acao => ({ ...acao, fase: '' }))));
  chefe.nome = nome || (base.nome ? base.nome + ', o Chefe' : 'Chefe');
  chefe.pv = vidaPorFase(pedido);
  chefe.fases = fasesDoTema(pedido);
  chefe.tr = (chefe.tr || []).filter(traco => !/^resist[êe]ncia lend/i.test(traco.n || ''));
  if (resistencias)
    chefe.tr.unshift({ n: `Resistência Lendária (${resistencias}/dia)`, t: 'Se o chefe falhar numa salvaguarda, pode escolher ser bem-sucedido.' });
  if (lendarias && !(chefe.le || []).some(acao => acao.n)) chefe.le = lendariasDoChefe(chefe, tema);
  chefe.leN = lendarias || 0;
  if (!lendarias) chefe.le = [];
  if (fases) {
    const grande = explosaoDoTema(tema, chefe, dadosDoChefe(chefe), 9, { campos: { fase: '1' } });
    chefe.ac = [...(chefe.ac || []), { ...grande, n: grande.n + ' Maior (Recarga 5–6)' }];
  }
  chefe.covil = covil ? covilDoTema(tema, chefe) : '';
  return chefe;
}

/* ---- janelas ---- */
function escolheBaseDoChefe() {
  const meus = Object.values(CRIACOES)
    .filter(criacao => criacao && !criacao.deleted && criacao.tipo === 'mon' && criacaoDoModo(criacao))
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  abreJanela(
    `<h3>👑 Criar chefe</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Escolha a criatura que vai virar chefe. Depois você define vida, fases,` +
      ` ações lendárias e covil.</p>` +
      `<button class="btn" data-a="chefebase" data-id="" style="width:100%;margin-bottom:10px">Começar do zero</button>` +
      (meus.length
        ? `<b>Seus monstros</b><div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 12px">` +
          meus.map(m => `<button class="btn sm" data-a="chefebase" data-id="${esc(m.id)}">${esc(m.nome || 'Sem nome')}</button>`).join('') +
          `</div>`
        : '') +
      `<b>${nomeDoBestiario()}</b><input id="of-sq" type="search" placeholder="🔎 Nome, tipo, nd5 ou warcraft" aria-label="Procurar monstro" style="margin-top:6px">` +
      `<span class="srdc mute" style="font-size:12px"></span>` +
      `<div id="of-sl" style="max-height:45vh;overflow:auto;margin-top:6px">${srdListaHTML('chefe')}</div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
function escolhasDoChefeHTML(chave, titulo, opcoes, ajuda) {
  return (
    `<div style="margin-top:12px"><label>${titulo}</label><div class="chips" role="group" aria-label="${titulo}">` +
    opcoes
      .map(
        ([valor, nome]) =>
          `<button class="chip ${String(chefeNovo[chave]) === String(valor) ? 'on' : ''}" data-a="chefeset" data-k="${chave}" data-v="${valor}"` +
          ` aria-pressed="${String(chefeNovo[chave]) === String(valor)}">${nome}</button>`
      )
      .join('') +
    `</div>${ajuda ? `<p class="mute" style="font-size:13px;margin:4px 0 0">${ajuda}</p>` : ''}</div>`
  );
}
function desenhaCriadorDeChefe() {
  const { base, fases } = chefeNovo;
  const pv = vidaPorFase(chefeNovo);
  const tema = TEMAS_DE_CHEFE[chefeNovo.tema];
  // ao tocar numa opção a janela é desenhada de novo: fica no mesmo ponto da rolagem e com o foco no mesmo botão
  const rolagem = ($('#modalroot .modal>div') || {}).scrollTop || 0;
  const tocado = $('#chefe-n') && document.activeElement && document.activeElement.dataset;
  const { k: chave, v: valor } = tocado || {};
  abreJanela(
    `<h3>👑 ${base.nome ? esc(base.nome) + ' vira chefe' : 'Chefe do zero'}</h3>` +
      `<label for="chefe-n">Nome do chefe</label><input id="chefe-n" maxlength="80" value="${esc(chefeNovo.nome)}" placeholder="${esc(base.nome ? base.nome + ', o Chefe' : 'Chefe')}">` +
      escolhasDoChefeHTML(
        'tema',
        'Tema',
        Object.entries(TEMAS_DE_CHEFE).map(([k, t]) => [k, t.n]),
        'Muda o dano, as fases e o covil.'
      ) + // prettier-ignore
      escolhasDoChefeHTML('vida', 'Vida total', VIDA_DO_CHEFE, 'Para um chefe sozinho: ×1,5 contra 4 jogadores, ×2 contra 5, ×3 contra 6 ou mais.') +
      escolhasDoChefeHTML(
        'fases',
        'Fases',
        [
          [0, 'Uma só'],
          [1, 'Duas'],
          [2, 'Três']
        ],
        'Quando cairia a 0 PV, ele se levanta na fase seguinte, com ações novas.'
      ) + // prettier-ignore
      escolhasDoChefeHTML('lendarias', 'Ações lendárias por rodada', [
        [0, 'Nenhuma'],
        [2, '2'],
        [3, '3'],
        [4, '4']
      ]) + // prettier-ignore
      escolhasDoChefeHTML(
        'resistencias',
        'Resistência Lendária por dia',
        [
          [0, 'Nenhuma'],
          [1, '1'],
          [2, '2'],
          [3, '3']
        ],
        'Transforma uma falha em sucesso.'
      ) + // prettier-ignore
      escolhasDoChefeHTML('covil', 'Ações de covil', [
        [1, 'Sim'],
        [0, 'Não']
      ]) + // prettier-ignore
      `<div class="card" style="margin-top:14px;padding:10px"><b>Vai ficar assim</b><p style="margin:4px 0 0">` +
      `ND ${esc(base.nd)} · PV ${Array(fases + 1)
        .fill(pv)
        .join(' + ')} · CD ${cdDoChefe(base)} · ${tema.golpe[0]} ${dadosDoChefe(base)}d6 ${tema.td.toLowerCase()}</p>` +
      `<p class="mute" style="font-size:13px;margin:4px 0 0">São sugestões do site a partir do nível de desafio. No editor dá para mudar tudo.</p></div>` +
      `<div class="row" style="justify-content:space-between;margin-top:14px;gap:8px"><button class="btn ghost" data-a="chefenovo">‹ Outra criatura</button>` +
      `<button class="btn pri" data-a="chefecria">Criar e abrir no editor</button></div>`
  );
  const botao = chave && $(`#modalroot [data-a=chefeset][data-k="${chave}"][data-v="${valor}"]`);
  if (botao) botao.focus({ preventScroll: true });
  $('#modalroot .modal>div').scrollTop = rolagem;
}
Object.assign(act, {
  chefenovo() {
    escolheBaseDoChefe();
  },
  chefebase(botao) {
    const id = botao.dataset.id;
    const base = CRIACOES[id] ||
      monstroDoSrd(id) || {
        ...monstroVazio(),
        nome: '',
        nd: '5',
        pvD: '12d10+36',
        ac: [{ n: 'Pancada', atk: 'auto', a: 'for', al: '3 m', dano: '2d8+mod', td: 'Concussão', t: '' }]
      };
    const doLivro = (base.tr || []).map(traco => /^resist[êe]ncia lend[áa]ria \((\d)/i.exec(traco.n || '')).find(Boolean);
    chefeNovo = {
      base: { ...monstroVazio(), ...clone(base) },
      nome: '',
      tema: 'bruto',
      vida: 1.5,
      fases: 1,
      lendarias: 3,
      resistencias: doLivro ? Math.min(3, +doLivro[1]) : 2,
      covil: 1
    };
    desenhaCriadorDeChefe();
  },
  chefeset(botao) {
    if (!chefeNovo) return;
    const { k, v } = botao.dataset;
    chefeNovo.nome = ($('#chefe-n') || {}).value || '';
    chefeNovo[k] = k === 'tema' ? v : +v;
    desenhaCriadorDeChefe();
  },
  chefecria() {
    if (!chefeNovo) return;
    chefeNovo.nome = (($('#chefe-n') || {}).value || '').trim();
    criacaoAberta = montaChefe(chefeNovo);
    chefeNovo = null;
    desenhaEditorDeCriacao();
  },
  chefeimgtira(botao) {
    delete criacaoAberta.fases[+botao.dataset.v].img;
    desenhaEditorDeCriacao();
  },
  chefefase() {
    criacaoAberta.fases = [...(criacaoAberta.fases || []), { n: '', quando: 'zero', pv: String(pvDoMonstro(criacaoAberta)), fala: '' }];
    desenhaEditorDeCriacao();
  }
});

/* ---- editor de monstro: fases, covil e os campos de cada ação ---- */
const campoDaFase = (i, chave, rotulo, valor, exemplo) =>
  `<div><label>${rotulo}</label><input data-hbl="fases.${i}.${chave}" value="${esc(valor || '')}" placeholder="${exemplo}"></div>`;
const simOuNao = (campo, rotulo, valor) =>
  `<div><label>${rotulo}</label><select data-hbl="${campo}"><option value="">Não</option><option value="1"${valor ? ' selected' : ''}>Sim</option></select></div>`;
/* imagem que o token mostra quando a fase vira: enviada pelo mestre ou uma arte pronta */
function imagemDaFaseEditorHTML(fase, i) {
  const prontas = ['Monstros', 'Bestas', 'Pessoas'].map(grupo => [grupo, TOKENS_GENERICOS.filter(arte => arte[0] === grupo).map(arte => arte[1])]);
  return (
    `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">${retratoDaFase(fase, 48)}` +
    `<label class="btn sm" style="cursor:pointer">🖼 ${fase.img ? 'Trocar imagem' : 'Imagem desta fase'}` +
    `<input type="file" data-faseimg="${i}" accept="image/*" hidden></label>` +
    (fase.img
      ? `<button class="btn sm ghost" data-a="chefeimgtira" data-v="${i}">Tirar imagem</button>`
      : `<select data-hbl="fases.${i}.arte" aria-label="Arte pronta da fase ${i + 2}" style="width:auto;flex:1;min-width:150px"><option value="">ou uma arte pronta…</option>` +
        prontas
          .map(
            ([grupo, nomes]) =>
              `<optgroup label="${grupo}">${nomes.map(n => `<option${fase.arte === n ? ' selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`
          )
          .join('') +
        `</select>`) +
    `</div>`
  );
}
document.addEventListener('change', async evento => {
  const campo = evento.target;
  const i = campo.dataset && campo.dataset.faseimg;
  if (i === undefined || !campo.files || !campo.files[0] || !criacaoAberta || !(criacaoAberta.fases || [])[+i]) return;
  try {
    criacaoAberta.fases[+i].img = await comprimeImagem(campo.files[0], 256, 0.82);
    desenhaEditorDeCriacao();
  } catch (erro) {
    $('#hberr').textContent = 'Não foi possível abrir essa imagem.';
  }
});
function faseEditorHTML(fase, i) {
  return (
    `<div class="card" style="padding:10px;display:grid;gap:8px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
    `<input data-hbl="fases.${i}.n" value="${esc(fase.n)}" placeholder="Nome da fase ${i + 2} (ex.: Forma Verdadeira)" aria-label="Nome da fase ${i + 2}">` +
    `<button class="x" data-a="hbrm" data-k="fases" data-v="${i}" aria-label="Remover fase">×</button></div>` +
    imagemDaFaseEditorHTML(fase, i) +
    `<div class="mini"><div><label>Quando vira</label><select data-hbl="fases.${i}.quando">` +
    Object.entries(QUANDO_VIRA_A_FASE)
      .map(([k, n]) => `<option value="${k}"${(fase.quando || 'zero') === k ? ' selected' : ''}>${n[0].toUpperCase() + n.slice(1)}</option>`)
      .join('') + // prettier-ignore
    `</select></div>` +
    campoDaFase(i, 'pv', 'PV da fase', fase.pv, '200 ou +50') +
    campoDaFase(i, 'ca', 'CA nova', fase.ca, 'igual') +
    campoDaFase(i, 'desl', 'Deslocamento novo', fase.desl, 'igual') +
    `<div><label>Tamanho novo</label><select data-hbl="fases.${i}.tam"><option value="">Igual</option>` +
    TAMANHOS_DE_MONSTRO.map(t => `<option${fase.tam === t ? ' selected' : ''}>${t}</option>`).join('') +
    `</select></div>` +
    campoDaFase(i, 'dm', 'Dano a mais nos ataques', fase.dm, '1d6') +
    campoDaFase(i, 'res', 'Resistência nova', fase.res, 'fogo') +
    campoDaFase(i, 'imu', 'Imunidade nova', fase.imu, 'veneno') +
    simOuNao(`fases.${i}.rl`, 'Recupera Resistência Lendária', fase.rl) +
    simOuNao(`fases.${i}.limpa`, 'Livra-se das condições', fase.limpa) +
    `</div><input data-hbl="fases.${i}.fala" value="${esc(fase.fala || '')}" placeholder="O que a mesa lê quando a fase vira" aria-label="Texto da fase ${i + 2}"></div>`
  );
}
function chefeEditorHTML(monstro) {
  const fases = monstro.fases || [];
  return (
    `<label style="margin-top:6px">👑 Fases de chefe <span class="mute" style="font-weight:500">(o monstro começa na fase 1)</span></label>` +
    fases.map(faseEditorHTML).join('') +
    `<button class="btn sm" data-a="chefefase">+ Fase</button>` +
    `<div><label for="hb-covil">Ações de covil (uma por linha: “Nome: o que faz”)</label>` +
    `<textarea id="hb-covil" data-hb="covil" style="min-height:56px" placeholder="Tremor: o chão a até 18 m vira terreno difícil">${esc(monstro.covil || '')}</textarea></div>`
  );
}
/* em que fase a ação aparece, e o dano contínuo; ficam recolhidos para não encher o editor */
function acaoDeChefeHTML(grupo, acao, i, monstro) {
  const campo = chave => `${grupo}.${i}.${chave}`;
  const fases = (monstro && monstro.fases) || [];
  const texto = (chave, rotulo, exemplo) =>
    `<div><label>${rotulo}</label><input data-hbl="${campo(chave)}" value="${esc(acao[chave] || '')}" placeholder="${exemplo}"></div>`;
  const escolheFase = fases.length
    ? `<div><label>Em que fase aparece</label><select data-hbl="${campo('fase')}"><option value="">Sempre</option>` +
      fases
        .map((fase, f) => [
          [f + 1 + '', 'A partir da fase ' + (f + 2)],
          [f + 1 + 's', 'Só na fase ' + (f + 2)]
        ])
        .flat()
        .map(([v, n]) => `<option value="${v}"${acao.fase === v ? ' selected' : ''}>${n}</option>`)
        .join('') + // prettier-ignore
      `</select></div>`
    : '';
  if (grupo === 'tr') return escolheFase ? `<div class="mini">${escolheFase}</div>` : '';
  return (
    (escolheFase ? `<div class="mini">${escolheFase}</div>` : '') +
    `<details${acao.contE ? ' open' : ''}><summary style="cursor:pointer;font-size:14px">🩸 Dano contínuo (sangrar, queimar, veneno)</summary><div class="mini" style="margin-top:6px">` +
    texto('contE', 'Dano por turno', '1d6') +
    texto('contT', 'Tipo (vazio: perde PV)', 'fogo') +
    texto('contN', 'Nome do efeito', 'Sangramento') +
    texto('contC', 'Condições', 'envenenado') +
    (acao.atk !== '' && acao.atk != null
      ? `<div><label>Salvaguarda ao ser acertado</label><select data-hbl="${campo('contSv')}"><option value="">Nenhuma</option>` +
        ATRIBUTOS.map(a => `<option value="${a}"${acao.contSv === a ? ' selected' : ''}>${SIGLA_DO_ATRIBUTO[a]}</option>`).join('') +
        `</select></div>` +
        texto('contCd', 'CD', '13')
      : '') +
    simOuNao(campo('contRep'), 'Repete a salvaguarda no fim do turno', acao.contRep) +
    simOuNao(campo('contCura'), 'Uma cura encerra', acao.contCura) +
    simOuNao(campo('contMin'), 'Acaba depois de 1 minuto', acao.contMin) +
    `</div></details>`
  );
}
