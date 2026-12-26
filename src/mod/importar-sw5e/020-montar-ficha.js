/* Monta a ficha da Forja a partir do arquivo. O resultado é { ficha, avisos, contas }: avisos são frases para a pessoa conferir. */

function atributosDoArquivo(arquivo, especie) {
  const melhorias = arquivo.classes
    .flatMap(classe => listaDe(classe.abilityScoreImprovements))
    .flatMap(melhoria => listaDe(melhoria && melhoria.abilitiesIncreased));
  const daEspecie = arquivo.species.abilityScoreImprovement || {};
  const doTalento = (arquivo.background && arquivo.background.feat && arquivo.background.feat.abilityScoreImprovements) || {};
  const ajustes = (arquivo.tweaks && arquivo.tweaks.abilityScores) || {};
  const atributos = {};
  for (const [ingles, k] of Object.entries(ATRIBUTO_EM_INGLES)) {
    const base =
      numeroDe(arquivo.baseAbilityScores[ingles], 10) +
      numeroDe(((especie && especie.a) || {})[k]) +
      numeroDe(daEspecie[ingles]) +
      numeroDe(doTalento[ingles]) +
      melhorias.filter(melhoria => melhoria.name === ingles).reduce((soma, melhoria) => soma + numeroDe(melhoria.value), 0);
    atributos[k] = Math.max(1, Math.min(30, ajusta((ajustes[ingles] || {}).score, base)));
  }
  return atributos;
}

function proficienciasDoArquivo(arquivo, ficha) {
  const treina = (nome, grau) => {
    const k = PERICIA_EM_INGLES[chaveDoNome(nome)];
    if (k) ficha.skills[k] = Math.max(grau, ficha.skills[k] || 0);
  };
  arquivo.classes.forEach(classe => {
    listaDe(classe.skills).forEach(nome => treina(nome, 1));
    listaDe(classe.expertise).forEach(nome => treina(nome, 2));
  });
  listaDe(arquivo.background && arquivo.background.skills).forEach(nome => treina(nome, 1));
  CLASSES[ficha.classes[0].c].sv.forEach(k => (ficha.saves[k] = 1));
  for (const [atributo, ajuste] of Object.entries((arquivo.tweaks && arquivo.tweaks.abilityScores) || {})) {
    const k = ATRIBUTO_EM_INGLES[atributo];
    if (k && ajuste && ajuste.savingThrowModifier && ajuste.savingThrowModifier.proficiency) ficha.saves[k] = 1;
    for (const [nome, pericia] of Object.entries((ajuste && ajuste.skills) || {})) {
      if (pericia && pericia.proficiency) treina(nome, pericia.proficiency === 'Expertise' ? 2 : 1);
    }
  }
}
/* perícia com número mexido à mão: a diferença vira bônus próprio (depois de a ficha saber fazer a conta dela) */
function periciasAjustadas(arquivo, ficha) {
  const contas = calcula(ficha);
  for (const ajuste of Object.values((arquivo.tweaks && arquivo.tweaks.abilityScores) || {}))
    for (const [nome, pericia] of Object.entries((ajuste && ajuste.skills) || {})) {
      const k = PERICIA_EM_INGLES[chaveDoNome(nome)];
      if (!k || !temAjuste(pericia)) continue;
      const diferenca = ajusta(pericia, contas.sk[k]) - contas.sk[k];
      if (diferenca) (ficha.skX = ficha.skX || {})[k] = { b: diferenca };
    }
}

/* ---- escolhas: talentos, estilos, manobras, descobertas ---- */
function poeTalento(ficha, chave, origem) {
  if (!chave || (ficha.tl.some(t => t.k === chave) && !/_(stylist|master)$/.test(chave))) return !!chave;
  ficha.tl.push({ k: chave, n: TALENTOS_E_ITENS.T[chave].n, src: origem }); // sem mexer em atributo: os do arquivo já são os finais
  return true;
}
/* põe a escolha no primeiro grupo da ficha que a oferece e devolve o grupo */
function poeEscolha(ficha, nome) {
  const chave = chaveDoNome(nome);
  const grupo = escGrupos(ficha).find(({ g }) => g.sw && g.o.some(o => o[0] === chave));
  if (!grupo) return null;
  const escolhidas = (ficha.esc[grupo.g.id] = ficha.esc[grupo.g.id] || []);
  if (!escolhidas.includes(chave)) escolhidas.push(chave);
  return grupo;
}
/* a mesma opção no catálogo, mesmo que a ficha não tenha direito a ela (maestria sem o talento, por exemplo) */
function opcaoDoCatalogo(nome) {
  const chave = chaveDoNome(nome);
  for (const grupo of Object.values((window.SW5E && SW5E.OPCOES) || {})) if (grupo[chave]) return grupo[chave];
  return null;
}
const comoCaracteristica = (n, t) => ({ n: textoDe(n, 120) || 'Característica', t: textoDe(t), nv: '' });

function escolhasDoArquivo(arquivo, ficha, avisos) {
  const fundo = arquivo.background || {};
  const naoAchados = [];
  const trocadas = []; // escritas à mão que viraram a versão do catálogo: o texto original vai para as anotações
  const talentos = [
    ...arquivo.classes.flatMap(classe =>
      listaDe(classe.abilityScoreImprovements)
        .filter(m => m && /^feat$/i.test(m.type || ''))
        .map(m => [m.name, 'SW5e.com'])
    ),
    ...(fundo.feat && fundo.feat.name
      ? [[fundo.feat.name, antecedentesDaEdicao(ficha)[ficha.bg] ? antecedentesDaEdicao(ficha)[ficha.bg].n : 'Antecedente']]
      : []),
    ...listaDe(arquivo.customFeats).map(nome => [nome, 'SW5e.com'])
  ];
  talentos.forEach(([nome, origem]) => {
    if (poeTalento(ficha, talentoDoArquivo(nome), origem)) return;
    if (poeEscolha(ficha, nome)) return;
    const opcao = opcaoDoCatalogo(nome);
    ficha.feats.push(comoCaracteristica(opcao ? opcao.n : nome, opcao ? opcao.r : 'Talento do sw5e.com que a Forja não tem.'));
    if (!opcao) naoAchados.push(nome);
  });
  // o que a pessoa escreveu à mão no site: se o nome existe no catálogo, entra a versão de lá (em português e com os efeitos automáticos)
  listaDe(arquivo.customFeatures).forEach(caracteristica => {
    const { name, content } = caracteristica;
    const opcao = opcaoDoCatalogo(name);
    if (poeTalento(ficha, talentoDoArquivo(name, content), 'SW5e.com') || poeEscolha(ficha, name)) trocadas.push(caracteristica);
    else if (opcao) {
      ficha.feats.push(comoCaracteristica(opcao.n, opcao.r));
      trocadas.push(caracteristica);
    } else ficha.feats.push(comoCaracteristica(name, content));
  });
  arquivo.classes.forEach(classe => {
    const nomes = [
      ...listaDe(classe.maneuvers),
      ...listaDe(classe.archetype && classe.archetype.maneuvers),
      ...listaDe(classe.discoveries).map(d => (d && d.name) || d),
      ...[classe.fightingStyle].filter(Boolean)
    ];
    nomes.forEach(nome => {
      if (poeEscolha(ficha, nome)) return;
      const opcao = opcaoDoCatalogo(nome);
      ficha.feats.push(comoCaracteristica(opcao ? opcao.n : nome, opcao ? opcao.r : ''));
      if (!opcao) naoAchados.push(nome);
    });
  });
  escGrupos(ficha).forEach(({ g, max }) => {
    const quantas = (ficha.esc[g.id] || []).length;
    if (quantas > max) avisos.push(`${g.n}: o arquivo traz ${quantas} e o nível dá ${max}. Entraram todas.`);
  });
  manobrasSoNoTexto(arquivo, ficha, avisos);
  if (naoAchados.length) avisos.push(`Não achei no catálogo e entrou só como texto: ${naoAchados.join(', ')}.`);
  return trocadas;
}
/* o site não deixa trocar manobra fora da lista dele, então muita gente escreve as que usa numa característica "Maneuver" */
function manobrasSoNoTexto(arquivo, ficha, avisos) {
  const manobras = (SW5E.OPCOES && SW5E.OPCOES.manobras) || {};
  const escolhidas = new Set(Object.values(ficha.esc).flat());
  const citadas = listaDe(arquivo.customFeatures)
    .filter(({ name }) => /^(maneuver|manobra)/i.test(name || ''))
    .flatMap(({ content }) => String(content || '').split('\n'))
    .map(linha => chaveDoNome(linha.split(':')[0]))
    .filter(chave => manobras[chave] && !escolhidas.has(chave));
  const nomes = [...new Set(citadas)].map(chave => manobras[chave].n);
  if (nomes.length)
    avisos.push(
      `O texto escrito à mão cita manobras que não estão na lista do site: ${nomes.join(', ')}. Se são as que você usa, troque em Escolhas de classe.`
    );
}

function poderesDoArquivo(arquivo, ficha, avisos) {
  const faltam = [];
  const poe = (nome, classe) => {
    const poder = poderDoArquivo(nome);
    if (!poder) {
      faltam.push(nome);
      return;
    }
    if (!ficha.magias.some(m => m.nome === poder.n)) ficha.magias.push({ nome: poder.n, nv: poder.nv, dano: '', prep: true, cls: classe, ab: '' });
  };
  arquivo.classes.forEach(crua => {
    const classe = classeDoArquivo(crua);
    const arquetipo = crua.archetype || {};
    [...listaDe(crua.techPowers), ...listaDe(crua.forcePowers), ...listaDe(arquetipo.techPowers), ...listaDe(arquetipo.forcePowers)].forEach(nome =>
      poe(nome, classe ? classe.c : ficha.classes[0].c)
    );
  });
  [...listaDe(arquivo.customTechPowers), ...listaDe(arquivo.customForcePowers)].forEach(nome => poe(nome, ficha.classes[0].c));
  if (faltam.length) avisos.push(`Poderes que não achei no catálogo: ${faltam.join(', ')}.`);
}

/* ---- equipamento ---- */
const quantidadeDe = item => Math.max(1, Math.min(9999, Math.round(numeroDe(item.quantity, 1))));
function armaComAjustes(arma, item, arquivo, ficha) {
  const ajustes = item.tweaks || {};
  const deTodas = (arquivo.tweaks && arquivo.tweaks.weapon) || {};
  const dado = ajustes.damageDice && numeroDe(ajustes.damageDice.dieSize);
  if (dado) arma.dado = String(arma.dado || '1d4').replace(/d\d+/, 'd' + dado);
  if (ajustes.toHit && /^(proficient|expertise)$/i.test(ajustes.toHit.proficiency || '')) arma.prof = true;
  arma.ativa = item.equipped === true;
  const conta = contaDoAtaque(ficha, arma, calcula(ficha));
  const semDado = calcula(ficha).m[conta.a];
  const acerto = ajusta(ajustes.toHit, ajusta(deTodas.toHit, conta.hit)) - conta.hit;
  const dano = ajusta(ajustes.damage, ajusta(deTodas.damage, semDado)) - semDado;
  if (acerto) arma.bonus = acerto;
  if (dano || acerto) arma.bdano = dano; // separado: bônus de acerto não vira bônus de dano
  const quantos = quantidadeDe(item);
  if (quantos > 1) arma.obs = `Tem ${quantos}. ${arma.obs || ''}`.trim();
  return arma;
}
function poeItem(ficha, chave, quantos, sintonizado) {
  const doCatalogo = TALENTOS_E_ITENS.I[chave];
  const especial = doCatalogo.cat !== 'Equipamento';
  for (let i = 0; i < (especial ? Math.min(quantos, 20) : 1); i++) {
    const antes = ficha.itens.length;
    adicionaItem(ficha, chave);
    const novo = ficha.itens[antes];
    if (novo && !especial) novo.q = quantos;
    else if (!novo && !especial) ficha.itens.find(x => x.k === chave).q += quantos - 1; // o mesmo item em duas linhas do arquivo
    if (novo && sintonizado) novo.eq = novo.sint = true;
  }
}
function poeArmaduraOuEscudo(ficha, chave, item) {
  const armadura = ARMADURAS['sw_' + chave];
  const id = uid();
  if (armadura) ficha.defesa.push({ id, t: 'armadura', k: 'sw_' + chave, n: armadura[0], bonus: 0, kg: PESO_DA_ARMADURA['sw_' + chave] || 0 });
  else ficha.defesa.push({ id, t: 'escudo', n: SW_ESCUDOS[chave].n, base: SW_ESCUDOS[chave].ca, bonus: 0, kg: SW_ESCUDOS[chave].kg });
  if (item.equipped !== true) return;
  if (armadura) ficha.defArm = id;
  else ficha.defEsc = id;
}
function itemProprio(ficha, item) {
  ficha.itens.push({
    k: '',
    n: textoDe(item.name, 120) || 'Item',
    q: quantidadeDe(item),
    kg: Math.round(numeroDe(item.weight) * 0.45 * 100) / 100,
    eq: false,
    sint: false,
    max: 0,
    cg: 0,
    ...(textoDe(item.description) ? { obs: textoDe(item.description) } : {})
  });
}
const DANO_EM_INGLES = {
  kinetic: 'cinético',
  energy: 'energia',
  ion: 'iônico',
  acid: 'ácido',
  cold: 'frio',
  fire: 'fogo',
  force: 'força',
  lightning: 'elétrico'
};
Object.assign(DANO_EM_INGLES, { necrotic: 'necrótico', poison: 'veneno', psychic: 'psíquico', sonic: 'sônico', true: 'verdadeiro' });
function armaPropria(item) {
  const dado = numeroDe(((item.tweaks || {}).damageDice || {}).dieSize, 4);
  return {
    nome: textoDe(item.name, 120) || 'Arma',
    dado: `${Math.max(1, numeroDe(item.damageNumberOfDice, 1))}d${dado}`,
    tipo: DANO_EM_INGLES[chaveDoNome(item.damageType)] || 'cinético',
    flag: '',
    props: [],
    prof: true,
    bonus: 0,
    attr: 'auto',
    kg: 0,
    obs: textoDe(item.description),
    ativa: true
  };
}
function equipamentoDoArquivo(arquivo, ficha, avisos) {
  const faltam = [];
  ficha.defesa = [];
  ficha.defArm = ficha.defEsc = '';
  listaDe(arquivo.equipment).forEach(item => {
    const chave = chaveDoNome(item.name);
    if (item.category !== 'EnhancedItem' && SW_ARMAS[chave]) {
      swArmasDaFicha(SW_ARMAS[chave], ficha).forEach(arma => ficha.armas.push(armaComAjustes(arma, item, arquivo, ficha)));
      return;
    }
    if (item.category !== 'EnhancedItem' && (ARMADURAS['sw_' + chave] || SW_ESCUDOS[chave])) return poeArmaduraOuEscudo(ficha, chave, item);
    const doCatalogo = itemDoArquivo(item.name, item.category === 'EnhancedItem');
    if (doCatalogo) return poeItem(ficha, doCatalogo, quantidadeDe(item), !!item.attuned);
    itemProprio(ficha, item);
    faltam.push(item.name);
  });
  listaDe(arquivo.customEquipment).forEach(item => {
    if (item.equipmentCategory === 'Weapon') {
      ficha.armas.push(armaComAjustes(armaPropria(item), item, arquivo, ficha));
      return;
    }
    const doCatalogo = itemDoArquivo(item.name, true);
    if (doCatalogo) return poeItem(ficha, doCatalogo, quantidadeDe(item), !!item.attuned);
    itemProprio(ficha, item);
    if (item.equipmentCategory === 'Armor') avisos.push(`A armadura própria “${textoDe(item.name, 80)}” entrou na mochila: o arquivo não diz a CA dela.`);
  });
  sincronizaDefesa(ficha);
  desarmadoDoArquivo(arquivo, ficha);
  if (faltam.length) avisos.push(`Itens que não achei no catálogo entraram só com o nome: ${faltam.join(', ')}.`);
}
/* golpe sem arma só vira linha se a pessoa mexeu nele no site */
function desarmadoDoArquivo(arquivo, ficha) {
  const ajustes = (arquivo.tweaks && arquivo.tweaks.unarmed) || null;
  if (!ajustes) return;
  const dado = numeroDe((ajustes.damageDice || {}).dieSize);
  if (!dado && !temAjuste(ajustes.toHit) && !temAjuste(ajustes.damage)) return;
  const golpe = {
    nome: 'Ataque desarmado',
    dado: '1d' + (dado || 1),
    tipo: 'cinético',
    flag: '',
    props: [],
    prof: true,
    bonus: 0,
    attr: 'for',
    kg: 0,
    obs: '',
    ativa: true
  };
  // no site, o ajuste das armas não vale para o golpe sem arma
  ficha.armas.push(armaComAjustes(golpe, { equipped: true, quantity: 1, tweaks: { toHit: ajustes.toHit, damage: ajustes.damage } }, {}, ficha));
}

/* ---- PV, CA e o que já foi gasto ---- */
function pvMaximoDoArquivo(arquivo, ficha) {
  const con = calcula(ficha).m.con;
  const fixo = !!(arquivo.settings && arquivo.settings.isFixedHitPoints);
  const nivel = ficha.classes.reduce((soma, classe) => soma + classe.n, 0);
  const doPrimeiro = CLASSES[ficha.classes[0].c].d;
  const dosOutros = arquivo.classes.reduce((soma, crua, i) => {
    const classe = classeDoArquivo(crua);
    const niveis = classe ? classe.n - (i ? 0 : 1) : 0;
    const media = classe ? CLASSES[classe.c].d / 2 + 1 : 0;
    const rolados = listaDe(crua.hitPoints).slice(0, niveis);
    // nível sem dado anotado conta pela média: melhor que perder os PV dele
    return soma + (fixo ? media * niveis : rolados.reduce((s, v) => s + numeroDe(v), 0) + media * Math.max(0, niveis - rolados.length));
  }, 0);
  return Math.max(1, ajusta(((arquivo.tweaks || {}).hitPoints || {}).maximum, doPrimeiro + dosOutros + nivel * con));
}
function vidaEDefesaDoArquivo(arquivo, ficha, avisos) {
  const estado = arquivo.currentStats || {};
  const pvDoSite = pvMaximoDoArquivo(arquivo, ficha);
  ficha.pv.bonus = pvDoSite - calcula(ficha).pv;
  const ajusteDaCa = (arquivo.tweaks || {}).armorClass;
  if (temAjuste(ajusteDaCa)) {
    const pelasRegras = calcula(ficha).ca;
    const diferenca = ajusta(ajusteDaCa, pelasRegras) - pelasRegras;
    if (diferenca) {
      ficha.caX = [{ id: uid(), n: 'Ajuste do sw5e.com', v: diferenca, on: true }];
      if (Number.isFinite(ajusteDaCa.override))
        avisos.push(
          `A CA está fixada em ${ajusteDaCa.override} no arquivo; pela armadura e pela DES daria ${pelasRegras}. Segui o arquivo: para usar a conta, desligue “Ajuste do sw5e.com” na CA.`
        );
    }
  }
  const contas = calcula(ficha);
  ficha.pv.atual = Math.max(0, contas.pv - numeroDe(estado.hitPointsLost));
  ficha.pv.temp = Math.max(0, numeroDe(estado.temporaryHitPoints));
  ficha.insp = !!estado.hasInspiration;
  const morte = estado.deathSaves || {};
  ficha.morte = { s: Math.min(3, numeroDe(morte.successes)), f: Math.min(3, numeroDe(morte.failures)) };
  ficha.classes.forEach((classe, i) => {
    const dado = 'd' + CLASSES[classe.c].d;
    const jaPostos = ficha.classes.slice(0, i).reduce((soma, outra, j) => soma + ('d' + CLASSES[outra.c].d === dado ? ficha.hd[j] || 0 : 0), 0);
    const gastos = Math.min(classe.n, numeroDe((estado.hitDiceUsed || {})[dado]) - jaPostos);
    if (gastos > 0) ficha.hd[i] = gastos;
  });
  const forca = numeroDe(estado.forcePointsUsed);
  const tec = numeroDe(estado.techPointsUsed);
  if (forca || tec) ficha.swPts = { ...(forca ? { forca } : {}), ...(tec ? { tec } : {}) };
  if (numeroDe(estado.superiorityDiceUsed)) ficha.res.sw_superioridade = numeroDe(estado.superiorityDiceUsed);
}

/* ---- textos ---- */
function notasDoArquivo(arquivo, ficha, trocadas) {
  const notas = [];
  const poe = (t, x) => textoDe(x) && notas.push({ id: uid(), t, x: textoDe(x, 20000) });
  poe('Anotações', arquivo.notes);
  const descricao = Object.entries(arquivo.characteristics || {})
    .filter(([campo, valor]) => DESCRICAO_EM_INGLES[campo] && textoDe(valor))
    .map(([campo, valor]) => `${DESCRICAO_EM_INGLES[campo]}: ${textoDe(valor)}`);
  poe('Descrição', descricao.join('\n'));
  const estado = arquivo.currentStats || {};
  poe(
    'Estado no sw5e.com',
    [numeroDe(estado.exhaustion) && `Exaustão: ${estado.exhaustion}`, listaDe(estado.conditions).length && `Condições: ${estado.conditions.join(', ')}`]
      .filter(Boolean)
      .join('\n')
  );
  const proficiencias = [
    ...listaDe(arquivo.customProficiencies).map(p => `${p.name}${/expertise/i.test(p.proficiencyLevel || '') ? ' (especialização)' : ''}`),
    ...listaDe(arquivo.background && arquivo.background.toolProficiencies),
    ...arquivo.classes.map(classe => classe.toolProficiency).filter(Boolean)
  ];
  poe('Proficiências do sw5e.com', proficiencias.join('\n'));
  poe('Imagem no sw5e.com', arquivo.image);
  // o texto original fica guardado: alguém pode ter mudado a regra da casa ao escrever à mão
  poe('Texto original do que trocamos pelo catálogo', trocadas.map(({ name, content }) => `${textoDe(name, 120)}\n${textoDe(content)}`).join('\n\n'));
  if (notas.length) ficha.grupos.push({ id: uid(), n: 'Do sw5e.com', notas });
}
function idiomasDoArquivo(arquivo, ficha) {
  const nomes = [
    arquivo.species.language,
    ...listaDe(arquivo.background && arquivo.background.languages),
    ...listaDe(arquivo.customLanguages).map(idioma => (idioma && idioma.name) || idioma)
  ].filter(Boolean);
  const daEspecie = (especiesDaEdicao(ficha)[ficha.especie] || {}).idi || [];
  ficha.idiomas = [...new Set([...daEspecie, ...nomes.map(nome => IDIOMA_EM_INGLES[chaveDoNome(nome)] || textoDe(nome, 60).replace(/’/g, "'"))])];
}

/* pacotes opcionais (Expandido, Submundo) que alguma coisa da ficha usa: sem eles, a ficha esconderia o que veio */
function pacotesUsados(ficha) {
  const usados = new Set();
  const marca = coisa => coisa && SW_PACOTES[coisa.pk] && usados.add(coisa.pk);
  marca(PHB_2014.RACAS[ficha.especie]);
  marca(PHB_2014.BGS[ficha.bg]);
  ficha.classes.forEach(classe => marca((REGRAS_DND.SUB[classe.c] || {})[classe.sk]));
  ficha.tl.forEach(t => marca(TALENTOS_E_ITENS.T[t.k]));
  ficha.itens.forEach(item => marca(TALENTOS_E_ITENS.I[item.k]));
  ficha.magias.forEach(m => marca(MAGIAS_DND.porNome[m.nome.toLowerCase()]));
  const doCatalogo = item => item && item.pk && usados.add(pacoteSw(item));
  ficha.armas.forEach(arma => doCatalogo(SW_ARMAS[arma.swk]));
  ficha.defesa.forEach(peca => doCatalogo(SW5E.EQUIP.ARMADURAS[String(peca.k || '').slice(3)]));
  Object.values(ficha.esc)
    .flat()
    .forEach(k => Object.values(SW5E.OPCOES).forEach(grupo => doCatalogo(grupo[k])));
  return [...usados].filter(pk => SW_PACOTES[pk]);
}

function fichaDoSw5e(arquivo) {
  const avisos = [];
  const classes = arquivo.classes.map(classeDoArquivo);
  const desconhecidas = arquivo.classes.filter((_, i) => !classes[i]).map(classe => classe.name);
  if (desconhecidas.length) avisos.push(`Classe que a Forja não tem: ${desconhecidas.join(', ')}. Ela ficou de fora.`);
  const validas = classes.filter(Boolean);
  if (!validas.length) throw new Error('sem classe');
  arquivo.classes.forEach((crua, i) => {
    if (classes[i] && crua.archetype && crua.archetype.name && !classes[i].sk)
      avisos.push(`Não achei o arquétipo ${crua.archetype.name}: escolha um na ficha.`);
  });
  const todos = Object.keys(SW_PACOTES);
  const especie = chaveDoNome(arquivo.species.name);
  const fundo = chaveDoNome(arquivo.background && arquivo.background.name);
  const temEspecie = !!(PHB_2014.RACAS[especie] && ehPacoteSw(PHB_2014.RACAS[especie].pk));
  const temFundo = !!(PHB_2014.BGS[fundo] && ehPacoteSw(PHB_2014.BGS[fundo].pk));
  const primeiraEspecie = Object.keys(SW5E.RACAS)[0];
  if (!temEspecie)
    avisos.push(`Não achei a espécie ${arquivo.species.name || '(em branco)'}: ficou ${SW5E.RACAS[primeiraEspecie].n}. Troque na aba Personagem.`);
  if (!temFundo && fundo) avisos.push(`Não achei o antecedente ${arquivo.background.name}: entrou como antecedente próprio.`);
  const ficha = {
    id: uid(),
    v: 1,
    sis: '2014',
    mundo: 'sw5e',
    packs: ['sw5e', ...todos],
    nome: textoDe(arquivo.name, 80) || 'Ficha do sw5e.com',
    jogador: textoDe(arquivo.user, 80),
    especie: temEspecie ? especie : primeiraEspecie,
    bg: temFundo ? fundo : 'custom',
    bgc: temFundo ? undefined : { n: textoDe(arquivo.background && arquivo.background.name, 80) || 'Antecedente próprio', sk: [] },
    alinhamento: ALINHAMENTO_EM_INGLES[chaveDoNome((arquivo.characteristics || {}).alignment)] || textoDe((arquivo.characteristics || {}).alignment, 60),
    classes: validas,
    res: {},
    feats: [],
    attr: atributosDoArquivo(arquivo, temEspecie ? PHB_2014.RACAS[especie] : null),
    saves: {},
    skills: {},
    armadura: 'nenhuma',
    escudo: false,
    caBonus: 0,
    pv: { atual: 1, temp: 0, bonus: 0 },
    hd: {},
    morte: { s: 0, f: 0 },
    insp: false,
    armas: [],
    slots: {},
    pactUsed: 0,
    magias: [],
    talentos: '',
    equip: '',
    notas: '',
    moedas: { pc: 0, pp: 0, po: Math.max(0, Math.round(numeroDe(arquivo.credits))) },
    idiomas: [],
    ferr: {},
    itens: [],
    conc: '',
    inv: [],
    esc: {},
    tl: [],
    grupos: []
  };
  if (numeroDe(arquivo.experiencePoints) > 0) ficha.xp = numeroDe(arquivo.experiencePoints);
  proficienciasDoArquivo(arquivo, ficha);
  idiomasDoArquivo(arquivo, ficha);
  const trocadas = escolhasDoArquivo(arquivo, ficha, avisos);
  poderesDoArquivo(arquivo, ficha, avisos);
  equipamentoDoArquivo(arquivo, ficha, avisos);
  notasDoArquivo(arquivo, ficha, trocadas);
  ficha.packs = ['sw5e', ...pacotesUsados(ficha)];
  arrumaFicha(ficha);
  periciasAjustadas(arquivo, ficha);
  vidaEDefesaDoArquivo(arquivo, ficha, avisos);
  ajustesSemLugar(arquivo, avisos);
  return { ficha, avisos, contas: calcula(ficha) };
}
/* números mexidos no site que a ficha da Forja não tem onde guardar */
function ajustesSemLugar(arquivo, avisos) {
  const ajustes = arquivo.tweaks || {};
  const soltos = [
    [ajustes.initiative, 'iniciativa'],
    [ajustes.proficiencyBonus, 'bônus de proficiência'],
    [ajustes.passivePerception, 'Percepção passiva'],
    [(ajustes.speed || {}).base, 'deslocamento'],
    ...Object.entries(ajustes.abilityScores || {}).map(([nome, a]) => [
      a && a.savingThrowModifier,
      'salvaguarda de ' + String(ATRIBUTO_EM_INGLES[nome] || nome).toUpperCase()
    ]),
    ...Object.values(ajustes.techCasting || {}).map(a => [a, 'poderes de Tecnologia']),
    ...Object.values(ajustes.forceCasting || {}).map(a => [a, 'poderes da Força']),
    ...Object.values(ajustes.superiority || {}).map(a => [a, 'dados de superioridade'])
  ];
  const nomes = [...new Set(soltos.filter(([ajuste]) => temAjuste(ajuste)).map(([, nome]) => nome))];
  if (nomes.length) avisos.push(`Números mudados à mão no sw5e.com que a Forja recalcula: ${nomes.join(', ')}.`);
}
