/* exported cpArmaExtrasHTML, cpArmaExtrasAtaque, cpArmaEncrava, cpEscudoHTML, cpEscudoLevaDano */
/* ================= QUALIDADE E ACESSÓRIOS DAS ARMAS (C11–C20 da análise; livro básico, p. 342-344) =================
   armas[].q: '' (padrão), 'ruim' ou 'exc'. Excelente soma +1 no ataque. Ruim encrava quando o d10 do ataque dá 1
   (armas[].enc): até gastar uma Ação para desencravar, não atira.
   armas[].ac: acessórios (3 espaços por arma de distância não exótica; Link Inteligente e os acoplados ocupam 2; um carregador só).
   Carregador estendido e tambor trocam a capacidade pela tabela do livro. Link de arma inteligente: +1 no ataque com Plugues de
   Interface ou Empunhadura Subdérmica. Luneta telescópica: +1 a 51 m ou mais em tiro único (não soma com cyberware óptico de mira). */

/* [chave, nome, espaços, só armas de ombro] — preço e texto vêm do Mercado (CPR.MERCADO, aces_*) */
const CP_ACESSORIOS = [
  ['aces_smart', 'Link de arma inteligente', 2],
  ['aces_luneta', 'Luneta telescópica', 1],
  ['aces_ir', 'Luneta infravermelha', 1],
  ['aces_estendido', 'Carregador estendido', 1],
  ['aces_tambor', 'Carregador tambor', 1],
  ['aces_baioneta', 'Baioneta', 1, 1],
  ['aces_lgran', 'Lança-granadas acoplado', 2, 1],
  ['aces_escop', 'Escopeta acoplada', 2, 1]
];
/* capacidade [padrão, estendido, tambor] por arma do catálogo */
const CP_PENTES = {
  pistola_m: [12, 18, 36],
  pistola_p: [8, 14, 28],
  pistola_mp: [8, 14, 28],
  smg: [30, 40, 50],
  smg_p: [40, 50, 60],
  escopeta: [4, 8, 16],
  fuzil_assalto: [25, 35, 45],
  fuzil_precisao: [4, 8, 12],
  lanca_granadas: [2, 4, 6],
  lanca_foguetes: [1, 2, 3]
};
const cpAcessorioDe = chave => CP_ACESSORIOS.find(a => a[0] === chave) || null;
const cpAcessorioTexto = chave => ((window.CPR && CPR.MERCADO.find(m => m[0] === chave)) || [])[4] || '';
/* arma de distância comum (não exótica, não branca): a que aceita acessório */
function cpArmaAceitaAcessorio(arma) {
  const base = window.CPR && CPR.ARMAS.find(a => a[0] === arma.k);
  if (!base || /ex[oó]tic/i.test(base[1]) || base[8] === 'armas_brancas') return false;
  return true;
}
function cpAcessorioServe(arma, acessorio) {
  if (acessorio[3] && arma.per !== 'fuzil') return false;
  if ((acessorio[0] === 'aces_estendido' || acessorio[0] === 'aces_tambor') && (arma.k === 'arco' || !CP_PENTES[arma.k])) return false;
  return true;
}
const cpEspacosUsados = arma => (arma.ac || []).reduce((s, k) => s + ((cpAcessorioDe(k) || [0, 0, 1])[2] || 1), 0);

function cpArmaExtrasHTML(arma, i) {
  const qualidade = ['', 'ruim', 'exc'].includes(arma.q) ? arma.q : '';
  const opcao = (v, n) => `<option value="${v}"${qualidade === v ? ' selected' : ''}>${n}</option>`;
  const seletor =
    `<label class="row" style="gap:8px;align-items:center;margin:6px 0"><span>Qualidade</span><select style="flex:1" data-cp="armas.${i}.q"` +
    (` aria-label="Qualidade de ${esc(arma.n || 'arma')}"${RO ? ' disabled' : ''}>${opcao('', 'Padrão')}` +
      `${opcao('ruim', 'Ruim (encrava no 1)')}${opcao('exc', 'Excelente (+1 no ataque)')}</select>`) +
    `</label>`;
  if (!cpArmaAceitaAcessorio(arma)) return seletor;
  const usados = cpEspacosUsados(arma);
  const caixas = CP_ACESSORIOS.filter(a => cpAcessorioServe(arma, a))
    .map(a => {
      const on = (arma.ac || []).includes(a[0]);
      const cabe = on || usados + a[2] <= 3;
      return (
        `<label class="cpchk" title="${esc(cpAcessorioTexto(a[0]))}"><input type="checkbox" data-a="cpAces" data-i="${i}" data-k="${a[0]}"` +
        `${on ? ' checked' : ''}${!cabe || RO ? ' disabled' : ''}><span>${a[1]}${a[2] > 1 ? ' <small class="mute">(2 espaços)</small>' : ''}</span></label>`
      );
    })
    .join('');
  return `${seletor}<details class="cpaces"><summary>Acessórios (${usados} de 3 espaços)</summary><div class="cpacesl">${caixas}</div></details>`;
}

/* bônus de qualidade e acessórios no ataque: lista de [nome, valor] */
function cpArmaExtrasAtaque(ficha, arma, { rajada, metros }) {
  const extras = [];
  if (arma.q === 'exc') extras.push(['Qualidade excelente', 1]);
  const ac = arma.ac || [];
  if (ac.includes('aces_smart')) {
    const tem = typeof cpCyberContagem === 'function' ? cpCyberContagem(ficha) : {};
    if (tem.plugs || tem.empunhadura || tem.neuroport) extras.push(['Link de arma inteligente', 1]);
  }
  if (ac.includes('aces_luneta') && !rajada && metros >= 51) {
    const tem = typeof cpCyberContagem === 'function' ? cpCyberContagem(ficha) : {};
    if (!tem.teleoptica) extras.push(['Luneta telescópica', 1]);
  }
  return extras;
}
/* depois da rolagem: arma ruim encrava com 1 no d10 */
function cpArmaEncrava(ficha, arma, rolagem) {
  if (arma.q !== 'ruim' || !rolagem.implode) return '';
  arma.enc = 1;
  save(ficha);
  return 'A arma de qualidade ruim encravou: gaste uma Ação para desencravar antes de atirar de novo.';
}

Object.assign(act, {
  cpAces(botao) {
    if (RO) return;
    const f = F(),
      arma = f.cp.armas[+botao.dataset.i],
      k = botao.dataset.k;
    if (!arma) return;
    const ac = new Set(arma.ac || []);
    if (ac.has(k)) ac.delete(k);
    else {
      if (k === 'aces_estendido') ac.delete('aces_tambor');
      if (k === 'aces_tambor') ac.delete('aces_estendido');
      ac.add(k);
    }
    arma.ac = [...ac];
    if (cpEspacosUsados(arma) > 3) arma.ac = arma.ac.filter(x => x !== k);
    /* carregador: a capacidade segue a tabela do livro */
    const pente = CP_PENTES[arma.k];
    if (pente) {
      const nova = arma.ac.includes('aces_tambor') ? pente[2] : arma.ac.includes('aces_estendido') ? pente[1] : pente[0];
      arma.cap = nova;
      arma.mun = Math.min(+arma.mun || 0, nova);
    }
    cpSalva(f);
  },
  cpDesencrava(botao) {
    if (RO) return;
    const f = F(),
      arma = f.cp.armas[+botao.dataset.i];
    if (!arma) return;
    delete arma.enc;
    cpSalva(f);
    show({ label: (arma.n || 'Arma') + ' desencravada', total: '✓', det: 'Gastou uma Ação.' });
  }
});

/* ================= ESCUDO BALÍSTICO (livro, p. 183) =================
   f.cp.escudo = {on, pv, max}. Equipar ou soltar custa uma Ação. Com o escudo erguido e com PV, quem ataca acerta o escudo:
   ele leva o dano inteiro nos PV dele (sem armadura) e a pessoa não pode esquivar. Com 0 PV quebra e não protege mais. */
const CP_ESCUDO_PV = 10;
function cpEscudoAtivo(ficha) {
  const e = ficha && ficha.cp && ficha.cp.escudo;
  return !!(e && e.on && e.pv > 0 && cpTemEscudo(ficha));
}
/* o escudo só aparece para quem tem um: no equipamento (texto com "escudo") ou o cyberware Escudo Embutido.
   Quem já estava com o escudo erguido continua vendo o controle, para poder soltar. */
function cpEscudoEmbutido(ficha) {
  return typeof cpCyberContagem === 'function' && !!cpCyberContagem(ficha).escudo_emb;
}
function cpTemEscudo(ficha) {
  const x = ficha.cp;
  return cpEscudoEmbutido(ficha) || /escudo/i.test(x.equip || '') || !!(x.escudo && x.escudo.on);
}
function cpEscudoHTML(ficha) {
  const e = ficha.cp.escudo;
  const temEmbutido = cpEscudoEmbutido(ficha);
  if (!cpTemEscudo(ficha)) return '';
  const pv = e ? e.pv : CP_ESCUDO_PV,
    max = e ? e.max : CP_ESCUDO_PV;
  const estado = !e ? 'sem escudo' : e.on ? (e.pv > 0 ? 'erguido: os ataques acertam o escudo e você não esquiva' : 'quebrado') : 'guardado';
  const botoes = RO
    ? ''
    : (e && e.on
        ? cpBtn('cpEscudo', 'Soltar (Ação)', 'data-v="soltar"', 'btn sm ghost')
        : cpBtn('cpEscudo', '🛡 Erguer escudo (Ação)', 'data-v="erguer"', 'btn sm')) +
      (e && e.pv < e.max ? cpBtn('cpEscudo', 'Consertar', 'data-v="consertar"', 'btn sm ghost') : '');
  return (
    `<div class="cpl" style="flex-wrap:wrap"><span class="cpn">Escudo balístico${temEmbutido ? ' (embutido)' : ''}</span>` +
    `<b class="cpb">${pv}</b><span class="mute">/ ${max} PV · ${estado}</span>${botoes}</div>`
  );
}
/* chamada no cpDanoAtqFicha: o escudo erguido leva o ataque inteiro; devolve o texto ou '' se não havia escudo */
function cpEscudoLevaDano(ficha, valor) {
  if (!cpEscudoAtivo(ficha)) return '';
  const e = ficha.cp.escudo;
  e.pv = Math.max(0, e.pv - valor);
  return 'O escudo levou ' + valor + (e.pv > 0 ? ' (sobram ' + e.pv + ' PV)' : ' e quebrou');
}
Object.assign(act, {
  cpEscudo(botao) {
    if (RO) return;
    const f = F(),
      x = f.cp;
    if (!cpTemEscudo(f)) return;
    x.escudo = x.escudo || { on: false, pv: CP_ESCUDO_PV, max: CP_ESCUDO_PV };
    const pedido = botao.dataset.v;
    if (pedido === 'erguer') x.escudo.on = true;
    else if (pedido === 'soltar') x.escudo.on = false;
    else if (pedido === 'consertar') x.escudo.pv = x.escudo.max;
    cpSalva(f);
  }
});
