/* ================= SW5e: CONTEÚDO NO MOTOR DO D&D =================
   O catálogo window.SW5E (src/catalogos/sw5e.js, gerado por ferramentas/sw5e/gera.py) entra nas mesmas tabelas que a
   ficha e o assistente de criação de 2014 usam, como um "pacote" com pk:'sw5e' (o mesmo jeito dos livros de D&D):
   - classes em CLASSES, R.FEAT/PHB_2014.FEAT (habilidades por nível), PHB_2014.ASI (níveis de aumento de atributo), PHB_2014.SUBNV (arquétipo no 3º);
   - arquétipos pelo carregaPacote (viram R.SUB[classe]['sw5e_<arquétipo>']);
   - espécies em PHB_2014.RACAS e os traços em TRACOS; antecedentes em PHB_2014.BGS e PROFS.BGX['2014'].
   O filtro por mundo (allowed, pacoteLiberado, especieLiberada) faz uma ficha de SW5e ver só o pacote sw5e e uma de D&D nunca vê-lo.
   Fica aqui, antes de 040-armazenamento, para que as fichas de SW5e já achem as suas classes quando forem arrumadas (norm).
   Os poderes de Força e de Tecnologia usam pontos, não espaços de magia (95-sw5e e o cálculo swp em calc). */
/* pacotes opcionais do SW5e: a chave é o pk do motor; no catálogo o conteúdo deles vem marcado com o fim do nome ('ec', 'wh').
   Ligados por ficha em f.packs (interruptor na criação e na ficha, swPacotesHTML em 95-sw5e/050-conteudo-expandido.js). */
const SW_PACOTES = { sw5e_ec: 'Conteúdo expandido', sw5e_wh: 'Submundo (Wretched Hives)' };
const pacoteSw = x => (x.pk ? 'sw5e_' + x.pk : 'sw5e');
/* a ficha usa algum pacote opcional? */
const swUsaExpandido = f => ehSw(f) && (f.packs || []).some(pk => SW_PACOTES[pk]);
/* ficha de SW5e cujo catálogo (o básico ou, se ela usa, o expandido) ainda não chegou no site publicado */
const swEsperaCatalogo = f => ehSw(f) && ((!window.SW5E && !!window.SW5E_URL) || (swUsaExpandido(f) && !window.SW5E_EC && !!window.SW5E_EC_URL));
/* o conteúdo expandido (window.SW5E_EC, src/catalogos/sw5e_ec.js) é outro arquivo e pode chegar depois do básico (95-sw5e/050).
   Aqui ele se junta às tabelas do window.SW5E; os registros abaixo podem rodar de novo sem repetir nada. */
function swJuntaExpandido() {
  const S = window.SW5E,
    extra = window.SW5E_EC;
  if (!S || !extra || S.comExpandido) return;
  for (const tabela of ['RACAS', 'BGS', 'TALENTOS', 'PODERES']) Object.assign(S[tabela], extra[tabela]);
  for (const [classe, c] of Object.entries(extra.CLASSES)) Object.assign(S.CLASSES[classe].sub, c.sub);
  for (const [grupo, itens] of Object.entries(extra.OPCOES)) Object.assign((S.OPCOES[grupo] = S.OPCOES[grupo] || {}), itens);
  for (const [grupo, itens] of Object.entries(extra.EQUIP)) Object.assign(S.EQUIP[grupo], itens);
  S.comExpandido = true;
}
swJuntaExpandido();
/* arquétipos por pacote: R.SUB[classe]['sw5e_<arquétipo>'] no livro básico e ['sw5e_ec_<arquétipo>'] no expandido */
function swRegistraArquetipos(chaveDaClasse, arquetipos) {
  const porPacote = {};
  for (const [k, a] of Object.entries(arquetipos)) (porPacote[pacoteSw(a)] = porPacote[pacoteSw(a)] || {})[k] = a;
  for (const [pk, sub] of Object.entries(porPacote)) carregaPacote({ id: pk, nativo2024: true, sub: { [chaveDaClasse]: sub } });
}
/* chave do arquétipo no catálogo a partir da chave na ficha */
const swChaveDoArquetipo = sk => String(sk || '').replace(/^sw5e_(ec_|wh_)?/, '');
/* linhagem ou mutação que o jogador escolhe na ficha (f.espEsc). Cada uma: [nome, '', { dv, tr: traço que ela troca, tx: texto,
   mais: o que entra nos traços (van, nat, movL = deslocamentos, skL = perícias) }]. Lidas por tracosDe (010) */
const ataqueNatural = nome => [{ n: nome, dado: '1d4', tipo: 'cinético', attr: 'f' }];
const linhagem = (tr, nome, tx, efeito = {}) => [nome, '', { tr, tx, ...efeito }];
const SW_LINHAGENS = {
  nikto: {
    lab: 'Linhagem',
    op: {
      montanha: linhagem(
        'Adaptação',
        "Montanha (Esral'sa)",
        'Especialização em Percepção pela audição. Vantagem em salvaguardas de CON contra exaustão por frio extremo.',
        { mais: { van: ['salvaguardas de CON contra exaustão por frio extremo'] } }
      ),
      palido: linhagem('Adaptação', "Pálido (Gluss'sa)", 'Prende a respiração por 15 minutos e nada a 9 m.', { mais: { movL: { nado: 9 } } }),
      verde: linhagem('Adaptação', "Verde (Kadas'sa)", 'Garras que causam 1d4 de dano cinético, escala a 9 m e floresta não é terreno difícil.', {
        mais: { movL: { escal: 9 }, nat: ataqueNatural('Garras') }
      }),
      vermelho: linhagem(
        'Adaptação',
        "Vermelho (Kajain'sa)",
        'Proficiência em Sobrevivência. Vantagem em salvaguardas de CON contra exaustão por calor extremo.',
        { mais: { skL: ['sobr'], van: ['salvaguardas de CON contra exaustão por calor extremo'] } }
      ),
      sul: linhagem('Adaptação', "Do Sul (M'shento'su)", 'Visão no escuro de 18 m.', { dv: 18 })
    }
  },
  theelin: {
    lab: 'Mutação',
    op: {
      cascos: linhagem('Mutação', 'Cascos Firmes (Balanced Hooves)', 'Vantagem em testes e salvaguardas contra ser derrubado.', {
        mais: { van: ['testes e salvaguardas contra ser derrubado'] }
      }),
      escuro: linhagem('Mutação', 'Visão no Escuro (Darkvision)', 'Enxerga no escuro a até 9 m, em tons de cinza.', { dv: 9 }),
      sentido: linhagem(
        'Mutação',
        'Sentido Apurado (Enhanced Senses)',
        'Escolha audição, visão ou olfato: conta como especialização em Percepção com esse sentido. Só texto: some na mesa quando valer.'
      ),
      reflexos: linhagem(
        'Mutação',
        'Reflexos Aguçados (Heightened Reflexes)',
        'Uma vez por descanso curto ou longo, soma 1d4 a um teste, ataque ou salvaguarda de DES, antes de saber o resultado.'
      ),
      desarmado: linhagem('Mutação', 'Lutador Desarmado (Unarmed Combatant)', 'Ataques desarmados causam 1d4 de dano cinético e têm acuidade.', {
        mais: { nat: ataqueNatural('Ataque desarmado') }
      })
    }
  }
};
function swRegistraConteudo(catalogo) {
  NOME_DOS_PACOTES.sw5e = 'SW5e (livro básico)';
  for (const [pk, nome] of Object.entries(SW_PACOTES)) NOME_DOS_PACOTES[pk] = 'SW5e (' + nome.toLowerCase() + ')';
  for (const [chave, classe] of Object.entries(catalogo.CLASSES)) {
    CLASSES[chave] = {
      n: classe.n,
      d: classe.d,
      sv: classe.sv,
      k: classe.k,
      sk: classe.sk,
      pk: 'sw5e',
      resumo: classe.r,
      armasProf: classe.armas || null, // regras de proficiência com armas (ver swProficiente, em 95-sw5e)
      listaMag: (classe.forca && classe.forca !== 'none') || (classe.tec && classe.tec !== 'none') || Object.values(classe.sub || {}).some(a => a.pc)
    };
    REGRAS_DND.FEAT[chave] = classe.f;
    PHB_2014.FEAT[chave] = classe.f;
    PHB_2014.SUBNV[chave] = 3;
    PHB_2014.ASI[chave] = classe.asi;
    swRegistraArquetipos(chave, classe.sub);
  }
  for (const [chave, especie] of Object.entries(catalogo.RACAS)) {
    PHB_2014.RACAS[chave] = {
      n: especie.n,
      m: especie.m,
      a: especie.a,
      esc: especie.esc,
      sk: especie.sk,
      idi: especie.idi,
      nota: especie.nota,
      pk: pacoteSw(especie),
      tam: especie.tam,
      ...(especie.pv ? { pv: especie.pv } : {}) // PV a mais por nível (Robustez)
    };
    /* traços que o cálculo e a ficha já entendem: visão no escuro, resistências, armadura natural (CA base + DES) e armas naturais */
    window.TRACOS[chave] = {
      tr: especie.tr,
      ...(especie.dv ? { dv: especie.dv } : {}),
      ...(especie.res && especie.res.length ? { res: especie.res } : {}),
      ...(especie.caBase ? { caBase: especie.caBase } : {}),
      ...(especie.caFixa ? { caFixa: especie.caFixa } : {}),
      ...(especie.nat ? { nat: especie.nat } : {}),
      ...(SW_LINHAGENS[chave] ? { esc: SW_LINHAGENS[chave] } : {})
    };
  }
  /* talentos: chave 'sw5e_<talento>' em TALENTOS_E_ITENS.T, categoria geral (servem no aumento de atributo e no antecedente) */
  for (const [chave, t] of Object.entries(catalogo.TALENTOS || {})) {
    TALENTOS_E_ITENS.T['sw5e_' + chave] = {
      n: t.n,
      cat: 'geral',
      pk: pacoteSw(t),
      r: (t.req ? 'Pré-requisito: ' + t.req + '. ' : '') + t.r,
      ...(t.fx && t.fx.saveAttr ? { a: 'todos' } : t.a ? { a: t.a } : {}), // Resiliente: +1 e a salvaguarda no atributo escolhido
      ...(t.fx ? { fx: t.fx } : {})
    };
  }
  for (const [chave, ant] of Object.entries(catalogo.BGS)) {
    const caracteristica = ant.caract ? 'Característica: ' + ant.caract + (ant.caract_txt ? '. ' + ant.caract_txt : '') + ' ' : '';
    const talentos = (ant.talentos || []).map(k => 'sw5e_' + k).filter(k => catalogo.TALENTOS && catalogo.TALENTOS[k.slice(5)]);
    const nomesTal = talentos.map(k => catalogo.TALENTOS[k.slice(5)].n).join(', ');
    PHB_2014.BGS[chave] = {
      n: ant.n,
      sk: ant.sk,
      skQ: ant.skQ,
      pk: pacoteSw(ant),
      talentos,
      r: caracteristica + (ant.fer ? 'Ferramentas: ' + ant.fer + '. ' : '') + (nomesTal ? 'Talento (escolhido ao terminar a ficha): ' + nomesTal + '.' : '')
    };
    PROFS.BGX['2014'][chave] = { idi: 1, it: [['Roupas comuns', 1, 1.5]], po: 0 };
  }
}
/* idiomas da galáxia: os das espécies do catálogo e alguns muito falados; trocam com os de D&D no modo SW5e (070-sistema-regras) */
const SW_IDIOMAS = { comuns: [], raros: ['Huttês', "Mando'a", 'Sith', 'Ryl'] };
function swRegistraIdiomas(S) {
  SW_IDIOMAS.comuns = [...new Set(Object.values(S.RACAS).flatMap(e => e.idi || []))].sort((a, b) => a.localeCompare(b));
}
if (window.SW5E) {
  swRegistraConteudo(window.SW5E);
  swRegistraIdiomas(window.SW5E);
}

/* ================= SW5e: PODERES DA FORÇA E DE TECNOLOGIA =================
   Em vez de espaços de magia, o SW5e usa pontos: conjurar um poder de círculo N custa N + 1 pontos (truques são à vontade).
   Tabelas do sistema SW5e para Foundry (module/config.mjs: powersKnown, powerPointsBase, powerMaxLevel, powerLimit),
   e a mesma conta de multiclasse dele (actor.mjs): os pontos de cada classe se somam (os de Tecnologia contam pela metade),
   e com mais de uma classe conjuradora o círculo máximo sai do "nível de conjurador" combinado na tabela completa.
   Progressões: full (Consular, Engenheiro), 3/4 (Sentinela), half (Guardião, Batedor), arch (arquétipos que conjuram). */
const SW_PODER = {
  conhecidos: {
    forca: {
      full: [0, 9, 11, 13, 15, 17, 19, 21, 23, 25, 26, 28, 29, 31, 32, 34, 35, 37, 38, 39, 40],
      '3/4': [0, 7, 9, 11, 13, 15, 17, 18, 19, 21, 22, 24, 25, 26, 28, 29, 30, 32, 33, 34, 35],
      half: [0, 5, 7, 9, 10, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24, 25, 27, 28, 29, 30],
      arch: [0, 0, 0, 4, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 22, 23, 24, 25]
    },
    tec: {
      full: [0, 6, 7, 9, 10, 12, 13, 15, 16, 18, 19, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
      '3/4': [0, 0, 0, 7, 8, 9, 11, 12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26],
      half: [0, 0, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
      arch: [0, 0, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]
    }
  },
  pontosPorNivel: { full: 4, '3/4': 3, half: 2, arch: 1 },
  circuloMaximo: {
    full: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 9, 9],
    '3/4': [0, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 7],
    half: [0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5],
    arch: [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4]
  },
  /* a partir deste círculo, cada círculo só pode ser conjurado uma vez por descanso longo */
  limite: { full: 6, '3/4': 5, half: 4, arch: 4 }
};
const SW_TIPO_DE_ESCOLA = esc => (esc === 'Tecnologia' ? 'tec' : 'forca');

/* progressão de poder de uma classe da ficha ('none' se não conjura): o arquétipo pode dar uma (Saqueador, Enganador...) */
function swProgressao(classe, tipo) {
  const C = window.SW5E && window.SW5E.CLASSES[classe.c];
  if (!C) return 'none';
  const arq = classe.sk ? C.sub[swChaveDoArquetipo(classe.sk)] : null;
  const doArq = arq && arq.pc && arq.pc[tipo];
  if (doArq && doArq !== 'none') return doArq;
  return (tipo === 'forca' ? C.forca : C.tec) || 'none';
}

/* pontos, poderes conhecidos, círculo máximo, limite, CD e ataque de cada tipo (forca, tec) da ficha */
/* talentos que trocam o atributo de conjuração: o mais alto dos dois é o que vale */
function swAtributosDeConjuracao(ficha, modificadores) {
  const atributos = { int: 'int', sab: 'sab', car: 'car' };
  const troca = (no, por) => {
    if (modificadores[por] > modificadores[atributos[no]]) atributos[no] = por;
  };
  const astuto = {};
  if (swVezesEscolhida(ficha, 'int_sab')) astuto.sab = 'int';
  if (swVezesEscolhida(ficha, 'int_car')) astuto.car = 'int';
  for (const no in astuto) troca(no, astuto[no]);
  const espiritual = (ficha.tl || []).find(t => t.k === 'sw5e_spiritual_techcaster');
  if (espiritual && espiritual.a) troca('int', espiritual.a);
  return atributos;
}
function swPoderesCalcula(ficha, modificadores, pb, it) {
  const out = {};
  const usa = swAtributosDeConjuracao(ficha, modificadores);
  for (const tipo of ['forca', 'tec']) {
    let classes = 0,
      pontos = 0,
      nivelConjurador = 0,
      conhecidos = 0,
      maiorNivel = 0,
      progMaior = null;
    for (const cl of ficha.classes || []) {
      const prog = swProgressao(cl, tipo),
        n = +cl.n || 0;
      if (!SW_PODER.pontosPorNivel[prog] || n < 1) continue;
      if (prog === 'half' && tipo === 'tec' && n < 2) continue; /* o Batedor só começa a conjurar no 2º nível */
      classes++;
      conhecidos += SW_PODER.conhecidos[tipo][prog][Math.min(20, n)];
      pontos += n * SW_PODER.pontosPorNivel[prog];
      nivelConjurador += n * (SW_PODER.circuloMaximo[prog][20] / 9);
      if (n > maiorNivel) {
        maiorNivel = n;
        progMaior = prog;
      }
    }
    if (!classes) continue;
    if (tipo === 'tec') pontos /= 2;
    nivelConjurador = Math.min(20, Math.round(nivelConjurador));
    const circuloMax = classes === 1 ? SW_PODER.circuloMaximo[progMaior][Math.min(20, maiorNivel)] : SW_PODER.circuloMaximo.full[nivelConjurador];
    /* bônus nos pontos: SAB ou CAR (escolha) na Força, INT na Tecnologia */
    const atrPontos =
      tipo === 'tec' ? 'int' : ficha.swAtr === 'sab' || ficha.swAtr === 'car' ? ficha.swAtr : modificadores.sab >= modificadores.car ? 'sab' : 'car';
    // Afinidade Bendu (Consular): SAB e CAR, os dois, somam nos pontos de Força
    const bendu = tipo === 'forca' && swVezesEscolhida(ficha, 'bendu') > 0;
    const bonusDePontos = bendu ? modificadores[usa.sab] + modificadores[usa.car] : modificadores[usa[atrPontos]];
    const max = Math.max(0, Math.round(pontos) + bonusDePontos);
    const usados = Math.min(max, +(ficha.swPts || {})[tipo] || 0);
    /* CD e ataque: Força usa SAB na luz, CAR na sombra e o escolhido (ou o maior) nos universais; Tecnologia usa INT */
    const atrUni = ficha.swUni === 'sab' || ficha.swUni === 'car' ? ficha.swUni : modificadores.sab >= modificadores.car ? 'sab' : 'car';
    const especialista = swVezesEscolhida(ficha, tipo === 'tec' ? 'conj_tec' : 'conj_forca') ? 1 : 0; // Especialista em Conjuração
    const por = escolhido => {
      const atr = usa[escolhido];
      const base = pb + modificadores[atr] + especialista;
      return { atr, cd: 8 + base + ((it && it.cd) || 0), atk: base + ((it && it.atkMag) || 0) };
    };
    out[tipo] = {
      max,
      usados,
      resta: max - usados,
      conhecidos,
      circuloMax,
      limite: SW_PODER.limite[progMaior],
      atrPontos,
      escolas: tipo === 'tec' ? { Tecnologia: por('int') } : { Luz: por('sab'), Sombra: por('car'), Universal: por(atrUni) },
      altos: (ficha.swAlto || {})[tipo] || []
    };
  }
  return out;
}

/* poderes no catálogo de magias do motor (aba, catálogo, rolagens e mesa usam MAGIAS_DND); só fichas de SW5e os veem (pk 'sw5e') */
function swRegistraPoderes(S) {
  if (!S.PODERES) return;
  const conjuradores = { forca: new Set(), tec: new Set() };
  for (const [chave, C] of Object.entries(S.CLASSES)) {
    if (C.forca && C.forca !== 'none') conjuradores.forca.add(chave);
    if (C.tec && C.tec !== 'none') conjuradores.tec.add(chave);
    for (const a of Object.values(C.sub || {})) {
      if (a.pc && a.pc.forca !== 'none') conjuradores.forca.add(chave);
      if (a.pc && a.pc.tec !== 'none') conjuradores.tec.add(chave);
    }
  }
  for (const [chave, poder] of Object.entries(S.PODERES)) {
    const tipo = SW_TIPO_DE_ESCOLA(poder.esc);
    const jaRegistrado = MAGIAS_DND.byId && MAGIAS_DND.byId['sw_' + chave];
    if (jaRegistrado) {
      jaRegistrado.cl = [...conjuradores[tipo]]; // o expandido pode trazer arquétipos que conjuram
      continue;
    }
    /* um poder com o mesmo nome de uma magia de D&D ganha um sufixo (a ficha acha a definição pelo nome) */
    let nome = poder.n;
    if (MAGIAS_DND.porNome[nome.toLowerCase()]) nome += tipo === 'tec' ? ' (Tecnologia)' : ' (Força)';
    const magiaNova = {
      id: 'sw_' + chave,
      pk: pacoteSw(poder),
      n: nome,
      nv: poder.nv,
      esc: poder.esc,
      cl: [...conjuradores[tipo]],
      t: poder.t,
      a: poder.a,
      dur: poder.dur,
      conc: !!poder.conc,
      rit: false,
      raios: false,
      kind: poder.kind || '',
      dado: poder.dado || '',
      tipo: poder.tipo || '',
      up: poder.up || '',
      res: poder.res + (poder.req ? ' (Pré-requisito: ' + poder.req + '.)' : ''),
      swTipo: tipo
    };
    MAGIAS_DND.lista.push(magiaNova);
    MAGIAS_DND.porNome[nome.toLowerCase()] = magiaNova;
    if (MAGIAS_DND.byId) MAGIAS_DND.byId[magiaNova.id] = magiaNova;
  }
}
if (window.SW5E) swRegistraPoderes(window.SW5E);

/* ================= SW5e: EQUIPAMENTO =================
   Armas (blasters, vibroarmas, sabres de luz) ficam em SW_ARMAS e só aparecem nas fichas de SW5e (95-sw5e/030-equipamento).
   Armaduras entram na tabela ARMADURAS do motor com chave 'sw_<armadura>' (o cálculo da CA já sabe lidar: CA base, leve/média/pesada);
   armaduraDoModo(f) separa as do SW5e das de D&D em toda lista de armaduras. Escudos ficam em SW_ESCUDOS (+1, +2 ou +3 na CA).
   Itens (equipamento, kits, munição) entram em TALENTOS_E_ITENS.I como 'sw5e_<item>' com pk 'sw5e'. Preços em créditos. */
const SW_ARMAS = {},
  SW_ESCUDOS = {};
function swRegistraEquipamento(S) {
  const E = S.EQUIP;
  if (!E) return;
  Object.assign(SW_ARMAS, E.ARMAS);
  for (const [chave, a] of Object.entries(E.ARMADURAS)) {
    if (a.tipo === 'e') {
      SW_ESCUDOS[chave] = a;
      continue;
    }
    ARMADURAS['sw_' + chave] = [a.n, a.ca, a.tipo];
  }
  for (const [chave, it] of Object.entries(E.ITENS)) {
    TALENTOS_E_ITENS.I['sw5e_' + chave] = { n: it.n, cat: 'Equipamento', pk: pacoteSw(it), kg: it.kg, r: it.r, preco: it.preco, swGrupo: it.grupo };
  }
  swRegistraFamilias(E.APRIMORADOS, 'sw5e_ap_', 'Aprimorado', () => '');
  swRegistraFamilias(
    E.MODIFICACOES,
    'sw5e_mod_',
    'Modificação',
    familia => (SW_TIPO_DE_MODIFICACAO[familia.grupo] || 'Modificação de ' + familia.grupo) + '. '
  );
}
/* Itens aprimorados e modificações: o catálogo tem uma família por item (granada criogênica) com os graus dela (comum, forte, mortal...).
   Cada grau vira um item da ficha, 'sw5e_ap_<família>_<raridade>' ou 'sw5e_mod_<família>_<raridade>'. No texto, {a|b|c} é o valor de cada grau. */
const SW_RARIDADES = ['padrão', 'premium', 'protótipo', 'avançado', 'lendário', 'artefato'];
const swTextoDoGrau = (texto, grau) => String(texto || '').replace(/\{([^}]*)\}/g, (tudo, valores) => valores.split('|')[grau]);
const SW_TIPO_DE_MODIFICACAO = { 'implante cibernético': 'Implante cibernético', aprimoramento: 'Aprimoramento de item (espaço extra do chassi)' };
/* explicação das propriedades que a modificação dá: familia.pp = [['ARMAS','bru']], textos em SW5E.PROPS */
function swExplicaPropriedades(familia) {
  const textos = (window.SW5E && window.SW5E.PROPS) || {};
  return (familia.pp || [])
    .map(([tabela, chave]) => (textos[tabela] || {})[chave])
    .filter(propriedade => propriedade && propriedade[1])
    .map(([nome, texto]) => ` ${nome[0].toUpperCase() + nome.slice(1)}: ${texto}`)
    .join('');
}
function swRegistraFamilias(familias, prefixo, categoria, comeco) {
  for (const [chave, familia] of Object.entries(familias || {})) {
    familia.v.forEach(([nomeDoGrau, raridade], grau) => {
      TALENTOS_E_ITENS.I[`${prefixo}${chave}_${raridade}`] = {
        n: familia.n + (nomeDoGrau ? ` (${nomeDoGrau})` : ''),
        cat: categoria,
        pk: pacoteSw(familia),
        rar: SW_RARIDADES[raridade],
        kg: 0,
        sint: familia.sint || 0,
        fx: (Array.isArray(familia.fx) ? familia.fx[grau] : familia.fx) || null,
        ef: (Array.isArray(familia.ef) ? familia.ef[grau] : familia.ef) || null,
        r: comeco(familia) + swTextoDoGrau(familia.r, grau) + swExplicaPropriedades(familia),
        swGrupo: familia.grupo
      };
    });
  }
}
if (window.SW5E) swRegistraEquipamento(window.SW5E);
/* armaduras que a ficha (ou o modo atual, sem ficha) pode usar: as do SW5e na ficha de SW5e, as de D&D nas outras */
const ehArmaduraSw = chave => String(chave).startsWith('sw_');
function armaduraDoModo(ficha) {
  const sw = ficha ? ehSw(ficha) : modoDoSite() === 'sw5e';
  const armaduras = (window.SW5E && window.SW5E.EQUIP && window.SW5E.EQUIP.ARMADURAS) || {};
  return Object.entries(ARMADURAS).filter(
    ([chave]) => chave !== 'nenhuma' && ehArmaduraSw(chave) === sw && (!sw || swDoPacote(ficha, armaduras[chave.slice(3)]))
  );
}
/* o item (arma, armadura, escudo) está num pacote que a ficha usa? Sem marca é do livro básico ou da Oficina: sempre está */
const swDoPacote = (f, item) => !item || !item.pk || !f || (f.packs || []).includes(pacoteSw(item));
const swArmasDe = f => Object.entries(SW_ARMAS).filter(([, a]) => swDoPacote(f, a));
const swEscudosDe = f => Object.entries(SW_ESCUDOS).filter(([, e]) => swDoPacote(f, e));
