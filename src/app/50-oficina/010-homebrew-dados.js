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
function registraCriacoes() {
  if (typeof cpRegistraCriacoes === 'function') cpRegistraCriacoes(); /* no carregamento, 90-cyberpunk chama no fim */
  if (typeof swLojaLimpa === 'function') swLojaLimpa(); /* a loja do SW5e (95-sw5e) remonta com as criações novas */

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
  // talentos primeiro: o antecedente da Oficina aponta para um talento que pode ter sido criado depois dele
  const primeiroTalentos = h => (h && h.tipo === 'tal' ? 0 : 1);
  Object.values(CRIACOES)
    .sort((a, b) => primeiroTalentos(a) - primeiroTalentos(b))
    .forEach(h => {
      if (!h || h.deleted) return;
      const k = 'hb_' + h.id;
      try {
        if (h.tipo === 'sub' && CLASSES[h.classe]) {
          REGRAS_DND.SUB[h.classe] = REGRAS_DND.SUB[h.classe] || {};
          REGRAS_DND.SUB[h.classe][k] = {
            n: h.nome || 'Subclasse',
            pk: pacoteDaCriacao(h),
            f: (h.feats || []).filter(x => x.n).map(x => [Math.max(1, Math.min(20, +x.nv || 3)), x.n, x.t || '']),
            rs: (h.rs || [])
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
        if (ehCriacaoSw(h) && (h.tipo === 'arma' || h.tipo === 'armd')) {
          equipamentoCriacaoSw(h);
          return;
        }
        if (h.tipo === 'armd' && h.cat !== 'e') {
          ARMADURAS[k] = [(h.nome || 'Armadura') + ' ✦', Math.max(0, +h.ca || 10), ['l', 'm', 'p'].includes(h.cat) ? h.cat : 'm'];
          PESO_DA_ARMADURA[k] = +h.kg || 0;
        }
        if (h.tipo === 'tal')
          TALENTOS_E_ITENS.T[k] = {
            n: h.nome || 'Talento',
            cat: h.cat || 'geral',
            pk: pacoteDaCriacao(h),
            a: h.a && h.a.length ? h.a : null,
            fx: { ini: h.ini ? 'pb' : 0, pvNivel: +h.pvn || 0, desl: +h.desl || 0, ca: +h.ca || 0, pas: +h.pas || 0 },
            skFix: h.sk || [],
            r: h.r || ''
          };
        if (h.tipo === 'mag') {
          const nm = (h.nome || 'Magia').trim();
          if (MAGIAS_DND.porNome[nm.toLowerCase()]) return;
          const s = {
            n: nm,
            nv: +h.nv || 0,
            esc: h.esc || 'Homebrew',
            cl: h.cl || [],
            t: h.t || 'Ação',
            a: h.al || '—',
            dur: h.dur || 'Instantânea',
            conc: !!h.conc,
            rit: !!h.rit,
            raios: false,
            kind: h.kind || '',
            dado: h.dado || '',
            tipo: h.tipo2 || '',
            up: h.up || '',
            res: h.r || '',
            ef: h.ef || null,
            pk: pacoteDaCriacao(h)
          };
          MAGIAS_DND.lista.push(s);
          MAGIAS_DND.porNome[nm.toLowerCase()] = s;
        }
        if (h.tipo === 'esp') registraEspecies(h, k);
        if (h.tipo === 'bg') {
          const sk = (h.sk || []).slice(0, 2),
            a = (h.a || []).length === 3 ? h.a : ['for', 'des', 'con'],
            tal = TALENTOS_E_ITENS.T[h.tal] ? h.tal : '',
            X = {
              fixo: h.fer && PROFS.FN[h.fer] ? [h.fer] : [],
              it: String(h.it || '')
                .split(/\n|;/)
                .map(x => x.trim())
                .filter(Boolean)
                .map(x => [x, 1, 0]),
              po: Math.max(0, +h.po || 0)
            };
          if (h.sis !== '2014') {
            ANTECEDENTES[k] = { n: h.nome || 'Antecedente', a, sk, t: tal ? TALENTOS_E_ITENS.T[tal].n : '', pk: pacoteDaCriacao(h), r: h.r || '' };
            if (tal) TALENTOS_E_ITENS.BGTAL[k] = tal;
            PROFS.BGX['2024'][k] = X;
          }
          if (h.sis !== '2024') {
            PHB_2014.BGS[k] = { n: h.nome || 'Antecedente', sk, pk: pacoteDaCriacao(h), r: h.r || '' };
            PROFS.BGX['2014'][k] = { ...X, idi: Math.max(0, +h.idi || 0) };
          }
        }
        if (h.tipo === 'item') {
          const fx = {};
          if (+h.ca) fx.ca = +h.ca;
          if (+h.sv) fx.sv = +h.sv;
          if (+h.chk) fx.chk = +h.chk;
          if (+h.atkMag) fx.atkMag = +h.atkMag;
          if (+h.cdM) fx.cd = +h.cdM;
          if (h.mcl && (fx.cd || fx.atkMag)) fx.mcl = h.mcl;
          if (h.dres) fx.res = h.dres;
          if (h.dimu) fx.imu = h.dimu;
          if (h.setA && +h.setV) fx.set = { [h.setA]: +h.setV };
          TALENTOS_E_ITENS.I[k] = {
            n: h.nome || 'Item',
            cat: 'Homebrew',
            pk: pacoteDaCriacao(h),
            rar: h.rar || undefined,
            kg: +h.kg || 0,
            sint: h.sint ? 1 : 0,
            fx: Object.keys(fx).length ? fx : null,
            uso: h.uso || '',
            pw: h.pw && h.pw.length ? h.pw : undefined,
            cargas: +h.cargas || 0,
            eqt: ['arma', 'armadura', 'escudo'].includes(h.sub) ? h.sub : '',
            r: h.r || ''
          };
        }
      } catch (e) {
        console.warn('Criação com dados quebrados:', h.id, e);
      }
    });
}

/* arma, armadura e escudo da Oficina do SW5e: entram nas listas do SW5e (SW_ARMAS, armaduras "sw_", SW_ESCUDOS), que são as
   que a ficha de SW5e mostra em "Adicionar" e na loja */
function equipamentoCriacaoSw(h) {
  const k = 'hb_' + h.id;
  if (h.tipo === 'arma') {
    SW_ARMAS[k] = {
      n: (h.nome || 'Arma') + ' ✦',
      cat: 'simples',
      grupo: 'hb',
      hb: true, // criação própria: sem regra de proficiência da classe
      dado: h.dado || '1d6',
      tipo: h.tipo2 || 'energia',
      flag: h.flag || '',
      props: (h.props || []).slice(),
      ptxt: '',
      kg: +h.kg || 0,
      preco: Math.max(0, +h.preco || 0)
    };
  } else if (h.cat === 'e') SW_ESCUDOS[k] = { n: (h.nome || 'Escudo') + ' ✦', ca: Math.max(1, +h.ca || 2), kg: +h.kg || 0, preco: Math.max(0, +h.preco || 0) };
  else {
    ARMADURAS['sw_' + k] = [(h.nome || 'Armadura') + ' ✦', Math.max(0, +h.ca || 10), ['l', 'm', 'p'].includes(h.cat) ? h.cat : 'm'];
    PESO_DA_ARMADURA['sw_' + k] = +h.kg || 0;
  }
}
