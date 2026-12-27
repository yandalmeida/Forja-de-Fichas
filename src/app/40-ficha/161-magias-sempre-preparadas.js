/* ================= MAGIAS SEMPRE PREPARADAS =================
   O que a classe, a subclasse ou um talento deixa sempre preparado entra sozinho na lista da ficha e não conta no limite.
   poeMagiasSempre roda ao desenhar e ao salvar a ficha. Cada magia guarda de onde veio:
   - tag 'sempre'      não conta no limite (a mesma marca dos botões da aba Magias)
   - auto 'nova'       quem pôs foi o site: sai da ficha quando o poder deixa de valer (nível, subclasse ou terreno trocado)
   - auto 'ja'         o jogador já tinha a magia: só perde a marca e volta a contar no limite
   - escolha '<id>'    o jogador escolheu esta magia num poder de MAGIAS_A_ESCOLHER
   ficha.semSempre guarda os nomes das que o jogador tirou no ×, para não voltarem sozinhas. */
const SEMPRE_DA_CLASSE = {
  bardo: { 20: ['Palavra de Poder: Curar', 'Palavra de Poder: Matar'] },
  bruxo: { 9: ['Contatar Outro Plano'] },
  druida: { 1: ['Falar com Animais'] },
  paladino: { 2: ['Destruição Divina'], 5: ['Encontrar Montaria'] },
  patrulheiro: { 1: ['Marca do Caçador'] }
}; // só nas regras de 2024: em 2014 estas magias se preparam como as outras
/* Consciência Primal (patrulheiro de 2014, opcional da Tasha) */
const CONSCIENCIA_PRIMAL = {
  3: ['Falar com Animais'],
  5: ['Sentido das Feras'],
  9: ['Falar com Plantas'],
  13: ['Localizar Criatura'],
  17: ['Comunhão com a Natureza']
};

/* poderes em que o jogador escolhe quais ficam prontas (ou quais truques ganha fora do limite).
   circulos: { círculo: quantas }, ou quantas: total de qualquer círculo até maximo. "quantas" pode ser uma conta: ficha => número.
   lista: escolhe no catálogo daquela classe ('todas' = sem filtro); sem lista, escolhe entre as magias que já estão na ficha (o grimório).
   escolas, nomes, ritual: só estas aparecem no catálogo · uso: 'longo' ou 'curto' = 1× sem espaço por descanso · aVontade: nunca gasta espaço
   recurso: contador antigo do poder, que some quando a magia escolhida passa a ter o próprio uso · ab: atributo de conjuração, se não for o da classe */
const MAGIAS_A_ESCOLHER = [
  {
    id: 'maestria',
    classe: 'mago',
    nivel: 18,
    nome: 'Maestria em Magia',
    circulos: { 1: 1, 2: 1 },
    aVontade: 1,
    dica: 'No círculo mínimo, não gastam espaço.'
  },
  { id: 'assinatura', classe: 'mago', nivel: 20, nome: 'Magias Assinatura', circulos: { 3: 2 }, uso: 'curto' },
  {
    id: 'descobertas',
    classe: 'bardo',
    sub: /^conhecimento$/,
    nivel: 6,
    nome: 'Descobertas Mágicas',
    quantas: 2,
    lista: 'todas',
    dica: 'Das listas de clérigo, druida ou mago.'
  },
  { id: 'arcanas', classe: 'clerigo', sub: /arcano/, nivel: 17, nome: 'Magias de mago do Domínio Arcano', circulos: { 6: 1, 7: 1, 8: 1, 9: 1 }, lista: 'mago' },
  // truques que a subclasse dá fora do limite
  { id: 'truquelua', classe: 'bardo', sub: /^fr24_lua$/, nivel: 3, nome: 'Saber Primitivo', circulos: { 0: 1 }, lista: 'druida' },
  { id: 'truquenatureza', classe: 'clerigo', sub: /natureza/, nivel: 1, nome: 'Acólito da Natureza', circulos: { 0: 1 }, lista: 'druida' },
  { id: 'truquearcano', classe: 'clerigo', sub: /arcano/, nivel: 1, nome: 'Truques de mago do Domínio Arcano', circulos: { 0: 2 }, lista: 'mago' },
  { id: 'truquemorte', classe: 'clerigo', sub: /^dmo(14)?_morte$/, nivel: 1, nome: 'Ceifador', circulos: { 0: 1 }, lista: 'todas', escolas: ['Necromancia'] },
  { id: 'truqueterra', classe: 'druida', sub: /^phb14_terra$/, nivel: 2, nome: 'Truque Adicional', circulos: { 0: 1 }, lista: 'druida' },
  // Teurgia Mística (Novos Arquétipos): as magias de clérigo entram no grimório e contam no limite como as outras
  { id: 'teurgiatruque', classe: 'mago', sub: /^na(14)?_teurgia$/, nivel: 2, nome: 'Adepto Divino', circulos: { 0: 2 }, lista: 'clerigo', ab: 'int' },
  {
    id: 'teurgiamagia',
    classe: 'mago',
    sub: /^na(14)?_teurgia$/,
    nivel: 2,
    nome: 'Magias de clérigo do Adepto Divino',
    quantas: ficha => Math.max(1, Math.floor(((+ficha.attr.sab || 10) - 10) / 2) + Math.floor(nivelNaClasse(ficha, 'mago') / 2)),
    minimo: 1,
    maximo: 5,
    lista: 'clerigo',
    ab: 'int',
    contaNoLimite: 1,
    dica: 'Entram no grimório: prepare como as de mago.'
  },
  // opções marcadas em Escolhas de classe: opcao = [grupo, chave] (catalogos/escolhas.js e profs.js)
  { id: 'taumaturgo', classe: 'clerigo', nivel: 1, opcao: ['ordemD', 'taumaturgo'], nome: 'Ordem Divina: Taumaturgo', circulos: { 0: 1 }, lista: 'clerigo' },
  { id: 'ordemago', classe: 'druida', nivel: 1, opcao: ['ordemP', 'mago'], nome: 'Ordem Primal: Mago', circulos: { 0: 1 }, lista: 'druida' },
  {
    id: 'amador',
    classe: 'academico',
    nivel: 2,
    opcao: ['descAcad', 'arcano'],
    nome: 'Amador Arcano',
    circulos: { 1: 1 },
    lista: 'mago',
    uso: 'longo',
    ab: 'int'
  },
  // Item de Armazenar Magia do Artífice de 2024 (catalogos/artifice.js); vezes: quantos usos sem espaço
  {
    id: 'armazenar',
    classe: 'artifice',
    nivel: 11,
    quando: ficha => window.ARTIF.novo(ficha),
    nome: 'Item de Armazenar Magia',
    quantas: 1,
    minimo: 1,
    maximo: 3,
    lista: 'artifice',
    acao: 1,
    uso: 'longo',
    vezes: ficha => 2 * Math.max(1, calcula(ficha).m.int),
    soPeloUso: 1,
    dica: 'Tempo de uma ação e sem material consumido. Quem estiver com o objeto gasta a ação de Magia e conjura com o seu INT.'
  },
  // Pacto do Tomo: em 2024 vem também com dois rituais
  { id: 'tomo', classe: 'bruxo', nivel: 1, quando: ficha => pactoDe(ficha).has('tomo'), nome: 'Livro das Sombras', circulos: { 0: 3 }, lista: 'todas' },
  {
    id: 'tomoritual',
    classe: 'bruxo',
    nivel: 1,
    quando: ficha => ficha.sis !== '2014' && pactoDe(ficha).has('tomo'),
    nome: 'Rituais do Livro das Sombras',
    circulos: { 1: 2 },
    lista: 'todas',
    ritual: 1
  },
  // estilos de luta de 2014; os de 2024 são talentos (MAGIAS_DO_TALENTO)
  { id: 'abencoado', classe: 'paladino', nivel: 2, opcao: ['estP', 'abencoado'], nome: 'Guerreiro Abençoado', circulos: { 0: 2 }, lista: 'clerigo', ab: 'car' },
  { id: 'druidico', classe: 'patrulheiro', nivel: 2, opcao: ['estR', 'druidico'], nome: 'Guerreiro Druídico', circulos: { 0: 2 }, lista: 'druida', ab: 'sab' }
];
/* o mesmo, para talentos: a chave é a do talento, sem o "_14" da versão de 2014 */
const FEERICAS = ['Adivinhação', 'Encantamento'],
  SOMBRIAS = ['Ilusão', 'Necromancia'];
const INICIADO = { circulos: { 0: 2, 1: 1 }, uso: 'longo', recurso: /^Iniciado em Magia/ };
const MARCA_ABERRANTE = { circulos: { 0: 1, 1: 1 }, lista: 'feiticeiro', uso: 'curto', ab: 'con', recurso: /^Magia (aberrante grátis|da marca aberrante)$/ };
const MAGIAS_DO_TALENTO = {
  fadas: [{ circulos: { 1: 1 }, escolas: FEERICAS, uso: 'longo' }],
  sombras: [{ circulos: { 1: 1 }, escolas: SOMBRIAS, uso: 'longo' }],
  t_tocado_fadas: [{ circulos: { 1: 1 }, escolas: FEERICAS, uso: 'longo' }],
  t_tocado_sombras: [{ circulos: { 1: 1 }, escolas: SOMBRIAS, uso: 'longo' }],
  as_vampiro: [{ circulos: { 1: 1 }, escolas: ['Encantamento', 'Ilusão'], uso: 'longo', recurso: /^Magia vampírica/ }],
  iniciado_c: [{ ...INICIADO, lista: 'clerigo' }],
  iniciado_d: [{ ...INICIADO, lista: 'druida' }],
  iniciado_m: [{ ...INICIADO, lista: 'mago' }],
  iniciado14: [{ ...INICIADO, dica: 'Todas da lista de uma só classe.' }],
  t_iniciado_artifice: [{ circulos: { 0: 1, 1: 1 }, lista: 'artifice', uso: 'longo', ab: 'int' }],
  ritualista: [{ quantas: ficha => calcula(ficha).pb, maximo: 1, minimo: 1, ritual: 1, dica: 'Magias de 1º círculo que sejam rituais.' }],
  atiradormagico14: [{ circulos: { 0: 1 }, dica: 'Um truque com jogada de ataque.' }],
  scc_iniciado: [{ circulos: { 0: 2, 1: 1 }, uso: 'longo', recurso: /^Magia de Strixhaven/, dica: 'Da lista da sua faculdade.' }],
  dlq_iniciado: [{ circulos: { 0: 1, 1: 2 }, lista: 'mago', uso: 'longo', recurso: /^Magias da lua/, dica: 'As de 1º círculo vêm da lista da sua lua.' }],
  dlq_negro: [{ circulos: { 2: 1 }, escolas: ['Encantamento', 'Necromancia'], uso: 'longo', recurso: /^Magia do Manto Negro/ }],
  dlq_vermelho: [{ circulos: { 2: 1 }, escolas: ['Ilusão', 'Transmutação'], uso: 'longo' }],
  dlq_branco: [{ circulos: { 2: 1 }, escolas: ['Abjuração', 'Adivinhação'], uso: 'longo', recurso: /^Magia do Manto Branco/ }],
  dlq_favor: [{ circulos: { 0: 1, 1: 1 }, uso: 'longo', dica: 'As duas da lista de clérigo, druida ou bruxo.' }],
  bgg_runa: [{ quantas: ficha => Math.floor(calcula(ficha).pb / 2), minimo: 1, maximo: 1, uso: 'longo', dica: 'A magia de cada runa que você escolheu.' }],
  psc_herdeiro: [
    { circulos: { 0: 1 }, nomes: ['Toque Arrepiante', 'Ilusão Menor', 'Chama Sagrada', 'Orientação', 'Mão Mágica'], dica: 'O truque do seu tipo de plano.' }
  ],
  mk_aberrante: [MARCA_ABERRANTE],
  ebr_aberrante: [MARCA_ABERRANTE],
  pp_feerico: [{ circulos: { 0: 1 }, escolas: FEERICAS }],
  au_coveiro: [{ circulos: { 0: 1 }, escolas: ['Necromancia'], dica: 'Da lista de clérigo ou mago.' }],
  ag_conhecedor: [{ circulos: { 1: 1, 2: 1 }, uso: 'longo', recurso: /^Conhecedor: magia/, dica: 'Da mesma lista do seu Iniciado em Magia.' }],
  es_arcano: [{ circulos: { 0: 2 }, lista: 'mago' }],
  es_abencoado: [{ circulos: { 0: 2 }, classe: 'paladino', lista: 'clerigo', ab: 'car' }],
  es_druidico: [{ circulos: { 0: 2 }, classe: 'patrulheiro', lista: 'druida', ab: 'sab' }],
  de_siberys: [
    {
      quantas: 1,
      minimo: 1,
      maximo: 9,
      lista: 'feiticeiro',
      uso: 'curto',
      recurso: /^Magia de Siberys/,
      dica: 'De feiticeiro até o 8º círculo, ou da tabela de Siberys.'
    }
  ],
  de_escola: [
    { circulos: { 1: 1 }, aVontade: 1, dica: 'Da escola escolhida: não gasta espaço.' },
    { quantas: 1, minimo: 1, maximo: 7, uso: 'longo', recurso: /^Arcano de Assinatura/, dica: 'Da mesma escola, até o 7º círculo.' }
  ]
};
const regrasDoTalento = chave => MAGIAS_DO_TALENTO[chave] || MAGIAS_DO_TALENTO[String(chave).replace(/_14$/, '')] || [];
/* as escolhas de um talento da ficha, prontas para usar. O mesmo talento pego duas vezes tem duas escolhas separadas */
function escolhasDoTalento(ficha, talento) {
  const d = TALENTOS_E_ITENS.T[talento.k];
  if (!d) return [];
  const iguais = ficha.tl.filter(t => t.k === talento.k),
    vez = iguais.indexOf(talento);
  return regrasDoTalento(talento.k).map((regra, i) => ({
    lista: 'todas',
    ...regra,
    id: ['tl', talento.k, vez || '', i || ''].filter(Boolean).join('.'),
    nome: d.n,
    classe: regra.classe || (ficha.classes[0] || {}).c,
    ab: regra.ab || atributoDoTalento(ficha, talento, d)
  }));
}
const marcouOpcao = (ficha, [grupo, chave]) => escOpcoes(ficha).some(([opcao, g]) => g.id === grupo && opcao[0] === chave);
const escolhasDeMagia = ficha =>
  MAGIAS_A_ESCOLHER.filter(
    regra =>
      ficha.classes.some(k => k.c === regra.classe && +k.n >= regra.nivel && (!regra.sub || regra.sub.test(k.sk || ''))) &&
      (!regra.opcao || marcouOpcao(ficha, regra.opcao)) &&
      (!regra.quando || regra.quando(ficha))
  ).concat((ficha.tl || []).flatMap(talento => escolhasDoTalento(ficha, talento)));
/* em 2014, a magia da Maestria só sai de graça se estiver preparada: ela continua contando no limite */
const escolhaFicaPronta = (ficha, regra) => !regra.contaNoLimite && !(regra.id === 'maestria' && ficha.sis === '2014');
const totalDaEscolha = (ficha, regra) => (typeof regra.quantas === 'function' ? regra.quantas(ficha) : regra.quantas);
const vagasDaEscolha = (ficha, regra, circulo) =>
  regra.circulos
    ? regra.circulos[circulo] || 0
    : circulo !== '' && (+circulo < (regra.minimo || 0) || +circulo > (regra.maximo || 9))
      ? 0
      : totalDaEscolha(ficha, regra);
const escolhidasNaMagia = (ficha, regra, circulo) => ficha.magias.filter(m => m.escolha === regra.id && (!regra.circulos || +m.nv === +circulo));
/* a magia do catálogo serve para este poder? */
const regraAceita = (ficha, regra, doLivro) =>
  vagasDaEscolha(ficha, regra, doLivro.nv) > 0 &&
  (!regra.escolas || regra.escolas.includes(doLivro.esc)) &&
  (!regra.nomes || regra.nomes.includes(doLivro.n)) &&
  (!regra.ritual || doLivro.rit) &&
  (!regra.acao || /^Ação$/i.test(String(doLivro.t || '').trim())) &&
  (regra.id !== 'descobertas' || doLivro.nv <= maiorCirculo(ficha));
/* Maestria em Magia e afins: no círculo dela, esta magia não gasta nada */
const conjuraAVontade = (ficha, magia) => {
  const regra = magia.escolha && escolhasDeMagia(ficha).find(r => r.id === magia.escolha);
  return !!regra && !!regra.aVontade && (escolhaFicaPronta(ficha, regra) || !!magia.prep);
};
/* o contador antigo do talento some quando a magia escolhida já mostra o próprio uso (recursosSemEdicao, 40-ficha/060) */
const contadorSubstituido = (ficha, talento, recurso) =>
  escolhasDoTalento(ficha, talento).some(
    regra => regra.recurso && regra.recurso.test(recurso.n) && (ficha.magias || []).some(m => m.escolha === regra.id && m.usos)
  );
function marcaEscolha(magia, regra, ficha) {
  magia.escolha = regra.id;
  if (regra.uso && +magia.nv > 0 && !magia.usos) {
    magia.usos = { max: regra.vezes && ficha ? regra.vezes(ficha) : 1, u: 0, r: regra.uso };
    magia.usoDaEscolha = 1;
  }
}
/* fichas de antes: a magia já tinha sido posta pelo botão do talento, com o nome dele na marca */
function reconheceEscolhasAntigas(ficha, regras) {
  regras.forEach(regra =>
    ficha.magias.forEach(m => {
      if (m.escolha || m.tag !== regra.nome) return;
      const doLivro = MAGIAS_DND.porNome[semMaiusculas(m.nome)];
      if (!doLivro || !regraAceita(ficha, regra, doLivro) || escolhidasNaMagia(ficha, regra, m.nv).length >= vagasDaEscolha(ficha, regra, m.nv)) return;
      m.auto = 'nova';
      marcaEscolha(m, regra, ficha);
    })
  );
}

/* a subclasse com a lista de magias dela: { S: { n, mag }, tr: terrenos ou null, terreno } */
function magiasDaSubclasse(ficha, classe) {
  const doArtifice = classe.c === 'artifice' && window.ARTIF.CLASSES.artifice.sub[(classe.sk || '').replace(/^tce(14)?_/, '')],
    S0 = doArtifice || REGRAS_DND.subDe(classe),
    tr = S0 && S0.terr,
    terreno = tr && (tr[ficha.terr] ? ficha.terr : Object.keys(tr)[0]);
  return { S: tr ? { n: S0.n, mag: tr[terreno] } : S0, tr, terreno };
}
/* a lista { nome, cls, ab } de tudo o que hoje está sempre preparado nesta ficha */
function magiasSempreDaFicha(ficha) {
  const devidas = [],
    junta = (tabela, alcance, cls, ab) =>
      Object.entries(tabela || {}).forEach(([minimo, nomes]) => {
        if (alcance >= +minimo) nomes.forEach(nome => devidas.push({ nome, cls, ab: ab || '' }));
      });
  ficha.classes.forEach(classe => {
    if (!CLASSES[classe.c]) return;
    if (ficha.sis !== '2014') junta(SEMPRE_DA_CLASSE[classe.c], +classe.n, classe.c);
    if (classe.c === 'artifice' && window.ARTIF.novo(ficha)) junta({ 1: ['Consertar'] }, +classe.n, classe.c); // Magia do Funileiro (40-ficha/231)
    if (classe.c === 'patrulheiro' && marcouOpcao(ficha, ['opc_patrulheiro', 'consprimal'])) junta(CONSCIENCIA_PRIMAL, +classe.n, classe.c);
    junta((magiasDaSubclasse(ficha, classe).S || {}).mag, +classe.n, classe.c, ATRIBUTO_SEM_CONJURACAO[classe.c]);
  });
  (ficha.tl || []).forEach(talento => {
    const d = TALENTOS_E_ITENS.T[talento.k];
    if (d && d.mag) junta(d.mag, d.magCirc ? maiorCirculo(ficha) : nivelDaFicha(ficha), (ficha.classes[0] || {}).c, atributoDoTalento(ficha, talento, d));
  });
  const marca = temMarcaMaior(ficha, 'potente') && marcaDaFicha(ficha); // Marca Potente: a lista da marca fica pronta (40-ficha/230)
  if (marca) junta({ 1: magiasDaListaDaMarca(ficha) }, 1, (ficha.classes[0] || {}).c, atributoDaMarca(ficha, marca));
  return devidas;
}
const ATRIBUTO_SEM_CONJURACAO = { monge: 'sab', guerreiro: 'int' };
function atributoDoTalento(ficha, talento, d) {
  const mental = ['int', 'sab', 'car'],
    maior = mental.reduce((b, a) => ((+ficha.attr[a] || 0) > (+ficha.attr[b] || 0) ? a : b));
  return d.magAb || talento.ab || (mental.includes(talento.a) ? talento.a : maior);
}
const semMaiusculas = nome => String(nome || '').toLowerCase();
/* a magia do jogador com este nome; as de item, pergaminho e espécie têm regra própria e não contam */
const magiaPropria = (ficha, nome) =>
  ficha.magias.find(m => semMaiusculas(m.nome) === semMaiusculas(nome) && (!m.tag || m.tag === 'sempre')) ||
  ficha.magias.find(m => semMaiusculas(m.nome) === semMaiusculas(nome) && m.livre);

function poeMagiasSempre(ficha) {
  if (!ficha || ehCpr(ficha) || ehSw(ficha) || !Array.isArray(ficha.magias) || !Array.isArray(ficha.classes) || !ficha.attr) return;
  const prontas = new Set(),
    fora = new Set(ficha.semSempre || []);
  magiasSempreDaFicha(ficha).forEach(({ nome, cls, ab }) => {
    const doLivro = MAGIAS_DND.porNome[semMaiusculas(nome)];
    if (!doLivro) return;
    const chave = semMaiusculas(doLivro.n),
      tem = magiaPropria(ficha, doLivro.n);
    prontas.add(chave);
    if (tem) {
      fora.delete(chave);
      if (tem.tag && tem.tag !== 'sempre') return;
      if (!tem.auto) tem.auto = tem.tag ? 'nova' : 'ja';
      tem.tag = 'sempre';
      tem.prep = true;
    } else if (!fora.has(chave)) ficha.magias.push({ nome: doLivro.n, nv: doLivro.nv, dano: '', prep: true, cls, ab, tag: 'sempre', auto: 'nova' });
  });
  const lista = escolhasDeMagia(ficha),
    regras = Object.fromEntries(lista.map(regra => [regra.id, regra]));
  reconheceEscolhasAntigas(ficha, lista);
  ficha.magias = ficha.magias.filter(m => {
    if (m.escolha && !regras[m.escolha]) desfazEscolha(m);
    const escolhida = m.escolha && escolhaFicaPronta(ficha, regras[m.escolha]);
    if (escolhida) {
      m.auto = m.auto || 'ja';
      m.tag = 'sempre';
      m.prep = true;
    }
    if (m.escolha && regras[m.escolha].contaNoLimite) {
      m.tag = ''; // escolhida para o grimório: fica, mas conta no limite
      return true;
    }
    if (!m.auto || escolhida || prontas.has(semMaiusculas(m.nome))) return true;
    const daTela = m.auto === 'nova';
    delete m.auto;
    if (m.tag === 'sempre') m.tag = '';
    return !daTela;
  });
  if (fora.size) ficha.semSempre = [...fora];
  else delete ficha.semSempre;
}
/* tira a escolha da magia; o uso grátis que veio com ela vai junto */
function desfazEscolha(magia) {
  if (magia.usoDaEscolha) delete magia.usos;
  delete magia.usoDaEscolha;
  delete magia.escolha;
}
/* uma linha da escolha: quantas faltam, as escolhidas (tocar desfaz) e o botão do catálogo */
function linhaDaEscolhaHTML(ficha, regra, circulo) {
  const vagas = vagasDaEscolha(ficha, regra, circulo),
    escolhidas = escolhidasNaMagia(ficha, regra, circulo),
    opcoes = regra.lista ? escolhidas : ficha.magias.filter(m => magiaPodeSerEscolhida(ficha, regra, circulo, m)),
    rotulo = circulo === '' ? 'Escolhidas' : +circulo ? circulo + 'º círculo' : 'Truques',
    botoes = opcoes.map(
      m =>
        `<button class="chip ${m.escolha === regra.id ? 'on' : ''}" data-a="magescolhe" data-k="${regra.id}"` +
        ` data-v="${ficha.magias.indexOf(m)}" aria-pressed="${m.escolha === regra.id}">${esc(m.nome)}</button>`
    );
  if (regra.lista && escolhidas.length < vagas)
    botoes.push(`<button class="btn sm" data-a="catmag" data-l="${regra.lista}" data-esc="${regra.id}" data-nv="${circulo}">+ Escolher no catálogo</button>`);
  if (!regra.lista && !opcoes.length) botoes.push('<span class="mute" style="font-size:13px">Ponha no grimório uma magia deste círculo para escolher.</span>');
  return (
    `<div style="border-bottom:1px solid var(--line);padding:6px 0"><span class="mute" style="font-size:13px">${rotulo} ` +
    `<b>${escolhidas.length}/${vagas}</b></span><div class="chips" style="margin-top:4px">${botoes.join('')}</div></div>`
  );
}
function corpoDaEscolhaHTML(ficha, regra) {
  const circulos = regra.circulos ? Object.keys(regra.circulos) : [''],
    soTruques = circulos.every(c => c === '0');
  const texto = [
    soTruques
      ? 'Não contam no limite de truques.'
      : escolhaFicaPronta(ficha, regra)
        ? 'Ficam sempre preparadas e não contam no limite.'
        : 'Precisam estar preparadas.',
    regra.uso
      ? `Cada ${circulos.includes('0') ? 'magia de 1º círculo ou maior' : 'uma'} sai ${regra.vezes ? regra.vezes(ficha) : 1}× sem espaço por descanso ${regra.uso === 'curto' ? 'curto ou longo' : 'longo'}.`
      : '',
    regra.escolas ? 'Escola: ' + regra.escolas.join(' ou ') + '.' : '',
    regra.dica || ''
  ];
  return (
    circulos.map(circulo => linhaDaEscolhaHTML(ficha, regra, circulo)).join('') +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">${texto.filter(Boolean).join(' ')}</p>`
  );
}
/* cartões da aba Magias: um por poder que pede uma escolha */
const escolhasDeMagiaHTML = ficha =>
  escolhasDeMagia(ficha)
    .map(regra => `<div class="card" style="margin-bottom:12px"><h3>${esc(regra.nome)}</h3>${corpoDaEscolhaHTML(ficha, regra)}</div>`)
    .join('');
/* a Maestria de 2024 só aceita magia com tempo de uma ação */
function magiaPodeSerEscolhida(ficha, regra, circulo, magia) {
  if (magia.escolha === regra.id) return +magia.nv === +circulo;
  if (+magia.nv !== +circulo || magia.escolha || (magia.tag && magia.tag !== 'sempre')) return false;
  if ((magia.cls || regra.classe) !== regra.classe) return false;
  const doLivro = magiaDoCatalogo(ficha, magia.nome);
  return regra.id !== 'maestria' || ficha.sis === '2014' || !doLivro || doLivro.t === 'Ação';
}
