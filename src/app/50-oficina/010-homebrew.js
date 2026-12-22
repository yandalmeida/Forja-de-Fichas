/* ================= HOMEBREW ================= */
const HK = 'forja.hb.v1';
let HB = {};
try {
  HB = JSON.parse(localStorage.getItem(HK) || '{}') || {};
} catch (e) {
  HB = {};
}
const persistHB = () => {
  try {
    localStorage.setItem(HK, JSON.stringify(HB));
  } catch (e) {}
};
const hbBusy = {},
  hbPend = {};
function pushHB(id) {
  if (!remote || !HB[id]) return;
  if (hbBusy[id]) {
    hbPend[id] = 1;
    return;
  }
  hbBusy[id] = 1;
  Promise.resolve(remote.db.doc(remote.base + '/lists/hb/' + id).set(clone(HB[id])))
    .catch(() => setSync('erro'))
    .finally(() => {
      hbBusy[id] = 0;
      if (hbPend[id]) {
        hbPend[id] = 0;
        pushHB(id);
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
const MAXOK = v => v === 'pb' || v === 'lvl' || v === '1+lvl' || /^mod:(for|des|con|int|sab|car)$/.test(v);
function injectHB() {
  if (typeof cpHbInject === 'function') cpHbInject(); /* no carregamento, 90-cyberpunk chama no fim */

  for (const cl in R.SUB) for (const k in R.SUB[cl]) if (k.startsWith('hb_')) delete R.SUB[cl][k];
  for (const k in TL.T) if (k.startsWith('hb_')) delete TL.T[k];
  for (const k in TL.I) if (k.startsWith('hb_')) delete TL.I[k];
  [BG, P14.BGS, TL.BGTAL, PROFS.BGX['2024'], PROFS.BGX['2014']].forEach(o => {
    for (const k in o) if (k.startsWith('hb_')) delete o[k];
  });
  for (const k in ARM)
    if (k.startsWith('hb_')) {
      delete ARM[k];
      delete ARMKG[k];
    }
  [SP, P14.RACAS, window.TRACOS || {}].forEach(o => {
    for (const k in o) if (k.startsWith('hb_')) delete o[k];
  });
  for (let i = MG.lista.length - 1; i >= 0; i--)
    if (MG.lista[i].pk === 'hb') {
      delete MG.porNome[MG.lista[i].n.toLowerCase()];
      MG.lista.splice(i, 1);
    }
  Object.values(HB).forEach(h => {
    if (!h || h.deleted) return;
    const k = 'hb_' + h.id;
    try {
      if (h.tipo === 'sub' && CL[h.classe]) {
        R.SUB[h.classe] = R.SUB[h.classe] || {};
        R.SUB[h.classe][k] = {
          n: h.nome || 'Subclasse',
          pk: 'hb',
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
      if (h.tipo === 'armd' && h.cat !== 'e') {
        ARM[k] = [(h.nome || 'Armadura') + ' ✦', Math.max(0, +h.ca || 10), ['l', 'm', 'p'].includes(h.cat) ? h.cat : 'm'];
        ARMKG[k] = +h.kg || 0;
      }
      if (h.tipo === 'tal')
        TL.T[k] = {
          n: h.nome || 'Talento',
          cat: h.cat || 'geral',
          pk: 'hb',
          a: h.a && h.a.length ? h.a : null,
          fx: { ini: h.ini ? 'pb' : 0, pvNivel: +h.pvn || 0, desl: +h.desl || 0, ca: +h.ca || 0, pas: +h.pas || 0 },
          skFix: h.sk || [],
          r: h.r || ''
        };
      if (h.tipo === 'mag') {
        const nm = (h.nome || 'Magia').trim();
        if (MG.porNome[nm.toLowerCase()]) return;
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
          pk: 'hb'
        };
        MG.lista.push(s);
        MG.porNome[nm.toLowerCase()] = s;
      }
      if (h.tipo === 'esp') espInject(h, k);
      if (h.tipo === 'bg') {
        const sk = (h.sk || []).slice(0, 2),
          a = (h.a || []).length === 3 ? h.a : ['for', 'des', 'con'],
          tal = TL.T[h.tal] ? h.tal : '',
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
          BG[k] = { n: h.nome || 'Antecedente', a, sk, t: tal ? TL.T[tal].n : '', pk: 'hb', r: h.r || '' };
          if (tal) TL.BGTAL[k] = tal;
          PROFS.BGX['2024'][k] = X;
        }
        if (h.sis !== '2024') {
          P14.BGS[k] = { n: h.nome || 'Antecedente', sk, pk: 'hb', r: h.r || '' };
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
        TL.I[k] = {
          n: h.nome || 'Item',
          cat: 'Homebrew',
          pk: 'hb',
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
const TAMS = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Pequeno ou Médio'],
  TAMTOK = { Miúdo: 0.5, Grande: 2, Enorme: 3 };
const MOVN = [
  ['voo', 'Voo'],
  ['nado', 'Natação'],
  ['escal', 'Escalada'],
  ['cav', 'Escavação']
];
function espInject(h, k) {
  const nm = (h.nome || 'Espécie').trim(),
    mov = {};
  MOVN.forEach(([q]) => {
    if (+h[q] > 0) mov[q] = +h[q];
  });
  if (h.paira && mov.voo) mov.paira = true;
  const idi = String(h.idi || '')
      .split(/[,;\n]/)
      .map(x => x.trim())
      .filter(Boolean),
    sk = (h.sk || []).filter(x => SKN[x]),
    nota = [
      h.tam && h.tam !== 'Médio' ? 'Tamanho ' + h.tam : '',
      ...MOVN.filter(([q]) => mov[q]).map(([q, n]) => n + ' ' + String(mov[q]).replace('.', ',') + ' m' + (q === 'voo' && mov.paira ? ' (paira)' : '')),
      +h.pv ? '+' + h.pv + ' PV por nível' : '',
      sk.length ? 'Perícias: ' + sk.map(x => SKN[x]).join(', ') : ''
    ]
      .filter(Boolean)
      .join(' · ');
  const base = { n: nm, m: Math.max(0, +h.m || 9), pk: 'hb', pv: +h.pv || 0, tam: h.tam || 'Médio', mov, idi, idiX: Math.max(0, +h.idiX || 0), skHB: sk, nota };
  if (h.sis !== '2014') SP[k] = { ...base };
  if (h.sis !== '2024') {
    const a = {};
    A.forEach(x => {
      if (+(h.asi || {})[x]) a[x] = +(h.asi || {})[x];
    });
    P14.RACAS[k] = { ...base, a, sk };
  }
  const mx = v => {
    v = String(v || '1').trim();
    return v === 'pb' || /^mod:(for|des|con|int|sab|car)$/.test(v) ? v : Math.max(1, +v || 1);
  };
  (window.TRACOS = window.TRACOS || {})[k] = {
    hb: h.id,
    dv: Math.max(0, +h.dv || 0),
    vcega: Math.max(0, +h.vcega || 0),
    res: (h.res || []).slice(),
    imu: (h.imu || []).slice(),
    van: String(h.van || '')
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean),
    tr: (h.etr || []).filter(x => x.n).map(x => (+x.nv > 1 ? [x.n, x.t || '', +x.nv] : [x.n, x.t || ''])),
    rs: (h.rs || []).filter(r => r.n).map(r => ({ n: r.n, max: mx(r.max), rest: r.rest || 'longo', roll: r.roll || '', nv: +r.nv > 1 ? +r.nv : undefined })),
    caBase: Math.max(0, +h.caBase || 0),
    mag: (h.emag || []).filter(x => x.n).map(x => ({ n: x.n.trim(), nv: Math.max(1, +x.nv || 1), u: x.u || 'longo', ab: x.ab || '' })),
    nat: (h.nat || []).filter(x => x.n && x.dado).map(x => ({ n: x.n, dado: x.dado, tipo: x.tipo || 'concussão', attr: x.attr || 'auto' }))
  };
}
const ANEL_E = [
    ['solido', 'Liso'],
    ['duplo', 'Duplo'],
    ['grad', 'Degradê'],
    ['conico', 'Prisma'],
    ['tracejado', 'Tracejado'],
    ['gira', 'Girando'],
    ['dourado', 'Dourado'],
    ['prata', 'Prateado'],
    ['sem', 'Sem anel']
  ],
  ANEL_W = [
    ['fino', 'Fino'],
    ['normal', 'Normal'],
    ['grosso', 'Grosso']
  ],
  ANEL_G = [
    ['', 'Nenhum'],
    ['brilho', 'Brilho'],
    ['pulsa', 'Pulsante']
  ];
const okHex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : d);
function anelCls(a) {
  a = a || {};
  return [a.e && a.e !== 'solido' ? 'an-' + a.e : '', a.w && a.w !== 'normal' ? 'an-' + a.w : '', a.g ? 'an-' + a.g : ''].filter(Boolean).join(' ');
}
function anelVars(cor, a) {
  a = a || {};
  const c = okHex(cor, '#b3263a');
  return `background:${c};--a:${c};--b:${okHex(a.c2, '#f5c542')}`;
}
function tokPvEst(f, c) {
  const L = ((f && f.tokPv) || []).filter(x => x.img && +x.pct > 0).sort((a, b) => +a.pct - +b.pct);
  if (!L.length) return null;
  try {
    c = c || (ehCpr(f) ? cpCalc(f) : calc(f));
  } catch (e) {
    return null;
  }
  const p = (Math.max(0, +f.pv.atual || 0) / Math.max(1, +c.pv || 1)) * 100;
  return L.find(x => p <= +x.pct) || null;
}
function tokPrevHTML(f, px, img) {
  const cor = anelCor(f) || temaCor(f) || '#b3263a',
    im = img !== undefined ? img : f.tokImg || f.foto;
  return (
    `<span class="tkprev" style="width:${px}px;height:${px}px"><span class="tkr ${anelCls(f.tokAnel)}" style="${anelVars(cor, f.tokAnel)}">` +
    `<span class="tki" style="${im ? `background-image:url('${okImg(im)}')${im === f.foto ? fotoBgEst(f) : ''}` : `background:${esc(cor)};font-size:${Math.round(px / 3)}px`}">${
      im
        ? ''
        : esc(
            String(f.nome || '?')
              .trim()
              .split(/\s+/)
              .map(w => w[0] || '')
              .join('')
              .slice(0, 2)
              .toUpperCase()
          )
    }</span>` +
    `</span></span>`
  );
}
const tamTok = f => {
  if (f && +f.tokTam) return +f.tokTam;
  const sp = f && spOf(f);
  return (sp && TAMTOK[sp.tam]) || 1;
};
injectHB();
let ofTipo = 'sub',
  hbe = null;
const OF_GRP = [
  ['Personagem', ['sub', 'tal', 'esp', 'bg']],
  ['Magia e equipamento', ['mag', 'arma', 'armd', 'item']],
  ['Mesa', ['mon', 'tok', 'tab']]
];
const OF_D = {
  sub: ['🎭', 'Crie uma subclasse', 'Escolha a classe e escreva as características de cada nível. Ela aparece nas fichas com o sistema Homebrew.'],
  tal: ['⭐', 'Crie um talento', 'Defina o que ele dá: atributo, perícia, PV, deslocamento ou só um texto. Serve também ' + 'para bênçãos do mestre.'],
  esp: ['🧍', 'Crie uma raça ou espécie', 'Tamanho, deslocamento, traços e resistências. Aparece em qualquer ficha, de 2014 ou 2024.'],
  bg: ['📜', 'Crie um antecedente', 'Perícias, ferramentas e atributos para a história do personagem.'],
  mag: ['✨', 'Crie uma magia', 'Círculo, dano, alcance e descrição. Ela rola direto da ficha, como as outras.'],
  arma: ['⚔', 'Crie uma arma', 'Dado, tipo de dano e propriedades. Fica na lista de armas do Inventário.'],
  armd: ['🛡', 'Crie uma armadura ou um escudo', 'Diga a categoria e a CA, e a ficha faz a conta.'],
  item: ['🎁', 'Crie um item mágico', 'Bônus na CA, nos ataques, nas salvaguardas e nos atributos entram sozinhos ao equipar.'],
  mon: ['👻', 'Crie um monstro', 'Monte do zero ou copie um do SRD. Na mesa, ele vira token com ficha, ataques e iniciativa.'],
  tok: ['🧩', 'Monte sua biblioteca de tokens', 'Guarde imagens de criaturas e objetos para colocar no mapa com um toque.'],
  tab: ['🎲', 'Crie uma tabela aleatória', 'Encontros, tesouros, nomes, clima. O mestre rola na mesa e escolhe quem vê.']
};
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.ofs !== undefined) act.oftipo({ dataset: { v: e.target.value } });
});
const hbDesc = h =>
  h.tipo === 'sub'
    ? `${CL[h.classe] ? CL[h.classe].n : ''} · ${(h.feats || []).filter(x => x.n).length} características`
    : h.tipo === 'tal'
      ? CATN[h.cat || 'geral']
      : h.tipo === 'mag'
        ? +h.nv
          ? h.nv + 'º círculo'
          : 'Truque'
        : h.tipo === 'bg'
          ? ({ ambos: '2024 e 2014', 2024: 'D&D 2024', 2014: '5e 2014' }[h.sis] || '') + ' · ' + (h.sk || []).map(k => SKN[k]).join(', ')
          : h.tipo === 'esp'
            ? [
                h.tam || 'Médio',
                String(+h.m || 9).replace('.', ',') + ' m',
                +h.voo ? 'voo ' + String(+h.voo).replace('.', ',') + ' m' : '',
                (h.etr || []).filter(x => x.n).length + ' traços'
              ]
                .filter(Boolean)
                .join(' · ')
            : h.tipo === 'mon'
              ? [h.tam, h.tipoM, 'ND ' + (h.nd || '0'), 'CA ' + (h.ca || 10), 'PV ' + monPV(h)].filter(Boolean).join(' · ')
              : h.tipo === 'tab'
                ? tabLinhas(h).length + ' resultados'
                : h.tipo === 'arma'
                  ? [h.dado, h.tipo2, (h.props || []).map(k => (WPROPS.find(p => p[0] === k) || [undefined, k])[1]).join(', ')].filter(Boolean).join(' · ')
                  : h.tipo === 'armd'
                    ? ({ l: 'Leve', m: 'Média', p: 'Pesada', e: 'Escudo' }[h.cat] || '') + ' · ' + (h.cat === 'e' ? '+' : 'CA ') + (+h.ca || 0)
                    : h.tipo === 'tok'
                      ? [
                          h.pasta ? '📁 ' + h.pasta : 'Token',
                          +h.pv ? 'PV ' + h.pv : '',
                          h.ca !== '' && h.ca != null ? 'CA ' + h.ca : '',
                          h.dados && h.dados.mon ? 'com ficha de monstro' : ''
                        ]
                          .filter(Boolean)
                          .join(' · ')
                      : 'Item' + (h.sint ? ' · sintonização' : '');
/* ---------- compartilhar criações: o link abre a versão atual, e quem recebe guarda uma cópia sua ---------- */
let CR_P = null;
const crLink = (u, i) => location.origin + location.pathname + '#criacao/' + u + '/' + encodeURIComponent(i);
/* o que a criação usa de outra criação: talento do antecedente e magias próprias da espécie */
function crDeps(h) {
  const o = [];
  if (h.tipo === 'bg' && String(h.tal || '').startsWith('hb_')) o.push(h.tal.slice(3));
  if (h.tipo === 'esp')
    (h.emag || []).forEach(x => {
      const m = Object.values(HB).find(
        y =>
          y &&
          !y.deleted &&
          y.tipo === 'mag' &&
          x &&
          x.n &&
          String(y.nome || '')
            .trim()
            .toLowerCase() === String(x.n).trim().toLowerCase()
      );
      if (m) o.push(m.id);
    });
  return [...new Set(o)].filter(i => HB[i] && !HB[i].deleted);
}
function crMarca(id, v) {
  const h = HB[id];
  if (!h) return;
  if (v) {
    h.compartilhada = true;
    h.autor = String(nickDe(SBuser) || '').slice(0, 30);
    h.deps = crDeps(h);
    h.deps.forEach(i => {
      if (!HB[i].compartilhada) crMarca(i, true);
    });
  } else {
    delete h.compartilhada;
    delete h.autor;
    delete h.deps;
  }
  h.updatedAt = Date.now();
  persistHB();
  pushHB(id);
}
function crShareHTML(id) {
  const h = HB[id],
    l = crLink(SBuser.id, id),
    dp = (h.deps || []).map(i => HB[i] && HB[i].nome).filter(Boolean);
  return (
    `<h3>Compartilhar ${esc(h.nome || 'criação')}</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Quem tem conta abre o link,` +
    ` vê a criação e guarda uma cópia na própria Oficina. A sua continua só sua.${dp.length ? ' Vai junto: ' + esc(dp.join(', ')) + '.' : ''}</p>
` +
    ` <div class="expr">` +
    `<input id="cr-l" readonly value="${esc(l)}" aria-label="Link da criação"><button class="btn pri" data-a="crcopia">Copiar link</button>` +
    (`</div>${SES ? `<button class="btn" data-a="crmesa" data-id="${esc(id)}" style="margin-top:10px;width:100%">💬 Mandar no chat de ${esc(SES.nome)}</button>` : ''}
` +
      ` <p class="mute" style="font-size:13px;margin:10px 0 0">O link mostra sempre a versão mais nova. Quem já guardou uma cópia decide se` +
      ` quer atualizar.</p>
 <div class="row" style="justify-content:space-between;gap:8px;margin-top:14px">`) +
    `<button class="btn ghost" data-a="crpara" data-id="${esc(id)}" style="color:var(--acc)">Parar de compartilhar</button>` +
    `<button class="btn pri" data-a="fechamodal">Pronto</button></div>`
  );
}
/* só passa o que a ficha daquele tipo conhece, com o formato certo: dados de outra pessoa não podem quebrar o site */
function crLimpa(d) {
  if (!d || typeof d !== 'object' || !TIPOS[d.tipo]) return null;
  const M = { ...(d.tipo === 'mon' ? MON0() : {}), ...novoHB(d.tipo) },
    lista = new Set(['feats', 'rs', 'cl', 'a', 'sk', 'props', 'pw', 'etr', 'nat', 'emag', 'res', 'imu', 'tr', 'ac', 'bo', 're', 'le', 'svP', 'skP', 'skE']),
    o = { tipo: d.tipo };
  for (const k in d) {
    if (['id', 'deleted', 'compartilhada', 'autor', 'deps', 'origem', 'updatedAt', 'user_id'].includes(k) || k.startsWith('__')) continue;
    const v = d[k],
      m = M[k];
    if (v == null) continue;
    if (Array.isArray(m) || (m === undefined && Array.isArray(v))) {
      if (Array.isArray(v)) o[k] = v.slice(0, 200).filter(x => x != null);
    } else if (m && typeof m === 'object') {
      if (typeof v === 'object' && !Array.isArray(v)) o[k] = v;
    } else if (typeof v === 'object') {
      if (k === 'dados' || k === 'ef' || (m === undefined && !lista.has(k))) o[k] = v;
    } else if (typeof v === 'string') o[k] = /^(img|img2|foto)$/.test(k) ? okImg(v) : v.slice(0, 40000);
    else if (typeof v === 'number' || typeof v === 'boolean') o[k] = v;
  }
  for (const k of lista) if (o[k] !== undefined && !Array.isArray(o[k]) && Array.isArray(M[k])) delete o[k];
  ['feats', 'rs', 'etr', 'nat', 'emag', 'tr', 'bo', 're', 'le', 'pw'].forEach(k => {
    if (Array.isArray(o[k])) o[k] = o[k].filter(x => typeof x === 'object');
  });
  if (d.tipo === 'mon' && Array.isArray(o.ac)) o.ac = o.ac.filter(x => typeof x === 'object');
  o.nome = String(o.nome || 'Sem nome').slice(0, 120);
  return seguro(clone(o));
}
async function crBusca(u, i) {
  const r = await SB.rpc('criacao_compartilhada', { p_user: u, p_id: i });
  if (r.error) throw r.error;
  const d = r.data;
  if (!d || !TIPOS[d.tipo]) throw new Error('nao');
  return d;
}
const crCopia = (u, i) => Object.values(HB).find(h => h && !h.deleted && h.origem && h.origem.u === u && h.origem.i === i);
function crVerHTML(h) {
  const t = (a, b) => (b ? `<p style="margin:8px 0 0"><b>${esc(a)}.</b> ${esc(b)}</p>` : ''),
    L = [];
  if (h.tipo === 'mon') {
    const m = { ...MON0(), ...h, id: 'cr', at: { ...MON0().at, ...(h.at || {}) } };
    MONX.cr = m;
    return monHTML(m);
  }
  if (h.img) L.push(`<img src="${okImg(h.img)}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover;margin:8px 0">`);
  (h.feats || []).forEach(x => L.push(t((x.n || '') + (x.nv ? ' (' + x.nv + 'º)' : ''), x.t || ' ')));
  (h.etr || []).forEach(x => L.push(t(x.n || '', x.t || ' ')));
  if (h.tipo === 'tab')
    L.push(
      `<ol style="margin:8px 0 0;padding-left:22px">${tabLinhas(h)
        .slice(0, 100)
        .map(x => `<li>${esc(typeof x === 'string' ? x : x.t || x.n || x[1] || '')}</li>`)
        .join('')}</ol>`
    );
  if (h.r) L.push(`<p style="white-space:pre-wrap;margin:8px 0 0">${esc(h.r)}</p>`);
  if (h.uso) L.push(t('Uso', h.uso));
  return (
    `<div class="cabecr"><h3 style="margin:0">${esc(h.nome)}</h3><p class="mute" style="margin:2px 0 0">${esc(TIPOS[h.tipo][0])} · ${esc(
      (() => {
        try {
          return hbDesc(h);
        } catch (e) {
          return '';
        }
      })()
    )}</p>` + `</div>${L.join('')}`
  );
}
async function crAbre(u, i) {
  CR_P = [u, i];
  if (!window.NUVEM || !window.NUVEM.url) return;
  if (!SBuser) {
    setTimeout(() => {
      if (!SBuser && CR_P && !$('#loginTela'))
        modal(
          '<h3>Criação compartilhada</h3><p>Entre na sua conta para ver e guardar esta criação.</p><div ' +
            'class="row" style="justify-content:flex-end;gap:8px"><button class="btn ghost" data-a="fechamodal">Agora ' +
            'não</button><button class="btn pri" data-a="conta">Entrar</button></div>'
        );
    }, 3000);
    return;
  }
  CR_P = null;
  if (u === SBuser.id && HB[i] && !HB[i].deleted) {
    modal(
      crVerHTML({ ...(HB[i].tipo === 'mon' ? MON0() : {}), ...HB[i] }) +
        ('<p class="mute" style="margin:12px 0 0">Esta criação é sua.</p><div class="row" style="justify-content:flex-end;margin-top:12px"><button ' +
          'class="btn pri" data-a="fechamodal">Fechar</button></div>')
    );
    return;
  }
  modal('<p class="mute">Carregando a criação…</p>');
  try {
    const d = await crBusca(u, i),
      h = crLimpa(d);
    if (!h) throw 0;
    CB.cr = { u, i, d };
    const c = crCopia(u, i),
      novo = c && (+d.updatedAt || 0) > (+c.origem.v || 0),
      at = d.autor ? String(d.autor).slice(0, 30) : '';
    modal(
      crVerHTML(h) +
        (`<p class="mute" style="margin:14px 0 0">${at ? 'Criação de <b>' + esc(at) + '</b>. ' : ''}<span class="selo s-hb">Homebrew</span>${c ? (novo ? ' Há uma versão mais nova que a sua cópia.' : ' Você já tem esta criação na Oficina.') : ''}</p>` +
          (`<div class="row" style="justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn ghost" data-a="fechamodal">Fechar</button>${c && novo ? '<button class="btn pri" data-a="crguarda" data-v="at">Atualizar a minha cópia</button>' : ''}<button` +
            ` class="btn${c ? '' : ' pri'}" data-a="crguarda">${c ? 'Guardar outra cópia' : 'Guardar na minha Oficina'}</button>`) +
          `</div>`)
    );
  } catch (e) {
    modal(
      '<h3>Criação não encontrada</h3><p>O link pode estar errado, ou quem criou parou de ' +
        'compartilhar.</p><div class="row" style="justify-content:flex-end"><button class="btn ' +
        'pri" data-a="fechamodal">Fechar</button></div>'
    );
  }
}
async function crGuarda(at) {
  const X = CB.cr;
  if (!X) return;
  const mapa = {},
    poe = async (u, i, d, n) => {
      const h = crLimpa(d);
      if (!h) return null;
      const c = at || n ? crCopia(u, i) : null,
        id = c ? c.id : uid();
      mapa[i] = id;
      Object.assign(h, { id, updatedAt: Date.now(), origem: { u, i, v: +d.updatedAt || 0, n: String(d.autor || '').slice(0, 30) } });
      if (n < 2)
        for (const k of (Array.isArray(d.deps) ? d.deps : []).slice(0, 10)) {
          if (typeof k !== 'string' || mapa[k]) continue;
          try {
            await poe(u, k, await crBusca(u, k), n + 1);
          } catch (e) {}
        }
      if (h.tipo === 'bg' && String(h.tal || '').startsWith('hb_')) h.tal = mapa[h.tal.slice(3)] ? 'hb_' + mapa[h.tal.slice(3)] : '';
      HB[id] = h;
      pushHB(id);
      return h;
    };
  const h = await poe(X.u, X.i, X.d, 0);
  persistHB();
  injectHB();
  closeModal();
  if (!h) return;
  ofTipo = h.tipo;
  if (view === 'oficina') renderOficina();
  show({ label: at ? 'Cópia atualizada' : 'Guardado na Oficina', total: '✓', det: esc(h.nome) + ' está em ' + TIPOS[h.tipo][1] + '.' });
}
/* no chat, o link de criação vira botão */
const chatTx = t =>
  esc(t).replace(
    /https?:\/\/[^\s]*?#criacao\/([0-9a-f-]{8,40}|[\w-]{1,40})\/([\w%-]{1,100})/g,
    (_, u, i) => `<button class="btn sm" data-a="crver" data-u="${u}" data-id="${i}" style="display:flex;margin-top:6px">📖 Ver a criação</button>`
  );

/* ---------- Pastas da Oficina: grupos e pastas para organizar as criações (ex.: Mesa do Dragão / Goblins) ----------
   As pastas vazias ficam em PF.ofP[tipo] (vai para a conta com o perfil); cada criação guarda o caminho em h.pasta ('Grupo/Pasta'). */
function tkMonFiltra() {
  const q = semAc(($('#tk-mq') || {}).value || '').trim(),
    p = ($('#tk-mp') || {}).value || '';
  document
    .querySelectorAll('#tk-ml [data-a=mptokmon]')
    .forEach(b => (b.hidden = (!!q && !b.dataset.n.includes(q)) || (!!p && b.dataset.p !== p && !b.dataset.p.startsWith(p + '/'))));
}
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'tk-mp') tkMonFiltra();
});
const OF_FECHA = (() => {
  try {
    return new Set(JSON.parse(localStorage.getItem('forja.ofFecha') || '[]'));
  } catch (e) {
    return new Set();
  }
})();
function ofPastas(tp) {
  const S = new Set(((PF.ofP || {})[tp] || []).filter(Boolean));
  Object.values(HB).forEach(h => {
    if (h && !h.deleted && h.tipo === tp && h.pasta) {
      const p = String(h.pasta).split('/');
      for (let i = 1; i <= p.length; i++) S.add(p.slice(0, i).join('/'));
    }
  });
  return [...S].sort((a, b) => a.localeCompare(b, 'pt'));
}
const ofCardHTML = h =>
  `<div class="card fc" draggable="true" data-ofid="${esc(h.id)}" data-a="${h.tipo === 'mon' ? 'monver' : 'hbedit'}" data-id="${esc(h.id)}"` +
  ` role="button" tabindex="0"${ofTipo === 'mon' || ofTipo === 'tok' ? ' style="display:flex;gap:12px;align-items:center;justify-content:flex-start"' : ''}>${ofTipo === 'mon' || (ofTipo === 'tok' && okImg(h.img)) ? `<img src="${okImg(h.img) || tkaMon(h, 112) || ''}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover;flex:none">` : ''}<button` +
  ` class="fcmenu ofdel" data-a="ofapagar" data-id="${esc(h.id)}" title="Apagar" aria-label="Apagar ${esc(h.nome || '')}">🗑</button>` +
  (`<button class="fcmenu ofmv" data-a="ofmover" data-id="${esc(h.id)}" title="Mover para uma pasta" aria-label="Mover ${esc(h.nome || '')} para` +
    ` uma pasta">📁</button>${SBuser && remote ? `<button class="fcmenu" data-a="crshare" data-id="${esc(h.id)}" title="Compartilhar" aria-label="Compartilhar ${esc(h.nome || '')}"${h.compartilhada ? ' style="color:var(--acc)"' : ''}>🔗</button>` : ''}<div>`) +
  (`<h3 style="margin-bottom:4px">${esc(h.nome || 'Sem nome')}</h3>${h.compartilhada || (h.origem && h.origem.n) ? `<div class="meta">${[h.compartilhada ? 'Compartilhado' : '', h.origem && h.origem.n ? 'de ' + esc(h.origem.n) : ''].filter(Boolean).join(' · ')}</div>` : ''}<div` +
    ` class="meta">${esc(
      (() => {
        try {
          return hbDesc(h);
        } catch (e) {
          return '';
        }
      })()
    )}</div>`) +
  `</div></div>`;
function ofConta(l, p) {
  return l.filter(h => h.pasta === p || String(h.pasta || '').startsWith(p + '/')).length;
}
function ofPastaHTML(l, p, P, nv) {
  const nm = p.split('/').pop(),
    fe = OF_FECHA.has(ofTipo + '|' + p),
    sub = P.filter(q => q.startsWith(p + '/') && q.split('/').length === p.split('/').length + 1),
    it = l.filter(h => h.pasta === p);
  return (
    `<section class="ofpa${nv ? ' sub' : ''}" data-ofp="${esc(p)}"><header class="ofph" data-ofdrop="${esc(p)}">` +
    (`<button class="ofpt" data-a="ofpto" data-v="${esc(p)}" aria-expanded="${!fe}"><span class="car" aria-hidden="true">${fe ? '▸' : '▾'}</span>📁` +
      ` <b>${esc(nm)}</b>`) +
    (`<i>${ofConta(l, p)}</i>${nv ? '' : '<small class="mute">grupo</small>'}</button><span class="ofpac"><button class="btn sm ghost" data-a="ofpnova"` +
      ` data-v="${esc(p)}" title="Nova pasta dentro de ${esc(nm)}">+ Pasta</button>`) +
    `<button class="x" data-a="ofpren" data-v="${esc(p)}" title="Renomear" aria-label="Renomear ${esc(nm)}">✎</button>` +
    `<button class="x" data-a="ofpdel" data-v="${esc(p)}" title="Apagar a pasta (as criações voltam para fora)" aria-label="Apagar ${esc(nm)}">🗑</button>` +
    `</span></header>
 ${fe ? '' : `<div class="ofpc">${sub.map(q => ofPastaHTML(l, q, P, nv + 1)).join('')}${it.length ? `<div class="list">${it.map(ofCardHTML).join('')}</div>` : sub.length ? '' : '<p class="mute ofvaz">Pasta vazia. Arraste criações para cá ou use o 📁 de cada uma.</p>'}</div>`}</section>`
  );
}
function ofArvoreHTML(l) {
  const P = ofPastas(ofTipo),
    raiz = P.filter(p => !p.includes('/')),
    solto = l.filter(h => !h.pasta || !P.includes(h.pasta));
  return `${P.length ? `<div class="ofarv">${raiz.map(p => ofPastaHTML(l, p, P, 0)).join('')}</div>` : ''}${solto.length ? `${P.length ? `<h4 class="ofsol" data-ofdrop="">Fora das pastas <i>${solto.length}</i></h4>` : ''}<div class="list" data-ofdrop="">${solto.map(ofCardHTML).join('')}</div>` : ''}`;
}
function ofMove(id, p) {
  const h = HB[id];
  if (!h || (h.pasta || '') === p) return;
  if (p) h.pasta = p;
  else delete h.pasta;
  h.updatedAt = Date.now();
  persistHB();
  pushHB(id);
}
function ofNomeOk(n) {
  return String(n || '')
    .replace(/[\/]/g, '-')
    .trim()
    .slice(0, 60);
}
function ofPfPastas(tp, fn) {
  PF.ofP = PF.ofP || {};
  PF.ofP[tp] = fn([...(PF.ofP[tp] || [])]);
  PFsalva();
}
document.addEventListener('dragstart', e => {
  const c = e.target.closest && e.target.closest('[data-ofid]');
  if (c && e.dataTransfer) {
    e.dataTransfer.setData('text/x-ofid', c.dataset.ofid);
    e.dataTransfer.effectAllowed = 'move';
    c.classList.add('arr');
  }
});
document.addEventListener('dragend', e => {
  document.querySelectorAll('[data-ofid].arr,.ofalvo').forEach(x => x.classList.remove('arr', 'ofalvo'));
});
document.addEventListener('dragover', e => {
  const z = e.target.closest && e.target.closest('[data-ofdrop]');
  if (z && e.dataTransfer && [...e.dataTransfer.types].includes('text/x-ofid')) {
    e.preventDefault();
    document.querySelectorAll('.ofalvo').forEach(x => x !== z && x.classList.remove('ofalvo'));
    z.classList.add('ofalvo');
  }
});
document.addEventListener('drop', e => {
  const z = e.target.closest && e.target.closest('[data-ofdrop]');
  if (!z || !e.dataTransfer) return;
  const id = e.dataTransfer.getData('text/x-ofid');
  if (!id) return;
  e.preventDefault();
  ofMove(id, z.dataset.ofdrop);
  renderOficina();
});
function renderOficina() {
  if (modoSis() === 'cpr') return cpOficina();
  if (modoSis() === 'sw5e') {
    $('#v-oficina').innerHTML = swObrasHTML('oficina') + swOficinaTokensHTML();
    return;
  }
  const l = Object.values(HB)
    .filter(h => h && !h.deleted && h.tipo === ofTipo)
    .sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || '')));
  const nova = ['Magia', 'Subclasse', 'Arma', 'Armadura', 'Tabela', 'Raça/espécie'].includes(TIPOS[ofTipo][0]),
    cria = `<button class="btn pri" data-a="hbnovo">+ ${nova ? 'Nova' : 'Novo'} ${TIPOS[ofTipo][0].toLowerCase()}</button>${ofTipo === 'mon' && Object.keys(srdm()).length ? '<button class="btn" data-a="srdcat">📖 Monstros do SRD</button>' : ''}${ofTipo === 'tok' ? '<button class="btn" data-a="tkgof">🧩 Começar de um genérico</button>' : ''}`;
  const qt = k => Object.values(HB).filter(h => h && !h.deleted && h.tipo === k).length,
    OK_ = OF_GRP.map(([g, ks]) => [g, ks.filter(k => TIPOS[k])]);
  $('#v-oficina').innerHTML =
    `<section class="sum"><div><h1>Oficina</h1><div class="sub">Crie conteúdo próprio e use nas suas fichas e mesas. Tudo fica salvo na sua conta.</div>` +
    (`</div><div class="row"><a class="btn" href="#inicio">← Início</a></div></section>
 <div class="ofg"><nav class="ofn" aria-label="O que` +
      ` criar">${OK_.map(([g, ks]) => `<h4>${g}</h4>${ks.map(k => `<button data-a="oftipo" data-v="${k}" class="${ofTipo === k ? 'on' : ''}"${ofTipo === k ? ' aria-current="page"' : ''}>` + `<span class="ic">${OF_D[k][0]}</span>${TIPOS[k][1]}${qt(k) ? `<i>${qt(k)}</i>` : ''}</button>`).join('')}`).join('')}</nav>
` +
      ` <div>`) +
    `<div class="ofs"><label for="of-s">O que você quer criar</label><select id="of-s" data-ofs>${OK_.map(([g, ks]) => `<optgroup label="${g}">${ks.map(k => `<option value="${k}"${ofTipo === k ? ' selected' : ''}>${TIPOS[k][1]}${qt(k) ? ' (' + qt(k) + ')' : ''}</option>`).join('')}</optgroup>`).join('')}</select>` +
    (`</div>
 ${l.length || ofPastas(ofTipo).length ? `<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:14px">${cria}<button class="btn" data-a="ofpnova" data-v="">📁 Novo grupo</button></div>` : ''}${ofTipo === 'tok' ? ftokHTML() : ''}
` +
      ` ${l.length || ofPastas(ofTipo).length ? ofArvoreHTML(l) : `<div class="ofv"><h2>${OF_D[ofTipo][1]}</h2><p>${OF_D[ofTipo][2]}</p><div class="row" style="gap:8px;flex-wrap:wrap">${cria}</div></div>`}</div>`) +
    `</div><figure class="frase" aria-hidden="true"><blockquote>“Combar, eu gosto de combar.”</blockquote>` +
    `<figcaption>Cp.</figcaption></figure>`;
  fonteVem(FONTES.find(x => x[0] === 'pena'));
}

/* ---------- Token dos personagens (Oficina) ---------- */
/* só os personagens do sistema aberto: no D&D não aparecem as fichas de SW5e (e vice-versa); o Cyberpunk tem a lista dele */
function ftokMeus() {
  return Object.values(fichas)
    .filter(f => !f.deleted && mundoDe(f) === modoSis() && f.id !== RO_ID && (ME ? f.dono === ME : !f.dono))
    .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
}
function ftokHTML(semBiblioteca) {
  const L = ftokMeus();
  if (!L.length) return '';
  return (
    `<h3 style="margin:18px 0 8px">Tokens dos meus personagens</h3><p class="mute" style="font-size:14px;margin:0 0 10px">O token aparece` +
    ` em qualquer mesa em que você jogar com o personagem. Sem imagem própria, a mesa usa o retrato da ficha.</p>` +
    `<div class="list">${L.map(f => `<div class="card fc" data-a="ftoked" data-id="${esc(f.id)}" role="button" tabindex="0" style="display:flex;gap:12px;align-items:center">${tokPrevHTML(f, 64)}${f.tokImg2 ? tokPrevHTML(f, 40, f.tokImg2) : ''}<div` + ` style="min-width:0">` + `<b>${esc(f.nome || 'Sem nome')}</b><div class="mute" style="font-size:13px">${esc(spOf(f).n || '')} · ${f.tokImg ? 'imagem própria' : f.foto ? 'usando o retrato' : 'sem imagem'}${(f.tokPv || []).filter(x => x.img).length ? ' · ' + (f.tokPv || []).filter(x => x.img).length + ' estágio(s) de vida' : ''}${f.tokAnel && f.tokAnel.e && f.tokAnel.e !== 'solido' ? ' · anel ' + esc((ANEL_E.find(x => x[0] === f.tokAnel.e) || ['', ''])[1].toLowerCase()) : ''}</div>` + `<div style="font-size:13px;color:var(--acc);font-weight:700;margin-top:2px">✨ Estilizar token</div></div>${ftokTemEstilo(f) ? `<button class="fcmenu ofdel so" data-a="ftokapagar" data-id="${esc(f.id)}" title="Apagar o token" aria-label="Apagar o token de ${esc(f.nome || '')}">🗑</button>` : ''}</div>`).join('')}</div>${semBiblioteca ? '' : '<h3 style="margin:18px 0 8px">Biblioteca de tokens</h3>'}`
  );
}
/* o personagem tem algo próprio no token (imagem, anel, estágios de vida, tamanho)? só então dá para apagar */
const TOK_CAMPOS = ['tokImg', 'tokImg2', 'tokImgMont', 'tokImgCorcel', 'tokAnel', 'tokPv', 'tokTam'];
function ftokTemEstilo(f) {
  return TOK_CAMPOS.some(campo => {
    const valor = f[campo];
    if (Array.isArray(valor)) return valor.length > 0;
    if (valor && typeof valor === 'object') return Object.keys(valor).length > 0;
    return !!valor;
  });
}
function ftokEdHTML(id) {
  const f = fichas[id];
  if (!f) return '';
  const a = f.tokAnel || {},
    cor = okHex(anelCor(f) || temaCor(f), '#b3263a'),
    seg = (k, L, cur) =>
      `<div class="seg" style="width:auto;flex-wrap:wrap">${L.map(([v, n]) => `<button data-a="ftokan" data-id="${esc(id)}" data-k="${k}" data-v="${v}" class="${(cur || '') === v || (!cur && v === L[0][0]) ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  return (
    `<div id="ftokEd"><h3>Token de ${esc(f.nome || 'personagem')}</h3>
 <div class="row" style="gap:18px;align-items:center;justify-content:center;padding:14px;margin-bottom:10px;border-radius:12px;background:repeating-conic-gradient(#d6d3cd` +
    ` 0 25%,#e7e5e0 0 50%) 0 0/24px 24px">${tokPrevHTML(f, 110)}${f.tokImg2 ? `<span style="text-align:center">${tokPrevHTML(f, 70, f.tokImg2)}<small class="mute" style="display:block">2ª forma</small></span>` : ''}${f.tokImgMont ? `<span style="text-align:center">${tokPrevHTML(f, 70, f.tokImgMont)}<small class="mute" style="display:block">montado</small></span>` : ''}${f.tokImgCorcel ? `<span style="text-align:center">${tokPrevHTML(f, 70, f.tokImgCorcel)}<small class="mute" style="display:block">montaria</small></span>` : ''}</div>
` +
    ` <label>Imagem</label>` +
    (`<div class="row" style="gap:6px;flex-wrap:wrap"><label class="btn sm" style="cursor:pointer">🖼 ${f.tokImg ? 'Trocar imagem' : 'Enviar imagem'}<input` +
      ` type="file" accept="image/*" hidden data-ftok="${esc(id)}">`) +
    (`</label><button class="btn sm ghost" data-a="ftokgen" data-id="${esc(id)}">🧩 Genérico</button>${f.tokImg ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImg">Usar o retrato</button>` : ''}<label` +
      ` class="btn sm ghost" style="cursor:pointer">${f.tokImg2 ? 'Trocar 2ª forma' : '+ 2ª forma'}<input type="file" accept="image/*" hidden` +
      ` data-ftok2="${esc(id)}">`) +
    (`</label>${f.tokImg2 ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImg2">Tirar 2ª forma</button>` : ''}<label` +
      ` class="btn sm ghost" style="cursor:pointer" title="Aparece no mapa, do tamanho da montaria, quando o personagem está montado">${f.tokImgMont ? 'Trocar imagem montado' : '+ imagem montado'}<input` +
      ` type="file" accept="image/*" hidden data-ftokm="${esc(id)}">`) +
    (`</label>${f.tokImgMont ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImgMont">Tirar imagem montado</button>` : ''}<label` +
      ` class="btn sm ghost" style="cursor:pointer" title="Imagem do corcel que aparece no mapa quando você conjura Encontrar Montaria">${f.tokImgCorcel ? 'Trocar imagem da montaria' : '+ imagem da montaria'}<input` +
      ` type="file" accept="image/*" hidden data-ftokc="${esc(id)}">`) +
    (`</label>${f.tokImgCorcel ? `<button class="btn sm ghost" data-a="ftokrm" data-id="${esc(id)}" data-k="tokImgCorcel">Tirar imagem da montaria</button>` : ''}</div>
` +
      ` <label style="margin-top:12px">Estilo do anel</label>${seg('e', ANEL_E, a.e)}
 <div class="mini" style="margin-top:8px">`) +
    (`<div><label for="ftc-${esc(id)}">Cor principal</label><input id="ftc-${esc(id)}" type="color" data-ftokcor="${esc(id)}" value="${cor}"` +
      ` style="min-height:44px;padding:4px">`) +
    (`</div><div><label for="ftc2-${esc(id)}">Segunda cor</label><input id="ftc2-${esc(id)}" type="color" data-ftokcor2="${esc(id)}" value="${okHex(a.c2, '#f5c542')}"` +
      ` style="min-height:44px;padding:4px"${['duplo', 'grad', 'conico', 'tracejado', 'gira'].includes(a.e) ? '' : ' disabled title="Usada nos estilos Duplo, Degradê, Prisma, Tracejado e Girando"'}>`) +
    (`</div></div>
 <label style="margin-top:8px">Espessura</label>${seg('w', ANEL_W, a.w || 'normal')}
 <label style="margin-top:8px">Efeito</label>${seg('g', ANEL_G, a.g)}
` +
      ` <label style="margin-top:12px">Aparência ao perder vida</label>`) +
    (`<p class="mute" style="font-size:13px;margin:0 0 6px">O token troca sozinho na mesa quando os PV chegam na porcentagem escolhida. Dá` +
      ` para ter vários estágios (ex.: ferido em 50%, quase caindo em 20%).</p>
 ${(f.tokPv || []).map((x, k) => `<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--line)">${tokPrevHTML(f, 48, x.img || undefined)}<label` + ` class="row" style="gap:6px;margin:0;font-size:14px">Com <input type="number" min="1" max="99" inputmode="numeric" data-ftokpvp="${esc(id)}|${k}"` + ` value="${+x.pct || 50}" style="width:70px" aria-label="Porcentagem de vida"> % da vida ou menos</label>` + (`<span class="row" style="gap:6px;flex-wrap:wrap"><label class="btn sm" style="cursor:pointer">🖼 ${x.img ? 'Trocar' : 'Imagem'}<input` + ` type="file" accept="image/*" hidden data-ftokpv="${esc(id)}|${k}">`) + `</label><button class="btn sm ghost" data-a="ftokgen" data-id="${esc(id)}" data-alvo="pv:${k}">🧩 Genérico</button>` + `<button class="x" data-a="ftokpvrm" data-id="${esc(id)}" data-v="${k}" aria-label="Remover estágio">×</button>` + `</span>${x.img ? '' : '<small style="color:var(--acc);flex-basis:100%">Escolha uma imagem para este estágio valer.</small>'}</div>`).join('')}
` +
      ` <button class="btn sm" data-a="ftokpvadd" data-id="${esc(id)}">+ Estágio de vida</button>
 <div class="mini" style="margin-top:8px">`) +
    `<div class="tamg"><label for="ftt-${esc(id)}">Tamanho no mapa</label>${tamSel(`id="ftt-${esc(id)}" data-ftoktam="${esc(id)}"`, f.tokTam, ['', 'Automático (pela espécie) · ' + ({ 0.5: 'Miúdo', 2: 'Grande', 3: 'Enorme' }[tamTok({ ...f, tokTam: 0 })] || 'Médio')], 'fi')}${tamCx(f.tokTam, 'fi')}</div>` +
    (`</div>
 <p class="mute" style="font-size:13px;margin:10px 0 0">Tudo salva na hora e aparece nas mesas em que você joga com ${esc(f.nome || 'o personagem')}.</p>
` +
      ` <div class="row" style="justify-content:flex-end;margin-top:10px">`) +
    `<button class="btn pri" data-a="fechamodal">Pronto</button></div></div>`
  );
}
function ftokNovoHTML() {
  const L = ftokMeus(),
    sem = L.filter(f => !f.tokImg);
  return (
    `<h3>Novo token</h3>${sem.length ? `<p class="mute" style="font-size:14px;margin:0 0 8px">Seus personagens ainda sem token próprio:</p><div class="grid" style="gap:8px">${sem.map(f => `<button class="btn" data-a="ftoked" data-id="${esc(f.id)}" style="justify-content:flex-start;gap:12px;width:100%;min-height:64px;text-align:left">${tokPrevHTML(f, 44)}<span` + ` style="flex:1;min-width:0">` + `<b>${esc(f.nome || 'Sem nome')}</b><small class="mute" style="display:block">${esc(classLine(f))}${f.foto ? ' · usando o retrato' : ''}</small>` + `</span><span style="color:var(--acc);font-weight:700">✨ Estilizar</span></button>`).join('')}</div>` : L.length ? '<p class="mute" style="margin:0 0 8px">Todos os seus personagens já têm token próprio. ' + 'Para mudar um, toque nele em “Tokens dos meus personagens”.</p>' : ''}
` +
    ` <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--line)">` +
    (`<button class="btn" data-a="hbnovotok" style="width:100%">🧩 Token para a biblioteca <span class="mute" style="font-weight:500">(monstro,` +
      ` NPC, montaria…)</span>`) +
    `</button></div>
 <div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" data-a="fechamodal">Fechar</button>` +
    `</div>`
  );
}
function ftokGenHTML(id, alvo) {
  alvo = alvo || '';
  const lib = Object.values(HB).filter(h => h && !h.deleted && h.tipo === 'tok' && h.img);
  return (
    `<h3>Escolher um token</h3>${lib.length ? `<b class="mute" style="font-size:13px">MINHA BIBLIOTECA</b><div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">${lib.map(h => `<button class="btn ghost" data-a="ftokpick" data-id="${esc(id)}" data-alvo="${alvo}" data-h="${esc(h.id)}" title="${esc(h.nome)}" style="padding:4px;width:64px;height:64px;border-radius:50%">` + `<img src="${okImg(h.img)}" alt="${esc(h.nome)}" style="width:100%;height:100%;border-radius:50%;object-fit:cover">` + `</button>`).join('')}</div>` : ''}
` +
    ` ${TKGEN_CATS.filter(c => c !== 'Marcadores' && c !== 'Montarias')
      .map(
        c =>
          `<b class="mute" style="font-size:13px">${esc(c.toUpperCase())}</b><div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">${TKGEN.map((x, i) => (x[0] === c ? `<button class="btn ghost" data-a="ftokpick" data-id="${esc(id)}" data-alvo="${alvo}" data-g="${i}" title="${esc(x[1])}" style="padding:4px;width:56px;height:56px;border-radius:50%">` + `<img data-tka="${i}" alt="${esc(x[1])}" style="width:100%;height:100%;border-radius:50%"></button>` : '')).join('')}</div>`
      )
      .join('')}
` +
    ` <div class="row" style="justify-content:flex-end">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
function ftokSet(id, fn) {
  const f = fichas[id];
  if (!f) return;
  fn(f);
  save(f);
  if (view === 'oficina') renderOficina();
  if ($('#ftokEd')) modal(ftokEdHTML(id));
  else if ($('#cpTokEd')) modal(cpTokEdHTML(id));
}
/* ---------- Monstros (Oficina) ---------- */
const MONX = {};
const ND_L = ['0', '1/8', '1/4', '1/2', ...Array.from({ length: 30 }, (_, i) => String(i + 1))];
const ND_XP = {
  0: 10,
  '1/8': 25,
  '1/4': 50,
  '1/2': 100,
  1: 200,
  2: 450,
  3: 700,
  4: 1100,
  5: 1800,
  6: 2300,
  7: 2900,
  8: 3900,
  9: 5000,
  10: 5900,
  11: 7200,
  12: 8400,
  13: 10000,
  14: 11500,
  15: 13000,
  16: 15000,
  17: 18000,
  18: 20000,
  19: 22000,
  20: 25000,
  21: 33000,
  22: 41000,
  23: 50000,
  24: 62000,
  25: 75000,
  26: 90000,
  27: 105000,
  28: 120000,
  29: 135000,
  30: 155000
};
const ndNum = nd => (String(nd).includes('/') ? 0 : +nd || 0),
  ndPB = nd => {
    const n = ndNum(nd);
    return n < 5 ? 2 : n < 9 ? 3 : n < 13 ? 4 : n < 17 ? 5 : n < 21 ? 6 : n < 25 ? 7 : n < 29 ? 8 : 9;
  };
const MON_GR = [
  ['tr', 'Traços', 'Traço'],
  ['ac', 'Ações', 'Ação'],
  ['bo', 'Ações bônus', 'Ação bônus'],
  ['re', 'Reações', 'Reação'],
  ['le', 'Ações lendárias', 'Ação lendária']
];
const MON_TIPOS = [
  'Aberração',
  'Besta',
  'Celestial',
  'Constructo',
  'Corruptor',
  'Dragão',
  'Elemental',
  'Fada',
  'Gigante',
  'Gosma',
  'Humanoide',
  'Monstruosidade',
  'Morto-vivo',
  'Planta'
];
const MON_TAM = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'];
function MON0() {
  return {
    tam: 'Médio',
    tipoM: 'Humanoide',
    ali: '',
    ca: 12,
    caN: '',
    pvD: '2d8+2',
    pv: '',
    desl: '9 m',
    at: { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 },
    svP: [],
    skP: [],
    skE: [],
    res: '',
    imu: '',
    vul: '',
    imuC: '',
    sent: '',
    idi: '',
    nd: '1',
    ini: '',
    tr: [],
    ac: [{ n: '', atk: 'auto', a: 'for', al: '1,5 m', dano: '', td: '', t: '' }],
    bo: [],
    re: [],
    le: [],
    leN: 3,
    r: ''
  };
}
let SRDM_ = null;
const srdm = () => {
  if (SRDM_) return SRDM_;
  const o = {};
  if (typeof SRDMON === 'undefined') return o;
  SRDMON.forEach(m => (o[m.id] = m));
  return (SRDM_ = o);
};
function srdMon(id) {
  const m = srdm()[id];
  if (!m) return null;
  const h = { ...MON0(), ...clone(m), at: { ...MON0().at, ...m.at } };
  MONX[id] = h;
  return h;
}
function srdListaHTML(acao) {
  const L = Object.values(srdm()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  return L.map(
    m =>
      `<div class="row srdl" data-n="${esc(semAc(m.nome + ' ' + m.en + ' ' + m.tipoM + ' nd' + m.nd))}" style="gap:6px;justify-content:space-between;padding:4px` +
      ` 0;border-bottom:1px solid var(--line)">` +
      `<span style="min-width:0"><b>${esc(m.nome)}</b> <span class="mute" style="font-size:12px">ND ${esc(m.nd)} · ${esc(m.tam)} · ${esc(m.tipoM)}</span>` +
      (`</span><span class="row" style="gap:4px;flex:none"><button class="btn sm ghost" data-a="srdver" data-id="${m.id}" aria-label="Ver ficha` +
        ` de ${esc(m.nome)}">Ver</button>${acao === 'tok' ? `<button class="btn sm" data-a="mptoksrd" data-id="${m.id}">+ Token</button>` : `<button class="btn sm" data-a="srdcopia" data-id="${m.id}">Copiar</button>`}</span>`) +
      `</div>`
  ).join('');
}
function srdFiltra(inp, box) {
  const q = semAc(inp.value).trim().split(/\s+/).filter(Boolean);
  let n = 0;
  box.querySelectorAll('.srdl').forEach(r => {
    const ok = q.every(w => r.dataset.n.includes(w));
    r.hidden = !ok;
    if (ok) n++;
  });
  const c = inp.parentNode.querySelector('.srdc');
  if (c) c.textContent = n + ' monstro(s)';
}
const SRD_CRED =
  '<p class="mute" style="font-size:11px;margin:6px 0 0">Monstros do SRD 5.2.1 (Wizards ' + 'of the Coast, CC-BY-4.0), traduzidos e adaptados.</p>';
const monM = (h, a) => Math.floor(((+(h.at || {})[a] || 10) - 10) / 2);
function monPV(h) {
  if (String(h.pv).trim() !== '') return +h.pv || 1;
  try {
    const t = parse(h.pvD || '1');
    return Math.max(
      1,
      t.reduce((s, x) => s + (x.k !== undefined ? x.sgn * x.k : x.sgn * Math.floor((x.n * (x.f + 1)) / 2)), 0)
    );
  } catch (e) {
    return 1;
  }
}
const monSv = (h, a) => monM(h, a) + ((h.svP || []).includes(a) ? ndPB(h.nd) : 0);
const monSk = (h, k) => {
  const a = (SK.find(x => x[0] === k) || [])[2] || 'sab';
  return monM(h, a) + ((h.skE || []).includes(k) ? 2 * ndPB(h.nd) : (h.skP || []).includes(k) ? ndPB(h.nd) : 0);
};
const monIni = h => (String(h.ini).trim() !== '' ? +h.ini || 0 : monM(h, 'des'));
function monAtk(h, x) {
  if (x.atk === 'auto') return monM(h, x.a || 'for') + ndPB(h.nd);
  if (x.atk === '' || x.atk == null) {
    const m = String(x.t || '').match(/^\s*Ataque [^:.]*: ?\+(\d+)/i);
    return m ? +m[1] : null;
  }
  return +x.atk || 0;
}
/* ataques com dois tipos vêm só no texto: "12 (2d6 + 5) de dano Cortante mais 7 (2d6) de dano Elétrico" */
function monPartesTx(x) {
  const t = String(x.t || '').replace(/−/g, '-'),
    i = t.search(/Acerto:/i);
  if (i < 0 && x.dano) return [];
  const z = t.slice(i < 0 ? 0 : i).split(/\.(?=\s|$)/)[0],
    o = [];
  z.replace(/(\d+)(?: \(([^)]+)\))? (?:pontos )?de dano (?:de )?([A-Za-zÀ-ú]+)/g, (_, a, b, n) => {
    const q = tiposDe(n)[0];
    if (q && !o.some(y => y[1] === q)) o.push([String(b || a).replace(/\s+/g, ''), q]);
  });
  return o;
}
function monPartes(h, x) {
  const P = monPartesTx(x),
    d = monDano(h, x);
  if (!String(x.dano || '').trim()) return P;
  const base = partesDe(d, x.td),
    ja = base.flatMap(p => tiposDe(p[1]));
  return [...base, ...P.slice(1).filter(p => !ja.includes(p[1]))];
}
function monDano(h, x) {
  const d = String(x.dano || '').trim();
  if (!d) {
    const P = monAtk(h, x) != null ? monPartesTx(x) : [];
    return P.map(p => p[0])
      .join('+')
      .replace(/\+-/g, '-');
  }
  return d.replace(/mod/gi, String(monM(h, x.a || 'for'))).replace(/\+-/g, '-');
}
function monEdHTML(h, inp, tog) {
  const sl = (k, lab, L) =>
    `<div><label for="hb-${k}">${lab}</label><select id="hb-${k}" data-hb="${k}">${L.map(v => `<option${String(h[k]) === v ? ' selected' : ''}>${v}</option>`).join('')}</select>` +
    `</div>`;
  const pb = ndPB(h.nd);
  let x =
    `<div class="row" style="gap:10px;align-items:center;margin-bottom:4px">${h.img ? `<img src="${okImg(h.img)}" alt="" style="width:48px;height:48px;border-radius:50%;object-fit:cover">` : ''}<label` +
    ` class="btn sm" style="cursor:pointer">${h.img ? 'Trocar imagem do token' : 'Imagem do token (opcional)'}<input type="file" id="hb-img"` +
    ` accept="image/*" hidden>` +
    `</label>${h.img ? '<button class="btn sm ghost" data-a="hbset" data-k="img" data-v="">Tirar imagem</button>' : ''}</div>` +
    (`<div class="mini">${sl('tam', 'Tamanho', MON_TAM)}${(() => {
      const out = h.tipoOutro || (h.tipoM && !MON_TIPOS.includes(h.tipoM));
      return (
        `<div><label for="hb-tipoS">Tipo</label><select id="hb-tipoS" data-hbtipo>${MON_TIPOS.map(t => `<option${!out && h.tipoM === t ? ' selected' : ''}>${t}</option>`).join('')}<option` +
        ` value="__outro"${out ? ' selected' : ''}>Outro…</option>` +
        `</select>${out ? `<input data-hb="tipoM" value="${esc(h.tipoM || '')}" placeholder="Digite o tipo" aria-label="Tipo personalizado" style="margin-top:6px">` : ''}</div>`
      );
    })()}${inp('ali', 'Alinhamento', { ph: 'Neutro e mau' })}${sl('nd', 'Nível de desafio', ND_L)}</div>
` +
      ` <p class="mute" style="font-size:13px;margin:-4px 0 0">ND ${esc(h.nd)}: bônus de proficiência +${pb} · ${(ND_XP[h.nd] || 0).toLocaleString('pt-BR')} XP</p>
` +
      ` <div class="mini">${inp('ca', 'CA', { n: 1 })}${inp('caN', 'Origem da CA', { ph: 'armadura natural' })}${inp('pvD', 'Dados de vida', { ph: '8d10+16' })}${inp('pv', 'PV fixo (opcional)', { n: 1, ph: String(monPV({ ...h, pv: '' })) })}${inp('desl', 'Deslocamento', { ph: '9 m, voo 18 m' })}${inp('ini', 'Iniciativa (opcional)', { ph: sg(monM(h, 'des')) })}</div>
` +
      ` <label>Atributos</label>`) +
    (`<div class="mini" style="grid-template-columns:repeat(6,minmax(0,1fr))">${A.map(a => `<div><label for="hb-at-${a}" style="text-align:center">${AB[a]} <span class="mute">${sg(monM(h, a))}</span>` + `</label><input id="hb-at-${a}" data-hbat="${a}" type="number" inputmode="numeric" value="${esc(h.at[a])}">` + `</div>`).join('')}</div>
` +
      ` <div>`) +
    `<label>Salvaguardas proficientes</label><div class="chips">${A.map(a => tog('svP', a, AN[a] + ' ' + sg(monM(h, a) + ((h.svP || []).includes(a) ? pb : 0)), (h.svP || []).includes(a))).join('')}</div>` +
    `</div>
 <div><label>Perícias <span class="mute" style="font-weight:500">(toque 1× proficiente, 2× especialista, 3× tira)</span>` +
    `</label><div class="chips">${SK.map(([k, n]) => {
      const e = (h.skE || []).includes(k),
        p = (h.skP || []).includes(k);
      return `<button class="chip ${p || e ? 'on' : ''}" data-a="monsk" data-v="${k}">${e ? '◉ ' : p ? '● ' : ''}${n}${p || e ? ' ' + sg(monSk(h, k)) : ''}</button>`;
    }).join('')}</div>` +
    `</div>
 <div class="mini">${inp('vul', 'Vulnerabilidades', { ph: 'fogo' })}${inp('res', 'Resistências', { ph: 'frio; concussão não mágica' })}${inp('imu', 'Imunidades a dano', { ph: 'veneno' })}${inp('imuC', 'Imunidades a condição', { ph: 'envenenado, amedrontado' })}${inp('sent', 'Sentidos', { ph: 'visão no escuro 18 m' })}${inp('idi', 'Idiomas', { ph: 'Comum, Dracônico' })}</div>`;
  MON_GR.forEach(([g, n, n1]) => {
    x +=
      `<label style="margin-top:6px">${n}${g === 'le' ? ` <span class="mute" style="font-weight:500">(usos por rodada)</span> <input data-hb="leN" type="number" min="0" max="9" value="${esc(h.leN)}"` + ` style="width:64px;display:inline-block;min-height:34px" aria-label="Ações lendárias por rodada">` : ''}</label>` +
      (h[g] || [])
        .map((t, i) => {
          const ata = g !== 'tr';
          return (
            `<div class="card" style="padding:10px;display:grid;gap:8px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
            (`<input data-hbl="${g}.${i}.n" value="${esc(t.n)}" placeholder="Nome (ex.: ${g === 'tr' ? 'Faro Aguçado' : g === 're' ? 'Aparar' : 'Mordida'})"` +
              ` aria-label="Nome">`) +
            (`<button class="x" data-a="hbrm" data-k="${g}" data-v="${i}" aria-label="Remover">×</button></div>
  ${
    ata
      ? `<div class="mini"><div><label>Ataque</label><select data-hbl="${g}.${i}.atk">${[
          ['', 'Sem rolagem de ataque'],
          ['auto', 'Automático (mod + prof.)'],
          ['fixo', 'Bônus fixo']
        ]
          .map(
            ([k, nn]) =>
              `<option value="${k}"${(k === 'fixo' ? t.atk !== '' && t.atk !== 'auto' && t.atk != null : String(t.atk ?? '') === k) ? ' selected' : ''}>${nn}</option>`
          )
          .join('')}</select>` +
        `</div>${t.atk !== '' && t.atk !== 'auto' && t.atk != null ? `<div><label>Bônus</label><input type="number" data-hbl="${g}.${i}.atk" value="${esc(t.atk === 'fixo' ? '' : t.atk)}"></div>` : ''}<div>` +
        `<label>Atributo</label><select data-hbl="${g}.${i}.a">${A.map(a => `<option value="${a}"${(t.a || 'for') === a ? ' selected' : ''}>${AB[a]}</option>`).join('')}</select>` +
        `</div><div><label>Alcance</label><input data-hbl="${g}.${i}.al" value="${esc(t.al || '')}" placeholder="1,5 m ou 24/96 m">` +
        `</div><div><label>Dano</label><input data-hbl="${g}.${i}.dano" value="${esc(t.dano || '')}" placeholder="2d6+mod">` +
        `</div><div><label>Tipo de dano</label><input data-hbl="${g}.${i}.td" value="${esc(t.td || '')}" placeholder="cortante">` +
        `</div><div><label>CD de salvaguarda</label><input data-hbl="${g}.${i}.cd" value="${esc(t.cd || '')}" placeholder="13">` +
        `</div><div><label>Salvaguarda de</label><select data-hbl="${g}.${i}.sv"><option value="">—</option>${A.map(a => `<option value="${a}"${t.sv === a ? ' selected' : ''}>${AB[a]}</option>`).join('')}</select>` +
        `</div></div>`
      : ''
  }
` +
              `  <textarea data-hbl="${g}.${i}.t" style="min-height:56px" placeholder="O que faz" aria-label="Descrição">${esc(t.t || '')}</textarea>`) +
            `</div>`
          );
        })
        .join('') +
      `<button class="btn sm" data-a="hbadd" data-k="${g}">+ ${n1}</button>`;
  });
  x +=
    `<p class="mute" style="font-size:13px;margin:0">No dano, <b>mod</b> vira o modificador do atributo escolhido (ex.: 2d6+mod). O ataque` +
    ` automático soma esse modificador e o bônus de proficiência do ND.</p>` +
    `<div><label for="hb-r">Notas e história</label><textarea id="hb-r" data-hb="r">${esc(h.r || '')}</textarea>` +
    `</div>`;
  return x;
}
function monHTML(h) {
  const pb = ndPB(h.nd),
    b = (k, lab, val) => `<button class="chip" data-a="monrol" data-id="${esc(h.id)}" data-k="${k}">${lab} ${sg(val)}</button>`;
  const linha = (n, v) => (v ? `<p style="margin:2px 0"><b>${n}</b> ${esc(v)}</p>` : '');
  const sks = SK.filter(([k]) => (h.skP || []).includes(k) || (h.skE || []).includes(k));
  const pas = 10 + monSk(h, 'perc');
  let x =
    `<div class="statb">${h.img ? `<img src="${okImg(h.img)}" alt="" style="float:right;width:64px;height:64px;border-radius:50%;object-fit:cover;margin-left:10px">` : ''}<h2` +
    ` style="margin:0">${esc(h.nome)}</h2>` +
    `<p class="mute" style="margin:2px 0 8px;font-style:italic">${esc([h.tam, h.tipoM].filter(Boolean).join(' '))}${h.ali ? ', ' + esc(h.ali) : ''}</p>` +
    (`<hr>
 <p style="margin:2px 0"><b>CA</b> ${esc(h.ca)}${h.caN ? ' (' + esc(h.caN) + ')' : ''} &nbsp; <b>Iniciativa</b> <button class="chip"` +
      ` data-a="monrol" data-id="${esc(h.id)}" data-k="ini">${sg(monIni(h))}</button>`) +
    (`</p>
 <p style="margin:2px 0"><b>PV</b> ${monPV(h)}${h.pvD ? ' (' + esc(h.pvD) + ')' : ''}</p>${linha('Deslocamento', h.desl)}<hr>
` +
      ` <div class="mini" style="grid-template-columns:repeat(6,minmax(0,1fr));text-align:center;gap:4px">${A.map(a => `<div><b style="font-size:12px">${AB[a]}</b><div>${esc(h.at[a])}</div>${b('chk:' + a, '', monM(h, a))}${b('sv:' + a, 'Salv.', monSv(h, a))}</div>`).join('')}</div>`) +
    (`<hr>
 ${sks.length ? `<p style="margin:2px 0"><b>Perícias</b> ${sks.map(([k, n]) => b('sk:' + k, n, monSk(h, k))).join(' ')}</p>` : ''}
` +
      ` ${linha('Vulnerabilidades', h.vul)}${linha('Resistências', h.res)}${linha('Imunidades', [h.imu, h.imuC].filter(Boolean).join('; '))}
` +
      ` <p style="margin:2px 0">`) +
    `<b>Sentidos</b> ${esc([h.sent, 'Percepção passiva ' + pas].filter(Boolean).join(', '))}</p>${linha('Idiomas', h.idi || '—')}
 <p style="margin:2px 0">` +
    `<b>ND</b> ${esc(h.nd)} (${(ND_XP[h.nd] || 0).toLocaleString('pt-BR')} XP; BP +${pb})</p>`;
  MON_GR.forEach(([g, n]) => {
    const L = (h[g] || []).filter(t => t.n);
    if (!L.length) return;
    x +=
      `<h3 style="margin:14px 0 4px;border-bottom:1px solid var(--line)">${n}</h3>` +
      (g === 'le'
        ? `<p class="mute" style="margin:2px 0 6px;font-size:13px">Pode usar ${esc(h.leN)} ações lendárias por rodada, no fim do turno de outra criatura.</p>`
        : '') +
      L.map(t => {
        const i = h[g].indexOf(t),
          at = g !== 'tr' ? monAtk(h, t) : null,
          dn = g !== 'tr' ? monDano(h, t) : '';
        return `<div style="margin:6px 0"><b><i>${esc(t.n)}.</i></b> ${monSelo(h, g, i)}${at != null ? `<i>Ataque${t.al ? ' (' + esc(t.al) + ')' : ''}:</i> <button class="chip" data-a="monatk" data-id="${esc(h.id)}" data-g="${g}" data-i="${i}">${sg(at)} para` + ` acertar</button> ` : ''}${t.cd && t.sv ? `<button class="chip" data-a="monsv" data-id="${esc(h.id)}" data-g="${g}" data-i="${i}" title="Pede a salvaguarda aos alvos marcados` + ` no mapa">🛡 ${AN[t.sv]} CD ${esc(t.cd)}</button> ` : ''}${dn ? `<button class="chip" data-a="mondmg" data-id="${esc(h.id)}" data-g="${g}" data-i="${i}">${esc(dn)}${t.td ? ' ' + esc(t.td) : ''}</button> ` : ''}${esc(t.t || '')}${/conjura/i.test(t.n || '') ? monMgHTML(h) : ''}</div>`;
      }).join('');
  });
  if (h.r) x += `<h3 style="margin:14px 0 4px">Notas</h3><p style="white-space:pre-wrap;margin:0">${esc(h.r)}</p>`;
  return x + `</div>`;
}
function novoHB(t) {
  const b = { id: uid(), tipo: t, nome: '' };
  if (t === 'sub') Object.assign(b, { classe: 'guerreiro', feats: [{ nv: 3, n: '', t: '' }], rs: [] });
  if (t === 'tal') Object.assign(b, { cat: 'geral', a: [], ini: false, pvn: 0, desl: 0, ca: 0, r: '' });
  if (t === 'mag')
    Object.assign(b, { nv: 1, esc: '', cl: [], t: 'Ação', al: '', dur: 'Instantânea', conc: false, rit: false, kind: '', dado: '', tipo2: '', up: '', r: '' });
  if (t === 'bg') Object.assign(b, { sis: 'ambos', a: [], sk: [], tal: '', fer: '', idi: 0, it: '', po: 15, r: '' });
  if (t === 'esp')
    Object.assign(b, {
      sis: 'ambos',
      tam: 'Médio',
      m: 9,
      voo: 0,
      paira: false,
      nado: 0,
      escal: 0,
      cav: 0,
      dv: 0,
      vcega: 0,
      idi: 'Comum',
      idiX: 0,
      res: [],
      imu: [],
      van: '',
      sk: [],
      asi: {},
      pv: 0,
      caBase: 0,
      etr: [],
      emag: [],
      rs: [],
      nat: [],
      r: ''
    });
  if (t === 'mon') Object.assign(b, MON0());
  if (t === 'tab') Object.assign(b, { linhas: '' });
  if (t === 'tok') Object.assign(b, { img: '', img2: '', cor: '', tam: 1, pv: '', ca: '', dados: {} });
  if (t === 'arma') Object.assign(b, { dado: '1d8', tipo2: 'cortante', flag: '', props: [], bonus: 0, bdano: 0, kg: 1, sintReq: false, r: '' });
  if (t === 'armd') Object.assign(b, { cat: 'm', ca: 14, kg: 10, r: '' });
  if (t === 'item') Object.assign(b, { kg: 0, sint: false, ca: 0, sv: 0, setA: '', setV: 0, uso: '', cargas: 0, r: '' });
  return b;
}
function espEditHTML(h, inp, tog) {
  const num = (k, lab, ph) =>
    `<div><label for="hb-${k}">${lab}</label><input id="hb-${k}" data-hb="${k}" type="number" inputmode="decimal" step="0.5" min="0" value="${esc(h[k] ?? '')}"${ph ? ` placeholder="${esc(ph)}"` : ''}>` +
    `</div>`;
  const rs = (h.rs || [])
    .map(
      (r, i) =>
        `<div class="card" style="padding:10px;display:grid;gap:8px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
        `<input data-hbl="rs.${i}.n" value="${esc(r.n)}" placeholder="Nome (ex.: Sopro Gélido)" aria-label="Nome do recurso">` +
        `<button class="x" data-a="hbrm" data-k="rs" data-v="${i}" aria-label="Remover">×</button></div><div class="mini">` +
        `<div><label>Usos</label><input data-hbl="rs.${i}.max" value="${esc(r.max)}" placeholder="1, pb, mod:con">` +
        `</div><div><label>Recupera</label><select data-hbl="rs.${i}.rest">${[
          ['curto', 'Descanso curto'],
          ['curto1', '1 no curto, todos no longo'],
          ['longo', 'Descanso longo']
        ]
          .map(([k, n]) => `<option value="${k}"${r.rest === k ? ' selected' : ''}>${n}</option>`)
          .join('')}</select>` +
        `</div><div><label>Dado (opcional)</label><input data-hbl="rs.${i}.roll" value="${esc(r.roll)}" placeholder="2d6">` +
        `</div><div><label>A partir do nível</label><input type="number" min="1" max="20" data-hbl="rs.${i}.nv" value="${esc(r.nv)}">` +
        `</div></div></div>`
    )
    .join('');
  return (
    `<div><label>Regras</label><div class="seg">${[
      ['ambos', '2024 e 2014'],
      ['2024', 'Só 2024'],
      ['2014', 'Só 2014']
    ]
      .map(([k, n]) => `<button data-a="hbset" data-k="sis" data-v="${k}" class="${h.sis === k ? 'on' : ''}">${n}</button>`)
      .join('')}</div>` +
    `</div>
 <div class="mini"><div><label for="hb-tam">Tamanho</label><select id="hb-tam" data-hb="tam">${TAMS.map(t => `<option${h.tam === t ? ' selected' : ''}>${t}</option>`).join('')}</select>` +
    (`</div>${num('m', 'Deslocamento (m)')}${num('pv', 'PV extra por nível', '0')}${num('caBase', 'CA natural (base + DES)', '0 = não tem')}</div>
` +
      ` <label>Outros deslocamentos <span class="mute" style="font-weight:500">(em metros; 0 = não tem)</span>`) +
    (`</label><div class="mini">${MOVN.map(([k, n]) => num(k, n, '0')).join('')}</div>
 <div class="chips" style="margin:6px 0">${tog('paira', null, '🪶 Pode pairar no ar', h.paira)}</div>
` +
      ` <label>Sentidos</label>`) +
    (`<div class="mini">${num('dv', 'Visão no escuro (m)', '0')}${num('vcega', 'Percepção às cegas (m)', '0')}</div>
 <div class="mini">${inp('idi', 'Idiomas (separe por vírgula)', { ph: 'Comum, Élfico' })}${num('idiX', 'Idiomas extras à escolha', '0')}</div>
` +
      ` <label>Resistências a dano</label>`) +
    `<div class="chips">${DTIPOS.map(t => tog('res', t, t, (h.res || []).includes(t))).join('')}</div>
 <label>Imunidades a dano</label>` +
    `<div class="chips">${DTIPOS.map(t => tog('imu', t, t, (h.imu || []).includes(t))).join('')}</div>
 <div>` +
    `<label for="hb-van">Vantagens fixas <span class="mute" style="font-weight:500">(uma por linha)</span>` +
    `</label><textarea id="hb-van" data-hb="van" style="min-height:60px" placeholder="salvaguardas contra amedrontado">${esc(h.van || '')}</textarea>` +
    (`</div>
 <label>Proficiência em perícias</label><div class="chips">${SK.map(([k, n]) => tog('sk', k, n, (h.sk || []).includes(k))).join('')}</div>
` +
      ` ${h.sis !== '2024' ? `<label>Aumento de atributos <span class="mute" style="font-weight:500">(5e 2014; no 2024 vem do antecedente)</span>` + `</label><div class="mini">${A.map(a => `<div><label for="hb-asi-${a}">${AB[a]}</label><input id="hb-asi-${a}" type="number" inputmode="numeric" min="-2" max="3" data-hbasi="${a}"` + ` value="${+(h.asi || {})[a] || 0}">` + `</div>`).join('')}</div>` : ''}
` +
      ` <label>Traços</label>${(h.etr || []).map((t, i) => `<div class="card" style="padding:10px;display:grid;gap:8px"><div class="cr" style="grid-template-columns:70px minmax(0,1fr) 32px;margin:0">` + `<input type="number" min="1" max="20" inputmode="numeric" data-hbl="etr.${i}.nv" value="${esc(t.nv)}" aria-label="Nível mínimo" placeholder="nv">` + (`<input data-hbl="etr.${i}.n" value="${esc(t.n)}" placeholder="Nome do traço" aria-label="Nome"><button class="x" data-a="hbrm" data-k="etr"` + ` data-v="${i}" aria-label="Remover">×</button>`) + `</div><textarea data-hbl="etr.${i}.t" style="min-height:60px" placeholder="O que ele faz" aria-label="Descrição">${esc(t.t)}</textarea>` + `</div>`).join('')}
` +
      ` <button class="btn sm" data-a="hbadd" data-k="etr">+ Traço</button>
 <label>Magias da espécie</label>${(h.emag || [])
   .map(
     (t, i) =>
       `<div class="card" style="padding:10px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0 0 8px">` +
       `<input data-hbl="emag.${i}.n" list="hb-maglist" value="${esc(t.n)}" placeholder="Nome da magia (do catálogo ou homebrew)" aria-label="Magia">` +
       `<button class="x" data-a="hbrm" data-k="emag" data-v="${i}" aria-label="Remover">×</button></div><div class="mini">` +
       `<div><label>A partir do nível</label><input type="number" min="1" max="20" data-hbl="emag.${i}.nv" value="${esc(t.nv)}">` +
       `</div><div><label>Uso</label><select data-hbl="emag.${i}.u">${[
         ['vontade', 'À vontade / normal'],
         ['longo', '1× por descanso longo'],
         ['curto', '1× por descanso curto']
       ]
         .map(([k, n]) => `<option value="${k}"${t.u === k ? ' selected' : ''}>${n}</option>`)
         .join('')}</select>` +
       `</div><div><label>Atributo</label><select data-hbl="emag.${i}.ab"><option value="">Da classe</option>${['int', 'sab', 'car'].map(a => `<option value="${a}"${t.ab === a ? ' selected' : ''}>${AN[a]}</option>`).join('')}</select>` +
       `</div></div></div>`
   )
   .join('')}
` +
      ` <datalist id="hb-maglist">${MG.lista
        .slice(0, 600)
        .map(x => `<option value="${esc(x.n)}">`)
        .join('')}</datalist>
 <button` +
      ` class="btn sm" data-a="hbadd" data-k="emag">+ Magia</button>
 <label>Recursos com usos <span class="mute" style="font-weight:500">(aparecem` +
      ` em Combate → Recursos)</span>`) +
    (`</label>${rs}<button class="btn sm" data-a="hbadd" data-k="rs">+ Recurso</button>
 <label>Ataques naturais <span class="mute" style="font-weight:500">(garras,` +
      ` mordida, chifres…)</span>`) +
    (`</label>${(h.nat || [])
      .map(
        (t, i) =>
          `<div class="card" style="padding:10px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0 0 8px">` +
          `<input data-hbl="nat.${i}.n" value="${esc(t.n)}" placeholder="Ex.: Garras" aria-label="Nome do ataque">` +
          `<button class="x" data-a="hbrm" data-k="nat" data-v="${i}" aria-label="Remover">×</button></div><div class="mini">` +
          `<div><label>Dano</label><input data-hbl="nat.${i}.dado" value="${esc(t.dado)}" placeholder="1d6"></div>` +
          `<div><label>Tipo</label><select data-hbl="nat.${i}.tipo">${DTIPOS.map(d => `<option${t.tipo === d ? ' selected' : ''}>${d}</option>`).join('')}</select>` +
          `</div><div><label>Atributo</label><select data-hbl="nat.${i}.attr">${[
            ['auto', 'Força'],
            ['des', 'Destreza'],
            ['f', 'Maior entre FOR e DES']
          ]
            .map(([k, n]) => `<option value="${k}"${t.attr === k ? ' selected' : ''}>${n}</option>`)
            .join('')}</select>` +
          `</div></div></div>`
      )
      .join('')}
` +
      ` <button class="btn sm" data-a="hbadd" data-k="nat">+ Ataque natural</button>
 <div>`) +
    `<label for="hb-r">Descrição (aparência, cultura, lore)</label><textarea id="hb-r" data-hb="r" style="min-height:80px">${esc(h.r || '')}</textarea>` +
    (`</div>
 <p class="mute" style="font-size:13px;margin:0">Depois de salvar, a raça aparece na escolha de espécie da ficha e do assistente` +
      ` de criação. Os traços, sentidos, resistências e recursos entram sozinhos na ficha.</p>`)
  );
}
function renderHbe() {
  if (hbe.tipo === 'item') return ieAbre(hbe, false);
  if (hbe.tipo === 'arma') return eqAbre(eqArma(hbe, 'hb'));
  if (hbe.tipo === 'armd') return eqAbre(eqArmd(hbe));
  const h = hbe,
    inp = (k, lab, o = {}) =>
      `<div><label for="hb-${k}">${lab}</label><input id="hb-${k}" data-hb="${k}" value="${esc(h[k] ?? '')}"${o.n ? ' type="number" inputmode="numeric"' : ''}${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}>` +
      `</div>`;
  const tog = (k, v, lab, on) => `<button class="chip ${on ? 'on' : ''}" data-a="hbtog" data-k="${k}"${v !== null ? ` data-v="${v}"` : ''}>${lab}</button>`;
  let x = `<h3>${HB[h.id] ? 'Editar' : 'Criar'} ${TIPOS[h.tipo][0].toLowerCase()}</h3>${inp('nome', 'Nome')}`;
  if (h.tipo === 'sub') {
    x +=
      `<div><label for="hb-classe">Classe</label><select id="hb-classe" data-hb="classe">${opts(classesDnd(), h.classe)}</select>` +
      (`</div>
  <label>Características</label>${h.feats.map((t, i) => `<div class="card" style="padding:10px;display:grid;gap:8px"><div class="cr" style="grid-template-columns:70px minmax(0,1fr) 32px;margin:0">` + `<input type="number" min="1" max="20" inputmode="numeric" data-hbl="feats.${i}.nv" value="${esc(t.nv)}" aria-label="Nível">` + `<input data-hbl="feats.${i}.n" value="${esc(t.n)}" placeholder="Nome da característica" aria-label="Nome">` + (`<button class="x" data-a="hbrm" data-k="feats" data-v="${i}" aria-label="Remover">×</button></div><textarea data-hbl="feats.${i}.t"` + ` style="min-height:60px" placeholder="O que ela faz" aria-label="Descrição">${esc(t.t)}</textarea>`) + `</div>`).join('')}
` +
        `  <button class="btn sm" data-a="hbadd" data-k="feats">+ Característica</button>
  <label>Recursos com usos <span class="mute" style="font-weight:500">(aparecem` +
        ` na aba Combate)</span>`) +
      (`</label>${h.rs
        .map(
          (r, i) =>
            `<div class="card" style="padding:10px;display:grid;gap:8px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
            `<input data-hbl="rs.${i}.n" value="${esc(r.n)}" placeholder="Nome (ex.: Golpe Alfa)" aria-label="Nome do recurso">` +
            `<button class="x" data-a="hbrm" data-k="rs" data-v="${i}" aria-label="Remover">×</button></div>
   <div class="mini">` +
            `<div><label>Usos</label><input data-hbl="rs.${i}.max" value="${esc(r.max)}" placeholder="2, pb, lvl, mod:car">` +
            `</div><div><label>Recupera</label><select data-hbl="rs.${i}.rest">${[
              ['curto', 'Descanso curto'],
              ['curto1', '1 no curto, todos no longo'],
              ['longo', 'Descanso longo']
            ]
              .map(([k, n]) => `<option value="${k}"${r.rest === k ? ' selected' : ''}>${n}</option>`)
              .join('')}</select>` +
            `</div><div><label>Dado (opcional)</label><input data-hbl="rs.${i}.roll" value="${esc(r.roll)}" placeholder="1d8">` +
            `</div><div><label>A partir do nível</label><input type="number" min="1" max="20" data-hbl="rs.${i}.nv" value="${esc(r.nv)}">` +
            `</div></div></div>`
        )
        .join('')}
` +
        `  <button class="btn sm" data-a="hbadd" data-k="rs">+ Recurso</button>
  <p class="mute" style="font-size:13px;margin:0">Usos aceitam` +
        ` um número, <b>pb</b> (bônus de proficiência), <b>lvl</b> (nível na classe) ou <b>mod:car</b> (modificador de um atributo: for, des,` +
        ` con, int, sab, car).</p>`);
  } else if (h.tipo === 'esp') {
    x += espEditHTML(h, inp, tog);
  } else if (h.tipo === 'tal') {
    x +=
      `<div><label for="hb-cat">Categoria</label><select id="hb-cat" data-hb="cat">${Object.entries(CATN)
        .map(([k, n]) => `<option value="${k}"${h.cat === k ? ' selected' : ''}>${n}</option>`)
        .join('')}</select>` +
      `</div>
  <div><label>Dá +1 em (o jogador escolhe um)</label><div class="chips">${A.map(a => tog('a', a, AN[a], h.a.includes(a))).join('')}</div>` +
      `</div>
  <div><label>Efeitos automáticos</label><div class="chips">${tog('ini', null, 'Soma proficiência na iniciativa', h.ini)}</div>` +
      (`</div>
  <div class="mini">${inp('pvn', 'PV extra por nível', { n: 1 })}${inp('desl', 'Deslocamento extra (m)', { n: 1 })}${inp('ca', 'Bônus de CA', { n: 1 })}</div>
` +
        `  <div>`) +
      `<label for="hb-r">Descrição</label><textarea id="hb-r" data-hb="r">${esc(h.r)}</textarea></div>`;
  } else if (h.tipo === 'mag') {
    x +=
      `<div class="mini"><div><label for="hb-nv">Círculo</label><select id="hb-nv" data-hb="nv">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option value="${n}"${+h.nv === n ? ' selected' : ''}>${n ? n + 'º' : 'Truque'}</option>`).join('')}</select>` +
      (`</div>${inp('esc', 'Escola', { ph: 'Evocação' })}${inp('t', 'Tempo', { ph: 'Ação' })}${inp('al', 'Alcance', { ph: '18 m' })}${inp('dur', 'Duração', { ph: 'Instantânea' })}</div>
` +
        `  <div>`) +
      `<label>Classes que têm a magia</label><div class="chips">${Object.entries(classesDnd())
        .filter(([, v]) => v.cast || v.listaMag)
        .map(([k, v]) => tog('cl', k, v.n, h.cl.includes(k)))
        .join('')}</div>` +
      `</div>
  <div class="chips">${tog('conc', null, 'Concentração', h.conc)}${tog('rit', null, 'Ritual', h.rit)}</div>
  <div class="mini">` +
      `<div><label for="hb-kind">Efeito</label><select id="hb-kind" data-hb="kind">${[
        ['', 'Nenhum (só utilidade)'],
        ['ATQ', 'Ataque mágico'],
        ['FOR', 'Salvaguarda de FOR'],
        ['DES', 'Salvaguarda de DES'],
        ['CON', 'Salvaguarda de CON'],
        ['INT', 'Salvaguarda de INT'],
        ['SAB', 'Salvaguarda de SAB'],
        ['CAR', 'Salvaguarda de CAR'],
        ['AUTO', 'Dano automático'],
        ['CURA', 'Cura'],
        ['TEMP', 'PV temporários']
      ]
        .map(([k, n]) => `<option value="${k}"${h.kind === k ? ' selected' : ''}>${n}</option>`)
        .join('')}</select>` +
      (`</div>${inp('dado', 'Dados', { ph: '3d8 ou 2d4+mod' })}${inp('tipo2', 'Tipo de dano', { ph: 'fogo' })}${inp('up', 'Por círculo acima', { ph: '1d8' })}</div>
` +
        `  <div>`) +
      `<label for="hb-r">Descrição</label><textarea id="hb-r" data-hb="r">${esc(h.r)}</textarea></div>${(() => {
        h.ef = h.ef || {};
        EFT = h.ef;
        return efEdHTML(h.ef);
      })()}`;
  } else if (h.tipo === 'bg') {
    const ori = Object.entries(TL.T)
      .filter(([k, t]) => t.cat === 'origem')
      .sort((a, b) => a[1].n.localeCompare(b[1].n));
    x +=
      `<div><label>Regras</label><div class="seg">${[
        ['ambos', '2024 e 2014'],
        ['2024', 'Só 2024'],
        ['2014', 'Só 2014']
      ]
        .map(([k, n]) => `<button data-a="hbset" data-k="sis" data-v="${k}" class="${h.sis === k ? 'on' : ''}">${n}</button>`)
        .join('')}</div>` +
      (`</div>
  ${
    h.sis !== '2014'
      ? `<div><label>Atributos que ele aumenta no 2024 (${h.a.length}/3)</label><div class="chips">${A.map(a => `<button class="chip ${h.a.includes(a) ? 'on' : ''}" data-a="hbtog" data-k="a" data-v="${a}" ${!h.a.includes(a) && h.a.length >= 3 ? 'disabled' : ''}>${AN[a]}</button>`).join('')}</div>` +
        (`</div>
  <div><label for="hb-tal">Talento de origem (2024)</label><select id="hb-tal" data-hb="tal"><option value="">— nenhum (o jogador` +
          ` escolhe) —</option>${ori.map(([k, t]) => `<option value="${k}"${h.tal === k ? ' selected' : ''}>${esc(t.n + (t.pk === 'hb' ? ' · Homebrew' : ''))}</option>`).join('')}</select>`) +
        `</div>`
      : ''
  }
` +
        `  <div>`) +
      `<label>Perícias (${h.sk.length}/2)</label><div class="chips">${ALLSK.map(k => `<button class="chip ${h.sk.includes(k) ? 'on' : ''}" data-a="hbtog" data-k="sk" data-v="${k}" ${!h.sk.includes(k) && h.sk.length >= 2 ? 'disabled' : ''}>${SKN[k]}</button>`).join('')}</div>` +
      `</div>
  <div class="mini"><div><label for="hb-fer">Ferramenta</label><select id="hb-fer" data-hb="fer">` +
      `<option value="">— nenhuma —</option>${PROFS.FER.map(t => `<option value="${esc(t[0])}"${h.fer === t[0] ? ' selected' : ''}>${esc(t[1])}</option>`).join('')}</select>` +
      `</div>${h.sis !== '2024' ? inp('idi', 'Idiomas (2014)', { n: 1 }) : ''}${inp('po', 'Peças de ouro', { n: 1 })}</div>
  <div>` +
      `<label for="hb-it">Equipamento inicial <span class="mute" style="font-weight:500">(um item por linha)</span>` +
      `</label><textarea id="hb-it" data-hb="it" style="min-height:70px" placeholder="Corda de cânhamo&#10;Roupas de viajante">${esc(h.it || '')}</textarea>` +
      `</div>
  <div><label for="hb-r">Descrição</label><textarea id="hb-r" data-hb="r">${esc(h.r)}</textarea>` +
      `</div>
  <p class="mute" style="font-size:13px;margin:0">Aparece na lista de antecedentes ao criar ou editar fichas das regras escolhidas.</p>`;
  } else if (h.tipo === 'mon') {
    x += monEdHTML(h, inp, tog);
  } else if (h.tipo === 'tab') {
    x +=
      `<div><label for="hb-linhas">Resultados <span class="mute" style="font-weight:500">(um por linha; "3x Goblins" deixa um resultado 3 vezes mais provável)</span>` +
      (`</label><textarea id="hb-linhas" data-hb="linhas" style="min-height:200px" placeholder="Um mercador perdido&#10;3x Lobos famintos&#10;Uma` +
        ` tempestade repentina">${esc(h.linhas || '')}</textarea>`) +
      `</div><p class="mute" style="font-size:13px;margin:0">Role pelo botão 📜 Tabelas no mapa da sessão.</p>`;
  } else if (h.tipo === 'tok') {
    x +=
      inp('pasta', 'Pasta (para organizar)', { ph: 'Geral' }) +
      (`<div class="row" style="gap:10px;align-items:center">${h.img ? `<img src="${okImg(h.img)}" alt="" style="width:48px;height:48px;border-radius:50%;object-fit:cover">` : ''}<label` +
        ` class="btn sm" style="cursor:pointer">${h.img ? 'Trocar imagem' : 'Imagem'}<input type="file" id="hb-img" accept="image/*" hidden>` +
        (`</label>${h.img2 ? `<img src="${okImg(h.img2)}" alt="" style="width:36px;height:36px;border-radius:50%;object-fit:cover" title="2ª forma">` : ''}</div>
` +
          `  <div class="mini">`) +
        (`<div class="tamg"><label for="hb-tam">Tamanho</label>${tamSel('id="hb-tam" data-hb="tam"', +h.tam || 1, null, 'hb')}${tamCx(+h.tam || 1, 'hb')}</div>${inp('pv', 'PV', { n: 1 })}${inp('ca', 'CA', { n: 1 })}</div>
` +
          `  <p class="mute" style="font-size:13px;margin:0">Aparece no + Token do mapa em todas as sessões. Para salvar um token direto do mapa,` +
          ` use ⭐ Biblioteca no card dele.</p>`));
  }
  x +=
    `<p id="hberr" style="color:var(--acc);margin:0"></p><div class="row" style="justify-content:space-between">${HB[h.id] ? '<button class="btn ghost" data-a="hbdel" style="color:var(--acc)">Apagar</button>' : '<span></span>'}<span` +
    ` class="row">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="hbsave">Salvar</button>` +
    `</span></div>`;
  const box = $('#modalroot .modal>div');
  if (box) {
    const st = box.scrollTop;
    box.innerHTML = x;
    box.scrollTop = st;
  } else modal(x);
}
