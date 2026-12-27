/* ================= MAPA DA SESSÃO ================= */
const MAPA = {};
const OBJETOS_DA_MESA = { m: new Map(), off: false, last: 0 };
const DIARIO = { q: '', id: '', ed: null, tx: new Map(), car: '' },
  ENCONTRO = { sis: '', pcs: null, L: [], q: '', id: '', nome: '' };
let destinoDoChat = '';
function limpaMapa() {
  MAPA.and = '';
  MAPA.fogB = '';
  andarNoDesfazer.clear();
  LUZ_DINAMICA.mem && LUZ_DINAMICA.mem.clear();
  Object.assign(DIARIO, { q: '', id: '', ed: null, car: '' });
  DIARIO.tx.clear();
  Object.assign(ENCONTRO, { sis: '', pcs: null, L: [], q: '', id: '', nome: '' });
  destinoDoChat = '';
  fechaSons();
  paraSons(true);
  SONS.prev = [];
  SONS.L = null;
  MAPA.rq = null;
  desligaCanal();
  OBJETOS_DA_MESA.m = new Map();
  OBJETOS_DA_MESA.off = false;
  OBJETOS_DA_MESA.last = 0;
  OBJETOS_DA_MESA.ultimaLista = ''; // ao voltar à mesa, a primeira consulta sempre refaz tudo
  MAPA.ultimaLista = '';
  OBJETOS_DA_MESA.vez = undefined;
  Object.assign(MAPA, {
    meta: null,
    img: null,
    toks: new Map(),
    imgs: {},
    vw: { x: 0, y: 0, z: 1, ok: false },
    sel: null,
    regua: false,
    gradeAb: false,
    off: false,
    carreg: false,
    ptr: new Map(),
    drag: null,
    pan: null,
    pinch: null,
    rg: null,
    rgOut: {},
    lastPoll: 0,
    guia: undefined, // três passos da mesa nova (mod/mesa/118)
    convAb: false, // conversa no mapa (mod/mesa/116)
    tamanhoDaVista: null,
    lastMeta: 0,
    rt: false,
    ch: null,
    cheio: false,
    selH: '',
    imgs2: {},
    fog: null,
    fogAb: false,
    fogFer: { m: 'rev', f: 'pin', r: 1 },
    fd: null,
    v2: MAPA.v2,
    trava: (() => {
      try {
        return localStorage.mpTrava === '1';
      } catch (e) {
        return false;
      }
    })()
  });
}
const MAPA_PADRAO = { w: 1500, h: 1050, grade: { on: true, cel: 70, ox: 0, oy: 0, m: 1.5, cor: 'escura' } };
const gradeDoMapa = () => {
  const g = { ...MAPA_PADRAO.grade, ...((MAPA.meta && MAPA.meta.grade) || {}) };
  if (SESSAO && mesaEhCyberpunk(SESSAO) && +g.m === 1.5) g.m = 2;
  return g;
};
const tamanhoDaCelula = () => Math.max(5, +gradeDoMapa().cel || 70);
const podeMexerNoToken = t => !!(SESSAO && (SESSAO.souMestre || t.dono === usuarioLogado.id));
const imagemSegura = u => (typeof u === 'string' && /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(u) ? u : '');
const fichasEmCache = {};
function fichaDoMembro(membro) {
  const membroDaMesa = membrosDaMesa.find(x => x.user_id === membro);
  if (!membroDaMesa) return {};
  const loc =
      usuarioLogado && membro === usuarioLogado.id && membroDaMesa.ficha_id && fichas[membroDaMesa.ficha_id] && !fichas[membroDaMesa.ficha_id].deleted
        ? fichas[membroDaMesa.ficha_id]
        : null,
    src = loc || membroDaMesa.ficha;
  if (!src) return { m: membroDaMesa };
  const chave = (loc ? 'L' : '') + (src.updatedAt || 0) + ':' + (src.id || '');
  if (fichasEmCache[membro] && fichasEmCache[membro].k === chave) return fichasEmCache[membro];
  let ficha,
    contas = null;
  try {
    ficha = arrumaFicha(clone(src));
    if (ehCpr(ficha) !== mesaEhCyberpunk(SESSAO)) ficha = null;
    else if (ehCpr(ficha)) {
      contas = cpCalcula(ficha);
      const A = ficha.cp.armad;
      contas.ca = A.corpo && A.corpo.k ? A.corpo.pbAt : 0;
    } else contas = calcula(ficha);
  } catch (e) {
    ficha = null;
  }
  return (fichasEmCache[membro] = { k: chave, m: membroDaMesa, f: ficha, c: contas });
}
/* ---- montaria: o vínculo fica só no cavaleiro (dados.mont = id da montaria); o lado da montaria é deduzido ---- */
const montariaDe = token => {
  const id = token && token.dados && token.dados.mont,
    m = id && MAPA.toks.get(id);
  return m && m !== token ? m : null;
};
const cavaleiroDe = m => {
  if (!m) return null;
  for (const t of MAPA.toks.values()) if (t !== m && t.dados && t.dados.mont === m.id) return t;
  return null;
};
/* o personagem desta ficha está montado num token do mapa */
const fichaEstaMontada = ficha =>
  !!SESSAO && !!ficha && !!MAPA.toks && [...MAPA.toks.values()].some(token => (infoDoToken(token).f || {}).id === ficha.id && !!montariaDe(token));
/* Lança de montaria: pede as duas mãos, menos montado (aí conta como arma de uma mão: Duelo vale, Armas Grandes não) */
const lancaComUmaMao = (ficha, arma) => armaBase(arma) === 'Lança de montaria' && fichaEstaMontada(ficha);
/* a imagem do cavaleiro montado: a escolhida na ficha daquela montaria (com armadura, se ela leva barda; 40-ficha/194),
   ou a antiga do editor de token, que vale para qualquer montaria */
function imagemMontadoDe(ficha, montaria) {
  if (!ficha || !montaria) return '';
  const dados = montaria.dados || {},
    id = (dados.montDe && dados.montDe.f === ficha.id && dados.montDe.m) || (dados.corcelDe === ficha.id ? 'corcel' : ''),
    doEstabulo = (id && (ficha.estabulo || {})[id]) || {},
    armada = id && typeof montariaArmada === 'function' && montariaArmada(ficha, id);
  return imagemSegura((armada && doEstabulo.imgMontArm) || doEstabulo.imgMont || ficha.tokImgMont || '');
}
const montariaImagemDe = r => {
  const F_ = r && r.membro ? fichaDoMembro(r.membro) : {};
  if (!F_.f) return !!(r.dados && r.dados.vis && r.dados.vis.mont); // ficha privada: vale o que o dono publicou
  return !!(imagemMontadoDe(F_.f, montariaDe(r)) && !(r.dados && r.dados.forma));
};
const montariaInfo = token => {
  const m = montariaDe(token),
    c = cavaleiroDe(token);
  return { mont: m ? m.id : null, cav: c ? c.id : null, imgMont: !!(m && montariaImagemDe(token)) };
};
/* quem grava o cavaleiro: o dono da ficha; token sem ficha, quem o criou (ou o mestre) */
function infoDoToken(token) {
  const F_ = token.membro ? fichaDoMembro(token.membro) : {},
    ficha = F_.f,
    contas = F_.c,
    dados = token.dados || {},
    segundaForma = !!(dados.forma && (MAPA.imgs2[token.id] || dados.nome2 || (ficha && ficha.tokImg2)));
  // sem acesso à ficha (privada), a aparência é a que o dono publicou no token (mod/mesa/036)
  const vis = (!ficha && dados.vis) || {};
  const cd_ = (F_.m && F_.m.card) || {},
    nome0 = token.nome || (ficha && ficha.nome) || cd_.nome || (F_.m && F_.m.nick) || 'Token',
    img0 = imagemSegura(
      token.membro
        ? (ficha && (tokenPvEstilo(ficha, contas) || {}).img) ||
            (ficha && (ficha.tokImg || ficha.foto)) ||
            (ficha && dados.vis ? '' : MAPA.imgs[token.id]) ||
            cd_.foto
        : MAPA.imgs[token.id]
    );
  const cpv = !ficha && cd_.pv && +cd_.pv.m ? cd_.pv : null,
    pv =
      ficha && contas
        ? ficha.sis === '2014' && ficha.forma && window.BESTAS && window.BESTAS[ficha.forma.i]
          ? [Math.max(0, +ficha.forma.pv || 0), +window.BESTAS[ficha.forma.i][4]]
          : [Math.max(0, +ficha.pv.atual || 0), contas.pv]
        : cpv
          ? [Math.max(0, +cpv.a || 0), +cpv.m]
          : +dados.max
            ? [Math.max(0, +dados.hp || 0), +dados.max]
            : null,
    temp = ficha && contas ? Math.max(0, +ficha.pv.temp || 0) : cpv ? Math.max(0, +cpv.t || 0) : Math.max(0, +dados.temp || 0),
    caB = (dados.efs || []).reduce((a, e) => a + (+e.ca || 0), 0),
    ca0 = ficha && contas ? contas.ca : cpv && cpv.ca != null ? +cpv.ca : dados.ca !== undefined && dados.ca !== '' ? +dados.ca : null,
    caM = (dados.efs || []).reduce(
      (a, e) =>
        !e.cm
          ? a
          : Math.max(
              a,
              e.cm !== 'arc'
                ? +e.cm || 0
                : ficha && contas && !ehCpr(ficha)
                  ? !ficha.armadura || ficha.armadura === 'nenhuma'
                    ? 13 + contas.m.des + (ficha.escudo ? 2 : 0)
                    : 0
                  : dados.mon
                    ? 13 + Math.floor((((dados.mon.at || {}).des || 10) - 10) / 2)
                    : 0
            ),
      0
    ),
    ca = ca0 == null ? null : Math.max(ca0 + caB, caM) + bonusDoCavaleiro(token); // 40-ficha/236
  const imgM = !segundaForma && ficha ? imagemMontadoDe(ficha, montariaDe(token)) : '';
  return {
    nome: segundaForma && dados.nome2 ? dados.nome2 : nome0,
    nome0,
    img: imgM || (segundaForma && (MAPA.imgs2[token.id] || (ficha && ficha.tokImg2)) ? imagemSegura(MAPA.imgs2[token.id] || ficha.tokImg2) : img0),
    cor: token.cor || (ficha && (corDoAnel(ficha) || corDoTema(ficha))) || corSegura(vis.cor, '#b3263a'),
    anel: (ficha && ficha.tokAnel) || vis.anel || null,
    fotoPos: vis.pos || null,
    pv,
    temp,
    ca,
    ficha: !!ficha,
    f: ficha,
    pub: !!token.membro || !!dados.pub,
    cond: (() => {
      const L = Array.isArray(dados.cond) ? [...dados.cond] : [];
      if (ficha && ficha.conc && !L.includes('concentrando')) L.push('concentrando');
      if (ficha && pv && pv[1] > 0 && pv[0] === 0 && !furiaAlemDaMorte(ficha)) {
        const k = ehCpr(ficha) ? (ficha.cp.morto ? 'morto' : '') : (ficha.morte || {}).f >= 3 ? 'morto' : 'inconsciente';
        if (k && !L.includes(k)) L.push(k);
      }
      return L;
    })(),
    exa: +dados.exa || 0,
    forma: segundaForma,
    mon: dados.mon || null,
    ...montariaInfo(token)
  };
}
const CONDICOES = [
  ['amedrontado', '😨', 'Amedrontado'],
  ['agarrado', '✊', 'Agarrado'],
  ['atordoado', '💫', 'Atordoado'],
  ['caido', '⬇', 'Caído'],
  ['cego', '🙈', 'Cego'],
  ['contido', '⛓', 'Contido'],
  ['enfeiticado', '💞', 'Enfeitiçado'],
  ['envenenado', '🤢', 'Envenenado'],
  ['exausto', '😩', 'Exausto'],
  ['incapacitado', '🚫', 'Incapacitado'],
  ['inconsciente', '💤', 'Inconsciente (desacordado)'],
  ['invisivel', '👻', 'Invisível'],
  ['paralisado', '🧊', 'Paralisado'],
  ['petrificado', '🗿', 'Petrificado'],
  ['surdo', '🙉', 'Surdo'],
  ['chocado', '⚡', 'Chocado'], // só no SW5e (condicoesDoSistema): sem reações, e só ação ou ação bônus (chocadoImpede, 050)
  ['concentrando', '🎯', 'Concentrando'],
  ['morto', '💀', 'Morto']
];
/* condições que a mesa oferece: as do 5e, mais Chocado na mesa de SW5e */
const condicoesDoSistema = () => CONDICOES.filter(c => c[0] !== 'chocado' || (SESSAO && mundoDaMesa(SESSAO) === 'sw5e'));
const TAMANHOS_DO_TOKEN = [
    [0.5, 'Miúdo'],
    [1, 'Pequeno/Médio'],
    [2, 'Grande'],
    [3, 'Enorme'],
    [4, 'Imenso']
  ],
  TAMANHO_MIN = 0.2,
  TAMANHO_MAX = 30;
let tamanhoPersonalizado = null; // controle que está em "Personalizado" mesmo com valor igual a uma categoria
const textoDoTamanho = v => String(Math.round(v * 100) / 100).replace('.', ',');
const tamanhoNome = v => (TAMANHOS_DO_TOKEN.find(x => x[0] === +v) || [0, 'Personalizado (' + textoDoTamanho(+v) + ')'])[1];
const tamanhoDica = v => {
  const m = (SESSAO && MAPA.meta && +gradeDoMapa().m) || 1.5;
  return textoDoTamanho(v) + (v === 1 ? ' quadrado' : ' quadrados') + ' de lado · ' + textoDoTamanho(v * m) + ' m';
};
/* pre = opção vazia do começo ([valor, rótulo]); chave = lembra a escolha quando a tela é refeita */
function seletorDeTamanho(at, val, pre, chave) {
  const v = +val || 0,
    cust = v > 0 && (!TAMANHOS_DO_TOKEN.some(x => x[0] === v) || (!!chave && tamanhoPersonalizado === chave));
  return (
    `<select ${at} data-tams="${esc(chave || '')}">` +
    (pre ? `<option value="${pre[0]}"${!v ? ' selected' : ''}>${pre[1]}</option>` : '') +
    TAMANHOS_DO_TOKEN.map(([k, n]) => `<option value="${k}"${!cust && v === k ? ' selected' : ''}>${n}</option>`).join('') +
    `<option data-cust value="${v || 1}"${cust ? ' selected' : ''}>Personalizado…</option></select>`
  );
}
function caixaDeTamanho(val, chave) {
  const v = +val || 1,
    cust = +val > 0 && (!TAMANHOS_DO_TOKEN.some(x => x[0] === v) || (!!chave && tamanhoPersonalizado === chave));
  return (
    `<div class="tamx"${cust ? '' : ' hidden'}>` +
    `<input type="range" data-tamn min="${TAMANHO_MIN}" max="${Math.max(8, Math.min(TAMANHO_MAX, v))}" step="0.1"` +
    ` value="${v}" aria-label="Tamanho livre">` +
    `<input type="number" data-tamn min="${TAMANHO_MIN}" max="${TAMANHO_MAX}" step="0.1" inputmode="decimal" value="${v}"` +
    ` aria-label="Tamanho em quadrados"><small>${tamanhoDica(v)}</small></div>`
  );
}
