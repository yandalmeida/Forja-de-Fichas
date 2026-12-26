/* Criações da Oficina (homebrew): guardar, enviar à conta e injetar nos catálogos do site */
/* ================= HOMEBREW ================= */
const CHAVE_DAS_CRIACOES = 'forja.hb.v1';
let CRIACOES = {};
try {
  CRIACOES = JSON.parse(localStorage.getItem(CHAVE_DAS_CRIACOES) || '{}') || {};
} catch (e) {
  CRIACOES = {};
}
const gravaCriacoes = () => {
  try {
    localStorage.setItem(CHAVE_DAS_CRIACOES, JSON.stringify(CRIACOES));
  } catch (e) {}
};
const criacoesEnviando = {},
  criacoesPendentes = {};
function enviaCriacao(id) {
  if (!nuvemDasFichas || !CRIACOES[id]) return;
  if (criacoesEnviando[id]) {
    criacoesPendentes[id] = 1;
    return;
  }
  criacoesEnviando[id] = 1;
  Promise.resolve(nuvemDasFichas.db.doc(nuvemDasFichas.base + '/lists/hb/' + id).set(clone(CRIACOES[id])))
    .catch(() => mostraSincronia('erro'))
    .finally(() => {
      criacoesEnviando[id] = 0;
      if (criacoesPendentes[id]) {
        criacoesPendentes[id] = 0;
        enviaCriacao(id);
      }
    });
}
const TIPOS = {
  sub: ['Subclasse', 'Subclasses'],
  tal: ['Talento', 'Talentos'],
  mag: ['Magia', 'Magias'],
  arma: ['Arma', 'Armas'],
  armd: ['Armadura', 'Armaduras e escudos'],
  item: ['Item', 'Itens mágicos'],
  bg: ['Antecedente', 'Antecedentes'],
  esp: ['Raça/espécie', 'Raças e espécies'],
  mon: ['Monstro', 'Monstros'],
  tok: ['Token', 'Tokens'],
  tab: ['Tabela', 'Tabelas']
};
/* cada criação pertence a um mundo: a do SW5e tem mundo:'sw5e' (criada com a Oficina no modo SW5e); tokens e tabelas valem nos dois */
const ehCriacaoSw = h => !!h && h.mundo === 'sw5e';
const pacoteDaCriacao = h => (ehCriacaoSw(h) ? 'sw5e_hb' : 'hb');
const TIPOS_DE_TODOS_OS_MUNDOS = ['tok', 'tab'];
const criacaoDoModo = h => !!h && (TIPOS_DE_TODOS_OS_MUNDOS.includes(h.tipo) || ehCriacaoSw(h) === (modoDoSite() === 'sw5e'));
const MAXOK = v => v === 'pb' || v === 'lvl' || v === '1+lvl' || /^mod:(for|des|con|int|sab|car)$/.test(v);
function registraItemCriado(criacao, chave) {
  if (criacao.tipo === 'item') {
    const fx = {};
    if (+criacao.ca) fx.ca = +criacao.ca;
    if (+criacao.sv) fx.sv = +criacao.sv;
    if (+criacao.chk) fx.chk = +criacao.chk;
    if (+criacao.atkMag) fx.atkMag = +criacao.atkMag;
    if (+criacao.cdM) fx.cd = +criacao.cdM;
    if (criacao.mcl && (fx.cd || fx.atkMag)) fx.mcl = criacao.mcl;
    if (criacao.dres) fx.res = criacao.dres;
    if (criacao.dimu) fx.imu = criacao.dimu;
    if (criacao.setA && +criacao.setV) fx.set = { [criacao.setA]: +criacao.setV };
    TALENTOS_E_ITENS.I[chave] = {
      n: criacao.nome || 'Item',
      cat: 'Homebrew',
      pk: pacoteDaCriacao(criacao),
      rar: criacao.rar || undefined,
      kg: +criacao.kg || 0,
      sint: criacao.sint ? 1 : 0,
      fx: Object.keys(fx).length ? fx : null,
      uso: criacao.uso || '',
      pw: criacao.pw && criacao.pw.length ? criacao.pw : undefined,
      cargas: +criacao.cargas || 0,
      eqt: ['arma', 'armadura', 'escudo'].includes(criacao.sub) ? criacao.sub : '',
      r: criacao.r || ''
    };
  }
}
function registraAntecedenteCriado(criacao, chave) {
  if (criacao.tipo === 'bg') {
    const sk = (criacao.sk || []).slice(0, 2),
      atributos = (criacao.a || []).length === 3 ? criacao.a : ['for', 'des', 'con'],
      tal = TALENTOS_E_ITENS.T[criacao.tal] ? criacao.tal : '',
      extras = {
        fixo: criacao.fer && PROFS.FN[criacao.fer] ? [criacao.fer] : [],
        it: String(criacao.it || '')
          .split(/\n|;/)
          .map(x => x.trim())
          .filter(Boolean)
          .map(x => [x, 1, 0]),
        po: Math.max(0, +criacao.po || 0)
      };
    if (criacao.sis !== '2014') {
      ANTECEDENTES[chave] = {
        n: criacao.nome || 'Antecedente',
        a: atributos,
        sk,
        t: tal ? TALENTOS_E_ITENS.T[tal].n : '',
        pk: pacoteDaCriacao(criacao),
        r: criacao.r || ''
      };
      if (tal) TALENTOS_E_ITENS.BGTAL[chave] = tal;
      PROFS.BGX['2024'][chave] = extras;
    }
    if (criacao.sis !== '2024') {
      PHB_2014.BGS[chave] = { n: criacao.nome || 'Antecedente', sk, pk: pacoteDaCriacao(criacao), r: criacao.r || '' };
      PROFS.BGX['2014'][chave] = { ...extras, idi: Math.max(0, +criacao.idi || 0) };
    }
  }
}
function registraMagiaCriada(criacao, nm) {
  return {
    n: nm,
    nv: +criacao.nv || 0,
    esc: criacao.esc || 'Homebrew',
    cl: criacao.cl || [],
    t: criacao.t || 'Ação',
    a: criacao.al || '—',
    dur: criacao.dur || 'Instantânea',
    conc: !!criacao.conc,
    rit: !!criacao.rit,
    raios: false,
    kind: criacao.kind || '',
    dado: criacao.dado || '',
    tipo: criacao.tipo2 || '',
    up: criacao.up || '',
    ...(criacao.ar ? { ar: criacao.ar } : {}),
    res: criacao.r || '',
    ef: criacao.ef || null,
    pk: pacoteDaCriacao(criacao)
  };
}
/* limpa dos catálogos tudo o que veio da Oficina, para registrar de novo */
function tiraCriacoesDosCatalogos() {
  for (const cl in REGRAS_DND.SUB) for (const k in REGRAS_DND.SUB[cl]) if (k.startsWith('hb_')) delete REGRAS_DND.SUB[cl][k];
  for (const k in TALENTOS_E_ITENS.T) if (k.startsWith('hb_')) delete TALENTOS_E_ITENS.T[k];
  for (const k in TALENTOS_E_ITENS.I) if (k.startsWith('hb_')) delete TALENTOS_E_ITENS.I[k];
  [ANTECEDENTES, PHB_2014.BGS, TALENTOS_E_ITENS.BGTAL, PROFS.BGX['2024'], PROFS.BGX['2014']].forEach(o => {
    for (const k in o) if (k.startsWith('hb_')) delete o[k];
  });
  for (const o of [SW_ARMAS, SW_ESCUDOS]) for (const k in o) if (k.startsWith('hb_')) delete o[k];
  for (const k in ARMADURAS)
    if (k.startsWith('hb_') || k.startsWith('sw_hb_')) {
      delete ARMADURAS[k];
      delete PESO_DA_ARMADURA[k];
    }
  [ESPECIES, PHB_2014.RACAS, window.TRACOS || {}].forEach(o => {
    for (const k in o) if (k.startsWith('hb_')) delete o[k];
  });
  for (let i = MAGIAS_DND.lista.length - 1; i >= 0; i--)
    if (ehPacoteDaOficina(MAGIAS_DND.lista[i].pk)) {
      delete MAGIAS_DND.porNome[MAGIAS_DND.lista[i].n.toLowerCase()];
      MAGIAS_DND.lista.splice(i, 1);
    }
}
function registraCriacoes() {
  if (typeof cpRegistraCriacoes === 'function') cpRegistraCriacoes(); /* no carregamento, 90-cyberpunk chama no fim */
  if (typeof swLojaLimpa === 'function') swLojaLimpa(); /* a loja do SW5e (95-sw5e) remonta com as criações novas */

  tiraCriacoesDosCatalogos();
  // talentos primeiro: o antecedente da Oficina aponta para um talento que pode ter sido criado depois dele
  const primeiroTalentos = h => (h && h.tipo === 'tal' ? 0 : 1);
  Object.values(CRIACOES)
    .sort((a, b) => primeiroTalentos(a) - primeiroTalentos(b))
    .forEach(criacao => {
      if (!criacao || criacao.deleted) return;
      const chave = 'hb_' + criacao.id;
      try {
        if (criacao.tipo === 'sub' && CLASSES[criacao.classe]) {
          REGRAS_DND.SUB[criacao.classe] = REGRAS_DND.SUB[criacao.classe] || {};
          REGRAS_DND.SUB[criacao.classe][chave] = {
            n: criacao.nome || 'Subclasse',
            pk: pacoteDaCriacao(criacao),
            f: (criacao.feats || []).filter(x => x.n).map(x => [Math.max(1, Math.min(20, +x.nv || 3)), x.n, x.t || '']),
            rs: (criacao.rs || [])
              .filter(r => r.n)
              .map(r => ({
                n: r.n,
                max: MAXOK(String(r.max).trim()) ? String(r.max).trim() : Math.max(1, +r.max || 1),
                rest: r.rest || 'longo',
                roll: r.roll || '',
                nv: +r.nv || 1
              }))
          };
        }
        if (ehCriacaoSw(criacao) && (criacao.tipo === 'arma' || criacao.tipo === 'armd')) {
          equipamentoCriacaoSw(criacao);
          return;
        }
        if (criacao.tipo === 'armd' && criacao.cat !== 'e') {
          ARMADURAS[chave] = [(criacao.nome || 'Armadura') + ' ✦', Math.max(0, +criacao.ca || 10), ['l', 'm', 'p'].includes(criacao.cat) ? criacao.cat : 'm'];
          PESO_DA_ARMADURA[chave] = +criacao.kg || 0;
        }
        if (criacao.tipo === 'tal')
          TALENTOS_E_ITENS.T[chave] = {
            n: criacao.nome || 'Talento',
            cat: criacao.cat || 'geral',
            pk: pacoteDaCriacao(criacao),
            a: criacao.a && criacao.a.length ? criacao.a : null,
            fx: { ini: criacao.ini ? 'pb' : 0, pvNivel: +criacao.pvn || 0, desl: +criacao.desl || 0, ca: +criacao.ca || 0, pas: +criacao.pas || 0 },
            skFix: criacao.sk || [],
            r: criacao.r || ''
          };
        if (criacao.tipo === 'mag') {
          const nome = (criacao.nome || 'Magia').trim();
          if (MAGIAS_DND.porNome[nome.toLowerCase()]) return;
          const s = registraMagiaCriada(criacao, nome);
          MAGIAS_DND.lista.push(s);
          MAGIAS_DND.porNome[nome.toLowerCase()] = s;
        }
        if (criacao.tipo === 'esp') registraEspecies(criacao, chave);
        registraAntecedenteCriado(criacao, chave);
        registraItemCriado(criacao, chave);
      } catch (e) {
        console.warn('Criação com dados quebrados:', criacao.id, e);
      }
    });
}

/* arma, armadura e escudo da Oficina do SW5e: entram nas listas do SW5e (SW_ARMAS, armaduras "sw_", SW_ESCUDOS), que são as
   que a ficha de SW5e mostra em "Adicionar" e na loja */
function equipamentoCriacaoSw(criacao) {
  const chave = 'hb_' + criacao.id;
  if (criacao.tipo === 'arma') {
    SW_ARMAS[chave] = {
      n: (criacao.nome || 'Arma') + ' ✦',
      cat: 'simples',
      grupo: 'hb',
      hb: true, // criação própria: sem regra de proficiência da classe
      dado: criacao.dado || '1d6',
      tipo: criacao.tipo2 || 'energia',
      flag: criacao.flag || '',
      props: (criacao.props || []).slice(),
      ptxt: '',
      mcr: +criacao.mcr || 0,
      contra: clone(criacao.contra || []),
      kg: +criacao.kg || 0,
      preco: Math.max(0, +criacao.preco || 0)
    };
  } else if (criacao.cat === 'e')
    SW_ESCUDOS[chave] = {
      n: (criacao.nome || 'Escudo') + ' ✦',
      ca: Math.max(1, +criacao.ca || 2),
      kg: +criacao.kg || 0,
      preco: Math.max(0, +criacao.preco || 0)
    };
  else {
    ARMADURAS['sw_' + chave] = [(criacao.nome || 'Armadura') + ' ✦', Math.max(0, +criacao.ca || 10), ['l', 'm', 'p'].includes(criacao.cat) ? criacao.cat : 'm'];
    PESO_DA_ARMADURA['sw_' + chave] = +criacao.kg || 0;
  }
}
