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

/* poderes em que o jogador escolhe quais ficam prontas. circulos: { círculo: quantas }, ou quantas: total de qualquer círculo.
   lista: escolhe no catálogo daquela classe; sem lista, escolhe entre as magias que já estão na ficha (o grimório) */
const MAGIAS_A_ESCOLHER = [
  { id: 'maestria', classe: 'mago', nivel: 18, nome: 'Maestria em Magia', circulos: { 1: 1, 2: 1 }, dica: 'No círculo mínimo, não gastam espaço.' },
  {
    id: 'assinatura',
    classe: 'mago',
    nivel: 20,
    nome: 'Magias Assinatura',
    circulos: { 3: 2 },
    dica: 'Cada uma sai 1× sem espaço por descanso curto ou longo.'
  },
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
  {
    id: 'arcanas',
    classe: 'clerigo',
    sub: /arcano/,
    nivel: 17,
    nome: 'Magias de mago do Domínio Arcano',
    circulos: { 6: 1, 7: 1, 8: 1, 9: 1 },
    lista: 'mago',
    dica: ''
  }
];
const escolhasDeMagia = ficha =>
  MAGIAS_A_ESCOLHER.filter(regra => ficha.classes.some(k => k.c === regra.classe && +k.n >= regra.nivel && (!regra.sub || regra.sub.test(k.sk || ''))));
/* em 2014, a magia da Maestria só sai de graça se estiver preparada: ela continua contando no limite */
const escolhaFicaPronta = (ficha, regra) => !(regra.id === 'maestria' && ficha.sis === '2014');
const vagasDaEscolha = (regra, circulo) => (regra.circulos ? regra.circulos[circulo] || 0 : regra.quantas);
const escolhidasNaMagia = (ficha, regra, circulo) => ficha.magias.filter(m => m.escolha === regra.id && (!regra.circulos || +m.nv === +circulo));
/* Maestria em Magia: no círculo dela, esta magia não gasta nada */
const conjuraAVontade = (ficha, magia) =>
  magia.escolha === 'maestria' && (ficha.sis !== '2014' || !!magia.prep) && escolhasDeMagia(ficha).some(regra => regra.id === 'maestria');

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
    junta((magiasDaSubclasse(ficha, classe).S || {}).mag, +classe.n, classe.c, ATRIBUTO_SEM_CONJURACAO[classe.c]);
  });
  (ficha.tl || []).forEach(talento => {
    const d = TALENTOS_E_ITENS.T[talento.k];
    if (d && d.mag) junta(d.mag, d.magCirc ? maiorCirculo(ficha) : nivelDaFicha(ficha), (ficha.classes[0] || {}).c, atributoDoTalento(ficha, talento, d));
  });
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
  const regras = Object.fromEntries(escolhasDeMagia(ficha).map(regra => [regra.id, regra]));
  ficha.magias = ficha.magias.filter(m => {
    if (m.escolha && !regras[m.escolha]) desfazEscolha(m);
    const escolhida = m.escolha && escolhaFicaPronta(ficha, regras[m.escolha]);
    if (escolhida) {
      m.auto = m.auto || 'ja';
      m.tag = 'sempre';
      m.prep = true;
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
/* tira a escolha da magia; o uso grátis das Magias Assinatura vai junto */
function desfazEscolha(magia) {
  if (magia.escolha === 'assinatura') delete magia.usos;
  delete magia.escolha;
}
/* cartões da aba Magias: um por poder que pede uma escolha */
function escolhasDeMagiaHTML(ficha) {
  return escolhasDeMagia(ficha)
    .map(regra => {
      const linha = (rotulo, circulo) => {
        const vagas = vagasDaEscolha(regra, circulo),
          escolhidas = escolhidasNaMagia(ficha, regra, circulo),
          opcoes = regra.lista ? escolhidas : ficha.magias.filter(m => magiaPodeSerEscolhida(ficha, regra, circulo, m));
        return (
          `<div style="border-bottom:1px solid var(--line);padding:6px 0"><span class="mute" style="font-size:13px">${rotulo} ` +
          `<b>${escolhidas.length}/${vagas}</b></span><div class="chips" style="margin-top:4px">` +
          opcoes
            .map(
              m =>
                `<button class="chip ${m.escolha === regra.id ? 'on' : ''}" data-a="magescolhe" data-k="${regra.id}"` +
                ` data-v="${ficha.magias.indexOf(m)}" aria-pressed="${m.escolha === regra.id}">${esc(m.nome)}</button>`
            )
            .join('') +
          (regra.lista && escolhidas.length < vagas
            ? `<button class="btn sm" data-a="catmag" data-l="${regra.lista}" data-esc="${regra.id}" data-nv="${circulo || ''}">+ Escolher no catálogo</button>`
            : '') +
          (!regra.lista && !opcoes.length ? `<span class="mute" style="font-size:13px">Ponha no grimório uma magia deste círculo para escolher.</span>` : '') +
          `</div></div>`
        );
      };
      return (
        `<div class="card" style="margin-bottom:12px"><h3>${esc(regra.nome)}</h3>` +
        (regra.circulos
          ? Object.keys(regra.circulos)
              .map(circulo => linha(circulo + 'º círculo', circulo))
              .join('')
          : linha('Escolhidas', '')) +
        `<p class="mute" style="font-size:13px;margin:8px 0 0">` +
        (escolhaFicaPronta(ficha, regra) ? 'Ficam sempre preparadas e não contam no limite. ' : 'Precisam estar preparadas. ') +
        `${regra.dica}</p></div>`
      );
    })
    .join('');
}
/* a Maestria de 2024 só aceita magia com tempo de uma ação */
function magiaPodeSerEscolhida(ficha, regra, circulo, magia) {
  if (magia.escolha === regra.id) return +magia.nv === +circulo;
  if (+magia.nv !== +circulo || magia.escolha || (magia.tag && magia.tag !== 'sempre')) return false;
  if ((magia.cls || regra.classe) !== regra.classe) return false;
  const doLivro = magiaDoCatalogo(ficha, magia.nome);
  return regra.id !== 'maestria' || ficha.sis === '2014' || !doLivro || doLivro.t === 'Ação';
}
