/* ---- novidades ----
   novidades.json: a atualização mais nova vem primeiro; o teste do catálogo exige uma entrada para cada APP_VER */
const TIPOS_DE_NOVIDADE = [
  ['novo', '✨ Novo'],
  ['melhor', '⬆ Melhorias'],
  ['corrigido', '🔧 Correções']
];
let novidadesLidas = null;
const novidadeVisto = () => {
  try {
    return localStorage.getItem('forja.nov') || '';
  } catch (e) {
    return '';
  }
};
function novidadePonto() {
  const t = novidadeVisto() < APP_VER;
  ['#novBt'].forEach(q => {
    const e = $(q);
    if (e) {
      e.classList.toggle('tem', t);
      e.setAttribute('aria-label', t ? 'Novidades do site (há novas)' : 'Novidades do site');
    }
  });
}
const novidadeDia = d => {
  const x = new Date(d + 'T12:00:00');
  return isNaN(x) ? '' : x.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
};
async function desenhaNovidade() {
  const el = $('#v-novidades'),
    cab =
      '<section class="sum"><div><h1>Novidades</h1><div class="sub">O que mudou em cada ' +
      'atualização do site. Sua versão: ' +
      APP_VER +
      '</div></div></section>',
    visto = novidadeVisto();
  if (!novidadesLidas) {
    el.innerHTML = cab + '<p class="mute">Carregando…</p>';
    try {
      const q = await fetch('novidades.json?v=' + APP_VER, { cache: 'no-cache' });
      if (!q.ok) throw 0;
      const j = await q.json();
      if (!Array.isArray(j)) throw 0;
      novidadesLidas = j;
    } catch (e) {
      if (view === 'novidades')
        el.innerHTML =
          cab + ('<p>Não foi possível carregar as novidades. Confira sua conexão.</p><button class="btn" ' + 'data-a="novtenta">Tentar de novo</button>');
      return;
    }
    if (view !== 'novidades') return;
  }
  let dia = '';
  el.innerHTML =
    cab +
    novidadesLidas
      .filter(x => x && x.v <= APP_VER)
      .map((x, i) => {
        const nova = visto && x.v > visto,
          h = x.data !== dia ? `<h2 class="dia">${esc(novidadeDia(x.data))}</h2>` : '';
        dia = x.data;
        return (
          h +
          (`<details${i < 3 || nova ? ' open' : ''}><summary><b>${esc(x.titulo)}</b>${nova ? '<span class="selo">Nova para você</span>' : ''}<small` +
            ` class="mute">${esc(x.v)}</small>` +
            `</summary><div class="corpo">${TIPOS_DE_NOVIDADE.filter(([k]) => (x[k] || []).length)
              .map(([k, n]) => `<h3>${n}</h3><ul>${x[k].map(t => `<li>${esc(t)}</li>`).join('')}</ul>`)
              .join('')}</div>` +
            `</details>`)
        );
      })
      .join('');
  try {
    localStorage.setItem('forja.nov', APP_VER);
  } catch (e) {}
  novidadePonto();
}
novidadePonto();
/* ---- aviso de versão nova ----
   versao.json acompanha cada publicação; se for mais nova que esta página, oferece recarregar sem forçar */
const VERSAO_NOVA = { novo: '', adia: 0, ult: 0, outros: new Map() };
async function verConfere() {
  if (!/^https?:$/.test(location.protocol) || document.hidden || Date.now() - VERSAO_NOVA.ult < 60000) return;
  VERSAO_NOVA.ult = Date.now();
  let j;
  try {
    const q = await fetch('versao.json?t=' + Date.now(), { cache: 'no-store' });
    if (!q.ok) return;
    j = await q.json();
  } catch (e) {
    return;
  }
  const v = String((j && j.v) || '');
  if (v > APP_VER) {
    VERSAO_NOVA.novo = v;
    VERSAO_NOVA.tit = String(j.t || '').slice(0, 80);
    verMostra();
  }
}
function verMostra() {
  if (!VERSAO_NOVA.novo || Date.now() < VERSAO_NOVA.adia) return;
  let b = $('#verBar');
  if (!b) {
    b = document.createElement('div');
    b.id = 'verBar';
    b.setAttribute('role', 'status');
    document.body.appendChild(b);
  }
  b.innerHTML =
    `<span><b>✨ Versão nova${VERSAO_NOVA.tit ? ': ' + esc(VERSAO_NOVA.tit) : ' do site'}</b><br><small>` +
    (SESSAO && iniciativaLigada() ? 'Você está em combate: pode atualizar no fim do seu turno.' : 'Atualize para jogar com a mesma versão da mesa.') +
    `</small>` +
    `</span><button class="btn sm pri" data-a="veratualiza">Atualizar</button><button class="btn sm ghost" data-a="verdepois">Depois</button>`;
  requestAnimationFrame(() => b.classList.add('on'));
}
/* na mesa, cada app diz a sua versão; o mestre vê quem está com a página antiga */
const avisaMinhaVersao = () => {
  if (SESSAO && usuarioLogado && MAPA.ch) mandaParaMesa('ver', { u: usuarioLogado.id, v: APP_VER });
};
function verOuve(p) {
  if (!p || !p.u) return;
  const v = String(p.v || '').slice(0, 20),
    novo = VERSAO_NOVA.outros.get(p.u) !== v;
  VERSAO_NOVA.outros.set(p.u, v);
  if (v > APP_VER) {
    VERSAO_NOVA.ult = 0;
    verConfere();
  }
  if (novo && SESSAO && view === 'sessao' && abaDaSessao === 'mesa') desenhaMesa(true);
}
const verAntigo = u => {
  const v = VERSAO_NOVA.outros.get(u);
  return !!v && v < APP_VER;
};
setTimeout(verConfere, 15000);
setInterval(() => {
  verConfere();
  avisaMinhaVersao();
}, 5 * 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden)
    setTimeout(() => {
      verConfere();
      verMostra();
    }, 800);
});
window.__forja = {
  F: () => fichaAberta(),
  calc: x => calcula(x),
  get fichas() {
    return fichas;
  },
  MP: MAPA,
  MO: OBJETOS_DA_MESA,
  CB: COMBATE,
  danoAplica: (...a) => danoAplica(...a),
  mpToksRender: () => desenhaMapaTokens(),
  fxPlay: e => mostraEfeitoVisual(e, true),
  mpCel: () => tamanhoDaCelula()
};
async function tokenApagar(ids) {
  const L = ids.map(id => MAPA.toks.get(id)).filter(t => t && podeMexerNoToken(t));
  if (!L.length) return;
  const back = L.map(t => ({ ...t, img: MAPA.imgs[t.id] || null, img2: MAPA.imgs2[t.id] || null }));
  const r = await SUPABASE.from('sessao_tokens')
    .delete()
    .in(
      'id',
      L.map(t => t.id)
    );
  if (r && r.error) {
    avisaNaMesa('Não foi possível remover: ' + r.error.message);
    return;
  }
  L.forEach(t => {
    MAPA.toks.delete(t.id);
    if (MAPA.sel === t.id) MAPA.sel = null;
    if (MAPA.msel) MAPA.msel.delete('tk:' + t.id);
    if (MAPA.alvos) MAPA.alvos.delete(t.id);
  });
  const entB = entradasDaIniciativa()
    .filter(e => L.some(t => !t.membro && entradaTemToken(e, t)) && podeMexerNoObjeto(e))
    .map(e => JSON.parse(JSON.stringify(e)));
  {
    const fora = [],
      ap = L.map(t => t.id);
    entB.forEach(e => {
      const g = tiraDoGrupo(e, ap);
      if (g) gravaObjeto(g);
      else fora.push(e.id);
    });
    if (fora.length) tiraDaIniciativa(fora);
  }
  desenhaMapaTokens();
  desenhaPainelDoToken();
  if (typeof desenhaSelecao === 'function') desenhaSelecao();
  desenhaBarraDaMesa();
  desfaz((L.length > 1 ? L.length + ' tokens removidos' : '“' + esc(infoDoToken(L[0]).nome || 'Token') + '” removido') + '.', async () => {
    const rows = back.map(t => {
      const o = { ...t };
      ['x', 'y', 'tam'].forEach(k => (o[k] = +o[k] || 0));
      if (!o.tam) o.tam = 1;
      return o;
    });
    const q = await SUPABASE.from('sessao_tokens').insert(rows);
    if (q && q.error) {
      avisaNaMesa('Não foi possível restaurar: ' + q.error.message);
      return;
    }
    back.forEach(t => {
      MAPA.imgs[t.id] = t.img || '';
      if (t.img2) MAPA.imgs2[t.id] = t.img2;
      const x = { ...t };
      delete x.img;
      delete x.img2;
      MAPA.toks.set(t.id, x);
    });
    entB.forEach(e => gravaObjeto(e));
    desenhaMapaTokens();
    desenhaBarraDaMesa();
  });
}
const ACOES_SO_LEITURA = new Set([
  'chatdock',
  'tab',
  'lermais',
  'togdesc',
  'chk',
  'skr',
  'svr',
  'atk',
  'dmg',
  'ini',
  'ferr',
  'spatk',
  'tray',
  'dado',
  'modo',
  'limparhist',
  'fechamodal',
  'fechatoast',
  'glu',
  'escroll',
  'bestatk',
  'resroll',
  'rconc',
  'rmorte',
  'semdesc',
  'gtoggle',
  'mgk',
  'flabre',
  'cpLadoAbre',
  'dicas',
  'infomag',
  'versair',
  'fbmais',
  'fichamais',
  'conta',
  'sairconta',
  'salvanick',
  'salvasenha',
  'entrarconta',
  'criarconta',
  'lgmodo',
  'semconta'
]);
/* ficha só leitura (link de outra pessoa): o despachante abaixo já barra o clique; aqui os botões que não fazem nada nela
   ficam desligados (os que mostram um estado, como a proficiência, continuam à vista) e o de trocar a foto some.
   Vale para o D&D e o SW5e; a ficha do Cyberpunk cuida da dela. */
function roEscondeBotoes() {
  if (!soLeitura || !fichaAberta() || ehCpr(fichaAberta())) return;
  document.querySelectorAll('#v-ficha button[data-a]').forEach(el => {
    if (!ACOES_SO_LEITURA.has(el.dataset.a)) el.disabled = true;
  });
  document.querySelectorAll('#v-ficha label.btn').forEach(el => {
    if (el.querySelector('input[type=file]')) el.style.display = 'none';
  });
}
aoIniciar(() => new MutationObserver(roEscondeBotoes).observe($('#v-ficha'), { childList: true, subtree: true }));
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  if (soLeitura && view === 'ficha' && !ACOES_SO_LEITURA.has(b.dataset.a) && !b.closest('#modalroot .lg')) {
    return;
  }
  const fn = act[b.dataset.a];
  if (fn && !dadosEspera(b.dataset.a, () => fn(b, e))) fn(b, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target && (e.target.id === 'cx-e' || e.target.id === 'cx-s')) {
    e.preventDefault();
    authSupabase($('#loginTela') ? modoDoLogin === 'criar' : false);
    return;
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.fc')) {
    e.preventDefault();
    const fn = act[e.target.dataset.a];
    if (fn) fn(e.target, e);
  }
  if (e.key === 'Escape') {
    fechaJanela();
    fechaMenu();
    mostraBandeja(false);
    clearTimeout(relogioDoAviso);
    $('#toast').classList.remove('show');
  }
});
const setPath = (o, p, v) => {
  const k = p.split('.');
  let x = o;
  k.slice(0, -1).forEach(s => (x = x[s] = x[s] || {}));
  x[k[k.length - 1]] = v;
};
function campoMudou(e, commit) {
  const t = e.target;
  if (t.dataset.tfe !== undefined && transformacaoEditada) {
    transformacaoEditada[t.dataset.tfe] = t.value;
    if (commit && t.tagName === 'SELECT' && t.dataset.tfe === 'caM') desenhaEditorDeTransformacao();
    return;
  }
  if (t.dataset.tfea !== undefined && transformacaoEditada) {
    const [i, k] = t.dataset.tfea.split('.');
    if (transformacaoEditada.atq[+i]) transformacaoEditada.atq[+i][k] = t.value;
    return;
  }
  if (t.dataset.bgc !== undefined && rascunho && rascunho.bgc) {
    rascunho.bgc[t.dataset.bgc] = t.value;
    return;
  }
  if (t.dataset.bgcf !== undefined && fichaAberta()) {
    if (commit)
      mudaFicha(f => {
        f.bgc = f.bgc || {};
        f.bgc.n = t.value;
      });
    return;
  }
  if (t.dataset.sat && fichaAberta()) {
    if (commit) {
      const [tp, k] = t.dataset.sat.split(':'),
        v = t.value;
      mudaFicha(f => {
        if (tp === 'w') {
          f.armas[+k].attr = v || 'auto';
          return;
        }
        if (tp === 'skx' || tp === 'skb') {
          const o = (f.skX = f.skX || {}),
            x = (o[k] = o[k] || {});
          if (tp === 'skx') {
            if (v) x.a = v;
            else delete x.a;
          } else {
            const n = Math.round(+v || 0);
            if (n) x.b = Math.max(-20, Math.min(20, n));
            else delete x.b;
          }
          if (!x.a && !x.b) delete o[k];
          if (!Object.keys(o).length) delete f.skX;
          return;
        }
        const o = tp === 'ini' ? null : (f[tp === 'sk' ? 'skA' : 'ferA'] = f[tp === 'sk' ? 'skA' : 'ferA'] || {});
        if (tp === 'ini') {
          if (v) f.iniA = v;
          else delete f.iniA;
        } else if (v) o[k] = v;
        else delete o[k];
      });
    }
    return;
  }
  if (t.dataset.ie !== undefined && criacaoAberta) {
    criacaoAberta[t.dataset.ie] = t.type === 'checkbox' ? t.checked : t.value;
    t.classList.remove('ieer');
    if (criacaoAberta.tipo === 'eq' && commit && t.tagName === 'SELECT') {
      if (t.dataset.ie === 'base') {
        const x = ARMAS_DND.find(y => y[0] === t.value);
        if (x) Object.assign(criacaoAberta, { dado: x[1], td: x[2], flag: x[3], props: propriedadesDaArma(x[0]), kg: PESO_DA_ARMA[x[0]] ?? 1 });
        redesenhaEditor();
        return;
      }
      if (t.dataset.ie === 'td') {
        redesenhaEditor(t.value === 'outro' ? '#ie-tdo' : '#ie-td');
        return;
      }
    }
    previaDoItem();
    return;
  }
  if (t.dataset.ien !== undefined && criacaoAberta) {
    criacaoAberta[t.dataset.ien] = +t.value || 0;
    previaDoItem();
    return;
  }
  if (t.dataset.hbasi !== undefined && criacaoAberta) {
    criacaoAberta.asi = criacaoAberta.asi || {};
    criacaoAberta.asi[t.dataset.hbasi] = +t.value || 0;
    return;
  }
  if (t.dataset.hb !== undefined && criacaoAberta) {
    criacaoAberta[t.dataset.hb] = t.value;
    if (commit && (criacaoAberta.tipo === 'mon' || criacaoAberta.tipo === 'bg') && (t.tagName === 'SELECT' || ['pv', 'pvD', 'ini'].includes(t.dataset.hb)))
      desenhaEditorDeCriacao();
    return;
  }
  if (t.dataset.hbtipo !== undefined && criacaoAberta) {
    if (commit) {
      if (t.value === '__outro') {
        criacaoAberta.tipoOutro = true;
        if (MONSTRO_TIPOS.includes(criacaoAberta.tipoM)) criacaoAberta.tipoM = '';
      } else {
        criacaoAberta.tipoOutro = false;
        criacaoAberta.tipoM = t.value;
      }
      desenhaEditorDeCriacao();
      const i = t.value === '__outro' && document.querySelector('[data-hb=tipoM]');
      if (i) i.focus();
    }
    return;
  }
  if (t.dataset.hbat && criacaoAberta) {
    criacaoAberta.at[t.dataset.hbat] = t.value;
    if (commit) desenhaEditorDeCriacao();
    return;
  }
  if (t.dataset.hbl && criacaoAberta) {
    const [ar, i, k] = t.dataset.hbl.split('.');
    if (criacaoAberta[ar] && criacaoAberta[ar][+i]) criacaoAberta[ar][+i][k] = t.value;
    if (commit && criacaoAberta.tipo === 'mon' && t.tagName === 'SELECT') desenhaEditorDeCriacao();
    return;
  }
  if (t.id === 'ftq' && escolhaDeTalento) {
    if (commit) return;
    escolhaDeTalento.q = t.value;
    desenhaEscolhaDeTalento();
    const q = $('#ftq');
    if (q) {
      q.focus();
      q.setSelectionRange(q.value.length, q.value.length);
    }
    return;
  }
  if (t.id === 'ftc' && escolhaDeTalento) {
    if (commit) {
      escolhaDeTalento.cat = t.value;
      desenhaEscolhaDeTalento();
    }
    return;
  }
  if (t.id === 'cmq' && catalogoDeMagias) {
    if (!commit) {
      catalogoDeMagias.q = t.value;
      desenhaCatalogoDeMagias();
    }
    return;
  }
  if ((t.id === 'cmc' || t.id === 'cmn') && catalogoDeMagias) {
    if (commit) {
      catalogoDeMagias[t.id === 'cmc' ? 'cl' : 'nv'] = t.value;
      desenhaCatalogoDeMagias();
    }
    return;
  }
  if (t.dataset.mcls !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta();
      f.magias[+t.dataset.mcls].cls = t.value;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.lu && subidaDeNivel) {
    const k = t.dataset.lu;
    if (t.hasAttribute('data-r')) {
      if (!commit) return;
      subidaDeNivel[k] = k === 'ci' ? +t.value : t.value;
      if (k === 'ci' || k === 'nc') {
        subidaDeNivel.sk = '';
        subidaDeNivel.roll = null;
      }
      subidaDeNivel.err = '';
      desenhaSubida();
    } else subidaDeNivel[k] = t.value;
    return;
  }
  if (t.dataset.mcc !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta();
      masmorraDe(f).c[t.dataset.mcc] = +t.value;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.mcus !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta();
      masmorraDe(f).usados = +t.value || 0;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.formasel !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta();
      f.formaSel = t.value === '' ? null : +t.value;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.manpre !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta();
      f.man.pre = t.value;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.psifoco !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta();
      f.psi.foco = t.value;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.pool && fichaAberta()) {
    if (!commit) return;
    const f = fichaAberta(),
      mx = +t.dataset.max;
    f.res[t.dataset.pool] = mx - Math.max(0, Math.min(mx, +t.value || 0));
    salvaFicha(f);
    desenhaFicha();
    return;
  }
  if (t.id === 'nota-q') {
    notaBusca = t.value;
    const pos = t.selectionStart;
    desenhaFicha();
    const n = $('#nota-q');
    if (n) {
      n.focus();
      try {
        n.setSelectionRange(pos, pos);
      } catch (e) {}
    }
    return;
  }
  if ((t.dataset.gn !== undefined || t.dataset.nt !== undefined || t.dataset.nx !== undefined) && fichaAberta()) {
    const f = fichaAberta();
    if (t.dataset.gn !== undefined) f.grupos[+t.dataset.gn].n = t.value;
    else {
      const n = f.grupos[+(t.dataset.nt ?? t.dataset.nx)].notas[+t.dataset.i];
      if (t.dataset.nt !== undefined) n.t = t.value;
      else n.x = t.value;
    }
    salvaFicha(f);
    return;
  }
  if (t.dataset.west !== undefined && rascunho) {
    rascunho.estilos = rascunho.estilos || [];
    rascunho.estilos[+t.dataset.west] = t.value;
    if (commit) desenhaAssistente();
    return;
  }
  if (t.dataset.hbt !== undefined && talentoNovo) {
    talentoNovo[t.dataset.hbt] = t.value;
    return;
  }
  if (t.dataset.asi !== undefined && rascunho) {
    const e = rascunho.asis[+t.dataset.asi];
    e[t.dataset.k] = t.value;
    if (t.dataset.k === 'k') e.fa = '';
    if (commit) desenhaAssistente();
    return;
  }
  if (t.dataset.wkg !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta(),
        a = f.armas[+t.dataset.wkg];
      if (a) {
        a.kg = t.value === '' ? '' : Math.max(0, +t.value || 0);
        salvaFicha(f);
        desenhaFicha();
      }
    }
    return;
  }
  if (t.dataset.mcw !== undefined && rascunho) {
    const x = rascunho.mc[+t.dataset.i],
      k = t.dataset.mcw;
    x[k] = k === 'n' ? +t.value : t.value;
    if (k === 'c') x.sk = '';
    if (commit || k !== 'sk') desenhaAssistente();
    return;
  }
  if (t.dataset.tob !== undefined && rascunho) {
    rascunho[t.dataset.slot || 'tob'][t.dataset.tob] = t.value;
    if (commit && t.hasAttribute('data-r')) desenhaAssistente();
    return;
  }
  if (t.dataset.w !== undefined && rascunho) {
    rascunho[t.dataset.w] = t.value;
    if (t.dataset.w === 'nivel') rascunho.ouroExtra = null;
    if (t.dataset.w === 'classe') rascunho.sk = '';
    if (t.dataset.w === 'especie') rascunho.re = [];
    if (commit && t.hasAttribute('data-r')) desenhaAssistente();
    return;
  }
  if (t.dataset.a2 && rascunho && commit) {
    const k = t.dataset.k;
    if (t.dataset.a2 === 'asg') {
      const v = +t.value,
        other = ATRIBUTOS.find(a => a !== k && rascunho.asg[a] === v);
      if (other) rascunho.asg[other] = rascunho.asg[k];
      rascunho.asg[k] = v;
    } else rascunho.man[k] = Math.max(1, Math.min(20, +t.value || 1));
    desenhaAssistente();
    return;
  }
  if (soLeitura && view === 'ficha' && t.closest && t.closest('#v-ficha')) return;
  if (t.dataset.cattr !== undefined && fichaAberta()) {
    if (commit)
      mudaFicha(f => {
        f.castAttr = f.castAttr || {};
        const pad = (CLASSES[t.dataset.cattr] || {}).ca;
        if (t.value === pad) delete f.castAttr[t.dataset.cattr];
        else f.castAttr[t.dataset.cattr] = t.value;
      });
    return;
  }
  if (t.dataset.mab !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta(),
        m = f.magias[+t.dataset.mab];
      if (t.value) m.ab = t.value;
      else delete m.ab;
      salvaFicha(f);
      desenhaFicha();
      infoMagia(+t.dataset.mab);
    }
    return;
  }
  if (fichaAberta() && (t.dataset.redon !== undefined || t.dataset.redm !== undefined || t.dataset.redv !== undefined || t.dataset.redn !== undefined)) {
    if (t.dataset.redn !== undefined && !commit) return;
    mudaFicha(f => {
      f.redD = f.redD || { m: 'pb' };
      if (t.dataset.redon !== undefined) f.redD.on = t.checked;
      if (t.dataset.redm !== undefined) f.redD.m = t.value;
      if (t.dataset.redv !== undefined) f.redD.v = Math.max(0, +t.value || 0);
      if (t.dataset.redn !== undefined) f.redD.n = t.value.trim();
    });
    return;
  }
  if (t.dataset.pvmax !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta(),
        c = calcula(f),
        v = Math.max(1, Math.round(+t.value || 0));
      f.pv.bonus = (+f.pv.bonus || 0) + (v - c.pv);
      const c2 = calcula(f);
      if (f.pv.atual > c2.pv) f.pv.atual = c2.pv;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.sesf !== undefined) {
    if (commit && SESSAO) {
      Promise.resolve(
        SUPABASE.from('sessao_membros')
          .update({ ficha_id: t.value || null, nick: meuApelido() })
          .eq('sessao', SESSAO.id)
          .eq('user_id', usuarioLogado.id)
      ).then(() => puxaMembros());
    }
    return;
  }
  if (t.dataset.defsel && fichaAberta()) {
    if (commit) {
      const f = fichaAberta();
      f[t.dataset.defsel === 'arm' ? 'defArm' : 'defEsc'] = t.value;
      sincronizaDefesa(f);
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.igrp !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta(),
        x = f.itens[+t.dataset.igrp];
      if (t.value === '__novo') {
        desenhaFicha();
        novoGrupoInvocacao('i:' + t.dataset.igrp);
        return;
      }
      if (t.value) x.grupo = t.value;
      else delete x.grupo;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.egrp !== undefined && fichaAberta()) {
    if (commit) {
      const f = fichaAberta(),
        [k, ix] = t.dataset.egrp.split(':'),
        x = (k === 'w' ? f.armas : f.defesa)[+ix];
      if (!x) return;
      if (t.value === '__novo') {
        desenhaFicha();
        novoGrupoInvocacao(t.dataset.egrp);
        return;
      }
      if (t.value) x.grupo = t.value;
      else delete x.grupo;
      salvaFicha(f);
      desenhaFicha();
    }
    return;
  }
  if (t.dataset.f && fichaAberta()) {
    const f = fichaAberta();
    let v = t.value;
    if (t.hasAttribute('data-num')) v = +v || 0;
    if (t.hasAttribute('data-bool')) v = !!v;
    if (t.hasAttribute('data-r') && !commit) return;
    const old = calcula(f).pv;
    setPath(f, t.dataset.f, v);
    if (t.dataset.f === 'bg' && f.sis !== '2014' && v !== 'custom') {
      const i = f.tl.findIndex(x => x.src === 'bg');
      if (i >= 0) tiraTalento(f, i);
      const k = TALENTOS_E_ITENS.BGTAL[v];
      if (k) adicionaTalento(f, k, { src: 'bg' });
    }
    if (t.hasAttribute('data-r')) {
      const nw = calcula(f).pv;
      if (nw > old) f.pv.atual += nw - old;
      salvaFicha(f);
      desenhaFicha();
    } else {
      salvaFicha(f);
      if (t.hasAttribute('data-h') && commit) desenhaFicha();
    }
    return;
  }
  if (t.dataset.cl && fichaAberta() && commit) {
    const f = fichaAberta(),
      i = +t.dataset.i,
      old = calcula(f).pv;
    let v = t.value;
    if (t.dataset.cl === 'n') {
      const others = calcula(f).lvl - f.classes[i].n;
      v = Math.max(1, Math.min(nivelMaximo(f) - others, +v || 1));
    }
    const key = t.dataset.cl,
      x = f.classes[i];
    x[key] = v;
    if (key === 'c') {
      x.sk = '';
      x.sub = '';
      f.hd = {};
    }
    if (key === 'n') {
      f.hd = {};
      if (+x.n < REGRAS_DND.subNv(x.c, f.sis)) {
        x.sk = '';
        x.sub = '';
      }
    }
    if (key === 'sk') x.sub = v === 'custom' ? '' : nomeDaSubclasse(x.c, v, '');
    const nw = calcula(f).pv;
    if (nw > old) f.pv.atual += nw - old;
    salvaFicha(f);
    desenhaFicha();
  }
}
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'it-q') {
    const q = e.target.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''),
      sel = $('#it-k');
    let n = 0,
      first = null;
    sel.querySelectorAll('option').forEach(o => {
      const ok = !q || o.textContent.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q);
      o.hidden = !ok;
      o.disabled = !ok;
      if (ok) {
        n++;
        if (!first) first = o;
      }
    });
    sel.querySelectorAll('optgroup').forEach(g => {
      g.hidden = ![...g.children].some(o => !o.hidden);
    });
    if (first) sel.value = first.value;
    const p = $('#it-n');
    p.hidden = !q;
    p.textContent = n ? n + (n > 1 ? ' itens encontrados' : ' item encontrado') : 'Nenhum item encontrado';
    return;
  }
  campoMudou(e, false);
});
document.addEventListener('change', e => {
  const id = e.target && e.target.id;
  if (id === 'us-m') {
    const v = e.target.value;
    $('#us-vw').hidden = v === 'auto';
    $('#us-vl').textContent = v === 'fixo' ? 'Usos' : 'Somar (opcional)';
    if (v !== 'fixo' && v !== 'auto') $('#us-v').value = 0;
    else if (v === 'fixo' && !(+$('#us-v').value > 0)) $('#us-v').value = 1;
    return;
  }
  if (id === 'ed-us' && caracteristicaEditada && caracteristicaEditada.B) {
    const f = fichaAberta();
    $('#ed-uf').innerHTML = editorUsoHTML(f, e.target.value, edicaoDaCaracteristica(f, caracteristicaEditada.k), caracteristicaEditada.B);
    return;
  }
  if (id === 'ed-g') {
    $('#ed-dw').hidden = !!e.target.value;
    return;
  }
  if (id === 'ed-fu') {
    $('#ed-uf').hidden = !e.target.checked;
    return;
  }
  if (id === 'mu-s') {
    $('#mu-nv').hidden = e.target.value !== 'novo';
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.mplado) {
    const t = MAPA.toks.get(e.target.dataset.mplado);
    if (t) salvaDadosDoToken(t, { lado: e.target.value || undefined });
    return;
  }
  if (e.target && e.target.id === 'tema-anel') {
    mudaFicha(f => {
      f.tema = f.tema || {};
      f.tema.anel = 'custom';
      f.tema.anelHex = e.target.value;
    });
    return;
  }
  if (e.target && e.target.id === 'tema-hex') {
    mudaFicha(f => {
      f.tema = f.tema || {};
      f.tema.cor = 'custom';
      f.tema.hex = e.target.value;
    });
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.tfeimg != null && transformacaoEditada) {
    const fl = e.target.files && e.target.files[0];
    if (fl)
      comprimeImagem(fl, 200, 0.85)
        .then(u => {
          transformacaoEditada.img = u;
          desenhaEditorDeTransformacao();
        })
        .catch(() => {});
    return;
  }
  if (
    e.target &&
    e.target.dataset &&
    (e.target.dataset.ftok != null || e.target.dataset.ftok2 != null || e.target.dataset.ftokm != null || e.target.dataset.ftokc != null)
  ) {
    const t = e.target,
      id = t.dataset.ftok || t.dataset.ftok2 || t.dataset.ftokm || t.dataset.ftokc,
      k = t.dataset.ftok != null ? 'tokImg' : t.dataset.ftok2 != null ? 'tokImg2' : t.dataset.ftokc != null ? 'tokImgCorcel' : 'tokImgMont',
      fl = t.files && t.files[0];
    if (fl)
      comprimeImagem(fl, 200, 0.85)
        .then(u =>
          mudaTokenDaFicha(id, f => {
            f[k] = u;
          })
        )
        .catch(() => mostraRolagem({ label: 'Token', total: '—', det: 'Não foi possível abrir essa imagem.' }));
    t.value = '';
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.ftokpv != null) {
    const [id, k] = e.target.dataset.ftokpv.split('|'),
      fl = e.target.files && e.target.files[0];
    if (fl)
      comprimeImagem(fl, 200, 0.85)
        .then(u =>
          mudaTokenDaFicha(id, f => {
            const x = (f.tokPv || [])[+k];
            if (x) x.img = u;
          })
        )
        .catch(() => {});
    e.target.value = '';
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.ftokpvp != null) {
    const [id, k] = e.target.dataset.ftokpvp.split('|'),
      v = Math.max(1, Math.min(99, +e.target.value || 50));
    /* só grava: a porcentagem não muda a prévia, e redesenhar a janela aqui engolia o toque seguinte (Pronto, moldura, imagem) */
    const f = fichas[id],
      x = f && (f.tokPv || [])[+k];
    if (x) {
      x.pct = v;
      e.target.value = v;
      salvaFicha(f);
    }
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.ftoktam != null) {
    const v = e.target.value;
    mudaTokenDaFicha(e.target.dataset.ftoktam, f => {
      if (v) f.tokTam = +v;
      else delete f.tokTam;
    });
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.ftokcor2 != null) {
    const v = e.target.value;
    mudaTokenDaFicha(e.target.dataset.ftokcor2, f => {
      f.tokAnel = { ...(f.tokAnel || {}), c2: v };
    });
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.ftokcor != null) {
    const v = e.target.value;
    mudaTokenDaFicha(e.target.dataset.ftokcor, f => {
      f.tema = f.tema || {};
      f.tema.anel = 'custom';
      f.tema.anelHex = v;
    });
    return;
  }
  if (e.target && e.target.id === 'fqo') {
    try {
      localStorage.fichaOrd = e.target.value;
    } catch (x) {}
    desenhaListaDeFichas();
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.mcal != null) {
    const at = $('#mc-at').value,
      af = $('#mc-af').value;
    $('#mc-amw').hidden = at !== 'dist';
    $('#mc-asw').hidden = !af;
    $('#mc-aww').hidden = !(af === 'linha' || af === 'muralha');
    $('#mc-asl').textContent = MASMORRA_ALAB[af] || 'Tamanho (m)';
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.agon != null) {
    const k = e.target.dataset.agon,
      v = e.target.value;
    mudaFicha(f => {
      f.agonE = f.agonE || {};
      f.agonE[k] = v;
    });
    return;
  }
  if (e.target && e.target.dataset && e.target.dataset.nimg != null) {
    notaImagemAdiciona(+e.target.dataset.nimg, +e.target.dataset.i, e.target.files);
    e.target.value = '';
    return;
  }
  if (e.target && e.target.id === 'fotoIn') {
    const fl = e.target.files[0];
    if (fl) fotoCarregar(fl);
    return;
  }
  campoMudou(e, true);
});
/* enquadramento do retrato: f.fotoPos={x,y (foco em %),z (zoom 1..3),r (largura/altura da imagem)}; sem ele, centralizado */
let fotoEnquadrada = null,
  arrasteDaFoto = null;
/* sempre números (a ficha pode vir de outra pessoa na mesa) */
function enquadramentoDaFoto(f) {
  const p = f && f.fotoPos;
  if (!p || typeof p !== 'object') return null;
  const n = (v, a, b, d) => {
      v = +v;
      return isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
    },
    q = { x: n(p.x, 0, 100, 50), y: n(p.y, 0, 100, 50), z: n(p.z, 1, 3, 1), r: n(p.r, 0, 20, 0) };
  return q.x !== 50 || q.y !== 50 || q.z > 1 ? q : null;
}
function estiloDaFoto(f, p) {
  p = p || enquadramentoDaFoto(f);
  if (!p) return '';
  return `object-position:${p.x}% ${p.y}%;` + (p.z > 1 ? `transform:scale(${p.z});transform-origin:${p.x}% ${p.y}%;` : '');
}
function fotoAntecedenteEstilo(f) {
  const p = enquadramentoDaFoto(f);
  if (!p) return '';
  return `;background-position:${p.x}% ${p.y}%;background-size:${p.z > 1 && p.r ? (p.r < 1 ? p.z * 100 + '% auto' : 'auto ' + p.z * 100 + '%') : 'cover'}`;
}
/* <img> do retrato; com zoom, uma moldura recorta a imagem ampliada */
function imagemDaFoto(f, st, cls, alt, src) {
  src = src || f.foto;
  st = st || '';
  const p = enquadramentoDaFoto(f),
    c = cls ? ` class="${cls}"` : '';
  if (!p || p.z <= 1) return `<img src="${src}" alt="${alt || ''}"${c} style="${st}${st && !/;$/.test(st) ? ';' : ''}${estiloDaFoto(f, p)}">`;
  return (
    `<span${c} role="img" aria-label="${alt || ''}" style="${st}${st && !/;$/.test(st) ? ';' : ''}display:inline-block;overflow:hidden;box-sizing:content-box">` +
    `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;${estiloDaFoto(f, p)}">` +
    `</span>`
  );
}
function fotoAjudaHTML(f) {
  if (!f.foto || fotoEnquadrada !== f.id) return '';
  const p = enquadramentoDaFoto(f) || { x: 50, y: 50, z: 1 };
  return (
    `<div class="fotoaj"><div class="fotoajq" id="fotoAj" title="Arraste para mover"><img id="fotoAjI" src="${f.foto}" alt="" draggable="false"` +
    ` style="${estiloDaFoto(f, enquadramentoDaFoto(f) || { x: 50, y: 50, z: 1 })}">` +
    `</div><div class="grid" style="gap:8px;flex:1;min-width:160px"><label style="margin:0">Zoom <b id="fotoAjN">${(p.z || 1).toFixed(1)}×</b>` +
    `<input type="range" id="fotoAjZ" min="1" max="3" step="0.05" value="${p.z || 1}" style="width:100%"></label>` +
    `<div class="row" style="gap:8px"><button class="btn ghost sm" data-a="fotoajc">Centralizar</button><button class="btn sm" data-a="fotoaj">Pronto</button>` +
    `</div><p class="mute" style="font-size:13px;margin:0">Arraste a imagem para escolher o que aparece no retrato, na lista e no token.</p>` +
    `</div></div>`
  );
}
function fotoAjudaPos() {
  const f = fichaAberta();
  if (!f) return null;
  const p = (f.fotoPos = Object.assign({ x: 50, y: 50, z: 1 }, f.fotoPos || {})),
    i = $('#fotoAjI');
  if (i && !p.r && i.naturalWidth) p.r = +(i.naturalWidth / i.naturalHeight).toFixed(3);
  return p;
}
function fotoAjudaVer(p) {
  const i = $('#fotoAjI');
  if (i) i.setAttribute('style', estiloDaFoto(null, { x: +p.x, y: +p.y, z: +p.z }));
  const n = $('#fotoAjN');
  if (n) n.textContent = (+p.z).toFixed(1) + '×';
}
function fotoAjudaSalva() {
  const f = fichaAberta();
  if (!f) return;
  arrumaFotoPos(f);
  mudaFicha(() => {});
}
document.addEventListener('pointerdown', e => {
  const q = e.target.closest && e.target.closest('#fotoAj');
  if (!q) return;
  const p = fotoAjudaPos();
  if (!p) return;
  e.preventDefault();
  try {
    q.setPointerCapture(e.pointerId);
  } catch (x) {}
  arrasteDaFoto = { id: e.pointerId, x0: e.clientX, y0: e.clientY, px: p.x, py: p.y, W: q.clientWidth || 180, p };
  q.classList.add('arr');
});
document.addEventListener('pointermove', e => {
  if (!arrasteDaFoto || e.pointerId !== arrasteDaFoto.id) return;
  const d = arrasteDaFoto,
    p = d.p,
    r = p.r || 1,
    z = +p.z || 1,
    W = d.W,
    ox = Math.max(W * 0.25, W * (z * Math.max(r, 1) - 1)),
    oy = Math.max(W * 0.25, W * (z / Math.min(r, 1) - 1)),
    k = v => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
  p.x = k(d.px - ((e.clientX - d.x0) / ox) * 100);
  p.y = k(d.py - ((e.clientY - d.y0) / oy) * 100);
  fotoAjudaVer(p);
});
const fotoAjudaFim = e => {
  if (!arrasteDaFoto || e.pointerId !== arrasteDaFoto.id) return;
  const q = $('#fotoAj');
  if (q) q.classList.remove('arr');
  const mud = arrasteDaFoto.p.x !== arrasteDaFoto.px || arrasteDaFoto.p.y !== arrasteDaFoto.py;
  arrasteDaFoto = null;
  if (mud) fotoAjudaSalva();
};
document.addEventListener('pointerup', fotoAjudaFim);
document.addEventListener('pointercancel', fotoAjudaFim);
document.addEventListener(
  'input',
  e => {
    if (e.target && e.target.id === 'fotoAjZ') {
      e.stopPropagation();
      const p = fotoAjudaPos();
      if (!p) return;
      p.z = Math.min(3, Math.max(1, +e.target.value || 1));
      fotoAjudaVer(p);
    }
  },
  true
);
document.addEventListener(
  'change',
  e => {
    if (e.target && e.target.id === 'fotoAjZ') {
      e.stopPropagation();
      fotoAjudaSalva();
    }
  },
  true
);
function fotoCarregar(fl) {
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const M = 320,
        sc = Math.min(1, M / Math.max(img.width, img.height)),
        cv = document.createElement('canvas');
      cv.width = Math.round(img.width * sc);
      cv.height = Math.round(img.height * sc);
      cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      const url = cv.toDataURL('image/jpeg', 0.82);
      mudaFicha(f => {
        f.foto = url;
        f.fotoPos = { x: 50, y: 50, z: 1, r: +(img.width / img.height).toFixed(3) };
      });
    };
    img.onerror = () => mostraRolagem({ label: 'Foto', total: '—', det: 'Não foi possível abrir essa imagem.' });
    img.src = r.result;
  };
  r.readAsDataURL(fl);
}
