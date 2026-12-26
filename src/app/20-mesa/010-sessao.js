let SESSAO = null,
  membrosDaMesa = [],
  rolagensDaMesa = [],
  ultimaRolagem = 0,
  relogioDaMesa = null,
  relogioDosMembros = 0,
  mesaSecreto = false,
  codigoDoConvite = '',
  mensagemDaSessao = '';
const CHAVE_DA_SESSAO = 'forja.sessao';
/* ---------- tela para TV (#tv) ----------
   Abre a mesa como quem só assiste: vê o que os jogadores veem, sem controles, e nunca grava nada. */
const TV = location.hash === '#tv';
const meuApelido = () => apelidoDe(usuarioLogado) || String((usuarioLogado && usuarioLogado.email) || 'Jogador').split('@')[0];
function elementoDoAviso() {
  let el = $('#sesAv');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sesAv';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  return el;
}
function avisaNaMesa(t) {
  const el = elementoDoAviso();
  // vários avisos chegam com o texto já protegido por esc(): "Cho&#39;Rush" volta a ser "Cho'Rush". textContent não executa nada
  el.textContent = String(t).replace(/&(amp|lt|gt|quot|#39);/g, (_, nome) => ({ amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" })[nome]);
  el.className = 'show';
  clearTimeout(el._t);
  el._t = setTimeout(() => (el.className = ''), 6000);
}
const REGRAS_PADRAO = { sis: '2024', prog: 'marcos', nv: 1, pv: 'livre', atr: 'livre', hb: 'sim', txt: '' },
  OPCOES_DE_REGRA = {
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
const XP_POR_NIVEL = [
    0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000
  ],
  xpNivel = x => XP_POR_NIVEL.filter(v => x >= v).length,
  comMilhar = n => (+n || 0).toLocaleString('pt-BR');
const regrasDaMesa = () => {
  const r = SESSAO && SESSAO.tema && SESSAO.tema.rg;
  return r && typeof r === 'object' ? { ...REGRAS_PADRAO, ...r } : null;
};
const xpDe = u => {
  const r = regrasDaMesa(),
    x = ((SESSAO.tema || {}).xp || {})[u];
  return x != null ? Math.max(0, +x || 0) : XP_POR_NIVEL[(r ? +r.nv : 1) - 1] || 0;
};
/* nível que a mesa liberou para a pessoa; null quando o mestre não controla */
function nivelLiberado(u) {
  const regras = regrasDaMesa();
  if (!regras || u === SESSAO.mestre) return null;
  if (regras.prog === 'xp') return Math.max(+regras.nv || 1, xpNivel(xpDe(u)));
  return regras.prog === 'marcos' ? Math.max(+regras.nv || 1, +(SESSAO.tema.nvl || 0)) : null;
}
function regraMeuNivel(ficha) {
  if (!SESSAO || !usuarioLogado || !ficha) return null;
  const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
  return m && m.ficha_id === ficha.id ? nivelLiberado(m.user_id) : null;
}
/* o conteúdo do SW5e é o oficial do SW5e: uma ficha de SW5e nunca conta como homebrew */
let minhasMesas = null,
  relogioDaLista = 0;
/* a mesa virtual (o maior módulo) só baixa sozinha para quem tem alguma mesa ou abriu a Oficina (tokens e monstros usam
   funções dela); os outros baixam ao abrir Sessões */
function precisaDaMesa() {
  if (TV || SESSAO || view === 'oficina' || (minhasMesas && minhasMesas.length)) return true;
  try {
    return !!localStorage.getItem(CHAVE_DA_SESSAO);
  } catch (e) {
    return false;
  }
}
/* as mesas da pessoa, em todos os sistemas (a página principal e a tela de Sessões usam).
   Fica na base para a página principal não precisar baixar o módulo da mesa inteiro só para listar as mesas.
   As mesas em que eu jogo e as que eu mestro são pedidas ao mesmo tempo. */
async function mesaListaPuxa() {
  if (!SUPABASE || !usuarioLogado) return;
  relogioDaLista = Date.now();
  const eu = usuarioLogado.id;
  // sem a coluna "tema" (banco antigo), pede de novo sem ela
  const comTema = async consulta => {
    const resposta = await consulta('id,nome,mestre,criada,tema');
    return resposta && resposta.error ? consulta('id,nome,mestre,criada') : resposta;
  };
  try {
    const [membros, mestradas] = await Promise.all([
      SUPABASE.from('sessao_membros').select('sessao,ficha_id').eq('user_id', eu),
      comTema(colunas => SUPABASE.from('sessoes').select(colunas).eq('mestre', eu))
    ]);
    const souMembro = (membros && membros.data) || [];
    const ids = [...new Set(souMembro.map(x => x.sessao))];
    const jogadas = ids.length ? await comTema(colunas => SUPABASE.from('sessoes').select(colunas).in('id', ids)) : { data: [] };
    const porId = new Map();
    [...((jogadas && jogadas.data) || []), ...((mestradas && mestradas.data) || [])].forEach(x => porId.set(x.id, x));
    minhasMesas = [...porId.values()]
      .map(x => ({
        ...x,
        souMestre: x.mestre === eu,
        ficha_id: (souMembro.find(y => y.sessao === x.id) || {}).ficha_id || '',
        membro: souMembro.some(y => y.sessao === x.id)
      }))
      .sort((p, q) => String(q.criada || '').localeCompare(String(p.criada || '')));
  } catch (e) {
    minhasMesas = [];
  }
  revisaSegundoPlano(); // quem tem mesa já pode ir baixando o módulo dela
  const naTelaDeSessoes = view === 'sessoes' || (view === 'sessao' && !SESSAO);
  if (naTelaDeSessoes && $('#sesLst') && typeof window.minhasMesasHTML === 'function') $('#sesLst').innerHTML = window.minhasMesasHTML();
}
/* quando as fichas chegam da nuvem depois da tela de Sessões já desenhada (primeiro login, link de convite), a lista
   "Personagem que você vai usar" é refeita sem perder o que a pessoa já escolheu ou digitou */
const ALMANAQUE = { q: '', ed: '', cat: '', ab: new Set(), L: null };
const almanaqueEhCyberpunk = () => modoDoSite() === 'cpr';
// no SW5e: as regras de 2014 do D&D sem o tema Magia (poderes usam pontos) e com o que o SW5e muda (almanaque_sw5e.js)
const almanaqueEhSw5e = () => modoDoSite() === 'sw5e';
function almanaqueTexto() {
  if (almanaqueEhCyberpunk()) return window.ALMTX_CPR || '';
  const base = window.ALMTX || '';
  if (!almanaqueEhSw5e()) return base;
  const semMagia = base.replace(/^## Magia\|[^\n]*\n[\s\S]*?(?=^## )/m, '');
  return semMagia + '\n' + (window.ALMTX_SW || '');
}
function leAlmanaque() {
  const cp = modoDoSite();
  // no Cyberpunk, sem o catálogo (sob demanda, 90-cyberpunk/001) ainda não há texto: não guarda a lista vazia
  if (almanaqueEhCyberpunk() && !window.ALMTX_CPR) return [];
  if (ALMANAQUE.L && ALMANAQUE.Lcp === cp) return ALMANAQUE.L;
  ALMANAQUE.Lcp = cp;
  ALMANAQUE.ab.clear();
  const lista = [];
  let grupo = '',
    ic = '',
    entrada = null;
  almanaqueTexto()
    .split('\n')
    .forEach(linha => {
      if (linha.startsWith('## ')) {
        [grupo, ic] = linha.slice(3).split('|');
        return;
      }
      if (linha.startsWith('# ')) {
        const [n, k] = linha.slice(2).split(' ~ ');
        entrada = { i: lista.length, n, k: k || '', g: grupo, ic, tx: [], ver: [] };
        lista.push(entrada);
        return;
      }
      if (!entrada || !linha.trim()) return;
      if (linha.startsWith('> ')) {
        entrada.ver = linha
          .slice(2)
          .split(';')
          .map(x => x.trim());
        return;
      }
      const m = linha.match(/^@(14|24) (.*)$/);
      entrada.tx.push(m ? [m[1], m[2]] : ['', linha]);
    });
  lista.forEach(e => {
    e.bn = tiraAcentos(e.n);
    e.bk = tiraAcentos(e.k);
    e.b24 = tiraAcentos(
      e.tx
        .filter(x => x[0] !== '14')
        .map(x => x[1])
        .join(' ')
    );
    e.b14 = tiraAcentos(
      e.tx
        .filter(x => x[0] !== '24')
        .map(x => x[1])
        .join(' ')
    );
    e.dif = e.tx.some(x => x[0]);
  });
  return (ALMANAQUE.L = lista);
}
/* edição de partida: a da ficha de quem abriu; o mestre segue a maioria da mesa */
const negritoHTML = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function almanaqueCorpo(entrada, edicao) {
  const lista = entrada.tx.filter(x => !x[0] || x[0] === edicao);
  let html = '',
    ul = 0,
    tb = null;
  const fim = () => {
    if (ul) {
      html += '</ul>';
      ul = 0;
    }
    if (tb) {
      html +=
        `<div class="almt"><table class="mdt">` +
        tb.map((r, i) => `<tr>${r.map(c => (i ? `<td>${negritoHTML(c)}</td>` : `<th>${negritoHTML(c)}</th>`)).join('')}</tr>`).join('') +
        `</table></div>`;
      tb = null;
    }
  };
  lista.forEach(([q, linha]) => {
    if (linha.startsWith('|')) {
      if (ul) fim();
      const r = linha
        .split('|')
        .slice(1, -1)
        .map(x => x.trim());
      if (tb && tb[0].length !== r.length) fim();
      (tb = tb || []).push(r);
      return;
    }
    if (tb) fim();
    if (linha.startsWith('- ')) {
      if (!ul) {
        html += '<ul>';
        ul = 1;
      }
      html += `<li>${negritoHTML(linha.slice(2))}</li>`;
      return;
    }
    fim();
    html += `<p>${negritoHTML(linha)}</p>`;
  });
  fim();
  if (entrada.dif && !almanaqueEhSw5e())
    html +=
      `<p class="almd">Texto das regras de 20${edicao}. ` +
      `<button class="almln" data-a="almed"` +
      ` data-v="${edicao === '24' ? '14' : '24'}">Ver como é em 20${edicao === '24' ? '14' : '24'}</button></p>`;
  if (entrada.ver.length)
    html +=
      `<p class="almv">Veja também: ` + entrada.ver.map(n => `<button class="almln" data-a="almver" data-v="${esc(n)}">${esc(n)}</button>`).join(' ') + `</p>`;
  return html;
}
/* todas as palavras precisam aparecer; título vale mais que sinônimo, e sinônimo mais que o texto */
let mesaImagemSemTitulo = false,
  buscaDeImagem = '',
  imagensDaMesa = [],
  mesaImagemUltimo = 0,
  mesaImagemDesligado = false,
  mesaImagemNovas = 0,
  abaDaSessao = 'mesa',
  imagensAbertas = {},
  temaNovoDaMesa = {};
function comprimeImagem(file, max, qualidade) {
  return new Promise((ok, no) => {
    const leitor = new FileReader();
    leitor.onload = () => {
      const im = new Image();
      im.onload = () => {
        const sc = Math.min(1, max / Math.max(im.width, im.height)),
          elemento = document.createElement('canvas');
        elemento.width = Math.max(1, Math.round(im.width * sc));
        elemento.height = Math.max(1, Math.round(im.height * sc));
        const cx = elemento.getContext('2d');
        cx.fillStyle = '#fff';
        cx.fillRect(0, 0, elemento.width, elemento.height);
        cx.drawImage(im, 0, 0, elemento.width, elemento.height);
        ok(elemento.toDataURL('image/jpeg', qualidade));
      };
      im.onerror = () => no(new Error('Não foi possível abrir essa imagem.'));
      im.src = leitor.result;
    };
    leitor.onerror = () => no(leitor.error);
    leitor.readAsDataURL(file);
  });
}
const tiraAcentos = t =>
  String(t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
