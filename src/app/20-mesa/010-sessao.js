let SES = null,
  sesMembros = [],
  sesRol = [],
  sesLast = 0,
  sesIv = null,
  sesTM = 0,
  sesSecreto = false,
  sesCodIn = '',
  sesMsg = '';
const SES_K = 'forja.sessao';
/* ---------- tela para TV (#tv) ----------
   Abre a mesa como quem só assiste: vê o que os jogadores veem, sem controles, e nunca grava nada. */
const TV = location.hash === '#tv';
const sesNick = () => nickDe(SBuser) || String((SBuser && SBuser.email) || 'Jogador').split('@')[0];
const RG0 = { sis: '2024', prog: 'marcos', nv: 1, pv: 'livre', atr: 'livre', hb: 'sim', txt: '' },
  RG_OP = {
    sis: [
      'Regras',
      [
        ['2024', 'D&D 2024'],
        ['2014', 'D&D 5e (2014)'],
        ['livre', 'Cada um escolhe'],
        ['sw5e', 'SW5e (regras do 5e de 2014)']
      ]
    ],
    prog: [
      'Como sobe de nível',
      [
        ['marcos', 'Marcos: o mestre libera'],
        ['xp', 'Experiência (XP)'],
        ['livre', 'Sem controle']
      ]
    ],
    nv: ['Nível inicial', Array.from({ length: 20 }, (_, i) => [String(i + 1), String(i + 1)])],
    pv: [
      'PV ao subir de nível',
      [
        ['livre', 'Cada um escolhe'],
        ['media', 'Média'],
        ['rolar', 'Rolar o dado']
      ]
    ],
    atr: [
      'Atributos',
      [
        ['livre', 'Cada um escolhe'],
        ['padrao', 'Arranjo padrão'],
        ['compra', 'Compra de pontos'],
        ['rolagem', 'Rolar 4d6']
      ]
    ],
    hb: [
      'Conteúdo',
      [
        ['sim', 'Homebrew liberado'],
        ['nao', 'Só oficial']
      ]
    ]
  };
const XPT = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000],
  xpNivel = x => XPT.filter(v => x >= v).length,
  nMil = n => (+n || 0).toLocaleString('pt-BR');
const rgDe = () => {
  const r = SES && SES.tema && SES.tema.rg;
  return r && typeof r === 'object' ? { ...RG0, ...r } : null;
};
const rgXp = u => {
  const r = rgDe(),
    x = ((SES.tema || {}).xp || {})[u];
  return x != null ? Math.max(0, +x || 0) : XPT[(r ? +r.nv : 1) - 1] || 0;
};
/* nível que a mesa liberou para a pessoa; null quando o mestre não controla */
function rgNivel(u) {
  const r = rgDe();
  if (!r || u === SES.mestre) return null;
  if (r.prog === 'xp') return Math.max(+r.nv || 1, xpNivel(rgXp(u)));
  return r.prog === 'marcos' ? Math.max(+r.nv || 1, +(SES.tema.nvl || 0)) : null;
}
function rgMeuNivel(f) {
  if (!SES || !SBuser || !f) return null;
  const m = sesMembros.find(x => x.user_id === SBuser.id);
  return m && m.ficha_id === f.id ? rgNivel(m.user_id) : null;
}
/* o conteúdo do SW5e é o oficial do SW5e: uma ficha de SW5e nunca conta como homebrew */
let sesLista = null,
  sesListaT = 0;
/* quando as fichas chegam da nuvem depois da tela de Sessões já desenhada (primeiro login, link de convite), a lista
   "Personagem que você vai usar" é refeita sem perder o que a pessoa já escolheu ou digitou */
let sesImgSemTit = false,
  imgQ = '',
  sesImgs = [],
  sesImgLast = 0,
  sesImgOff = false,
  sesImgNovas = 0,
  sesAba = 'mesa',
  imgCache = {},
  mtNovo = {};
function imgComprime(file, max, q) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => {
      const im = new Image();
      im.onload = () => {
        const sc = Math.min(1, max / Math.max(im.width, im.height)),
          cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(im.width * sc));
        cv.height = Math.max(1, Math.round(im.height * sc));
        const cx = cv.getContext('2d');
        cx.fillStyle = '#fff';
        cx.fillRect(0, 0, cv.width, cv.height);
        cx.drawImage(im, 0, 0, cv.width, cv.height);
        ok(cv.toDataURL('image/jpeg', q));
      };
      im.onerror = () => no(new Error('Não foi possível abrir essa imagem.'));
      im.src = r.result;
    };
    r.onerror = () => no(r.error);
    r.readAsDataURL(file);
  });
}
const semAc = t =>
  String(t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
