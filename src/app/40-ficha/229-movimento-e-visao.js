/* ================= MOVIMENTO, VISÃO E VANTAGENS QUE VÊM DO TEXTO =================
   Voo, natação, escalada, visão no escuro e vantagem em salvaguardas contra condições, veneno e magia, dados por classe, subclasse, traço, talento, invocação ou escolha ("Escalada igual ao
   deslocamento", "Visão no escuro de 18 m, ou +18 m se já tiver"). A ficha lê do próprio texto, como já faz com as resistências
   (defesasNoTexto, 20-mesa/120): conteúdo novo ou criado na Oficina entra sem código.
   Só vale o que é permanente. O que pede ação, dura um tempo ou é de uma criatura companheira fica de fora: tem botão próprio.
   Quem usa: movimentoDe (40-ficha/090), visaoNoEscuroDaFicha (a ficha e o mapa) deslocamentoDe (20-mesa/050)
   e ajusteDaSalvaguarda (mod/mesa/130). */
const TIPO_DE_MOVIMENTO_ESCRITO = { voo: 'voo', natacao: 'nado', escalada: 'escal', escavacao: 'cav' };
const DEPENDE_DE_LIGAR =
  /\b(acao|reacao|minutos?|horas?|\d+ h|rodadas?|turno|enquanto|ativ[ao]|furia|formas?|transform\w*|familiar|companheiro|construto|enxame|draco|ele|ela)\b/;
const FICHA_DE_CRIATURA = /\b(ca|pv) \d/;
const PEDE_ESCOLHA = /\bescolha (um|uma)\b|\bescolha:|\bum beneficio\b|\bconforme o elemento\b|\bescolha visao\b/;
const MOVIMENTO_ESCRITO =
  /(?:^|, (?:e )?|\be )(?:deslocamento de )?((?:voo|natacao|escalada|escavacao)(?: e (?:voo|natacao|escalada|escavacao))?)(?: de)? (?:(\d+(?:,\d+)?) m\b|igua(?:l|is) ao (?:seu )?(?:deslocamento|normal)\b)(.*)/;
const VISAO_ESCRITA = /(?:^|\be )visao no escuro (?:de )?(\d+(?:,\d+)?) m\b(?:,? ?\(?ou \+(\d+(?:,\d+)?) m)?/;
const numeroEmMetros = texto => +String(texto || 0).replace(',', '.');

/* as frases que valem sempre; [] se o texto manda escolher (a escolha feita tem o seu próprio texto) ou descreve uma criatura */
function frasesPermanentes(texto) {
  const busca = tiraAcentos(texto || '').replace(/sempre ativ[ao]/g, 'sempre');
  if (PEDE_ESCOLHA.test(busca) || FICHA_DE_CRIATURA.test(busca)) return [];
  return busca
    .split(/[.;]/)
    .map(frase => frase.trim())
    .filter(frase => frase && !DEPENDE_DE_LIGAR.test(frase));
}
/* [{ tipos: ['nado'], metros: 12 ou 'desl', armadura: 'p' (não vale com pesada), 'mp' (nem com média) ou '' }] */
function movimentoNoTexto(texto) {
  return frasesPermanentes(texto).flatMap(frase => {
    const [, nomes, metros, resto] = MOVIMENTO_ESCRITO.exec(frase) || [];
    if (!nomes) return [];
    const proibida = /sem armadura (media ou )?pesada/.exec(resto);
    const armadura = proibida ? (proibida[1] ? 'mp' : 'p') : '';
    return [{ tipos: nomes.split(' e ').map(nome => TIPO_DE_MOVIMENTO_ESCRITO[nome]), metros: metros ? numeroEmMetros(metros) : 'desl', armadura }];
  });
}
/* [{ metros, mais }]: mais = quanto soma para quem já enxerga no escuro */
function visaoNoTexto(texto) {
  return frasesPermanentes(texto).flatMap(frase => {
    const [, metros, mais] = VISAO_ESCRITA.exec(frase) || [];
    return metros ? [{ metros: numeroEmMetros(metros), mais: numeroEmMetros(mais) }] : [];
  });
}

/* "Vantagem em salvaguardas contra amedrontado", "Vantagem contra magias": o que vem depois do "contra", ou nada se não é uma
   condição, veneno ou magia. Só a vantagem de um atributo (FOR, DES) fica de fora: nos textos, ela quase sempre é de algo ligado */
const VANTAGEM_ESCRITA = /\bvantagem (?:e resistencia )?(?:(?:em|nas|numa) salvaguardas? )?(?:para evitar ou encerrar|para resistir a|contra) (?:ficar )?(.*)/;
const CONTRA_O_QUE =
  /enfeitic|encanta|amedront|\bmedo\b|paralis|atordo|venen|\bcaido\b|\bcego\b|\bsurdo\b|petrific|\bsono\b|^(encantamento|efeitos?) magic|^magias?\b(?! d[eo]s? )/;
/* estas só valem enquanto o poder está ligado, e têm botão */
const VANTAGEM_LIGADA = ['Contraencanto'];
function vantagensNoTexto(texto) {
  return frasesPermanentes(texto).flatMap(frase => {
    const [, contra] = VANTAGEM_ESCRITA.exec(frase) || [];
    return contra && CONTRA_O_QUE.test(contra) ? [contra] : [];
  });
}

/* [nome, texto] do que vale na ficha agora, no nível dela */
function textosDaEspecie(ficha) {
  const nivel = nivelDaFicha(ficha);
  return ((tracosDe(ficha) || {}).tr || [])
    .filter(([nome, , minimo]) => !(minimo > nivel) && !edicaoDaCaracteristica(ficha, 'e:' + ficha.especie + ':' + nome).off)
    .map(([nome, texto]) => [nome, (ficha.txt || {})['e:' + ficha.especie + ':' + nome] ?? texto]);
}
function textosDoPersonagem(ficha) {
  const dosTalentos = (ficha.tl || []).map(talento => {
    const { n, r } = TALENTOS_E_ITENS.T[talento.k] || {};
    return [n || talento.n, talento.rx ?? r];
  });
  return [
    ...opcoesDeFeitico(ficha).map(({ n, t }) => [n, t]),
    ...dosTalentos,
    // mutagênico escolhido é só fórmula conhecida: vale o que está ativo (40-ficha/209)
    ...escOpcoes(ficha)
      .filter(([, grupo]) => grupo.id !== 'mutagenicos')
      .map(([opcao]) => [opcao[1], opcao[3]]),
    ...mutagenicosAtivos(ficha).map(({ n, aviso }) => [n, aviso]),
    ...invocacaoOf(ficha).map(({ n, r }) => [n, r])
  ];
}
const LIDO_DOS_TEXTOS = new Map();
function lidoDosTextos(ficha) {
  if (!ficha || ehCpr(ficha) || ehSw(ficha)) return { movimentos: [], visoes: [], vantagens: [] };
  const chave = JSON.stringify([
    ficha.sis,
    ficha.classes,
    ficha.especie,
    ficha.espEsc,
    ficha.esc,
    ficha.inv,
    ficha.tl,
    ficha.feats,
    ficha.fe,
    ficha.txt,
    ficha.mutagenicos
  ]);
  const guardado = LIDO_DOS_TEXTOS.get(ficha.id);
  if (guardado && guardado.chave === chave) return guardado.lido;
  const doPersonagem = textosDoPersonagem(ficha);
  const textos = [...textosDaEspecie(ficha), ...doPersonagem];
  const lido = {
    movimentos: textos.flatMap(([, texto]) => movimentoNoTexto(texto)),
    visoes: textos.flatMap(([, texto]) => visaoNoTexto(texto)),
    // as da espécie já vêm prontas em tracos.van
    vantagens: doPersonagem
      .filter(([nome]) => !VANTAGEM_LIGADA.includes(nome))
      .flatMap(([nome, texto]) => vantagensNoTexto(texto).map(contra => ({ nome, contra })))
  };
  LIDO_DOS_TEXTOS.set(ficha.id, { chave, lido });
  return lido;
}

/* o que a escolha ou a forma ligada dá: [tipo, metros], paira */
function movimentoDoQueEstaLigado(ficha, contas) {
  const aPe = +contas.desl || 0;
  const ligados = [];
  const emFuria = !!(ficha.dmgX || {}).furia;
  // Coração Selvagem de 2024: o Falcão (14º) voa em fúria, sem armadura
  if (emFuria && !contas.armT && ((ficha.esc || {}).totem24 || []).includes('falcao') && temSubclasse(ficha, 'barbaro', 'coracao', 99, 14))
    ligados.push(['voo', aPe]);
  // Arauto da Tempestade no mar (6º)
  if (temSub14a(ficha, 'barbaro', 'arauto', 6) && escolhaDe(ficha, 'arauto') === 'mar') ligados.push(['nado', 9]);
  // Trilha Primordial (Raivoso Elemental, 40-ficha/230)
  if (trilhaPrimordial(ficha)) ligados.push(trilhaPrimordial(ficha));
  // Forma Estrelada, constelação do Dragão (10º)
  if (ficha.estrela === 'dragao' && nivelNaClasse(ficha, 'druida') >= 10) ligados.push(['voo', 6, true]);
  if (formaAlteradaDe(ficha) === FORMAS_DE_ALTERAR.agua) ligados.push(['nado', aPe]); // Alterar-se (259)
  return ligados;
}
const armaduraProibe = ({ armadura }, contas) => !!armadura && armadura.includes(contas.armT || '-');
/* com a armadura que o traço proíbe, nem o número pronto da espécie vale (aarakocra de cota de malha não voa) */
function semOMovimentoProibido(ficha, contas, mv) {
  lidoDosTextos(ficha)
    .movimentos.filter(movimento => armaduraProibe(movimento, contas))
    .forEach(({ tipos }) => tipos.forEach(tipo => delete mv[tipo]));
}
/* completa mv (o que já vinha da espécie, da forma e dos itens) com o que os textos dão */
function somaMovimentoDosTextos(ficha, contas, mv) {
  const aPe = +contas.desl || 0;
  const guarda = (tipo, metros) => (mv[tipo] = Math.max(+mv[tipo] || 0, metros));
  const { movimentos } = lidoDosTextos(ficha);
  movimentos
    .filter(movimento => !armaduraProibe(movimento, contas))
    .forEach(({ tipos, metros }) => tipos.forEach(tipo => guarda(tipo, metros === 'desl' ? aPe : metros)));
  movimentoDoQueEstaLigado(ficha, contas).forEach(([tipo, metros, paira]) => {
    guarda(tipo, metros);
    if (paira) mv.paira = true;
  });
  return mv;
}

/* visão no escuro, em metros: espécie, forma ativa e o que os textos dão */
function visaoNoEscuroDaFicha(ficha) {
  const daEspecie = Math.max(+(tracosDe(ficha) || {}).dv || 0, +(transformacaoAtiva(ficha) || {}).dv || 0);
  // os itens em uso também ("Visão no escuro 18 m (ou +18 m)" dos Óculos da Noite), um sentido por linha
  const dosItens = fontesFx(ficha).flatMap(([, efeito]) => (efeito.sent ? String(efeito.sent).split(/,\s*/).flatMap(visaoNoTexto) : []));
  const visoes = [...lidoDosTextos(ficha).visoes, ...dosItens];
  const semSoma = visoes.filter(({ mais }) => !mais).map(({ metros }) => metros);
  return visoes
    .filter(({ mais }) => mais)
    .reduce((atual, { metros, mais }) => (atual ? Math.max(atual + mais, metros) : metros), Math.max(daEspecie, ...semSoma));
}
