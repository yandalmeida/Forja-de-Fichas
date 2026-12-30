/* ================= HOLOCRON: a enciclopédia do SW5e =================
   O "Tomo" do modo SW5e: tudo o que está no catálogo window.SW5E (classes e arquétipos, espécies, antecedentes, talentos,
   poderes de Força e de Tecnologia, armas, armaduras e itens), com busca e uma página por verbete.
   Módulo baixado na primeira vez que alguém abre o Tomo no SW5e (entrada em 70-tomo/010-tomo.js, desenhaTomo).
   Endereços: #tomo (capa), #tomo/<seção> (lista) e #tomo/<seção>/<chave> (verbete). O estilo fica em src/estilo/35-sw5e.css (.hc-). */

const SECOES = [
  ['classes', 'Classes', '⚔', 'As dez classes e seus arquétipos'],
  ['especies', 'Espécies', '🧬', 'Povos da galáxia'],
  ['antecedentes', 'Antecedentes', '📜', 'De onde o personagem vem'],
  ['talentos', 'Talentos', '★', 'Vantagens de quem já tem estrada'],
  ['poderes', 'Poderes', '✦', 'Poderes da Força e de Tecnologia'],
  ['combate', 'Combate', '🗡', 'Manobras, formas, estilos, maestrias e opções de classe'],
  ['equipamento', 'Equipamento', '🔧', 'Armas, armaduras, escudos e itens'],
  ['bestiario', 'Bestiário', '👾', 'Droides, soldados, feras e outras ameaças']
];
const NOME_PERICIA = k => (PERICIAS.find(x => x[0] === k) || [k, k])[1]; // no SW5e, PERICIAS já tem os nomes do SW5e (periciasDoModo)
const NOME_ATRIBUTO = a => SIGLA_DO_ATRIBUTO[a] || String(a).toUpperCase();
const PROGRESSAO = { full: 'conjurador completo', '3/4': 'três quartos de conjurador', half: 'meio conjurador', arch: 'pelo arquétipo', none: '' };
const GRUPO_ARMA = { blaster: 'Blaster', vibro: 'Vibroarma', sabre: 'Arma de luz' };
const TIPO_ARMADURA = { l: 'leve', m: 'média', p: 'pesada', e: 'escudo' };
const OPCOES_DE_COMBATE = [
  ['manobras', 'm_', 'Manobra'],
  ['formas', 'f_', 'Forma de sabre de luz'],
  ['estilos', 'e_', 'Estilo de luta'],
  ['maestrias', 'x_', 'Maestria de combate'],
  ['classe', 'c_', 'Opção de classe']
];
const QUEM_USA = {
  Manobra: 'Guerreiro (do 2º nível), Erudito e Especialista Tático. Cada uma gasta um dado de superioridade.',
  'Forma de sabre de luz': 'Guardião dos arquétipos de forma (3º nível) e o talento Iniciado nas Formas.',
  'Estilo de luta': 'Guerreiro (1º nível), Guardião e Batedor (2º nível) e o talento Estilista de Combate.',
  'Maestria de combate': 'O talento Mestre de Combate.'
};
const busca = { q: '', circulo: '', escola: '', livro: '', tipo: '' };
/* tipos da seção Equipamento, pelo começo do id do verbete */
const TIPOS_DE_EQUIPAMENTO = { a_: 'Armas', d_: 'Armaduras e escudos', i_: 'Itens', p_: 'Itens aprimorados', m_: 'Modificações' };
const normal = t =>
  tiraAcentos(String(t || ''))
    .toLowerCase()
    .trim();

/* nomes originais das classes de SW5e (ferramentas/sw5e/dados/base.json, campo "nome"): o catálogo do site ainda não os traz */
const CLASSES_SW_EM_INGLES = {
  sw_berserker: 'Berserker',
  sw_consular: 'Consular',
  sw_engenheiro: 'Engineer',
  sw_guerreiro: 'Fighter',
  sw_guardiao: 'Guardian',
  sw_monge: 'Monk',
  sw_operativo: 'Operative',
  sw_erudito: 'Scholar',
  sw_batedor: 'Scout',
  sw_sentinela: 'Sentinel'
};
/* busca em inglês: cada coisa do catálogo traz o nome original em 'en' (ferramentas/sw5e/gera.py), que aparece no verbete;
   a chave do catálogo ("affect_mind", "bounty_hunter") vira palavras e também entra na busca. */
const chaveEmIngles = chave =>
  String(chave || '')
    .replace(/^[adipmfexc]_(?=[a-z])/, '') // prefixo da seção (a_ arma, m_ manobra...)
    .replace(/_/g, ' ');
/* ---------- os verbetes: cada seção vira uma lista de {sec, id, n, sub (linha de baixo), texto (para a busca), corpo()} ---------- */
function verbetes() {
  const catalogo = window.SW5E;
  const lista = [];
  for (const [id, c] of Object.entries(catalogo.CLASSES)) {
    lista.push({
      sec: 'classes',
      id,
      n: c.n,
      sub: `Dado de vida d${c.d} · ${Object.keys(c.sub || {}).length} arquétipos`,
      texto: [c.r, ...Object.values(c.sub || {}).map(x => x.n), ...Object.keys(c.sub || {}).map(chaveEmIngles)].join(' '),
      en: c.en || CLASSES_SW_EM_INGLES[id] || '',
      corpo: () => classeHTML(id, c)
    });
  }
  for (const [id, e] of Object.entries(catalogo.RACAS)) {
    lista.push({
      sec: 'especies',
      id,
      n: e.n,
      en: e.en,
      sub: atributosTexto(e.a) || e.tam,
      livro: e.pk,
      texto: e.bio + ' ' + e.nota,
      corpo: () => especieHTML(e)
    });
  }
  for (const [id, b] of Object.entries(catalogo.BGS)) {
    lista.push({ sec: 'antecedentes', id, n: b.n, en: b.en, sub: b.caract, livro: b.pk, texto: b.r, corpo: () => antecedenteHTML(b) });
  }
  for (const [id, t] of Object.entries(catalogo.TALENTOS)) {
    lista.push({
      sec: 'talentos',
      id,
      n: t.n,
      en: t.en,
      sub: t.req ? 'Pré-requisito: ' + t.req : 'Talento',
      livro: t.pk,
      texto: t.r,
      corpo: () => talentoHTML(t)
    });
  }
  for (const [id, p] of Object.entries(catalogo.PODERES)) {
    lista.push({
      sec: 'poderes',
      id,
      n: p.n,
      en: p.en,
      sub: (p.nv ? p.nv + 'º círculo' : 'À vontade') + ' · ' + p.esc,
      livro: p.pk,
      texto: p.res,
      poder: p,
      corpo: () => poderHTML(p)
    });
  }
  /* opções de combate: chave com prefixo do grupo (m_ manobra, f_ forma, e_ estilo, x_ maestria) */
  for (const [grupo, prefixo, nome] of OPCOES_DE_COMBATE) {
    for (const [id, o] of Object.entries((catalogo.OPCOES || {})[grupo] || {})) {
      const sub = o.cls ? quemUsaOpcao(o) : [nome + (o.tipo ? ' ' + o.tipo : ''), o.ativ].filter(Boolean).join(' · ');
      lista.push({ sec: 'combate', id: prefixo + id, n: o.n, en: o.en, sub, livro: o.pk, texto: o.r, corpo: () => opcaoHTML(o, nome) });
    }
  }
  const equipamento = catalogo.EQUIP || { ARMAS: {}, ARMADURAS: {}, ITENS: {} };
  for (const [id, a] of Object.entries(equipamento.ARMAS)) {
    lista.push({
      sec: 'equipamento',
      id: 'a_' + id,
      n: a.n,
      en: a.en,
      sub: `${GRUPO_ARMA[a.grupo]} ${a.cat} · ${swDanoTxt(a)}`,
      livro: a.pk,
      texto: a.ptxt,
      corpo: () => armaHTML(a)
    });
  }
  for (const [id, a] of Object.entries(equipamento.ARMADURAS)) {
    const sub = a.tipo === 'e' ? `Escudo · +${a.ca} na CA` : `Armadura ${TIPO_ARMADURA[a.tipo]} · CA ${a.ca}`;
    lista.push({ sec: 'equipamento', id: 'd_' + id, n: a.n, en: a.en, sub, livro: a.pk, texto: a.ptxt || '', corpo: () => armaduraHTML(a) });
  }
  for (const [id, it] of Object.entries(equipamento.ITENS)) {
    lista.push({
      sec: 'equipamento',
      id: 'i_' + id,
      n: it.n,
      en: it.en,
      sub: (it.grupo ? it.grupo[0].toUpperCase() + it.grupo.slice(1) : 'Item') + ' · ' + creditos(it.preco),
      livro: it.pk,
      texto: it.r,
      corpo: () => itemHTML(it)
    });
  }
  for (const [tabela, prefixo, rotulo] of [
    ['APRIMORADOS', 'p_', 'Item aprimorado'],
    ['MODIFICACOES', 'm_', 'Modificação']
  ]) {
    for (const [id, familia] of Object.entries(equipamento[tabela] || {})) {
      lista.push({
        sec: 'equipamento',
        id: prefixo + id,
        n: familia.n,
        en: familia.en,
        sub: `${rotulo} · ${familia.grupo} · ${raridadesTexto(familia)}`,
        livro: familia.pk,
        texto: familia.r,
        corpo: () => aprimoradoHTML(familia)
      });
    }
  }
  /* bestiário: os inimigos do SW5e (o mesmo do modo SW5e na mesa, srdm em 50-oficina/080-monstros.js), em módulo à parte */
  if (bestiarioPronto) {
    for (const m of Object.values(monstrosDoModo())) {
      const sub = `ND ${m.nd} · ${m.tam} · ${m.tipoM}`;
      lista.push({
        sec: 'bestiario',
        id: m.id.replace(/^sw5e_/, ''),
        n: m.nome,
        en: m.en,
        sub,
        texto: m.en,
        corpo: () => fichaDoMonstroHTML(monstroDoSrd(m.id) || m)
      });
    }
  }
  for (const verbete of lista) if (verbete.sec !== 'bestiario') verbete.chave = chaveEmIngles(verbete.id);
  return lista;
}
let INDICE = null;
let bestiarioPronto = false;
const indice = () => (INDICE = INDICE || verbetes());
const creditos = v => (v ? String(v).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.') + ' cr' : '—');
const atributosTexto = a =>
  Object.entries(a || {})
    .map(([k, v]) => `${NOME_ATRIBUTO(k)} +${v}`)
    .join(', ');

/* ---------- pedaços de página ---------- */
const fatos = L =>
  `<dl class="hc-fatos">` +
  L.filter(([, v]) => v !== '' && v != null)
    .map(([r, v]) => `<div><dt>${r}</dt><dd>${v}</dd></div>`)
    .join('') +
  `</dl>`;
const caracteristicas = (L, de) =>
  L.map(
    ([nv, n, t]) =>
      `<div class="hc-car"><span class="hc-nv">${nv}º</span><div><b>${esc(n)}</b>${de ? ` <small>${esc(de)}</small>` : ''}` + `<p>${esc(t)}</p></div></div>`
  ).join('');
const link = (sec, id, n) => `<a href="#tomo/${sec}/${encodeURIComponent(id)}">${esc(n)}</a>`;

function classeHTML(id, classe) {
  const conjura = [classe.forca !== 'none' && 'Força: ' + PROGRESSAO[classe.forca], classe.tec !== 'none' && 'Tecnologia: ' + PROGRESSAO[classe.tec]]
    .filter(Boolean)
    .join(' · ');
  const arquetipos = Object.entries(classe.sub || {});
  return (
    `<p class="hc-lead">${esc(classe.r)}</p>` +
    fatos([
      ['Dado de vida', 'd' + classe.d],
      ['Salvaguardas', classe.sv.map(NOME_ATRIBUTO).join(', ')],
      ['Perícias', `${classe.k} entre ${classe.sk.map(NOME_PERICIA).join(', ')}`],
      ['Armas', (classe.armas || []).map(armaRegraTexto).join('; ')],
      ['Poderes', conjura || 'Não conjura (alguns arquétipos sim)'],
      ['Aumentos de atributo', classe.asi.map(n => n + 'º').join(', ')]
    ]) +
    `<h2>Características</h2>${caracteristicas(classe.f)}<h2>Arquétipos</h2><div class="hc-arqs">` +
    arquetipos
      .map(
        ([ak, a]) =>
          `<details class="hc-arq">` +
          `<summary>` +
          `<b>${esc(a.n)}</b>${a.pk ? ` <small>${nomeDoLivro(a.pk)}</small>` : ''}${a.r ? `<span>${esc(a.r)}</span>` : ''}` +
          `</summary>${caracteristicas(a.f)}</details>`
      )
      .join('') +
    `</div>`
  );
}
/* "vibro:marcial:+fin" → "vibroarmas marciais com acuidade" */
function armaRegraTexto(regra) {
  const [grupo, cat, cond] = regra.split(':');
  const nome = { blaster: 'blasters', vibro: 'vibroarmas', sabre: 'armas de luz' }[grupo];
  const categoria = cat === '*' ? 'todos os' : cat === 'simples' ? '' : 'marciais';
  const PROPS = { fin: 'acuidade', dex: 'Destreza', hvy: 'pesada', spc: 'especial', two: 'duas mãos', str: 'Força', aut: 'automática' };
  const resto = !cond
    ? ''
    : cond[0] === '+'
      ? ' com ' + PROPS[cond.slice(1)]
      : ' sem ' +
        cond
          .slice(1)
          .split(',')
          .map(p => PROPS[p])
          .join(', ');
  if (cat === '*') return `todas as ${nome}`.replace('todas as blasters', 'todos os blasters');
  return `${nome} ${cat === 'simples' ? 'simples' : categoria}${resto}`.trim();
}
/* "+1 em 2 à escolha", "+1 em FOR ou CON" */
function escolhaDeAtributo(esc) {
  if (!esc) return '';
  if (esc.vs) return esc.vs.map(v => '+' + v).join(' e ') + ' à escolha';
  return esc.de ? `+${esc.v} em ${esc.de.map(NOME_ATRIBUTO).join(' ou ')}` : `+${esc.v} em ${esc.n} à escolha`;
}
function especieHTML(ficha) {
  return (
    `<p class="hc-lead">${esc(ficha.bio || '')}</p>` +
    fatos([
      ['Atributos', [atributosTexto(ficha.a), escolhaDeAtributo(ficha.esc)].filter(Boolean).join(', ')],
      ['Tamanho', ficha.tam],
      ['Deslocamento', String(ficha.m).replace('.', ',') + ' m'],
      ['Visão no escuro', ficha.dv ? ficha.dv + ' m' : ''],
      ['Perícias', (ficha.sk || []).map(NOME_PERICIA).join(', ')],
      ['Idiomas', (ficha.idi || []).join(', ')]
    ]) +
    `<h2>Traços</h2>` +
    (ficha.tr || []).map(([n, t]) => `<div class="hc-car"><div><b>${esc(n)}</b><p>${esc(t)}</p></div></div>`).join('')
  );
}
function antecedenteHTML(b) {
  const tal = (b.talentos || []).map(k => window.SW5E.TALENTOS[k] && link('talentos', k, window.SW5E.TALENTOS[k].n)).filter(Boolean);
  return (
    `<p class="hc-lead">${esc(b.r)}</p>` +
    fatos([
      ['Perícias', (b.skQ < b.sk.length ? `${b.skQ} entre ` : '') + b.sk.map(NOME_PERICIA).join(', ')],
      ['Ferramentas', esc(b.fer)],
      ['Idiomas', esc(b.idi)],
      ['Equipamento', esc(b.equip)],
      ['Talento (escolha um)', tal.join(', ')]
    ]) +
    `<h2>${esc(b.caract)}</h2><p>${esc(b.caract_txt)}</p>`
  );
}
function talentoHTML(t) {
  return (
    fatos([
      ['Pré-requisito', esc(t.req)],
      ['Atributo', (t.a || []).length ? '+1 em ' + t.a.map(NOME_ATRIBUTO).join(' ou ') : '']
    ]) + `<p>${esc(t.r)}</p>`
  );
}
/* opção de classe: "Engenheiro (Engenharia Armormecânica) · 5º nível" */
function quemUsaOpcao(o) {
  const classe = (window.SW5E.CLASSES[o.cls] || {}).n || o.cls;
  const arq = o.arq && ((window.SW5E.CLASSES[o.cls] || {}).sub || {})[o.arq];
  return classe + (arq ? ' (' + arq.n + ')' : '') + (o.nv > 1 ? ' · ' + o.nv + 'º nível' : '');
}
function opcaoHTML(o, nome) {
  const tipo = o.tipo ? nome + ' ' + o.tipo : nome;
  const quem = o.cls ? quemUsaOpcao(o) : QUEM_USA[nome] || '';
  return (
    fatos([
      ['Tipo', esc(tipo)],
      ['Ativação', esc(o.ativ || '')],
      ['Pré-requisito', esc(o.req || '')],
      ['Quem usa', esc(quem)]
    ]) + `<p>${esc(o.r)}</p>`
  );
}
function poderHTML(p) {
  return (
    fatos([
      ['Círculo', p.nv ? p.nv + 'º' : 'À vontade'],
      ['Tipo', p.esc === 'Tecnologia' ? 'Poder de Tecnologia' : 'Poder da Força · ' + p.esc],
      ['Tempo', esc(p.t)],
      ['Alcance', esc(p.a)],
      ['Duração', (p.conc ? 'Concentração, ' : '') + esc(p.dur)],
      ['Pré-requisito', esc(p.req || '')]
    ]) +
    `<p>${esc(p.res)}</p>` +
    (p.up ? `<p><b>Em círculos maiores.</b> ${esc(p.up)}</p>` : '')
  );
}
function armaHTML(a) {
  return (
    fatos([
      ['Tipo', `${GRUPO_ARMA[a.grupo]} ${a.cat}`],
      ['Dano', swDanoTxt(a)],
      ['Propriedades', esc(a.ptxt)],
      ['Alcance', esc(a.alc || '')],
      ['Preço', creditos(a.preco)],
      ['Peso', a.kg ? String(a.kg).replace('.', ',') + ' kg' : '']
    ]) +
    (a.r ? `<p>${esc(a.r)}</p>` : '') +
    propriedadesHTML(a.pp, 'ARMAS')
  );
}
/* o que cada propriedade da arma ou da armadura faz (SW5E.PROPS, de ferramentas/sw5e/pt/propriedades.json) */
function propriedadesHTML(chaves, tabela) {
  const textos = (window.SW5E.PROPS || {})[tabela] || {};
  const linhas = (chaves || []).map(k => textos[k]).filter(p => p && p[1]);
  if (!linhas.length) return '';
  return (
    `<h2>Propriedades</h2>` +
    linhas.map(([n, t]) => `<div class="hc-car"><div><b>${esc(n[0].toUpperCase() + n.slice(1))}</b><p>${esc(t)}</p></div></div>`).join('')
  );
}
function armaduraHTML(a) {
  return (
    fatos([
      ['Tipo', a.tipo === 'e' ? 'Escudo' : 'Armadura ' + TIPO_ARMADURA[a.tipo]],
      ['CA', a.tipo === 'e' ? '+' + a.ca : a.ca + (a.tipo === 'l' ? ' + DES' : a.tipo === 'm' ? ' + DES (até 2)' : '')],
      ['Propriedades', esc(a.ptxt || '')],
      ['Furtividade', a.furt ? 'desvantagem' : ''],
      ['Preço', creditos(a.preco)],
      ['Peso', a.kg ? String(a.kg).replace('.', ',') + ' kg' : '']
    ]) + propriedadesHTML(a.pp, 'ARMADURAS')
  );
}
const raridadesTexto = ({ v }) => (v.length > 1 ? `${SW_RARIDADES[v[0][1]]} a ${SW_RARIDADES[v[v.length - 1][1]]}` : SW_RARIDADES[v[0][1]]);
/* um item aprimorado e os graus dele: se só os números mudam, um texto com "16/18/20"; se as frases mudam, um texto por grau */
function aprimoradoHTML(familia) {
  const nomeDoGrau = ([nome, raridade]) => (nome && nome !== SW_RARIDADES[raridade] ? `${nome} (${SW_RARIDADES[raridade]})` : SW_RARIDADES[raridade]);
  const valores = [...familia.r.matchAll(/\{([^}]*)\}/g)].flatMap(m => m[1].split('|'));
  const soNumeros = valores.every(v => v.length > 0 && v.length <= 9);
  const semRepetir = familia.r.replace(/\{([^}]*)\}/g, (tudo, lista) => {
    const partes = lista.split('|');
    return partes.every(p => p === partes[0]) ? partes[0] : partes.join('/');
  });
  const textos =
    familia.v.length === 1 || soNumeros
      ? `<p>${esc(semRepetir)}</p>`
      : familia.v.map((grau, i) => `<div class="hc-car"><div><b>${esc(nomeDoGrau(grau))}</b><p>${esc(swTextoDoGrau(familia.r, i))}</p></div></div>`).join('');
  return (
    fatos([
      ['Tipo', esc(familia.grupo)],
      [familia.v.length > 1 ? 'Graus' : 'Raridade', esc(familia.v.map(nomeDoGrau).join(', '))],
      ['Sintonia', familia.sint ? 'sim' : ''],
      ['Preço', 'combine com o mestre']
    ]) +
    textos +
    (familia.pp || []).map(([tabela, chave]) => propriedadesHTML([chave], tabela)).join('')
  );
}
function itemHTML(it) {
  return (
    fatos([
      ['Preço', creditos(it.preco)],
      ['Peso', it.kg ? String(it.kg).replace('.', ',') + ' kg' : '']
    ]) + `<p>${esc(it.r || '')}</p>`
  );
}

/* ---------- telas ---------- */
const topo = (titulo, volta) =>
  `<header class="hc-topo"><div><p class="hc-selo">Holocron</p><h1>${titulo}</h1></div>` +
  (volta ? `<a class="btn" href="${volta}">← Voltar</a>` : '<a class="btn" href="#inicio">← Início</a>') +
  `</header>`;
const caixaBusca = () =>
  `<input id="hcq" class="hc-busca" type="search"` +
  ` placeholder="Procurar no Holocron, em português ou inglês (ex.: wookiee, sabre, force push)" value="${esc(busca.q)}"` +
  ` autocomplete="off" aria-label="Procurar no Holocron">`;
const nomeDoLivro = l => SW_PACOTES['sw5e_' + l] || 'Livro básico';
const linha = v =>
  `<a class="hc-item"${ladoDe(v) ? ` data-lado="${ladoDe(v)}"` : ''} href="#tomo/${v.sec}/${encodeURIComponent(v.id)}">` +
  `<b>${esc(v.n)}</b><small>${esc(v.sub || '')}${v.livro ? ' · ' + nomeDoLivro(v.livro) : ''}</small></a>`;

/* capa: o holocron (um cubo de luz que gira sobre o projetor) e os arquivos como cristais de memória.
   O cubo é só enfeite (aria-hidden); com "menos movimento" ele para (35-sw5e.css). */
const CUBO =
  `<div class="hc-holo" aria-hidden="true"><div class="hc-feixe"></div><div class="hc-cubo">${'<i></i>'.repeat(6)}</div>` +
  `<div class="hc-projetor"></div></div>`;
function capaHTML() {
  const L = indice();
  const conta = sec => L.filter(v => v.sec === sec).length;
  const cristal = ([k, n, ic, d], i) =>
    `<a class="hc-secao" href="#tomo/${k}" style="--i:${i}"><span class="hc-ic" aria-hidden="true">${ic}</span><b>${n}</b>` +
    `<small>${d}</small><i>${conta(k)} registros</i></a>`;
  return (
    `<header class="hc-capa"><div class="hc-capa-txt"><p class="hc-selo">Holocron</p><h1>Saber da galáxia</h1>` +
    `<p class="hc-leitura">${L.length} registros em ${SECOES.length} arquivos de memória</p></div>${CUBO}` +
    `<a class="btn hc-volta" href="#inicio">← Início</a></header>${caixaBusca()}` +
    `<div id="hcres">${busca.q ? resultadosHTML() : ''}</div>` +
    `<div class="hc-secoes">${SECOES.map(cristal).join('')}</div>${favoritosHTML()}`
  );
}
function resultadosHTML() {
  const q = normal(busca.q);
  if (!q) return '';
  const noNome = v => normal(v.n).includes(q) || normal(v.en).includes(q) || normal(v.chave).includes(q); // português ou o original em inglês
  const achados = indice().filter(v => noNome(v) || normal(v.texto).includes(q));
  achados.sort((a, b) => (noNome(b) ? 1 : 0) - (noNome(a) ? 1 : 0));
  if (!achados.length) return '<p class="mute">Nada encontrado.</p>';
  return (
    `<div class="hc-lista">${achados.slice(0, 60).map(linha).join('')}</div>` +
    (achados.length > 60 ? `<p class="mute">Mostrando 60 de ${achados.length}.</p>` : '')
  );
}
function listaHTML(sec) {
  const [, nome] = SECOES.find(s => s[0] === sec) || [];
  if (!nome) return semVerbete();
  let lista = indice().filter(v => v.sec === sec);
  /* seção que mistura o livro básico e os extras ganha o filtro de livro */
  const livros = [...new Set(lista.map(v => v.livro || 'basico'))];
  let filtros = '';
  if (sec === 'poderes') {
    filtros =
      `<div class="hc-filtros"><select id="hc-esc" aria-label="Tipo de poder"><option value="">Todos os poderes</option>` +
      ['Universal', 'Luz', 'Sombra', 'Tecnologia'].map(e => `<option${busca.escola === e ? ' selected' : ''}>${e}</option>`).join('') +
      `</select><select id="hc-cir" aria-label="Círculo"><option value="">Todos os círculos</option>` +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        .map(n => `<option value="${n}"${busca.circulo === String(n) ? ' selected' : ''}>${n ? n + 'º círculo' : 'À vontade'}</option>`)
        .join('') +
      `</select></div>`;
    lista = lista.filter(v => (!busca.escola || v.poder.esc === busca.escola) && (busca.circulo === '' || String(v.poder.nv) === busca.circulo));
    lista.sort((a, b) => a.poder.nv - b.poder.nv || a.n.localeCompare(b.n, 'pt'));
  } else lista.sort((a, b) => a.n.localeCompare(b.n, 'pt'));
  if (sec === 'equipamento') {
    const opcoes = Object.entries(TIPOS_DE_EQUIPAMENTO).map(([k, n]) => `<option value="${k}"${busca.tipo === k ? ' selected' : ''}>${n}</option>`);
    filtros = `<div class="hc-filtros"><select id="hc-tipo" aria-label="Tipo de equipamento"><option value="">Todos os tipos</option>${opcoes.join('')}</select></div>`;
    if (busca.tipo) lista = lista.filter(v => v.id.startsWith(busca.tipo));
  }
  if (livros.length > 1) {
    const opcoes = livros.map(l => `<option value="${l}"${busca.livro === l ? ' selected' : ''}>${nomeDoLivro(l)}</option>`).join('');
    const seletor = `<select id="hc-liv" aria-label="Livro"><option value="">Todos os livros</option>${opcoes}</select>`;
    filtros = filtros ? filtros.replace(/<\/div>$/, seletor + '</div>') : `<div class="hc-filtros">${seletor}</div>`;
    if (livros.includes(busca.livro)) lista = lista.filter(v => (v.livro || 'basico') === busca.livro);
  }
  return topo(nome, '#tomo') + filtros + `<p class="mute">${lista.length} verbetes</p><div class="hc-lista">${lista.map(linha).join('')}</div>`;
}
/* lado da Força de um verbete: os poderes do lado sombrio projetam em vermelho, como um holocron Sith */
const ladoDe = v => (v.poder && v.poder.esc === 'Sombra' ? 'sombra' : v.poder && v.poder.esc === 'Luz' ? 'luz' : '');
function verbeteHTML(sec, id) {
  const v = indice().find(x => x.sec === sec && x.id === id);
  if (!v) return semVerbete();
  const [, nomeSecao] = SECOES.find(s => s[0] === sec);
  const lado = ladoDe(v);
  return (
    `<div class="hc-proj"${lado ? ` data-lado="${lado}"` : ''}>${topo(esc(v.n), '#tomo/' + sec)}` +
    (v.en ? `<p class="hc-sub hc-en" lang="en" style="font-style:italic;margin-top:-6px">${esc(v.en)}</p>` : '') +
    `<p class="hc-sub">${esc(nomeSecao)} · ${esc(v.sub || '')}${v.livro ? ' · ' + nomeDoLivro(v.livro) : ''}</p>` +
    `<div class="row hc-acoes" style="gap:8px;margin:0 0 12px">${botaoFavorito(sec + '/' + id)}` +
    `<button class="btn sm" data-a="hclink">🔗 Copiar link</button></div>` +
    `<article class="hc-verbete">${v.corpo()}</article></div>`
  );
}
const semVerbete = () => topo('Verbete não encontrado', '#tomo') + '<p>Esse verbete não existe no Holocron.</p>';

/* favoritos e "copiar link", como no Tomo das Brasas (plano de padronização, P12). Os favoritos ficam neste aparelho. */
const CHAVE_FAVORITOS = 'forja.holocron.fav';
function favoritos() {
  try {
    const L = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS) || '[]');
    return Array.isArray(L) ? L : [];
  } catch (e) {
    return [];
  }
}
function gravaFavoritos(L) {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(L.slice(0, 60)));
  } catch (e) {}
}
const ehFavorito = chave => favoritos().includes(chave);
const botaoFavorito = chave =>
  `<button class="btn sm" data-a="hcfav" data-k="${esc(chave)}"` +
  ` aria-pressed="${ehFavorito(chave)}">${ehFavorito(chave) ? '★ Nos favoritos' : '⭐ Favoritar'}</button>`;
function favoritosHTML() {
  const lista = favoritos()
    .map(k => {
      const [sec, ...resto] = k.split('/');
      return indice().find(v => v.sec === sec && v.id === resto.join('/'));
    })
    .filter(Boolean);
  return lista.length ? `<h2 class="hc-fav-t">★ Favoritos</h2><div class="hc-lista">${lista.map(linha).join('')}</div>` : '';
}
Object.assign(act, {
  hcfav(botao) {
    const k = botao.dataset.k,
      L = favoritos(),
      i = L.indexOf(k);
    i < 0 ? L.unshift(k) : L.splice(i, 1);
    gravaFavoritos(L);
    botao.setAttribute('aria-pressed', String(i < 0));
    botao.textContent = i < 0 ? '★ Nos favoritos' : '⭐ Favoritar';
  },
  hclink() {
    const url = location.href,
      ok = () => mostraRolagem({ label: 'Link copiado', total: '🔗', det: 'Quem abrir vai direto a este verbete do Holocron.' });
    try {
      navigator.clipboard.writeText(url).then(ok, () => mostraRolagem({ label: 'Link do verbete', total: '🔗', det: esc(url) }));
    } catch (e) {
      mostraRolagem({ label: 'Link do verbete', total: '🔗', det: esc(url) });
    }
  }
});

function desenhaHolocron() {
  poeEstiloDoHolocron();
  if (!bestiarioPronto) {
    carregaBestiarioSw().then(() => {
      if (bestiarioPronto || !Object.keys(monstrosDoModo()).length) return;
      bestiarioPronto = true;
      INDICE = null;
      if (view === 'tomo' && modoDoSite() === 'sw5e') desenhaHolocron();
    });
  }
  /* o conteúdo expandido também entra no Holocron: baixa se ainda não veio */
  if (!window.SW5E.comExpandido && window.SW5E_EC_URL) {
    carregaSw5e(true).then(
      () => {
        INDICE = null;
        if (view === 'tomo' && modoDoSite() === 'sw5e') desenhaHolocron();
      },
      () => {}
    );
  }
  const tela = $('#v-tomo');
  const [, sec, id] = location.hash.replace(/^#/, '').split('/');
  let chave = id;
  try {
    chave = decodeURIComponent(id || '');
  } catch (e) {}
  tela.innerHTML = `<div class="hc">${!sec ? capaHTML() : chave ? verbeteHTML(sec, chave) : listaHTML(sec)}</div>`;
}

/* busca e filtros (só valem com o Holocron na tela) */
document.addEventListener('input', e => {
  if (e.target.id !== 'hcq') return;
  busca.q = e.target.value;
  const res = $('#hcres');
  if (res) res.innerHTML = resultadosHTML();
});
document.addEventListener('change', evento => {
  if (evento.target.id === 'hc-esc') busca.escola = evento.target.value;
  else if (evento.target.id === 'hc-tipo') busca.tipo = evento.target.value;
  else if (evento.target.id === 'hc-liv') busca.livro = evento.target.value;
  else if (evento.target.id === 'hc-cir') busca.circulo = evento.target.value;
  else return;
  desenhaHolocron();
});

export { desenhaHolocron, indice as indiceDoHolocron };
