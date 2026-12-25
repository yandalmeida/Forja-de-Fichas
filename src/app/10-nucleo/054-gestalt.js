/* ================= GESTALT (regra opcional) =================
   O personagem sobe em duas classes ao mesmo tempo. Cada classe fica num "lado", e a cada nível entra um nível de cada lado:
   Guerreiro 5 / Ladino 3 // Mago 8 é um personagem de nível 8. A regra é a do Unearthed Arcana (conteúdo aberto), adaptada ao 5e:
   - nível do personagem: o do lado mais alto; PV e dados de vida: o maior dado de cada nível;
   - salvaguardas, treinos e perícias: o melhor das duas primeiras classes; características: as dos dois lados;
   - o que as duas dão igual no mesmo nível (aumento de atributo) conta uma vez;
   - espaços de magia: cada lado tem os seus (ficha.gestEsp muda isso, porque cada mesa usa de um jeito).
   Na ficha: gest (1 = ligado), gestEsp ('', 'maior' ou 'multi'), gestSv (salvaguardas que a regra marcou) e classes[i].lado (0 ou 1).
   Sem "lado" (fichas de antes), cada classe é um lado. Os botões ficam em mod/ficha/041. */

const ehGestalt = ficha => !!ficha.gest && (ficha.classes || []).length > 1;
const ESPACOS_DO_GESTALT = {
  '': 'Cada lado tem os seus (regra original)',
  maior: 'Só os do lado que tem mais',
  multi: 'Somados, como em multiclasse'
};
/* [[{ classe, i }, ...], ...]: um grupo por lado, com o índice de cada classe na ficha. Fora do gestalt, um lado só */
function ladosDaFicha(ficha) {
  const comIndice = (ficha.classes || []).map((classe, i) => ({ classe, i }));
  if (!ehGestalt(ficha)) return [comIndice];
  const lados = new Map();
  comIndice.forEach(item => {
    const lado = item.classe.lado ?? 'c' + item.i;
    lados.set(lado, [...(lados.get(lado) || []), item]);
  });
  return [...lados.values()];
}
const nivelDoLado = lado => lado.reduce((soma, { classe }) => soma + (+classe.n || 0), 0);
/* nível do personagem: a soma das classes ou, em gestalt, o lado mais alto */
const nivelDaFicha = ficha => Math.max(0, ...ladosDaFicha(ficha).map(nivelDoLado));
/* nível que os dois lados já alcançaram; menor que o do personagem quando falta subir um deles */
const nivelCompleto = ficha => Math.min(...ladosDaFicha(ficha).map(nivelDoLado));
/* esta classe foi a primeira do lado dela? (é ela que dá as salvaguardas e o treino completo) */
const primeiraDoLado = (ficha, i) => ladosDaFicha(ficha).some(lado => lado[0].i === i);
/* de que classe veio cada nível de um lado: [índice da classe, índice da classe, ...] */
const niveisDoLado = lado => lado.flatMap(({ classe, i }) => Array(Math.max(0, +classe.n || 0)).fill(i));

/* a classe que dá o dado de vida de cada nível: a de dado maior */
function classeDeCadaDado(ficha) {
  const lados = ladosDaFicha(ficha).map(niveisDoLado);
  const dado = i => (i == null ? 0 : CLASSES[ficha.classes[i].c].d);
  return Array.from({ length: nivelDaFicha(ficha) }, (_, nivel) => lados.map(lado => lado[nivel]).reduce((melhor, i) => (dado(i) > dado(melhor) ? i : melhor)));
}
/* quantos dados de vida cada classe tem */
function dadosDeVidaDaClasse(ficha, i) {
  return ehGestalt(ficha) ? classeDeCadaDado(ficha).filter(dona => dona === i).length : +ficha.classes[i].n || 0;
}

/* descer: com os lados diferentes, só o mais alto pode descer */
function classesQuePodemDescer(ficha) {
  const alto = nivelDaFicha(ficha);
  const todos = ladosDaFicha(ficha);
  const lados = nivelCompleto(ficha) < alto ? todos.filter(lado => nivelDoLado(lado) === alto) : todos;
  return lados.flatMap(lado => lado.map(({ i }) => i));
}
const nivelDepoisDeDescer = ficha => (nivelCompleto(ficha) < nivelDaFicha(ficha) ? nivelCompleto(ficha) : nivelDaFicha(ficha) - 1);

/* divide as classes nos dois lados mais parecidos possíveis: [5, 3, 8] vira [0, 0, 1] */
function repartEmLados(niveis) {
  let melhor = null;
  for (let mascara = 0; mascara < 2 ** Math.max(0, niveis.length - 1); mascara++) {
    const lados = niveis.map((_, i) => (i ? (mascara >> (i - 1)) & 1 : 0));
    const soma = lado => niveis.reduce((total, n, i) => total + (lados[i] === lado ? n : 0), 0);
    const trocas = lados.filter((lado, i) => i && lado !== lados[i - 1]).length;
    const nota = Math.abs(soma(0) - soma(1)) * 10 + trocas; // empate: vale o que segue a ordem escrita
    if (!melhor || nota < melhor.nota) melhor = { lados, nota };
  }
  return melhor ? melhor.lados : [];
}

/* espaços de magia de vários lados, do jeito que a mesa escolheu */
function juntaEspacos(ficha, listas) {
  if (ficha.gestEsp === 'maior') {
    const peso = espacos => espacos.length * 100 + espacos.reduce((soma, n) => soma + n, 0);
    return listas.reduce((maior, espacos) => (peso(espacos) > peso(maior) ? espacos : maior), []);
  }
  const soma = [];
  listas.forEach(espacos => espacos.forEach((n, circulo) => (soma[circulo] = (soma[circulo] || 0) + n)));
  return soma;
}
/* cada lado conta os espaços à parte? */
const espacosPorLado = ficha => ehGestalt(ficha) && ficha.gestEsp !== 'multi';

/* "Guerreiro 5 · Ladino 3"; em gestalt, "Guerreiro 5 / Ladino 3 // Mago 8" */
function nomesDasClasses(ficha, nome = classe => CLASSES[classe.c].n + ' ' + classe.n) {
  const gestalt = ehGestalt(ficha);
  return ladosDaFicha(ficha)
    .map(lado => lado.map(({ classe }) => nome(classe)).join(gestalt ? ' / ' : ' · '))
    .join(' // ');
}

/* com três classes ou mais, dá para escolher em que lado cada uma fica */
function ladoComBotoesHTML(lado, k) {
  const botoes = lado.map(
    ({ classe, i }) =>
      `<button class="chip" data-a="gestlado" data-v="${i}" title="Passar para o outro lado">${esc(CLASSES[classe.c].n + ' ' + classe.n)} ⇄</button>`
  );
  return `<div class="glado"><b>Lado ${k + 1}</b> <span class="mute">nível ${nivelDoLado(lado)}</span>${botoes.join('')}</div>`;
}
/* o cartão na aba Personagem, embaixo das classes */
function gestaltHTML(ficha) {
  const ligado = !!ficha.gest;
  const botao =
    `<button class="chip${ligado ? ' on' : ''}" data-a="gest" aria-pressed="${ligado}"` +
    ` title="Regra opcional: o personagem sobe em duas classes ao mesmo tempo.">Personagem gestalt</button>`;
  if (!ehGestalt(ficha)) return `<div class="gestalt">${botao}</div>`;
  const lados = ladosDaFicha(ficha);
  const falta = nivelDaFicha(ficha) - nivelCompleto(ficha);
  const conjuram = lados.filter(lado => lado.some(({ classe }) => ['full', 'half', 'artif', 'third', 'tab'].includes(conjuracaoDaClasse(ficha, classe).tipo)));
  return (
    `<div class="gestalt">${botao}` +
    (ficha.classes.length > 2 ? lados.map(ladoComBotoesHTML).join('') : '') +
    (falta
      ? `<div class="info">Falta subir ${falta === 1 ? 'um nível' : falta + ' níveis'} no lado mais baixo. ` +
        `<button class="btn sm" data-a="lvl">Completar</button></div>`
      : '') +
    (conjuram.length > 1
      ? `<label for="gest-esp">Espaços de magia dos dois lados</label><select id="gest-esp" data-f="gestEsp" data-r>` +
        Object.entries(ESPACOS_DO_GESTALT)
          .map(([valor, texto]) => `<option value="${valor}"${(ficha.gestEsp || '') === valor ? ' selected' : ''}>${texto}</option>`)
          .join('') +
        `</select>`
      : '') +
    `<details><summary>Como funciona</summary><p class="mute">A cada nível você ganha um nível de cada lado e fica com as características das duas classes. ` +
    `PV e dados de vida usam o maior dado, e as salvaguardas e os treinos são os das duas primeiras classes. ` +
    `Aumento de atributo que as duas dão no mesmo nível conta uma vez só. Nas perícias, vale a classe que escolhe mais, com a lista das duas.</p></details></div>`
  );
}

/* salvaguardas da primeira classe de cada lado; gestSv lembra quais a regra marcou, para desmarcar depois */
function acertaSalvaguardasDoGestalt(ficha) {
  (ficha.gestSv || []).forEach(atributo => delete ficha.saves[atributo]);
  delete ficha.gestSv;
  if (!ehGestalt(ficha)) return;
  const dosLados = ladosDaFicha(ficha).flatMap(lado => CLASSES[lado[0].classe.c].sv || []);
  const novas = [...new Set(dosLados)].filter(atributo => !ficha.saves[atributo]);
  novas.forEach(atributo => (ficha.saves[atributo] = 1));
  if (novas.length) ficha.gestSv = novas;
}

/* ---- assistente de criação: rascunho.gest com a segunda classe em rascunho.mc[0], sempre no nível do personagem ---- */
function acertaRascunhoGestalt(rascunhoAtual) {
  const segunda = (rascunhoAtual.mc || [])[0] || {};
  const serve = c => c !== rascunhoAtual.classe && CLASSES[c] && !CLASSES[c].prest && especieLiberada(rascunhoAtual, CLASSES[c]);
  const c = serve(segunda.c) ? segunda.c : Object.keys(CLASSES).find(serve);
  rascunhoAtual.mc = [{ c, n: +rascunhoAtual.nivel, sk: c === segunda.c ? segunda.sk || '' : '' }];
}
/* a classe do rascunho; em gestalt, uma mistura com o melhor das duas (perícias, salvaguardas e dado de vida) */
function classeDoRascunho(rascunhoAtual) {
  const primeira = CLASSES[rascunhoAtual.classe];
  const segunda = rascunhoAtual.gest && CLASSES[((rascunhoAtual.mc || [])[0] || {}).c];
  if (!segunda) return primeira;
  const juntas = campo => [...new Set([...primeira[campo], ...segunda[campo]])];
  return {
    ...primeira,
    n: primeira.n + ' // ' + segunda.n,
    d: Math.max(primeira.d, segunda.d),
    k: Math.max(primeira.k, segunda.k),
    sk: juntas('sk'),
    sv: juntas('sv')
  };
}
function gestaltNoAssistenteHTML(ficha) {
  if (ehSw(ficha)) return '';
  const botao =
    `<button class="chip${ficha.gest ? ' on' : ''}" data-a="wgest" aria-pressed="${!!ficha.gest}">Personagem gestalt</button>` +
    `<p class="mute" style="font-size:14px;margin:6px 0 0">Regra opcional: sobe em duas classes ao mesmo tempo e fica com as características das duas. Combine com o mestre.</p>`;
  if (!ficha.gest) return `<div class="card" style="margin-top:14px"><h3>Gestalt</h3>${botao}</div>`;
  const [segunda] = ficha.mc;
  const nivelDaSubclasse = REGRAS_DND.subNv(segunda.c, ficha.sis);
  return (
    `<div class="card" style="margin-top:14px"><h3>Gestalt</h3>${botao}<div class="f2" style="margin-top:10px">` +
    `<div><label for="mc-c0">Segunda classe</label><select id="mc-c0" data-mcw="c" data-i="0">` +
    Object.entries(CLASSES)
      .filter(([k, v]) => k !== ficha.classe && !v.prest && especieLiberada(ficha, v))
      .map(([k, v]) => `<option value="${k}"${k === segunda.c ? ' selected' : ''}>${esc(v.n)}</option>`)
      .join('') +
    `</select></div><div><label for="mc-s0">${termoDoModo('subclasse')}</label>` +
    (segunda.n >= nivelDaSubclasse
      ? `<select id="mc-s0" data-mcw="sk" data-i="0">${opcoesDeSubclasse(segunda.c, segunda.sk, ficha)}</select>`
      : `<div class="info" style="min-height:44px">No nível ${nivelDaSubclasse}</div>`) +
    `</div></div></div>`
  );
}
