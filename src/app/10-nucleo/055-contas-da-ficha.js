/* ================= CONTAS DA FICHA (D&D e SW5e) =================
   calcula(ficha) devolve tudo o que a ficha mostra. Cada passo é uma função que recebe a "conta" em andamento:
   { ficha, lvl, pb, v14, especie, it, ft, at, m, auto, ... }. As siglas do resultado, usadas pelo site inteiro:
   lvl nível · pb proficiência · at atributos · m modificadores · it soma dos itens · ft soma dos talentos · sv salvaguardas ·
   svP salvaguardas proficientes · sk perícias · pas percepção passiva · auto textos do que entrou sozinho nas contas */

/* o que os itens ativos (equipados e, se pedirem, sintonizados) somam */
function somaDosItens(fontes) {
  const it = {
    ca: 0,
    sv: 0,
    caSem: 0,
    chk: 0,
    atkMag: 0,
    cd: 0,
    set: {},
    mais: {},
    cl: {},
    sk: {},
    desl: 0,
    deslMin: 0,
    mov: {},
    skv: {},
    iniVant: false,
    ini: 0,
    pb: 0,
    pvNivel: 0
  };
  fontes.forEach(([, efeito]) => {
    ['ca', 'sv', 'caSem', 'chk', 'atkMag', 'cd'].forEach(k => {
      if (!efeito[k]) return;
      if (efeito.mcl && (k === 'atkMag' || k === 'cd')) {
        const daClasse = (it.cl[efeito.mcl] = it.cl[efeito.mcl] || { atkMag: 0, cd: 0 });
        daClasse[k] += efeito[k];
      } else it[k] += efeito[k];
    });
    if (efeito.sk) for (const k in efeito.sk) it.sk[k] = (it.sk[k] || 0) + (+efeito.sk[k] || 0);
    /* deslocamento de itens: desl soma, deslMin é o mínimo (Botas do Salto e Pulo); voo/nado/escal em metros ou 'desl' (igual ao
       deslocamento, lido em movimentoDe); skv = vantagem em perícias; iniVant = vantagem na iniciativa */
    if (efeito.desl) it.desl += +efeito.desl || 0;
    if (efeito.deslMin) it.deslMin = Math.max(it.deslMin, +efeito.deslMin || 0);
    ['voo', 'nado', 'escal'].forEach(q => {
      if (efeito[q]) it.mov[q] = efeito[q] === 'desl' || it.mov[q] === 'desl' ? 'desl' : Math.max(+it.mov[q] || 0, +efeito[q] || 0);
    });
    if (efeito.skv) Object.assign(it.skv, efeito.skv);
    if (efeito.iniVant) it.iniVant = true;
    if (efeito.pas) it.pas = (it.pas || 0) + +efeito.pas; // Instinto Animal (40-ficha/241)
    if (efeito.ini) it.ini += +efeito.ini || 0;
    if (efeito.pb) it.pb += +efeito.pb || 0; // Pedra Ioun de Maestria
    if (efeito.pvNivel) it.pvNivel += +efeito.pvNivel || 0; // Machado do Berserker
    if (efeito.set) for (const a in efeito.set) it.set[a] = Math.max(it.set[a] || 0, efeito.set[a]);
    /* mais: { for: [quanto, quanto sobe o máximo] } */
    if (efeito.mais)
      for (const [a, [quanto, maximo]] of Object.entries(efeito.mais)) {
        const antes = it.mais[a] || [0, 0];
        it.mais[a] = [antes[0] + quanto, antes[1] + maximo];
      }
  });
  return it;
}

function atributosNaConta(ficha, it) {
  const at = {};
  ATRIBUTOS.forEach(a => {
    const [quanto, maximo] = it.mais[a] || [0, 0];
    const somado = Math.min(ficha.attr[a] + quanto, 20 + maximo);
    const aumentado = quanto < 0 ? somado : Math.max(ficha.attr[a], somado); // negativo: efeito colateral de mutagênico (40-ficha/209)
    at[a] = Math.max(aumentado, it.set[a] || 0);
  });
  const deMasmorras = masmorraModificadores(ficha);
  ATRIBUTOS.forEach(a => (at[a] += deMasmorras[a]));
  return at;
}

/* o que talentos e escolhas de classe (estilos de luta...) somam */
function somaDosTalentos(ficha, pb, escolhas) {
  const ft = { pas: 0, ca: 0, ini: 0, pvNivel: 0, pv: 0, desl: 0, medMax: 2, caArm: 0, atkDist: 0, duelo: 0, todas: false };
  const somaEstilo = efeito => {
    if (efeito.caArm) ft.caArm += efeito.caArm;
    if (efeito.atkDist) ft.atkDist += efeito.atkDist;
    if (efeito.duelo) ft.duelo += efeito.duelo;
  };
  (ficha.tl || []).forEach(t => {
    const talento = TALENTOS_E_ITENS.T[t.k];
    if (!talento || !talento.fx) return;
    const efeito = talento.fx;
    if (efeito.ini) ft.ini += efeito.ini === 'pb' ? pb : +efeito.ini;
    if (efeito.pas) ft.pas += +efeito.pas;
    if (efeito.ca) ft.ca += +efeito.ca;
    if (efeito.pvNivel) ft.pvNivel += efeito.pvNivel;
    if (efeito.pv) ft.pv += efeito.pv;
    if (efeito.desl) ft.desl += efeito.desl;
    if (efeito.medMax) ft.medMax = Math.max(ft.medMax, efeito.medMax);
    somaEstilo(efeito);
    if (efeito.todasPericias) ft.todas = true;
  });
  escolhas.forEach(([opcao]) => somaEstilo(opcao[4] || {}));
  if (ehExploradorHabil(ficha) >= 6) ft.desl += 1.5;
  return ft;
}

/* magias que recebem a Explosão Agonizante */
function magiasAgonizantes(ficha) {
  const invocacoes = (ficha.inv || []).filter(k => {
    const x = (window.INV || {})[k.split('#')[0]];
    return x && x.fx && x.fx.agon;
  });
  return [...new Set(invocacoes.map(k => (ficha.agonE || {})[k] || 'Rajada Mística'))];
}

function periciasDasInvocacoes(ficha, invocacoes) {
  const pericias = new Set();
  invocacoes.forEach(x => {
    const efeito = x.fx || {};
    (efeito.sk || []).forEach(k => pericias.add(k));
    if (efeito.skFace && efeito.skFace[ficha.face || 'donzela']) pericias.add(efeito.skFace[ficha.face || 'donzela']);
  });
  return pericias;
}

/* de que característica vem cada efeito automático de subclasse: se o jogador a removeu, o efeito não vale */
const ORIGEM_DO_EFEITO = {
  ca: /^(resiliência dracônica|passos deslumbrantes|durabilidade imortal)/i,
  caBase: /^resiliência dracônica/i,
  pv: /^(resiliência dracônica|durabilidade imortal|poder do sangue)/i,
  caPesada: /^alma da forja/i,
  save: /^(mente de ferro|cortesão elegante|proficiência adicional)/i,
  iniVant: /^(reflexos wuju|atleta notável|assassinar|mestre de emboscada)/i,
  wuju: /^estilo wuju/i,
  desl: /^(mobilidade superior|aura de rapidez)/i,
  ini: /^(audácia devassa|sagacidade tática|emboscador terrível|emboscador temível)/i,
  iniPb: /^aura da sentinela/i
};
function efeitosDaSubclasse(ficha, classe, subclasse) {
  if (!caracteristicasRemovidas(ficha).length) return subclasse.fx;
  const efeitos = { ...subclasse.fx };
  for (const k in ORIGEM_DO_EFEITO) if (efeitos[k] && caracteristicaSem(ficha, classe.c, ORIGEM_DO_EFEITO[k])) delete efeitos[k];
  return efeitos;
}

/* iniciativa, deslocamento, CA com armadura pesada e salvaguardas que vêm de subclasses, traços e classes */
function bonusDeClasse(conta) {
  const { ficha, pb, m, auto, nivel, sem } = conta;
  const bonus = { svP: { ...ficha.saves }, ini: 0, desl: 0, caPesada: 0, iniVant: false, wuju: 0 };
  ficha.classes.forEach(classe => {
    const subclasse = REGRAS_DND.subDe(classe);
    if (!subclasse || !subclasse.fx) return;
    const n = +classe.n || 0;
    const efeito = efeitosDaSubclasse(ficha, classe, subclasse);
    if (efeito.ini && n >= efeito.ini[0]) bonus.ini += m[efeito.ini[1]];
    if (efeito.desl && n >= efeito.desl[0]) bonus.desl += efeito.desl[1];
    if (efeito.save && n >= efeito.save[0]) bonus.svP[efeito.save[1]] = 1;
    if (efeito.caPesada && n >= efeito.caPesada[0]) bonus.caPesada += efeito.caPesada[1];
    if (efeito.iniPb && n >= efeito.iniPb[0]) bonus.ini += pb;
    if (efeito.iniVant && n >= efeito.iniVant[0]) bonus.iniVant = true;
    if (efeito.wuju && n >= efeito.wuju[0]) bonus.wuju = Math.ceil(pb / 2);
  });
  if (nivel('barbaro') >= 7 && !sem('barbaro', /^instinto (selvagem|feral)/i)) bonus.iniVant = true;
  const tracos = tracosDe(ficha);
  if (tracos && tracos.iniPb && !tracosRemovidos(ficha).some(n => /gatilho/i.test(n))) {
    bonus.ini += pb;
    auto.push(especieDe(ficha).n + ': +' + pb + ' na iniciativa');
  }
  if (nivel('adepto') >= 2 && !sem('adepto', /^raciocínio de batalha/i)) {
    bonus.ini += pb;
    auto.push('Raciocínio de Batalha: +' + pb + ' na iniciativa');
  }
  if (bonus.iniVant) auto.push('Vantagem nas jogadas de iniciativa');
  return bonus;
}

/* conta na ficha o que as escolhas de classe e as invocações já somaram */
function anotaEscolhas(conta, wuju) {
  const { m: modificadores, auto, escolhas, invocacoes, agonL } = conta;
  escolhas.forEach(([opcao, grupo]) => {
    const efeito = opcao[4] || {};
    const nome = grupo.n + ' ' + opcao[1];
    if (efeito.nota) auto.push(efeito.nota);
    if (efeito.sent) auto.push(efeito.sent);
    if (efeito.atkDist) auto.push(nome + ': +' + efeito.atkDist + ' nos ataques à distância');
    if (efeito.caArm) auto.push(nome + ': +' + efeito.caArm + ' na CA com armadura');
    if (efeito.duelo) auto.push(nome + ': +' + efeito.duelo + ' no dano com uma arma');
  });
  invocacoes.forEach(invocacao => {
    const efeito = invocacao.fx || {};
    if (efeito.nota) auto.push(efeito.nota);
    if (efeito.sent) auto.push(efeito.sent);
    if (efeito.sk) auto.push(invocacao.n + ': proficiência em ' + efeito.sk.map(k => NOME_DA_PERICIA[k]).join(' e '));
  });
  const carisma = (modificadores.car >= 0 ? '+' : '') + modificadores.car;
  agonL.forEach(n => auto.push('Explosão Agonizante: ' + carisma + ' (CAR) no dano de ' + n + (n === 'Rajada Mística' ? ' (cada raio)' : '')));
  if (wuju) auto.push('Estilo Wuju: +' + wuju + ' de dano em armas de Acuidade (sem armadura média ou pesada nem escudo)');
}

/* completa as proficiências (svP) com as de nível alto e devolve o total de cada salvaguarda */
function salvaguardasNaConta(conta, svP) {
  const { pb, v14, m, it, auto, nivel, sem } = conta;
  if (nivel('ladino') >= 15 && !sem('ladino', /^mente escorregadia/i)) {
    svP.sab = 1;
    if (!v14) svP.car = 1;
  }
  if (nivel('monge') >= 14 && !sem('monge', /^(sobrevivente disciplinado|alma de diamante)/i)) ATRIBUTOS.forEach(a => (svP[a] = 1));
  if (pedraFirme(conta.ficha)) svP.con = 1; // Pedra de Transmutação (40-ficha/244)
  salvaguardasDosOficiais(conta.ficha, svP); // 40-ficha/248
  trocaDaForcaDaMente(conta.ficha, svP); // 40-ficha/260
  const aura = nivel('paladino') >= 6 && !sem('paladino', /^aura de proteção/i) ? Math.max(1, m.car) : 0;
  const sv = {};
  ATRIBUTOS.forEach(a => (sv[a] = m[a] + (svP[a] ? pb : 0) + aura + it.sv + (a === 'con' ? formaFirme(conta.ficha, m) : 0))); // formaFirme: 40-ficha/243
  // Maestria de Escudo (SW5e): o bônus do escudo entra nas salvaguardas de DES
  const { ficha } = conta;
  const escudo = ficha.escudo && ehSw(ficha) && (ficha.defesa || []).find(x => x.id === ficha.defEsc);
  if (escudo && swVezesEscolhida(ficha, 'shield_mastery')) sv.des += escTotal(escudo);
  if (aura) auto.push('Aura de Proteção +' + aura + ' nas salvaguardas');
  return sv;
}

/* Glamour Sobrenatural do Andarilho Feérico (2024): Sabedoria nas perícias de Carisma */
function glamourSobrenatural({ ficha, m, sem }) {
  const feerico = ficha.classes.some(x => x.c === 'patrulheiro' && x.sk === 'feerico' && +x.n >= 3);
  return ficha.sis !== '2014' && feerico && !sem('patrulheiro', /^glamour sobrenatural/i) ? Math.max(1, m.sab) : 0;
}

/* jack: metade da proficiência nas perícias sem proficiência (Pau para Toda Obra) */
function periciasNaConta(conta, jack) {
  const { ficha, pb, especie, it, ft, m: modificadores, auto, escolhas, invocacoes } = conta;
  const glamour = glamourSobrenatural(conta);
  if (glamour) auto.push('Glamour Sobrenatural: +' + glamour + ' nas perícias de Carisma');
  if (ficha.periciaEmprestada) auto.push('Conhecimento Emprestado: proficiência em ' + NOME_DA_PERICIA[ficha.periciaEmprestada] + ' por 1 hora');
  const daEspecie = new Set([...(especie.skHB || []), ...((tracosDe(ficha) || {}).skL || [])]);
  const dasInvocacoes = periciasDasInvocacoes(ficha, invocacoes);
  const daSubclasse = k => typeof periciaDoArquetipo === 'function' && (periciaDoArquetipo(ficha, k) || periciaDasEras(ficha, k)); // 40-ficha/230 e 244
  const sk = {};
  PERICIAS.forEach(([k, , atributoPadrao]) => {
    const comum = (ficha.skA || {})[k] || (ehSw(ficha) && SW_PERICIAS[k] ? SW_PERICIAS[k][1] : atributoPadrao);
    const atributo = usaForcaNaFuria(ficha, k, modificadores, comum) ? 'for' : comum; // Conhecimento Primitivo (40-ficha/243)
    const treino = Math.max(
      ficha.skills[k] || 0,
      ft.todas || dasInvocacoes.has(k) || daEspecie.has(k) || daSubclasse(k) || ficha.periciaEmprestada === k ? 1 : 0,
      treinoDaSubclasse(ficha, k)
    );
    sk[k] = modificadores[atributo] + (treino ? treino * pb : jack) + it.chk + (it.sk[k] || 0) + (atributo === 'car' ? glamour : 0);
    const extra = (ficha.skX || {})[k];
    if (extra && (extra.a || +extra.b)) {
      sk[k] += (extra.a && modificadores[extra.a] != null ? modificadores[extra.a] : 0) + (+extra.b || 0);
      auto.push(NOME_DA_PERICIA[k] + ': ' + extraDaPericia(extra) + ' (bônus próprio)');
    }
  });
  escolhas.forEach(([opcao]) => {
    const efeito = opcao[4] || {};
    if (efeito.skAdd) for (const k in efeito.skAdd) sk[k] += Math.max(1, modificadores[efeito.skAdd[k]]);
    if (efeito.skMeio) sk[efeito.skMeio] += Math.max(1, Math.floor(Math.max(modificadores.sab, modificadores.car) / 2)); // Ideal do Artesão (SW5e)
  });
  return sk;
}

/* armadura vestida e o que falta de treino ou de Força para usá-la bem */
function armaduraNaConta({ ficha, v14, at }) {
  const armadura = ARMADURAS[ficha.armadura] || ARMADURAS.nenhuma;
  const semAr = armadura[2] === 'n';
  const tr = treinoDe(ficha);
  const treinada = { l: tr.l, m: tr.md, p: tr.p };
  const trArm = tr.auto && !semAr && !treinada[armadura[2]];
  const trEsc = tr.auto && !!ficha.escudo && !tr.e;
  const forReq = ARMADURA_FOR[ficha.armadura] || 0;
  return {
    armadura,
    semAr,
    tr,
    trArm,
    trEsc,
    penFD: trArm || (v14 && trEsc),
    forReq,
    // Armadura de Mitral (40-ficha/197): sem exigência de Força nem desvantagem em Furtividade
    forBaixa: !!(forReq && at.for < forReq) && !armaduraDeMitral(ficha),
    furtDes: ARMADURAS_BARULHENTAS.includes(ficha.armadura) && !swSemBarulho(ficha) && !armaduraDeMitral(ficha) && !armaduraDiscreta(ficha)
  };
}

/* a maior CA entre as defesas de quem está sem armadura (classes, invocações, traços, talentos) */
function caSemArmadura({ ficha, m: modificadores, auto, nivel, sem, invocacoes }, ca) {
  const defesaDaClasse = (classe, texto, valor) => {
    if (nivel(classe) && !sem(classe, texto)) ca = Math.max(ca, valor);
  };
  defesaDaClasse('barbaro', /^defesa sem armadura/i, 10 + modificadores.des + modificadores.con);
  if (!ficha.escudo) defesaDaClasse('monge', /^defesa sem armadura/i, 10 + modificadores.des + modificadores.sab);
  defesaDaClasse('ninja', /^esquiva ninja/i, 10 + modificadores.des + modificadores.int);
  // SW5e: as classes se chamam sw_berserker e sw_monge (Defesa sem Armadura do livro do SW5e; o monge escolhe SAB ou CAR)
  defesaDaClasse('sw_berserker', /^defesa sem armadura/i, 10 + modificadores.des + modificadores.con);
  if (!ficha.escudo) defesaDaClasse('sw_monge', /^defesa sem armadura/i, 10 + modificadores.des + Math.max(modificadores.sab, modificadores.car));
  if (invocacoes.some(x => x.fx && x.fx.ca13) && 13 + modificadores.des > ca) {
    ca = 13 + modificadores.des;
    auto.push('Armadura das Sombras: CA 13 + DES (Armadura Arcana)');
  }
  if (typeof caDaTatuagem === 'function') ca = Math.max(ca, caDaTatuagem(ficha, modificadores.des)); // Tatuagem de Barreira (40-ficha/214)
  const tracos = tracosDe(ficha);
  if (tracos && !tracosRemovidos(ficha).some(n => /natural|carapaça/i.test(n))) {
    if (tracos.caBase) ca = Math.max(ca, tracos.caBase + modificadores.des);
    if (tracos.caCon) ca = Math.max(ca, tracos.caCon + modificadores.con);
    if (tracos.caFixa) ca = Math.max(ca, tracos.caFixa);
  }
  if (ficha.escudo) return ca;
  (ficha.tl || []).forEach(t => {
    const talento = TALENTOS_E_ITENS.T[t.k];
    if (talento && talento.fx && talento.fx.caAtr && t.a) ca = Math.max(ca, 10 + modificadores.des + modificadores[t.a]);
  });
  return ca;
}

/* subclasses que dão outra CA a quem está sem armadura (Resiliência Dracônica...) */
function caDaSubclasse({ ficha, m }, ca) {
  ficha.classes.forEach(classe => {
    const subclasse = REGRAS_DND.subDe(classe);
    const efeito = subclasse && subclasse.fx ? efeitosDaSubclasse(ficha, classe, subclasse) : null;
    if (!efeito) return;
    if (efeito.ca && +classe.n >= (efeito.caNv || 3) && !((classe.c === 'bardo' || efeito.caNv) && ficha.escudo)) ca = Math.max(ca, 10 + m.des + m[efeito.ca]);
    if (efeito.caBase && +classe.n >= efeito.caBase[0]) ca = Math.max(ca, efeito.caBase[1] + m.des);
  });
  return ca;
}

/* a ficha tem a Armadura de Mitral (o item do catálogo; itemVestido vem de 40-ficha/197, carregado depois) */
const armaduraDeMitral = ficha => typeof itemVestido === 'function' && itemVestido(ficha, 'arm_mithral');
function caBaseDaArmadura(armadura, des, maximoMedia) {
  const [, base, tipo] = armadura;
  if (tipo === 'n') return 10 + des;
  if (tipo === 'l') return base + des;
  return tipo === 'm' ? base + Math.min(maximoMedia, des) : base;
}

/* bônus de CA que o jogador criou: na lista da ficha ou dentro de uma característica */
function bonusDeCaProprios(ficha) {
  return [
    ...swCaDosModos(ficha),
    ...(typeof caDoSw5e === 'function' ? caDoSw5e(ficha) : []), // Camada Defletora (40-ficha/223)
    ...(typeof caDeSubclasses14b === 'function' ? caDeSubclasses14b(ficha) : []), // Canção da Lâmina, Magia Duradoura (40-ficha/203)
    ...(ficha.caX || []).filter(x => x.on !== false && +x.v).map(x => [x.n || 'Bônus', +x.v]),
    ...(ficha.feats || []).filter(x => +x.ca && (!x.g || caracteristicaVale(ficha, x))).map(x => [x.n, +x.ca])
  ];
}

/* transformação ativa e Forma Selvagem trocam ou somam na CA */
function caDaForma({ ficha, m, auto, transformacao }, ca) {
  if (transformacao && transformacao.caM && transformacao.caM !== 'nao') {
    const valor = +transformacao.ca || 0;
    if (transformacao.caM === 'bonus') ca += valor;
    else if (transformacao.caM === 'fixo') ca = valor || ca;
    else if (transformacao.caM === 'fixodes') ca = (valor || 10) + m.des;
    const texto = { bonus: comSinal(valor), fixo: 'fixa em ' + valor }[transformacao.caM] || (valor || 10) + ' + DES';
    auto.push(transformacao.n + ': CA ' + texto);
  }
  const fera = ficha.forma && window.BESTAS && window.BESTAS[ficha.forma.i];
  if (!fera) return ca;
  // Formas do Círculo (druida da Lua de 2024): no mínimo 13 + SAB (40-ficha/198)
  const caDaFera = typeof caDasFormasDoCirculo === 'function' ? caDasFormasDoCirculo(ficha, { m }, +fera[3] || ca) : +fera[3] || ca;
  const doCirculo = typeof caDaFeraDosFas === 'function' ? caDaFeraDosFas(ficha) : 0; // Forma Corrompida, Pele de Aço (40-ficha/216)
  auto.push('Forma Selvagem (' + fera[0] + '): CA ' + (caDaFera + doCirculo) + (caDaFera !== +fera[3] ? ' (Formas do Círculo: 13 + SAB)' : ''));
  return caDaFera + doCirculo;
}

function caNaConta(conta, vestida, caPesada) {
  const { ficha, v14, it, ft, m, auto, sem } = conta;
  const { armadura, semAr, trEsc } = vestida;
  const proprios = bonusDeCaProprios(ficha);
  proprios.forEach(([n, v]) => auto.push(n + ': ' + comSinal(v) + ' na CA'));
  const deFerro = !semAr && typeof mongeDeFerro === 'function' && mongeDeFerro(ficha); // Monge de Ferro (40-ficha/239): DES ou SAB
  let ca = caBaseDaArmadura(armadura, deFerro ? Math.max(m.des, m.sab) : m.des, ft.medMax);
  if (semAr) ca = caSemArmadura(conta, ca);
  const sabio = ficha.classes.some(c => c.c === 'adepto' && /sabio$/.test(c.sk || ''));
  if ((semAr || armadura[2] === 'l') && !ficha.escudo && sabio && !sem('adepto', /^defesa intuitiva/i)) {
    ca += m.sab;
    auto.push('Defesa Intuitiva: +SAB na CA');
  }
  if (semAr) ca = caDaSubclasse(conta, ca);
  /* em 2024, escudo sem treino não soma na CA */
  const escudoSemTreino = trEsc && !v14 ? escTotal((ficha.defesa || []).find(x => x.id === ficha.defEsc) || { base: 0 }) : 0;
  ca += defesaCA(ficha) - escudoSemTreino + (+ficha.caBonus || 0) + proprios.reduce((soma, x) => soma + x[1], 0) + it.ca + ft.ca;
  if (!semAr) ca += ft.caArm;
  if (semAr && !ficha.escudo) ca += it.caSem;
  if (armadura[2] === 'p') ca += caPesada;
  if (typeof caDaFormaHibrida === 'function')
    ca += caDaFormaHibrida(ficha, armadura[2] === 'p') + caDoHomebrew2(ficha) + caDosFas(ficha) + caDoPrestigio(ficha); // 40-ficha/209, 210, 216 e 217
  const tracos = tracosDe(ficha);
  if (tracos && tracos.caMais && !tracosRemovidos(ficha).some(n => /proteção integrada/i.test(n))) {
    ca += tracos.caMais;
    auto.push(especieDe(ficha).n + ': +' + tracos.caMais + ' na CA');
  }
  return caDaForma(conta, ca);
}

function deslocamentoNaConta(conta, vestida, daSubclasse) {
  const { ficha, v14, especie, ft, auto, transformacao, nivel, sem } = conta;
  if (transformacao && +transformacao.desl > 0) {
    auto.push(transformacao.n + ': deslocamento ' + String(+transformacao.desl).replace('.', ',') + ' m');
    return +transformacao.desl;
  }
  const pesada = vestida.armadura[2] === 'p';
  if (feraAtual(ficha)) return +feraAtual(ficha)[6] || 0; // Forma Selvagem (40-ficha/256)
  let desl = (especie.m || 9) + (+(tracosDe(ficha) || {}).mM || 0);
  const monge = sem('monge', /^movimento sem armadura/i) ? 0 : nivel('monge');
  const comArmadura = !vestida.semAr && !pesada && typeof mongeDeFerro === 'function' && mongeDeFerro(ficha); // 40-ficha/239
  if (monge >= 2 && (vestida.semAr || comArmadura) && !ficha.escudo) {
    const porNivel = [
      [18, 9],
      [14, 7.5],
      [10, 6],
      [6, 4.5],
      [2, 3]
    ];
    desl += porNivel.find(x => monge >= x[0])[1];
  }
  if (nivel('barbaro') >= 5 && !pesada && !sem('barbaro', /^movimento rápido/i)) desl += 3;
  if (!v14 && nivel('patrulheiro') >= 6 && !pesada && !sem('patrulheiro', /^andarilho/i)) desl += 3;
  if (nivel('cacador') >= 10 && !pesada && !sem('cacador', /^velocidade sombria/i)) desl += 3;
  if (nivel('pirata') >= 3 && !sem('pirata', /^pernas firmes/i)) desl += 1.5;
  desl += ft.desl + daSubclasse + (conta.it.desl || 0) + passoDeBatedor(ficha, vestida.semAr || vestida.armadura[2] === 'l'); // 40-ficha/241
  if (typeof deslocamentoDoPrestigio === 'function') desl += deslocamentoDoPrestigio(ficha); // 40-ficha/217
  if (conta.it.deslMin) desl = Math.max(desl, conta.it.deslMin); // Botas do Salto e Pulo
  return vestida.forBaixa ? desl - 3 : desl;
}

/* dados de vida: o primeiro cheio, os outros na média (em gestalt, o maior dado de cada nível) */
function pvDosDados({ ficha, m }) {
  let pv = 0;
  if (ehGestalt(ficha)) {
    const dados = classeDeCadaDado(ficha).map(i => CLASSES[ficha.classes[i].c].d);
    return dados.reduce((soma, dado, nivel) => soma + Math.max(1, (nivel ? dado / 2 + 1 : dado) + m.con), 0);
  }
  ficha.classes.forEach((classe, i) => {
    const dado = CLASSES[classe.c].d;
    for (let j = 0; j < (+classe.n || 0); j++) pv += Math.max(1, (i === 0 && j === 0 ? dado : dado / 2 + 1) + m.con);
  });
  return pv;
}
function pvNaConta(conta) {
  const { ficha, lvl, especie, ft, it } = conta;
  const robustez = tracosRemovidos(ficha).some(n => /^robustez/i.test(n)) ? 0 : especie.pv || 0;
  // Robustez Abissal (tiefling abissal) é meio PV por nível, no mínimo 1
  const pvPorNivel = Math.max(robustez ? 1 : 0, Math.floor(lvl * robustez)) + lvl * (ft.pvNivel + it.pvNivel);
  let pv = pvDosDados(conta) + pvPorNivel + ft.pv;
  pv += (+ficha.pv.bonus || 0) + (+ficha.pv.auxilio || 0) + (+ficha.pv.ashla || 0) - (+ficha.pv.consumido || 0); // magia Auxílio (40-ficha/196) e Ashla (mod/ficha/225); Consumo de Energia (260)
  const academico = ficha.classes.find(x => x.c === 'academico');
  if (academico && ((ficha.esc || {}).descAcad || []).includes('condicionamento')) pv += +academico.n;
  const cozinheiro = ficha.classes.find(x => x.c === 'cozinheiro');
  if (cozinheiro && +cozinheiro.n >= 3 && (cozinheiro.sk || '').endsWith('_sargento')) pv += +cozinheiro.n;
  ficha.classes.forEach(classe => {
    const subclasse = REGRAS_DND.subDe(classe);
    if (!subclasse || !subclasse.fx || !efeitosDaSubclasse(ficha, classe, subclasse).pv) return;
    if (+classe.n >= (Array.isArray(subclasse.fx.pv) ? subclasse.fx.pv[0] : 3)) pv += +classe.n;
  });
  if (typeof pvQueORitualTira === 'function') pv = Math.max(1, pv - pvQueORitualTira(ficha)); // Ritual Vermelho (40-ficha/209)
  return pv;
}

/* a partir de que número no d20 o ataque é crítico */
function criticoNaConta(ficha) {
  let crit = typeof criticoDoMutagenico === 'function' ? Math.min(criticoDoMutagenico(ficha), criticoDaMaldicao(ficha)) : 20; // 40-ficha/209 e 213
  ficha.classes.forEach(classe => {
    const subclasse = REGRAS_DND.subDe(classe);
    if (!subclasse || !subclasse.fx || !subclasse.fx.crit) return;
    subclasse.fx.crit.forEach(([nivel, valor]) => {
      if (+classe.n >= nivel && !caracteristicaSem(ficha, classe.c, /crítico/i, nivel)) crit = Math.min(crit, valor);
    });
  });
  return typeof criticoDaLaminaEncantada === 'function' ? Math.min(crit, criticoDaLaminaEncantada(ficha), criticoDoPunhoDeFerro(ficha)) : crit; // 40-ficha/235 e 239
}

/* tipo de conjurador de uma classe, com o que a subclasse muda (Cavaleiro Arcano, Trapaceiro Arcano...); tipo vazio = não conjura */
function conjuracaoDaClasse(ficha, classe) {
  const { cast: tipo, ca: atributo } = CLASSES[classe.c];
  if (tipo) return { tipo, atributo };
  const subclasse = REGRAS_DND.subDe(classe);
  const efeito = (subclasse && +classe.n >= 3 && subclasse.fx) || {};
  if (efeito.cast) return { tipo: 'third', atributo: efeito.cast };
  if (efeito.pactoAlma) return { tipo: 'pactAlma', atributo: efeito.pactoAlma };
  if (efeito.slotsTab) return { tipo: 'tab', atributo: efeito.slotsAttr, tabela: efeito.slotsTab[+classe.n] };
  return { tipo: '', atributo };
}
/* espaços da Magia de Pacto: q quantos, lv de que círculo */
function pactoNoNivel(tipo, n) {
  if (tipo === 'pactAlma') return { q: n >= 14 ? 3 : n >= 5 ? 2 : 1, lv: n >= 17 ? 4 : n >= 11 ? 3 : n >= 7 ? 2 : 1 };
  return { q: n >= 17 ? 4 : n >= 11 ? 3 : n >= 2 ? 2 : 1, lv: Math.min(5, Math.ceil(n / 2)) };
}
/* quanto uma classe conta para a tabela de espaços; sozinha ou somada com outras, o arredondamento muda */
function nivelDeConjurador(tipo, n, v14, sozinha) {
  if (tipo === 'full') return n;
  if (tipo === 'artif') return Math.ceil(n / 2);
  if (tipo !== 'half') return sozinha ? Math.ceil(n / 3) : Math.floor(n / 3);
  if (!v14) return Math.ceil(n / 2);
  if (!sozinha) return Math.floor(n / 2);
  return n < 2 ? 0 : Math.ceil(n / 2);
}
/* espaços de magia de um grupo de classes: a tabela própria da que está sozinha ou a tabela de multiclasse */
function espacosDasClasses(grupo, v14) {
  const sozinha = grupo.length === 1;
  if (sozinha && grupo[0].tabela) return grupo[0].tabela.slice();
  const total = grupo.reduce((soma, { tipo, n }) => soma + nivelDeConjurador(tipo, n, v14, sozinha), 0);
  return (FULL[Math.min(20, total)] || []).slice();
}
function conjuradoresNaConta(conta) {
  const { ficha, pb, v14, m: modificadores, it, nivel, sem } = conta;
  const casters = [];
  const daTabela = []; // { tipo, n, i, tabela } das classes que somam na tabela de espaços
  let pact = null;
  ficha.classes.forEach((classe, i) => {
    const nivel = +classe.n;
    const conjuracao = conjuracaoDaClasse(ficha, classe);
    const tipo = conjuracao.tipo;
    if (!tipo || sem(classe.c, /^(conjuração|conjurador|magia de pacto|pacto espiritual)$/i)) return;
    const atributo = (ficha.castAttr && ficha.castAttr[classe.c]) || conjuracao.atributo;
    const doItem = it.cl[classe.c] || {};
    // Feitiçaria Inata ligada (feiticeiro, 2024): +1 na CD das magias de feiticeiro; a vantagem no ataque fica no botão
    const inata = ficha.inataOn && ficha.sis !== '2014' && classe.c === 'feiticeiro' ? 1 : 0;
    casters.push({
      c: classe.c,
      padrao: CLASSES[classe.c].ca || atributo,
      n: CLASSES[classe.c].n + (tipo === 'third' ? ' (' + REGRAS_DND.subDe(classe).n + ')' : ''),
      a: atributo,
      dc: 8 + pb + modificadores[atributo] + it.cd + (doItem.cd || 0) + inata,
      inata,
      atk: pb + modificadores[atributo] + it.atkMag + (doItem.atkMag || 0),
      third: tipo === 'third',
      lv: nivel
    });
    if (tipo === 'pact' || tipo === 'pactAlma') pact = pactoNoNivel(tipo, nivel);
    else daTabela.push({ tipo: tipo === 'tab' ? 'third' : tipo, n: nivel, i, tabela: conjuracao.tabela });
  });
  // em gestalt, cada lado conta os seus espaços (10-nucleo/054)
  const lados = espacosPorLado(ficha) ? ladosDaFicha(ficha).map(lado => lado.map(item => item.i)) : [daTabela.map(item => item.i)];
  const espacosDosLados = lados.map(indices =>
    espacosDasClasses(
      daTabela.filter(item => indices.includes(item.i)),
      v14
    )
  );
  const slots = espacosDosLados.length > 1 ? juntaEspacos(ficha, espacosDosLados) : espacosDosLados[0];
  if (window.EPICO) somaEspacosEpicos(ficha, slots);
  if (pact && nivel('bruxo') >= 22) pact.lv = 6;
  ajustaEspacosDaFicha(ficha, slots, pact);
  return { casters, slots, pact };
}
/* espaços a mais ou a menos que o jogador pôs na ficha (ficha.ajEsp = { 1: +1, 3: -1, p: +1 }; janela em mod/ficha/162) */
function ajustaEspacosDaFicha(ficha, slots, pact) {
  const ajuste = ficha.ajEsp || {};
  for (let circulo = 1; circulo <= 9; circulo++) {
    if (!+ajuste[circulo]) continue;
    while (slots.length < circulo) slots.push(0);
    slots[circulo - 1] = Math.max(0, slots[circulo - 1] + +ajuste[circulo]);
  }
  while (slots.length && !slots[slots.length - 1]) slots.pop();
  if (pact && +ajuste.p) pact.q = Math.max(0, pact.q + +ajuste.p);
}
/* níveis acima de 20 (opção Épico) */
function somaEspacosEpicos(ficha, slots) {
  ficha.classes.forEach(classe => {
    if (+classe.n <= 20) return;
    const extras = window.EPICO.slots(classe.c, +classe.n);
    for (const circulo in extras) {
      while (slots.length < +circulo) slots.push(0);
      slots[circulo - 1] += extras[circulo];
    }
  });
}

function calcula(ficha) {
  atualizaDefesas(ficha);
  sincronizaDefesa(ficha);
  atualizaGruposDoInventario(ficha);
  const lvl = nivelDaFicha(ficha) || 1;
  const fontes = fontesFx(ficha);
  const it = somaDosItens(fontes);
  const pb = Math.min(6, Math.ceil(lvl / 4) + 1) + it.pb;
  const at = atributosNaConta(ficha, it);
  const modificadores = {};
  ATRIBUTOS.forEach(a => (modificadores[a] = modDoValor(at[a])));
  const escolhas = escOpcoes(ficha);
  const ft = somaDosTalentos(ficha, pb, escolhas);
  const auto = [];
  fontes.forEach(([nome, efeito]) => {
    const texto = textoDosEfeitos(efeito);
    if (texto) auto.push(nome + ': ' + texto);
    // sentidos do item (visão no escuro, visão verdadeira...): cada um numa linha, que a mesa lê (sentidosDosTextos, mod/mesa/225)
    if (efeito.sent) auto.push(...String(efeito.sent).split(/,\s*/));
  });
  const conta = {
    ficha,
    lvl,
    pb,
    v14: ficha.sis === '2014',
    especie: especieDe(ficha),
    it,
    ft,
    at,
    m: modificadores,
    auto,
    escolhas,
    invocacoes: invocacaoOf(ficha),
    agonL: magiasAgonizantes(ficha),
    transformacao: transformacaoAtiva(ficha),
    nivel: classe => REGRAS_DND.tem(ficha, classe),
    sem: (classe, texto) => caracteristicaSem(ficha, classe, texto) // característica removida pelo jogador
  };
  const bonus = bonusDeClasse(conta);
  anotaEscolhas(conta, bonus.wuju);
  // na Forma Selvagem, FOR, DES e CON são os da fera (40-ficha/256); os PV continuam com a CON da pessoa
  const daForma = { ...conta, m: comCorpoDaFera(ficha, modificadores, modDoValor) };
  const sv = salvaguardasNaConta(daForma, bonus.svP);
  const jack = conta.nivel('bardo') >= 2 && !conta.sem('bardo', /^(pau para toda obra|versatilidade)/i) ? Math.floor(pb / 2) : 0;
  const sk = periciasNaConta(daForma, jack);
  const vestida = armaduraNaConta(conta);
  const ca = caNaConta(conta, vestida, bonus.caPesada);
  const desl = deslocamentoNaConta(conta, vestida, bonus.desl);
  const { tr, trArm, trEsc, penFD, forBaixa, forReq, furtDes } = vestida;
  const { casters, slots, pact } = conjuradoresNaConta(conta);
  const leveSemEscudo = !ficha.escudo && !['m', 'p'].includes(vestida.armadura[2]);
  return {
    tr,
    trArm,
    trEsc,
    penFD,
    forBaixa,
    forReq,
    furtDes,
    agon: conta.invocacoes.some(x => x.fx && x.fx.agon) ? modificadores.car : null,
    agonL: conta.agonL,
    tf: conta.transformacao,
    iniVant: bonus.iniVant || it.iniVant, // it.iniVant: Escudo Sentinela, Arma de Alerta
    wuju: bonus.wuju && leveSemEscudo ? bonus.wuju : 0,
    lvl,
    pb,
    m: daForma.m,
    at: comCorpoDaFera(ficha, at),
    it,
    ft,
    sv,
    svP: bonus.svP,
    sk,
    ca,
    pv: pvNaConta(conta),
    ini: daForma.m[ficha.iniA || 'des'] + ft.ini + jack + it.chk + bonus.ini + it.ini,
    desl,
    armT: vestida.semAr ? '' : vestida.armadura[2], // 'l', 'm' ou 'p'
    pas: 10 + sk.perc + ft.pas + (it.pas || 0),
    casters,
    slots,
    pact,
    alerta: ft.ini > 0,
    vigoroso: ft.pvNivel > 0,
    crit: criticoNaConta(ficha),
    jack,
    auto,
    swp: ehSw(ficha) ? swPoderesCalcula(ficha, modificadores, pb, it) : null // pontos e poderes do SW5e (025)
  };
}
