/* ---------- Compartilhar ficha (somente leitura) ---------- */
function linkFicha(f) {
  return location.origin + location.pathname + '#ver/' + SBuser.id + '/' + f.id;
}
function compHTML(f) {
  if (f.id === RO_ID) return '';
  if (!SB || !SBuser)
    return (
      `<div class="card"><h3>Compartilhar ficha</h3><p class="mute" style="margin:0;font-size:14px">${window.NUVEM ? 'Entre na sua conta (botão no topo) para gerar um link de visualização.' : 'Disponível no site com conta (banco de dados conectado).'}</p>` +
      `</div>`
    );
  return (
    `<div class="card"><h3>Compartilhar ficha</h3><p class="mute" style="font-size:14px;margin:0 0 8px">Gera um link para amigos verem esta` +
    ` ficha. Eles podem olhar e rolar dados, mas não editam nada.</p>
 <label class="row" style="gap:8px;cursor:pointer">` +
    (`<input type="checkbox" data-a="compart" ${f.compartilhada ? 'checked' : ''} style="width:20px;min-height:20px"> Permitir visualização` +
      ` por link</label>
 ${f.compartilhada ? `<div class="expr" style="margin-top:8px"><input id="comp-l" readonly value="${esc(linkFicha(f))}" aria-label="Link da ficha">` + (`<button class="btn pri" data-a="compcopia">Copiar</button></div><p class="mute" style="font-size:13px;margin:6px 0 0">Desmarque para` + ` parar de compartilhar: o link deixa de funcionar.</p>`) : ''}</div>`)
  );
}
async function verFicha(u, i) {
  view = 'ficha';
  ['inicio', 'nova', 'ficha', 'oficina', 'tomo', 'sessoes', 'sessao', 'novidades', 'conta'].forEach(v => ($('#v-' + v).hidden = v !== 'ficha'));
  document.body.dataset.view = 'ficha';
  $('#v-ficha').innerHTML = '<div class="info" style="margin-top:20px">Carregando ficha compartilhada…</div>';
  try {
    for (let k = 0; k < 40 && !SB; k++) await new Promise(r => setTimeout(r, 150));
    if (!SB) {
      const N = window.NUVEM;
      if (!N || !N.url) throw new Error('sem banco');
      const lib = window.__supaMock || (await supaLib());
      SB = sbLimpo(
        lib.createClient(
          String(N.url)
            .trim()
            .replace(/\/(rest|auth)\/v1\/?.*$/, '')
            .replace(/\/+$/, ''),
          String(N.chave).trim()
        )
      );
    }
    const r = await SB.rpc('ficha_compartilhada', { p_user: u, p_id: i });
    if (r.error) throw r.error;
    const d = r.data;
    if (!d || !d.compartilhada || d.deleted) throw new Error('nao');
    RO = true;
    RO_INFO = { dono: d.donoNick || '' };
    const f = norm(clone(d));
    f.id = RO_ID;
    fichas[RO_ID] = f;
    cur = RO_ID;
    // mostra a ficha no sistema dela só durante a visita: o sistema de quem visita volta ao sair (act.versair) e nunca é gravado
    if (mundoDe(f) !== modoSis()) {
      RO_INFO.modoAntes = modoSis();
      PF.sis = mundoDe(f);
      document.documentElement.dataset.sis = modoSis();
    }
    document.body.classList.add('ro');
    tab = 'geral';
    renderFicha();
    scrollTo(0, 0);
  } catch (e) {
    $('#v-ficha').innerHTML =
      `<div class="info" style="margin-top:20px">Não foi possível abrir essa ficha. O link pode estar errado ou o dono parou de compartilhar.<br>` +
      `<button class="btn sm" data-a="versair" style="margin-top:8px">Ir para o início</button></div>`;
  }
}
function grupoAuto(x) {
  const d = TL.I[x.k] || {};
  if (d.rar || d.cat === 'Mágico' || (d.pk === 'hb' && d.fx)) return d.uso ? 'Consumíveis' : 'Mágicos';
  if (d.cat === 'Poção' || d.cat === 'Alquímico' || d.uso || /poção|ração|frasco|antitoxina|água benta|óleo/i.test(x.n)) return 'Consumíveis';
  if (/flecha|virote|bala|dardo|adaga|azagaia|machadinha|lança|arma/i.test(x.n)) return 'Armas e munição';
  if (/ferramenta|kit|suprimento|utensílio|instrumento|alaúde|flauta|lira|tambor|jogo|baralho/i.test(x.n)) return 'Ferramentas e kits';
  if (d.cat === 'Equipamento' || /pacote|mochila|corda|tocha|saco|barraca|roupa|robe/i.test(x.n)) return 'Equipamento';
  return 'Outros';
}
function mstDe(f, x, k, c) {
  try {
    if (f.sis === '2014') return null;
    const M = maestDe(f, x.nome, x);
    if (!M) return null;
    const key = Object.keys(PROFS.MPROP).find(q => PROFS.MPROP[q] === M);
    const mod = c.m[k.a] || 0;
    return { k: key, n: M[0], mod, cd: 8 + mod + c.pb, tp: tiposDe(x.tipo)[0] || x.tipo || '' };
  } catch (e) {
    return null;
  }
}
function mstAplica(M, src, alv, H) {
  if (!SES || !M) return;
  const E = { src: src.id, n: 1, anc: 'src' };
  if (M.k === 'raspao') {
    if (M.mod > 0)
      alv
        .filter(t => !H.includes(t.id))
        .forEach(t => {
          danoAplica(t.id, M.mod, M.tp, 'Raspão', false, true);
          sesAvisoTxt('Raspão: ' + nomeVisto(t) + ' sofre ' + M.mod + ' mesmo com o erro.');
        });
    return;
  }
  if (!H.length) return;
  if (M.k === 'derrubar') {
    svPedir({ alvos: H, at: 'con', cd: M.cd, nome: 'Derrubar', cond: ['caido'], src: src.id });
    return;
  }
  if (M.k === 'lentidao') {
    condPede(H, [], 'Lentidão', { ...E, vp: -3, q: 'ini' });
    return;
  }
  if (M.k === 'enfraquecer') {
    condPede(H, [], 'Enfraquecer', { ...E, aa: -1, atk: 2, q: 'ini' });
    return;
  }
  if (M.k === 'afligir') {
    condPede(H, [], 'Afligir', { ...E, vx: 1, uma: 1, q: 'fim' });
    return;
  }
  if (M.k === 'empurrao') {
    const G = H.filter(id => {
      const t = MP.toks.get(id);
      return t && (+t.tam || 1) <= 2;
    });
    if (G.length) condPede(G, [], 'Empurrão', { emp: 1, mt: 3, src: src.id });
    return;
  }
  if (M.k === 'trespassar') sesAvisoTxt('Trespassar: você pode atacar outra criatura a 1,5 m do alvo (sem o modificador no dano, 1×/turno).');
}
function maestDe(f, nome, w) {
  if (w && !profArma(f, null, w)) return null;
  if (feSem(f, '', /^maestria em armas/i)) return null;
  const n =
    w && w.base && PROFS.MAEST[w.base]
      ? w.base
      : Object.keys(PROFS.MAEST)
          .filter(k => new RegExp('^' + k + '(\\b|$)', 'i').test(nome || ''))
          .sort((a, b) => b.length - a.length)[0];
  if (!n) return null;
  const tem = Object.entries(f.esc || {}).some(([g, L]) => /^maest/.test(g) && L.includes('w:' + n));
  return tem ? PROFS.MPROP[PROFS.MAEST[n]] : null;
}
function ferBonus(f, c, k) {
  const d = PROFS.FN[k] || [k, k, 'int'],
    v = f.ferr[k] || 0;
  return c.m[(f.ferA || {})[k] || d[2]] + (v ? (v === 2 || ferExpAuto(f) ? 2 : 1) * c.pb : 0);
}

/* ---------- Treinamento com armas e armaduras ---------- */
// armas: s=simples, m=marciais, fl=marciais com Acuidade ou Leve, L=marciais Leves, ou nomes; armaduras: l, m(média), p, e(escudo)
const TREINO = {
  2024: {
    base: {
      barbaro: ['s,m', 'l,m,e'],
      bardo: ['s', 'l'],
      bruxo: ['s', 'l'],
      clerigo: ['s', 'l,m,e'],
      druida: ['s', 'l,e'],
      feiticeiro: ['s', ''],
      guerreiro: ['s,m', 'l,m,p,e'],
      ladino: ['s,fl', 'l'],
      mago: ['s', ''],
      monge: ['s,L', ''],
      paladino: ['s,m', 'l,m,p,e'],
      patrulheiro: ['s,m', 'l,m,e'],
      artifice: ['s', 'l,m,e']
    },
    multi: {
      barbaro: ['m', 'e'],
      bardo: ['', 'l'],
      bruxo: ['', 'l'],
      clerigo: ['', 'l,m,e'],
      druida: ['', 'l,e'],
      feiticeiro: ['', ''],
      guerreiro: ['m', 'l,m,e'],
      ladino: ['', 'l'],
      mago: ['', ''],
      monge: ['', ''],
      paladino: ['m', 'l,m,e'],
      patrulheiro: ['m', 'l,m,e'],
      artifice: ['', 'l,m,e']
    },
    sub: {
      bardo: { bravura: ['m', 'm,e'] },
      bruxo: { laminamaldita: ['m', 'm,e'] },
      mago: { cantante: ['', 'l'] },
      artifice: { armeiro: ['', 'p'], ferreiro: ['m', ''] },
      clerigo: { forja: ['', 'p'], ordem: ['', 'p'], crepusculo: ['m', 'p'], tempestade: ['m', 'p'] }
    }
  },
  2014: {
    base: {
      barbaro: ['s,m', 'l,m,e'],
      bardo: ['s,Besta de mão,Espada longa,Rapieira,Espada curta', 'l'],
      bruxo: ['s', 'l'],
      clerigo: ['s', 'l,m,e'],
      druida: ['Clava,Adaga,Dardo,Azagaia,Maça,Bordão,Cimitarra,Foice curta,Funda,Lança', 'l,m,e'],
      feiticeiro: ['Adaga,Dardo,Funda,Bordão,Besta leve', ''],
      guerreiro: ['s,m', 'l,m,p,e'],
      ladino: ['s,Besta de mão,Espada longa,Rapieira,Espada curta', 'l'],
      mago: ['Adaga,Dardo,Funda,Bordão,Besta leve', ''],
      monge: ['s,Espada curta', ''],
      paladino: ['s,m', 'l,m,p,e'],
      patrulheiro: ['s,m', 'l,m,e'],
      artifice: ['s', 'l,m,e']
    },
    multi: {
      barbaro: ['s,m', 'e'],
      bardo: ['', 'l'],
      bruxo: ['s', 'l'],
      clerigo: ['', 'l,m,e'],
      druida: ['', 'l,m,e'],
      feiticeiro: ['', ''],
      guerreiro: ['s,m', 'l,m,e'],
      ladino: ['', 'l'],
      mago: ['', ''],
      monge: ['s,Espada curta', ''],
      paladino: ['s,m', 'l,m,e'],
      patrulheiro: ['s,m', 'l,m,e'],
      artifice: ['', 'l,m,e']
    },
    sub: {
      bardo: { bravura: ['m', 'm,e'], espadas: ['Cimitarra', 'm'] },
      bruxo: { laminamaldita: ['m', 'm,e'] },
      mago: { cantante: ['', 'l'] },
      artifice: { armeiro: ['', 'p'], ferreiro: ['m', ''] },
      clerigo: { vida: ['', 'p'], natureza: ['', 'p'], tempestade: ['m', 'p'], guerra: ['m', 'p'], forja: ['', 'p'], ordem: ['', 'p'], crepusculo: ['m', 'p'] }
    },
    esp: {
      anao_colina: ['Machado de batalha,Machadinha,Martelo leve,Martelo de guerra', ''],
      anao_montanha: ['Machado de batalha,Machadinha,Martelo leve,Martelo de guerra', 'l,m'],
      elfo_alto: ['Espada longa,Espada curta,Arco curto,Arco longo', ''],
      elfo_floresta: ['Espada longa,Espada curta,Arco curto,Arco longo', ''],
      elfo_drow: ['Rapieira,Espada curta,Besta de mão', '']
    }
  }
};
const TR_FEAT = { leve: ['', 'l,e'], moderado: ['', 'm,e'], blindado: ['', 'p'], marciais: ['m', ''] };
const W_LEVE = ['Adaga', 'Foice curta', 'Machadinha', 'Martelo leve', 'Clava', 'Cimitarra', 'Espada curta', 'Besta de mão'],
  W_ACUI = ['Adaga', 'Dardo', 'Chicote', 'Cimitarra', 'Espada curta', 'Rapieira'];
const ARMCAT = { l: 'leve', m: 'média', p: 'pesada' };
const ARM_FOR = { malha: 13, talas: 15, placas: 15 },
  ARM_FURT = ['acolchoada', 'brunea', 'meia', 'aneis', 'malha', 'talas', 'placas'];
function avisoArm(f, c) {
  const v14 = f.sis === '2014',
    L = [],
    ar = ARM[f.armadura] || ARM.nenhuma;
  if (c.trArm)
    L.push([
      1,
      `Sem treino em armadura ${ARMCAT[ar[2]]}: desvantagem em testes de atributo, salvaguardas e ataques de Força e Destreza, e você não pode` +
        ` conjurar magias. As rolagens já aplicam a desvantagem.`
    ]);
  if (c.trEsc)
    L.push([
      1,
      v14 ? 'Sem proficiência com escudo: você sofre as mesmas penalidades de armadura sem proficiência.' : 'Sem treino com escudo: ele não soma à sua CA.'
    ]);
  if (c.forBaixa) L.push([1, `Força abaixo de ${c.forReq} para esta armadura: −3 m de deslocamento.`]);
  if (c.furtDes) L.push([0, 'Esta armadura dá desvantagem em Furtividade (já aplicada na rolagem).']);
  return L.map(
    ([w, t]) => `<p style="margin:8px 0 0;font-size:13px;${w ? 'color:var(--acc)' : ''}" class="${w ? '' : 'mute'}">${w ? '⚠ ' : ''}${esc(t)}</p>`
  ).join('');
}
function treinoHTML(f, c) {
  const A = treinoDe({ ...f, treinoX: {} }),
    X = f.treinoX || {},
    T = c.tr;
  const item = (k, n, auto) =>
    auto
      ? `<span class="chip on" style="cursor:default">✓ ${n}</span>`
      : X[k]
        ? `<button class="chip on" data-a="trtog" data-v="${k}" title="Marcado por você. Toque para remover.">✓ ${n} ✕</button>`
        : `<button class="chip" data-a="trtog" data-v="${k}" title="Marcar à mão">+ ${n}</button>`;
  const esp =
    [...A.armas].map(n => `<span class="chip on" style="cursor:default">✓ ${esc(n)}</span>`).join('') +
    (X.armas || [])
      .filter(n => !A.armas.has(n))
      .map(n => `<button class="chip on" data-a="trarmrm" data-v="${esc(n)}" title="Toque para remover">✓ ${esc(n)} ✕</button>`)
      .join('');
  const opc = WP.map(w => w[0]).filter(n => !T.armas.has(n));
  return (
    `<div class="card"><h3>Treinamento com armas e armaduras</h3><p class="mute dica" style="font-size:13px;margin:0 0 8px">Calculado pelas` +
    ` suas classes, subclasse, escolhas, espécie e talentos. Marque à mão o que vier de outra fonte.</p>
 <div class="chips">${item('s', 'Armas simples', A.s)}${item('m', 'Armas marciais', A.m)}${A.fl && !A.m && !X.m ? '<span class="chip on" style="cursor:default">✓ Marciais com Acuidade ou Leve</span>' : ''}${A.L && !A.m && !X.m ? '<span class="chip on" style="cursor:default">✓ Marciais Leves</span>' : ''}${esp}</div>
` +
    ` <div class="chips" style="margin-top:6px">${item('l', 'Armadura leve', A.l)}${item('md', 'Armadura média', A.md)}${item('p', 'Armadura pesada', A.p)}${item('e', 'Escudo', A.e)}</div>
` +
    ` ${opc.length ? `<div class="expr" style="margin-top:8px"><select id="tr-arma" aria-label="Arma específica">${opc.map(n => `<option>${esc(n)}</option>`).join('')}</select>` + `<button class="btn sm" data-a="trarmadd">+ Arma específica</button></div>` : ''}
` +
    ` <details style="margin-top:8px">` +
    `<summary class="mute" style="font-size:13px;cursor:pointer">De onde vem cada treinamento</summary><ul style="margin:6px 0 0;padding-left:18px;font-size:13px">${T.fontes.map(([fo, l]) => `<li><b>${esc(fo)}:</b> ${esc(l.join(', '))}</li>`).join('') || '<li>Nenhum</li>'}</ul>${T.auto ? '' : '<p class="mute" style="font-size:13px;margin:6px 0 0">Sua classe principal não tem ' + 'esses dados aqui, então as penalidades não são aplicadas sozinhas. Marque à mão o ' + 'que ela concede.</p>'}</details>` +
    `</div>`
  );
}
function treinoDe(f) {
  const v = f.sis === '2014' ? '2014' : '2024',
    T = TREINO[v],
    o = { s: false, m: false, fl: false, L: false, armas: new Set(), l: false, md: false, p: false, e: false, fontes: [], auto: true };
  const dar = (par, fonte) => {
    if (!par) return;
    const [w, a] = par;
    let deu = [];
    (w || '')
      .split(',')
      .map(x => x.trim())
      .filter(Boolean)
      .forEach(x => {
        if (x === 's') {
          o.s = true;
          deu.push('armas simples');
        } else if (x === 'm') {
          o.m = true;
          deu.push('armas marciais');
        } else if (x === 'fl') {
          o.fl = true;
          deu.push('marciais com Acuidade ou Leve');
        } else if (x === 'L') {
          o.L = true;
          deu.push('marciais Leves');
        } else {
          o.armas.add(x);
          deu.push(x);
        }
      });
    (a || '')
      .split(',')
      .map(x => x.trim())
      .filter(Boolean)
      .forEach(x => {
        if (x === 'l') {
          o.l = true;
          deu.push('armadura leve');
        } else if (x === 'm') {
          o.md = true;
          deu.push('armadura média');
        } else if (x === 'p') {
          o.p = true;
          deu.push('armadura pesada');
        } else if (x === 'e') {
          o.e = true;
          deu.push('escudo');
        }
      });
    if (deu.length) o.fontes.push([fonte, deu]);
  };
  (f.classes || []).forEach((cl, i) => {
    const k = cl.c,
      tab = i === 0 ? T.base : T.multi;
    if (!(k in T.base)) {
      if (i === 0) o.auto = false;
      return;
    }
    dar(tab[k], (CL[k] || { n: k }).n + (i === 0 ? '' : ' (multiclasse)'));
    const sb = T.sub[k] && cl.sk && T.sub[k][cl.sk];
    if (sb) {
      const S = (R.SUB[k] || {})[cl.sk];
      dar(sb, S ? S.n : cl.sk);
    }
  });
  if (T.esp && T.esp[f.especie]) dar(T.esp[f.especie], 'Espécie');
  const E = f.esc || {};
  if ((E.ordemD || []).includes('protetor')) dar(['m', 'p'], 'Ordem Divina: Protetor');
  if ((E.ordemP || []).includes('guardiao')) dar(['m', 'm'], 'Ordem Primal: Guardião');
  (f.tl || []).forEach(t => {
    if (TR_FEAT[t.k]) dar(TR_FEAT[t.k], (TL.T[t.k] || { n: t.k }).n);
  });
  const X = f.treinoX || {};
  const xw = [X.s && 's', X.m && 'm', ...(X.armas || [])].filter(Boolean).join(','),
    xa = [X.l && 'l', X.md && 'm', X.p && 'p', X.e && 'e'].filter(Boolean).join(',');
  if (xw || xa) dar([xw, xa], 'Marcado por você');
  return o;
}
function baseArma(nome) {
  if (nome && typeof nome === 'object') {
    if (nome.base) return nome.base;
    nome = nome.nome;
  }
  return (
    Object.keys(PROFS.MAEST)
      .filter(k => new RegExp('^' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\b|$)', 'i').test(String(nome || '').trim()))
      .sort((a, b) => b.length - a.length)[0] || null
  );
}
function profArma(f, c, w) {
  if (w.profMan !== undefined && w.profMan !== '') return !!w.profMan;
  if (w.profMan === undefined && w.prof === false) return false;
  const T = (c && c.tr) || treinoDe(f),
    b = baseArma(w);
  if (!b) return true;
  if (T.armas.has(b)) return true;
  const simples = PROFS.SIMPLES
    ? PROFS.SIMPLES.includes(b)
    : [
        'Adaga',
        'Azagaia',
        'Bordão',
        'Clava',
        'Clava grande',
        'Foice curta',
        'Lança',
        'Maça',
        'Machadinha',
        'Martelo leve',
        'Dardo',
        'Besta leve',
        'Arco curto',
        'Funda'
      ].includes(b);
  if (simples) return T.s;
  if (T.m) return true;
  if (T.fl && (W_LEVE.includes(b) || W_ACUI.includes(b))) return true;
  if (T.L && W_LEVE.includes(b)) return true;
  return false;
}

/* ---------- Oportunidades de dano ----------
   Ao acertar com o combate automático, confere na ficha, no mapa e no turno o que pode entrar no dano e pergunta antes de rolar.
   Cada recurso tem um modo por ficha, em f.sit: '' pergunta, 's' usa sempre que valer, 'n' nunca. */
const SIT = {
  furtivo: { t: 1 },
  fanatico: { t: 1, furia: 1 },
  frenesi: { t: 1, furia: 1, van: 1 },
  golpecl: { t: 1 },
  primal: { t: 1 },
  colosso: { t: 1, ferido: 1 },
  terrivel: { t: 1 },
  temiveis: { t: 1 },
  maodano: { t: 1 },
  planar: { t: 1 },
  presa: { t: 1 },
  smite: {},
  manobra: {},
  psiq: {},
  floreio: {},
  sobren: { t: 1 }
};
const sitLig = t => !!t && cbOn('sit') && iniLigada();
const sitTurno = () => {
  const I = iniObj();
  return I && I.dados && I.dados.on ? (I.dados.cid || 'x') + '|' + I.dados.vez + '|' + (I.dados.r || 1) : '';
};
const sitUsou = (t, id) => {
  const k = sitTurno(),
    e = ecoK(t) ? ecoDe(t).us : null;
  return !!k && ((e || {})[id] === k || (CB.us || {})[id] === k);
};
function sitMarca(t, id) {
  const k = sitTurno();
  CB.us = { ...(CB.us || {}), [id]: k };
  if (ecoK(t)) ecoSet(t, { us: { ...(ecoDe(t).us || {}), [id]: k } });
}
const sitModo = (f, id) => (f.sit || {})[id] || (id !== 'smite' && SIT[id] && (f.dmgX || {})[id] ? 's' : '');
/* aliado em pé a 1,5 m do alvo, que não seja o atacante */
const sitAliado = (src, alvo) =>
  [...MP.toks.values()].find(
    t =>
      t.id !== src.id &&
      t.id !== alvo.id &&
      opostos(t, alvo) &&
      !opostos(t, src) &&
      ladoDe(t) !== 'neu' &&
      tokQuad(t, alvo) <= 1 &&
      !incapDe(t) &&
      tokDePe(t) &&
      planoDe(t) === planoDe(alvo) &&
      !(mpInfo(t).pv && mpInfo(t).pv[0] <= 0)
  ) || null;
function sitOpcoes(f, w, src, alvos, van) {
  const c = calc(f),
    k = atkOf(f, w, c),
    W = wInfo(w, k),
    v14 = f.sis === '2014',
    O = [],
    lad = nvCl(f, 'ladino'),
    sl = slotsLivres(f, c);
  for (const d of DMGX(f, c)) {
    const r = SIT[d.id];
    if (!r || sitModo(f, d.id) === 'n' || (d.w && !d.w(W))) continue;
    if ((r.t || (d.id === 'smite' && !v14)) && sitUsou(src, d.id)) continue;
    if (r.furia && !(f.dmgX || {}).furia) continue;
    let mot = '',
      ids;
    if (d.id === 'furtivo') {
      ids = [];
      for (const id of alvos) {
        const t = MP.toks.get(id),
          m = van(id);
        if (!t || m < 0) continue;
        if (m > 0) {
          mot = mot || 'ataque com vantagem';
          ids.push(id);
          continue;
        }
        const al = sitAliado(src, t);
        if (al) {
          mot = mot || nomeVisto(al) + ' está colado no alvo';
          ids.push(id);
          continue;
        }
        if (
          lad >= 3 &&
          /espadachim$/.test(skDe(f, 'ladino')) &&
          tokQuad(src, t) <= 1 &&
          ![...MP.toks.values()].some(x => x.id !== src.id && x.id !== t.id && tokQuad(x, src) <= 1 && tokDePe(x))
        ) {
          mot = mot || 'duelo: ninguém mais perto de você';
          ids.push(id);
        }
      }
      if (!ids.length) continue;
    }
    if (r.van) {
      if (!alvos.some(id => van(id) > 0)) continue;
      mot = 'ataque com vantagem, em fúria';
    } else if (r.furia) mot = 'em fúria';
    if (r.ferido) {
      ids = alvos.filter(id => {
        const i = mpInfo(MP.toks.get(id) || {});
        return i.pv && i.pv[1] > 0 && i.pv[0] < i.pv[1];
      });
      if (!ids.length) continue;
      mot = 'o alvo já está ferido';
    }
    const o = { id: d.id, n: d.n, tp: tiposDe(d.tp || d.q)[0] || '', mot: mot || (r.t ? 'uma vez por turno' : ''), livre: !!r.t && !d.gasta && !d.slot };
    if (d.slot) {
      const gr = d.id === 'smite' && !v14 ? resLivre(f, c, 'destgr') : 0;
      if ((!sl.length && !gr) || (f.dmgX || {})[d.id]) continue;
      if (!v14 && !iniVezTok(src)) continue;
      if (!v14 && ecoLig(src) && ecoDe(src).bo) continue;
      o.op = [
        ...(gr ? [{ v: 'g', n: 'Grátis', e: d.e(1) }] : []),
        ...sl.map(l => {
          const L = String(l)[0] === 'p' ? +String(l).slice(1) : l;
          return { v: String(l), n: (String(l)[0] === 'p' ? 'Pacto ' : '') + L + 'º', e: d.e(L) };
        })
      ];
      o.mot = v14 ? 'gasta um espaço de magia' : gr ? 'grátis 1×/descanso longo, ou um espaço; gasta a ação bônus' : 'gasta um espaço e a ação bônus';
    } else {
      o.e = d.e;
      if (d.gasta) {
        const R_ =
          d.gasta === 'pacto'
            ? { n: 'espaço de pacto', q: c.pact ? c.pact.q - (+f.pactUsed || 0) : 0 }
            : (x => (x ? { n: x.n, q: x.max - (+(f.res || {})[d.gasta] || 0) } : { q: 0 }))(allRes(f, c).find(x => x.id === d.gasta));
        if (R_.q <= 0) continue;
        o.gasta = d.gasta;
        o.mot = 'restam ' + R_.q + ' de ' + R_.n;
      }
    }
    if (d.id === 'furtivo' && !v14 && lad >= 5) {
      const cd = 8 + c.pb + c.m.des;
      o.gol = SIT_GOLPES.filter(g => lad >= g.nv && (!g.sk || skDe(f, 'ladino') === g.sk)).map(g => g.k);
      o.gmax = lad >= 11 ? 2 : 1;
      o.cd = cd;
      o.dados = Math.ceil(lad / 2);
    }
    if (d.medico) o.medico = 1;
    if (d.efx && EFEITOS_EXTRAS[d.efx]) {
      o.efx = d.efx;
      o.cdx = 8 + c.pb + c.m.sab;
    }
    if (d.id === 'manobra') {
      const mk = (f.esc || {}).manobras || [];
      o.mn = MAN_SV.filter(x => mk.includes(x.k)).map(x => x.k);
      o.cdm = 8 + c.pb + Math.max(c.m.for, c.m.des);
    }
    o.modo = sitModo(f, d.id);
    O.push(o);
  }
  // Destruições em magia (Colérica, Cegante...): 40-ficha/165-destruicoes
  O.push(...destruicoesNoAcerto(f, c, W, src, sl));
  // talentos de 2024 que mexem no golpe (Atacante Selvagem, Esmagador...): 40-ficha/065-talentos-de-golpe
  O.push(...talentosDeGolpe(f, w, src));
  return O;
}
/* manobras do Mestre de Batalha que pedem salvaguarda (escolhidas em f.esc.manobras): CD 8 + bônus de proficiência + FOR ou DES */
const MAN_SV = [
  { k: 'derrubar', n: 'Derrubar', at: 'for', cond: ['caido'], tam: 2, t: 'FOR ou cai (Grande ou menor)' },
  { k: 'empurrar', n: 'Empurrão', at: 'for', tam: 2, push: 1, t: 'FOR ou é empurrado 4,5 m (Grande ou menor)' },
  {
    k: 'ameacar',
    n: 'Ameaçador',
    at: 'sab',
    cond: ['amedrontado'],
    ef: { n: 1, q: 'fim', anc: 'src' },
    t: 'SAB ou amedrontado até o fim do seu próximo turno'
  },
  {
    k: 'provocar',
    n: 'Provocante',
    at: 'sab',
    cond: [],
    ef: { due: 1, n: 1, q: 'fim', anc: 'src' },
    t: 'SAB ou desvantagem para atacar quem não seja você até o fim do seu próximo turno'
  },
  { k: 'desarme', n: 'Desarmante', at: 'for', t: 'FOR ou larga aos pés um item à sua escolha' }
];
/* Golpe Astuto (2024): dados do Ataque Furtivo trocados por efeitos */
const SIT_GOLPES = [
  { k: 'veneno', n: 'Envenenar', d: 1, nv: 5, at: 'con', cond: ['envenenado'], min: 1, t: 'CON ou envenenado por 1 minuto; precisa do kit de venenos' },
  { k: 'derruba', n: 'Derrubar', d: 1, nv: 5, at: 'des', cond: ['caido'], t: 'DES ou cai, se for Grande ou menor' },
  { k: 'recua', n: 'Recuar', d: 1, nv: 5, t: 'anda metade do deslocamento sem provocar ataques' },
  { k: 'aturde', n: 'Aturdir', d: 2, nv: 14, at: 'con', cond: [], t: 'CON ou, no próximo turno, só se move, age ou usa ação bônus' },
  { k: 'cega', n: 'Obscurecer', d: 3, nv: 14, at: 'des', cond: ['cego'], t: 'DES ou cego até o fim do próximo turno dele' },
  { k: 'nocaute', n: 'Nocautear', d: 6, nv: 14, at: 'con', cond: ['inconsciente'], min: 1, t: 'CON ou inconsciente por 1 minuto, até sofrer dano' },
  {
    k: 'provoca',
    n: 'Provocar',
    d: 1,
    nv: 9,
    sk: 'ww24_espadachim',
    at: 'sab',
    cond: [],
    due: 1,
    t: 'SAB ou tem desvantagem para atacar outros até o fim do próximo turno dele'
  },
  {
    k: 'deslumbra',
    n: 'Deslumbrar',
    d: 3,
    nv: 9,
    sk: 'ww24_espadachim',
    t: 'criaturas à sua escolha a até 9 m fazem SAB ou ficam enfeitiçadas até o fim do seu ' + 'próximo turno. Marque os alvos e use Pedir salvaguarda'
  },
  {
    k: 'revigora',
    n: 'Revigorar',
    d: 2,
    nv: 13,
    sk: 'ww24_espadachim',
    t: 'alguém visível a 9 m soma 1d6 aos ataques e salvaguardas até o fim do próximo turno'
  },
  { k: 'apara', n: 'Postura de Aparo', d: 2, nv: 13, sk: 'ww24_espadachim', ca: 1, t: 'soma 1d6 à sua CA até o começo do seu próximo turno' }
];
const sitTx = (o, q) =>
  o.op
    ? (o.op.find(x => x.v === q.v) || o.op[0]).e
    : o.id === 'furtivo' && o.dados
      ? Math.max(0, o.dados - (q.g || []).reduce((a, k) => a + SIT_GOLPES.find(x => x.k === k).d, 0)) + 'd6'
      : o.e;
function sitAbre(p) {
  const q = {};
  p.sit.forEach(o => {
    q[o.id] = { on: o.modo === 's' || (o.livre && !o.modo), v: o.op ? o.op[0].v : '', g: [] };
  });
  if (!p.sit.some(o => !o.modo)) {
    sitAplica(p, q);
    return;
  }
  CB.sit = { p, q };
  sitDesenha();
}
/* efeitos à escolha que vêm junto com um dado extra (hoje: Rajada do Perseguidor do Vigia Sombrio de 2024, no Golpe Terrível) */
const EFEITOS_EXTRAS = {
  rajada: [
    { k: 'subito', n: 'Golpe Súbito', t: 'outro ataque com a mesma arma contra alguém a até 1,5 m do alvo' },
    { k: 'medo', n: 'Medo em Massa', t: 'o alvo e quem estiver a até 3 m dele fazem SAB ou ficam amedrontados até o começo do seu próximo turno' }
  ]
};
function efeitoExtraHTML(o, q) {
  const L = EFEITOS_EXTRAS[o.efx],
    ativo = L.find(x => x.k === q.efx);
  return `<div class="sitg"><small>Efeito junto (escolha um, CD ${o.cdx})</small><div class="chips">${L.map(
    x => `<button class="chip${q.efx === x.k ? ' on' : ''}" data-a="sitefx" data-v="${o.id}" data-k="${x.k}" title="${esc(x.t)}">${esc(x.n)}</button>`
  ).join('')}</div>${ativo ? `<small class="mute">${esc(ativo.t)}</small>` : ''}</div>`;
}
function efeitoExtraAplica(o, k, src, alvos) {
  if (k === 'subito') {
    sesAvisoTxt('⚔ Golpe Súbito: faça outro ataque com a mesma arma contra uma criatura a até 1,5 m do alvo.');
    return;
  }
  if (k === 'medo') {
    const perto = new Set(alvos);
    alvos.forEach(id => {
      const alvo = MP.toks.get(id);
      if (!alvo) return;
      MP.toks.forEach(t => {
        if (t.id !== src.id && !t.dados?.morto && tokMetros(alvo, t) <= 3.01) perto.add(t.id);
      });
    });
    setTimeout(
      () =>
        svPedir({
          alvos: [...perto],
          at: 'sab',
          cd: o.cdx,
          nome: 'Medo em Massa',
          cond: ['amedrontado'],
          src: src.id,
          ef: { src: src.id, n: 1, q: 'ini', anc: 'src' }
        }),
      500
    );
  }
}
function sitDesenha() {
  const S = CB.sit;
  if (!S) return;
  const tt = $('#toast');
  if (tt) tt.classList.remove('show');
  const al = S.p.alvos.map(id => nomeVisto(MP.toks.get(id))).join(', ');
  modal(
    `<h3>🎯 O que entra no dano?</h3><p class="mute" style="margin:0 0 10px">Você acertou <b>${esc(al)}</b>${S.p.crit ? ' com um <b style="color:var(--gold)">crítico</b>: os dados extras também dobram' : ''}.</p>` +
      (`<div class="sitl">${S.p.sit
        .map(o => {
          const q = S.q[o.id];
          return (
            `<div class="sito${q.on ? ' on' : ''}"><button class="sitb" data-a="sitliga" data-v="${o.id}" aria-pressed="${q.on}">` +
            `<i class="sitc">${q.on ? '✓' : ''}</i><span><b>${esc(o.n)}</b><small>${esc(o.mot)}</small></span><em>+${esc(sitTx(o, q))}</em>` +
            (`</button>${q.on && o.op && o.op.length > 1 ? `<div class="chips">${o.op.map(x => `<button class="chip${q.v === x.v ? ' on' : ''}" data-a="sitesp" data-v="${o.id}" data-k="${x.v}">${esc(x.n)} · ${x.e}</button>`).join('')}</div>` : ''}${
              q.on && o.mn && o.mn.length
                ? `<div class="sitg"><small>Manobra junto com o dado (CD ${o.cdm}, opcional)</small><div class="chips">${o.mn
                    .map(k => {
                      const M = MAN_SV.find(x => x.k === k);
                      return `<button class="chip${q.mn === k ? ' on' : ''}" data-a="sitman" data-k="${k}" title="${esc(M.t)}">${esc(M.n)}</button>`;
                    })
                    .join('')}</div>${q.mn ? `<small class="mute">${esc(MAN_SV.find(x => x.k === q.mn).t)}</small>` : ''}</div>`
                : ''
            }${q.on && o.efx ? efeitoExtraHTML(o, q) : ''}${
              q.on && o.gol && o.gol.length
                ? `<div class="sitg"><small>Golpe Astuto: troque dados por ${o.gmax > 1 ? 'até 2 efeitos' : 'um efeito'}</small>` +
                  `<div class="chips">${o.gol
                    .map(k => {
                      const g = SIT_GOLPES.find(x => x.k === k),
                        on = q.g.includes(k),
                        usado = q.g.reduce((a, z) => a + SIT_GOLPES.find(x => x.k === z).d, 0);
                      return `<button class="chip${on ? ' on' : ''}" data-a="sitgol" data-k="${k}" title="${esc(g.t)}"${!on && ((q.g.length >= o.gmax && o.gmax > 1) || (usado + g.d > o.dados && o.gmax > 1) || g.d > o.dados) ? ' disabled' : ''}>${esc(g.n)} −${g.d}d6</button>`;
                    })
                    .join(
                      ''
                    )}</div>${q.g.map(k => `<small>${esc(SIT_GOLPES.find(x => x.k === k).n)}: ${esc(SIT_GOLPES.find(x => x.k === k).t)} (CD ${o.cd})</small>`).join('')}</div>`
                : ''
            }<label` +
              ` class="sitm">Da próxima vez <select data-sitm="${o.id}">${sitSel(o.modo)}</select>`) +
            `</label></div>`
          );
        })
        .join('')}</div>
` +
        ` <div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">`) +
      `<button class="btn" data-a="sitvai" data-v="0">Só o dano normal</button><button class="btn pri" data-a="sitvai" data-v="1">Rolar dano</button>` +
      `</div>`
  );
}
const sitSel = m =>
  [
    ['', 'perguntar'],
    ['s', 'usar sempre que valer'],
    ['n', 'não usar nem perguntar']
  ]
    .map(([k, n]) => `<option value="${k}"${(m || '') === k ? ' selected' : ''}>${n}</option>`)
    .join('');
function sitAplica(p, q) {
  const src = MP.toks.get(p.sitSrc),
    L = p.sit.filter(o => q[o.id] && q[o.id].on),
    f = F();
  p.sitOk = 1;
  const g = [...(p.gasta || [])],
    ex = [],
    nm = [];
  L.forEach(o => {
    const z = q[o.id],
      e = TALENTOS_DE_GOLPE.some(x => x.id === o.id) ? talentoDeGolpeAplica(p, o, src) : sitTx(o, z);
    if (e && !/^0d/.test(e)) {
      ex.push(e);
      p.partes = [...(p.partes || partesDe(p.expr, p.tipo)), [e, o.tp || ((p.partes || [])[0] || [])[1] || p.tipo || '']];
    }
    nm.push(o.n);
    if (o.op && z.v !== 'j') g.push(z.v === 'g' ? { res: 'destgr' } : z.v[0] === 'p' ? { pacto: 1 } : { slot: +z.v });
    else if (o.gasta) g.push(o.gasta === 'pacto' ? { pacto: 1 } : { res: o.gasta });
    if (/^dm_/.test(o.id)) destruicaoAplica(o, z, src, p.alvos);
    if (src && SIT[o.id] && (SIT[o.id].t || o.id === 'smite')) {
      sitMarca(src, o.id);
      if (o.id === 'smite' && f && f.sis !== '2014' && ecoK(src)) ecoSet(src, { bo: 1 });
    }
    if (o.efx && z.efx && src) efeitoExtraAplica(o, z.efx, src, p.alvos.slice());
    if (o.id === 'maodano' && o.medico && src && p.alvos.length)
      condPede(p.alvos.slice(), ['envenenado'], 'Toque do Médico', { src: src.id, n: 1, q: 'fim', anc: 'src' });
    if (o.id === 'manobra' && z.mn) {
      const M = MAN_SV.find(x => x.k === z.mn),
        gr = p.alvos.filter(id => {
          const t = MP.toks.get(id);
          return M.tam && t && (+t.tam || 1) > M.tam;
        });
      if (gr.length) sesAvisoTxt('Manobra ' + M.n + ': só funciona em criaturas Grandes ou menores.');
      const al = p.alvos.filter(id => !gr.includes(id));
      if (al.length)
        setTimeout(() => {
          svPedir({
            alvos: al,
            at: M.at,
            cd: o.cdm,
            nome: 'Manobra: ' + M.n,
            cond: M.cond || (M.push ? [] : null),
            src: src ? src.id : undefined,
            // Empurrão: quem falhar é empurrado 4,5 m sozinho (empurra, 20-mesa/060)
            ef: M.push ? { src: src ? src.id : null, emp: 1, mt: 4.5 } : M.ef ? { src: src ? src.id : null, ...M.ef } : null
          });
          if (M.k === 'desarme') sesAvisoTxt('Desarmante: quem falhar larga aos pés um item que você escolher.');
        }, 500);
    }
    if (o.id === 'furtivo')
      (z.g || []).forEach((k, i) => {
        const G = SIT_GOLPES.find(x => x.k === k);
        if (G.k === 'recua') {
          if (src && ecoK(src)) ecoSet(src, { des: 1 });
          sesAvisoTxt('💨 Recuar: ande metade do deslocamento sem provocar ataques de oportunidade.');
          return;
        }
        if (G.ca && src) {
          const v = rnd(6);
          condPede([src.id], [], 'Postura de Aparo', { src: src.id, ca: v, n: 1, q: 'ini', anc: 'alvo' });
          sesAvisoTxt('🛡 Postura de Aparo: +' + v + ' na CA até o começo do seu próximo turno.');
          return;
        }
        if (!G.at) {
          sesAvisoTxt('🎯 ' + G.n + ': ' + G.t + '.');
          return;
        }
        setTimeout(
          () =>
            svPedir({
              alvos: p.alvos.slice(),
              at: G.at,
              cd: o.cd,
              nome: 'Golpe Astuto: ' + G.n,
              cond: G.cond.length ? G.cond : null,
              src: src ? src.id : undefined,
              ef:
                (G.cond.length || G.due) && G.k !== 'derruba'
                  ? {
                      src: src ? src.id : null,
                      ...(G.due ? { due: 1 } : {}),
                      ...(G.min ? { ...efDur('1 minuto'), rep: { at: G.at, cd: o.cd, q: 'fim' } } : { n: 1, q: 'fim', anc: 'alvo' })
                    }
                  : null
            }),
          500 + i * 400
        );
      });
  });
  if (ex.length) {
    p.expr = juntaDano(p.expr, ex);
    p.label += ' + ' + nm.join(' + ');
  }
  p.gasta = g.length ? g : null;
  CB.sit = null;
  pendingDmg = p;
  act.dano();
}
/* errou por pouco: oferece o que soma no ataque (Ataque Preciso, Golpe Guiado) */
const SIT_ERRO = { preciso: 1, golpeg: 1, golpecq: 1, mirafoc: 1 };
function sitErro(f, w, src, alvo, falta, refaz) {
  const c = calc(f);
  if (!sitLig(src)) return;
  const L = DMGX(f, c)
    .filter(d => SIT_ERRO[d.id] && sitModo(f, d.id) !== 'n')
    .map(d => {
      const R_ = allRes(f, c).find(x => x.id === d.gastaAtk),
        q = R_ ? R_.max - (+(f.res || {})[d.gastaAtk] || 0) : 0,
        mx = d.hit || +(String(d.hitD).match(/d(\d+)/) || [])[1] || 0;
      return { d, q, mx };
    })
    .filter(x => x.q > 0 && x.mx >= falta);
  if (!L.length) return;
  CB.sitE = { refaz, L, f: f.id };
  {
    const tt = $('#toast');
    if (tt) tt.classList.remove('show');
  }
  const un = L.length === 1 && sitModo(f, L[0].d.id) === 's';
  if (un) {
    act.siterro({ dataset: { v: L[0].d.id } });
    return;
  }
  modal(
    `<h3>🎯 Errou por pouco</h3><p>O ataque contra <b>${esc(nomeVisto(alvo))}</b> quase acertou. Quer usar algo?</p>` +
      (`<div style="display:grid;gap:8px">${L.map(x => `<button class="btn" data-a="siterro" data-v="${x.d.id}" style="justify-content:space-between"><span>${esc(x.d.n)}</span>` + `<b>${x.d.hit ? '+' + x.d.hit : '+' + x.d.hitD} <small class="mute">(restam ${x.q})</small></b></button>`).join('')}<button` +
        ` class="btn ghost" data-a="fechamodal">Deixar errar</button>`) +
      `</div>`
  );
}
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.sitm;
  if (!k) return;
  const v = e.target.value;
  upd(f => {
    f.sit = { ...(f.sit || {}) };
    if (v) f.sit[k] = v;
    else delete f.sit[k];
  });
});
/* reações que o combate automático oferece, com o estado de cada uma */
const REA_AJ =
  /^(Interceptação|Proteção|Escudo Espiritual|Palavras (Cortantes|de Interrupção)|Espiral Protetora|Clarão Protetor|Labareda Protetora|Proteção Entrópica|Evasiva Sombria|Sentinela na Porta da Morte|Escudo Rúnico|Manobra de Proteção|Proteção Projetada|Lealdade Divina|Aura do Guardião|Contraencanto|Lampejo de Genialidade|Retaliação)$/i;
function reaLista(f, c) {
  const vis = new Map(),
    chei = { ...f, res: {}, slots: {}, pactUsed: 0, rx: {}, reaM: {}, magias: (f.magias || []).map(m => ({ ...m, prep: true })) },
    tenta = g => {
      const o = new Set();
      for (const q of [
        { t: c.ca, n: 10, ca: c.ca, c: true },
        { t: c.ca, n: 10, ca: c.ca, c: false }
      ])
        for (const tp of ['cortante', 'fogo'])
          try {
            reacFicha(g, c, null, 9, tp, q, '').forEach(x => o.add(x.n));
          } catch (e) {}
      try {
        for (const at of ['des', 'sab']) svOpc(g, c, at, { tot: 5, cd: 15, n: 5, b: 20 }, new Set()).forEach(x => o.add(x.n));
      } catch (e) {}
      if (magBarata(g, c, 'contramágica')) o.add('Contramágica');
      if ((g.magias || []).length && magBarata(g, c, 'repreensão infernal')) o.add('Repreensão Infernal');
      return o;
    },
    T = tenta(chei),
    A_ = tenta({ ...f, reaM: {} });
  T.forEach(n => vis.set(n, A_.has(n) ? '' : (f.magias || []).some(m => m.nome === n && m.prep === false) ? 'não preparada' : 'sem uso ou espaço agora'));
  feitosDe(f).forEach(x => {
    const n = String(x.n).replace(/^.*[:·] ?/, '');
    if (REA_AJ.test(n) && !vis.has(n)) vis.set(n, '');
  });
  if (Object.values(f.esc || {}).some(L => Array.isArray(L) && L.includes('riposte'))) vis.set('Contra-ataque', '');
  [
    [['sentinela', 'sentinela14'], 'Sentinela'],
    [['haste', 'haste14'], 'Ataque Reativo'],
    [['matamagos14'], 'Matador de Magos']
  ].forEach(([k, n]) => {
    if (temTal(f, k)) vis.set(n, n === 'Ataque Reativo' && !(f.armas || []).some(w => armaHaste(w, f)) ? 'sem arma de haste em uso' : '');
  });
  return [...vis];
}
function reaCfgHTML(f, c) {
  let L = [];
  try {
    L = reaLista(f, c);
  } catch (e) {}
  if (!L.length) return '';
  return (
    `<details class="pvmax reacfg" data-pko="reacfg"${PKO.reacfg ? ' open' : ''}><summary>⚡ Reações no combate automático <span class="mute">(${L.filter(x => !x[1]).length} de` +
    ` ${L.length} prontas)</span>` +
    (`</summary><p class="mute" style="font-size:13px;margin:6px 0">Na mesa, com a iniciativa rolando, o site pergunta na hora certa: depois` +
      ` do acerto e antes do dano, ou quando uma salvaguarda falha.</p>${L.map(([n, e]) => `<div class="realst"><span><b>${esc(n)}</b><small>${e ? esc(e) : 'pronta'}</small></span>${n === 'Contramágica' ? '<span class="mute" style="font-size:13px">sempre pergunta</span>' : reaSel(n, reaModo(f, n))}</div>`).join('')}</details>`)
  );
}
function sitCfgHTML(f, c) {
  const L = DMGX(f, c).filter(d => SIT[d.id] || SIT_ERRO[d.id]);
  if (!L.length) return '';
  return (
    `<details class="pvmax sitcfg" data-pko="sitcfg"${PKO.sitcfg ? ' open' : ''}><summary>🎯 Perguntas no combate automático</summary>` +
    (`<p class="mute" style="font-size:13px;margin:6px 0">Na mesa, com o combate ligado, o site percebe quando cada recurso vale. Escolha` +
      ` o que ele faz.</p>${L.map(d => `<label class="sitm" style="padding:6px 0;border-top:1px solid var(--line)"><span>${esc(d.n)}</span><select data-sitm="${d.id}">${sitSel(sitModo(f, d.id))}</select>` + `</label>`).join('')}</details>`)
  );
}

/* ---------- Dano extra ligável (Ataque Furtivo, Fúria, Destruição Divina...) ---------- */
const W_PES = ['Alabarda', 'Espada grande', 'Glaive', 'Machado grande', 'Malho', 'Pique', 'Lança de montaria', 'Besta pesada', 'Arco longo'];
const nvCl = (f, k) => (f.classes || []).filter(x => x.c === k).reduce((s, x) => s + (+x.n || 0), 0),
  skBase = (sk, v14) => String(sk || '').replace(v14 ? /^(phb14|xge14|tce14|scag14|dmo14)_/ : /^(xge|tce|scag)_/, ''),
  skDe = (f, k) => skBase(((f.classes || []).find(x => x.c === k) || {}).sk, f.sis === '2014');
function wInfo(w, k) {
  const b = baseArma(w) || '',
    p = w.props || [];
  return {
    dist: w.flag === 'r',
    corpo: w.flag !== 'r',
    acui: w.flag === 'f' || W_ACUI.includes(b),
    pes: p.includes('pesada') || W_PES.includes(b),
    forca: k.a === 'for'
  };
}
function slotsLivres(f, c) {
  const o = [];
  (c.slots || []).forEach((q, j) => {
    if (q - (+f.slots[j + 1] || 0) > 0) o.push(j + 1);
  });
  if (c.pact && c.pact.q - (+f.pactUsed || 0) > 0) o.push('p' + c.pact.lv);
  return o;
}
function DMGX(f, c) {
  const v14 = f.sis === '2014',
    L = [],
    add = o => L.push(o),
    tem = n => (f.magias || []).some(m => m.nome === n),
    feat = k => (f.tl || []).some(t => t.k === k),
    inv = k => (f.inv || []).some(x => x.split('#')[0] === k),
    res = id => allRes(f, c).find(r => r.id === id);
  let n, s;
  if ((n = nvCl(f, 'ladino')))
    add({
      id: 'furtivo',
      n: 'Ataque Furtivo',
      e: Math.ceil(n / 2) + 'd6' + (!v14 && n >= 3 && /assassino$/.test(skDe(f, 'ladino')) && SES && typeof rodada1 === 'function' && rodada1() ? '+' + n : ''),
      w: W => W.acui || W.dist,
      q: '1×/turno, com vantagem ou aliado perto do alvo · arma de acuidade ou à distância'
    });
  if ((n = nvCl(f, 'barbaro'))) {
    const b = n >= 16 ? 4 : n >= 9 ? 3 : 2;
    s = skDe(f, 'barbaro');
    add({ id: 'furia', n: 'Fúria', e: String(b), w: W => W.forca, liga: 'furia', q: 'enquanto estiver em fúria · ataques com Força · gasta 1 Fúria ao ligar' });
    if (n >= 2)
      add({
        id: 'descuid',
        n: 'Ataque Descuidado',
        e: '',
        adv: true,
        w: W => W.forca,
        q: 'no seu turno · vantagem nos ataques com Força; ataques contra você têm vantagem até o seu próximo turno'
      });
    if (!v14 && s === 'furioso' && n >= 3)
      add({ id: 'frenesi', n: 'Frenesi', e: b + 'd6', w: W => W.forca, q: '1×/turno, em fúria e usando Ataque Descuidado' });
    if (s === 'fanatico' && n >= 3)
      add({ id: 'fanatico', n: 'Fúria Divina', e: '1d6+' + Math.floor(n / 2), q: 'primeiro acerto do turno em fúria · necrótico ou radiante' });
    if (!v14 && n >= 9)
      add({ id: 'brutal', n: 'Golpe Brutal', e: (n >= 17 ? 2 : 1) + 'd10', w: W => W.forca, q: 'abrindo mão da vantagem do Ataque Descuidado, 1×/turno' });
  }
  n = nvCl(f, 'paladino');
  if (n >= 2 || tem('Destruição Divina'))
    add({
      id: 'smite',
      n: 'Destruição Divina',
      slot: true,
      e: lv => (v14 ? Math.min(5, 1 + lv) : 1 + lv) + 'd8',
      w: W => W.corpo,
      q: 'gasta o espaço escolhido ao rolar o dano e desliga sozinha · radiante · corpo a corpo'
    });
  if (n >= 11)
    add({
      id: 'radiante',
      n: v14 ? 'Destruição Divina Aprimorada' : 'Golpes Radiantes',
      e: '1d8',
      w: W => W.corpo,
      sempre: true,
      q: 'sempre ativo em ataques corpo a corpo · radiante'
    });
  if (tem('Marca do Caçador') || (!v14 && nvCl(f, 'patrulheiro')))
    add({
      id: 'marca',
      n: 'Marca do Caçador',
      e: !v14 && nvCl(f, 'patrulheiro') >= 20 ? '1d10' : '1d6',
      conc: 'Marca do Caçador',
      q: 'contra o alvo marcado · liga ao conjurar e desliga com a concentração · energia'
    });
  if (tem('Bruxaria'))
    add({
      id: 'bruxaria',
      n: 'Bruxaria',
      e: '1d6',
      conc: 'Bruxaria',
      q: 'contra o alvo amaldiçoado · liga ao conjurar e desliga com a concentração · necrótico'
    });
  // Favor Divino: concentração só em 2014 (em 2024 dura 1 minuto sem concentração)
  if (tem('Favor Divino')) add({ id: 'favor', n: 'Favor Divino', e: '1d4', ...(v14 ? { conc: 'Favor Divino' } : {}), q: 'enquanto a magia durar · radiante' });
  n = nvCl(f, 'clerigo');
  s = skDe(f, 'clerigo');
  if (v14 && n >= 8 && temOpc(f, 'clerigo', 'golpesabenc')) add({ id: 'golpecl', n: 'Golpes Abençoados', e: '1d8', q: '1×/turno · radiante' });
  else if (v14 ? n >= 8 && ['vida', 'guerra', 'natureza', 'tempestade', 'enganacao', 'forja', 'ordem', 'crepusculo', 'morte'].includes(s) : n >= 7)
    add({ id: 'golpecl', n: 'Golpe Divino', e: (n >= 14 ? 2 : 1) + 'd8', q: '1×/turno' + (v14 ? '' : ' · se escolheu Golpe Divino em Golpes Abençoados') });
  n = nvCl(f, 'druida');
  if (!v14 && n >= 7) add({ id: 'primal', n: 'Golpe Primitivo', e: (n >= 15 ? 2 : 1) + 'd8', q: '1×/turno · se escolheu Golpe Primitivo na Fúria Elemental' });
  n = nvCl(f, 'patrulheiro');
  s = skDe(f, 'patrulheiro');
  if (n && temOpc(f, 'patrulheiro', 'inimfav'))
    add({
      id: 'inimfav',
      n: 'Inimigo Favorecido',
      e: n >= 14 ? '1d8' : n >= 6 ? '1d6' : '1d4',
      q: '1×/turno contra o alvo marcado · gaste um uso em Recursos ao marcar'
    });
  if (n >= 3) {
    if (s === 'cacador' && (!v14 || ((f.esc || {}).cacador14 || []).includes('colossos')))
      add({ id: 'colosso', n: 'Matador de Colossos', e: '1d8', q: '1×/turno, alvo já ferido' });
    if (s === 'sombrio')
      add(
        v14
          ? { id: 'terrivel', n: 'Golpe Terrível', e: n >= 11 ? '2d8' : '2d6', q: '1×/turno · psíquico · gaste um uso em Recursos' }
          : {
              id: 'terrivel',
              n: 'Golpe Terrível',
              e: n >= 11 ? '2d8' : '2d6',
              gasta: 'sb_terr',
              efx: n >= 11 ? 'rajada' : '', // Rajada do Perseguidor (11º): Golpe Súbito ou Medo em Massa
              q: '1×/turno · psíquico · gasta 1 uso ao rolar o dano e desliga sozinho'
            }
      );
    if (!v14 && s === 'feerico') add({ id: 'temiveis', n: 'Golpes Temíveis', e: n >= 11 ? '1d6' : '1d4', q: '1×/turno, ao acertar com arma · psíquico' });
    if (s === 'exterminador') add({ id: 'presa', n: 'Presa do Exterminador', e: '1d6', q: '1×/turno contra a presa' });
    if (s === 'horizonte') add({ id: 'planar', n: 'Guerreiro Planar', e: (n >= 11 ? 2 : 1) + 'd8', q: '1×/turno · energia' });
  }
  /* Mão do Dano do Guerreiro da Misericórdia (monge 3º; 2014 no Tasha): 1 ponto, dado de Artes Marciais + SAB necrótico.
     No 6º, o Toque do Médico deixa o alvo envenenado (sitAplica) */
  if (ehMonjeMisericordia(f)) {
    const medico = nvCl(f, 'monge') >= 6;
    add({
      id: 'maodano',
      n: 'Mão do Dano',
      e: dadoArtesMarciais(f) + sg(c.m.sab),
      gasta: pontoDoMonge(f),
      medico,
      w: W => W.corpo,
      q:
        '1×/turno, golpe desarmado · necrótico · gasta 1 ponto de ' +
        (f.sis === '2014' ? 'ki' : 'Foco') +
        (medico ? ' · Toque do Médico: alvo envenenado até o fim do seu próximo turno' : '')
    });
  }
  let r = res('sup');
  if (r && r.roll) add({ id: 'manobra', n: 'Manobra', e: r.roll, gasta: 'sup', q: 'gasta 1 dado de superioridade ao rolar o dano e desliga sozinha' });
  if (nvCl(f, 'guerreiro') && skDe(f, 'guerreiro') === 'psiquico' && (r = res('psi') || res('sub_guerreiro_tce14_psiquico_0')) && r.roll)
    add({ id: 'psiq', n: 'Golpe Psiônico', e: r.roll + sg(c.m.int), gasta: r.id, q: 'gasta 1 dado psiônico ao rolar o dano e desliga sozinho · energia' });
  if (skDe(f, 'bardo') === 'espadas' && (r = res('insp')) && r.roll)
    add({ id: 'floreio', n: 'Floreio de Lâmina', e: r.roll, gasta: 'insp', q: 'gasta 1 Inspiração de Bardo ao rolar o dano e desliga sozinho' });
  if (skDe(f, 'bruxo') === 'laminamaldita') add({ id: 'hexblade', n: 'Maldição da Lâmina', e: String(c.pb), q: 'contra o alvo amaldiçoado' });
  if ((inv('golpe24') || inv('golpe')) && c.pact)
    add({
      id: 'sobren',
      n: 'Golpe Sobrenatural',
      e: (inv('golpe') ? 1 + c.pact.lv : c.pact.lv) + 'd8',
      gasta: 'pacto',
      q: 'gasta 1 espaço de pacto ao rolar o dano e desliga sozinho · energia'
    });
  if (inv('bebvida24')) add({ id: 'bebvida', n: 'Bebedor de Vida', e: '1d6', q: 'arma do pacto' });
  else if (inv('bebvida')) add({ id: 'bebvida', n: 'Bebedor de Vida', e: String(Math.max(1, c.m.car)), q: 'arma do pacto · necrótico' });
  if (feat('armasgrandes')) add({ id: 'gwm', n: 'Mestre de Armas Grandes', e: String(c.pb), w: W => W.pes, q: 'arma pesada, como parte da ação de Ataque' });
  if (feat('armasgrandes14'))
    add({ id: 'gwm14', n: 'Mestre de Armas Grandes (−5/+10)', e: '10', hit: -5, w: W => W.pes && W.corpo, q: 'arma pesada corpo a corpo' });
  if (feat('atirador14')) add({ id: 'ss14', n: 'Atirador de Elite (−5/+10)', e: '10', hit: -5, w: W => W.dist, q: 'ataque à distância' });
  /* bônus no ataque / vantagem (Canalizar Divindade e afins) */
  n = nvCl(f, 'paladino');
  s = skDe(f, 'paladino');
  if (n >= 3 && s === 'devocao')
    add({
      id: 'armasag',
      n: 'Arma Sagrada',
      e: '',
      hit: Math.max(1, c.m.car),
      liga: 'canal_p',
      w: v14 ? null : W => W.corpo,
      q:
        (v14 ? '1 minuto · ataques com arma' : '10 minutos · ataques com arma corpo a corpo') +
        ' · soma CAR (' +
        sg(Math.max(1, c.m.car)) +
        ') no acerto · gasta 1 Canalizar Divindade ao ligar · a arma pode causar dano radiante'
    });
  if (n >= 3 && s === 'vinganca')
    add({
      id: 'votoini',
      n: 'Voto de Inimizade',
      e: '',
      adv: true,
      liga: 'canal_p',
      q: '1 minuto · vantagem nos ataques contra o alvo do voto · gasta 1 Canalizar Divindade ao ligar'
    });
  if (n >= 3 && s === 'conquista')
    add({
      id: 'golpecq',
      n: 'Golpe Guiado',
      e: '',
      hit: 10,
      gastaAtk: 'canal_p',
      q: '+10 em um ataque · gasta 1 Canalizar Divindade ao rolar e desliga sozinho'
    });
  n = nvCl(f, 'clerigo');
  s = skDe(f, 'clerigo');
  if (s === 'guerra' && n >= (v14 ? 2 : 3))
    add({
      id: 'golpeg',
      n: 'Golpe Guiado',
      e: '',
      hit: 10,
      gastaAtk: 'canal_c',
      q: '+10 em um ataque · gasta 1 Canalizar Divindade ao rolar e desliga sozinho'
    });
  if (nvCl(f, 'monge') >= 5 && temOpc(f, 'monge', 'mirafocada'))
    add({ id: 'mirafoc', n: 'Mira Focada', e: '', hit: 2, gastaAtk: 'ki', q: '+2 em um ataque · gasta 1 ponto de ki ao rolar e desliga sozinho' });
  // Bênção fora da mesa (na mesa, o efeito da magia no token já soma o 1d4: com os dois, somava duas vezes)
  if (tem('Bênção') && !SES)
    add({ id: 'bencao', n: 'Bênção', e: '', hitD: '1d4', mag: true, conc: 'Bênção', q: 'enquanto a magia durar · +1d4 nos ataques (e salvaguardas)' });
  r = res('sup');
  if (r && r.roll && /^(phb14_)?mestre$/.test(skDe(f, 'guerreiro')))
    add({
      id: 'preciso',
      n: 'Ataque Preciso',
      e: '',
      hitD: r.roll,
      gastaAtk: 'sup',
      q: 'soma 1 dado de superioridade ao ataque · gasta ao rolar e desliga sozinho'
    });
  (f.dmgCustom || []).forEach(d =>
    add({ id: d.id, n: d.n, e: d.e, cust: true, q: d.q || 'criado por você', w: d.so === 'corpo' ? W => W.corpo : d.so === 'dist' ? W => W.dist : null })
  );
  return L;
}
/* o.conc: dano extra de magia de concentração. Liga sozinho enquanto a ficha concentra nela (dá para desligar com o botão)
   e desliga quando a concentração acaba. Sem concentrar nela, só vale se a pessoa ligou à mão fora da mesa (conjurada sem o site). */
function dxOn(f, o) {
  const v = (f.dmgX || {})[o.id];
  if (o.conc) {
    const concentrando = semAc(String(f.conc || '')).toLowerCase() === semAc(o.conc).toLowerCase();
    return concentrando ? v !== false : !SES && !!v && !f.conc;
  }
  return o.sempre ? v !== false : o.slot ? !!v : !!v;
}
function xtraDe(f, c, w, k) {
  const W = wInfo(w, k),
    o = { e: [], hit: 0, labs: [], labsA: [], gasta: [], off: [], hitD: [], adv: false, gAtk: [], offAtk: [] };
  const sit_ = k && k.sit;
  DMGX(f, c).forEach(d => {
    if (!dxOn(f, d)) return;
    if (d.id === 'marca' && SES && f.marcaAlvo && MP.toks && MP.toks.has(f.marcaAlvo) && MP.alvos.size && ![...MP.alvos].includes(f.marcaAlvo)) return;
    /* Marca do Caçador: só contra o token marcado */ if (sit_ && SIT[d.id] && !d.slot) return;
    if (d.w && !d.w(W)) return;
    let e = d.e;
    const et = tiposDe(d.tp || d.q)[0] || '';
    if (d.slot) {
      const v = String(f.dmgX[d.id]);
      if (v === 'g') {
        if (!resLivre(f, c, 'destgr')) return;
        e = d.e(1);
        if (f.dmgX[d.id + 'MV']) e += '+1d8';
        o.gasta.push({ res: 'destgr' });
        o.off.push(d.id);
      } else {
        const lv = v[0] === 'p' ? +v.slice(1) : +v;
        if (!slotsLivres(f, c).map(String).includes(v)) return;
        e = d.e(lv);
        if (f.dmgX[d.id + 'MV']) e += '+1d8';
        o.gasta.push(v[0] === 'p' ? { pacto: 1 } : { slot: lv });
        o.off.push(d.id);
      }
    } else if (d.gasta) {
      const r =
        d.gasta === 'pacto'
          ? c.pact && c.pact.q - (+f.pactUsed || 0) > 0
          : (allRes(f, c).find(x => x.id === d.gasta) || { max: 0 }).max - (+(f.res || {})[d.gasta] || 0) > 0;
      if (!r) return;
      o.gasta.push(d.gasta === 'pacto' ? { pacto: 1 } : { res: d.gasta });
      o.off.push(d.id);
    } else if (d.gastaAtk) {
      const r = (allRes(f, c).find(x => x.id === d.gastaAtk) || { max: 0 }).max - (+(f.res || {})[d.gastaAtk] || 0) > 0;
      if (!r) return;
      o.gAtk.push({ res: d.gastaAtk });
      o.offAtk.push(d.id);
    }
    if (e) {
      o.e.push(e);
      (o.et = o.et || []).push(et);
      o.labs.push(d.n);
    }
    o.hit += d.hit || 0;
    if (d.hitD) o.hitD.push(d.hitD);
    if (d.adv) o.adv = true;
    if (d.hit || d.hitD || d.adv) {
      o.labsA.push(d.n);
      (o.pA = o.pA || []).push(d);
    }
  });
  /* dados a mais só no crítico corpo a corpo: Crítico Brutal (bárbaro 2014: 1/2/3 no 9º/13º/17º) e Ataques Selvagens (meio-orc 2014) */
  if (W.corpo && f.sis === '2014' && k) {
    const nb = nvCl(f, 'barbaro'),
      q = (nb >= 17 ? 3 : nb >= 13 ? 2 : nb >= 9 ? 1 : 0) + (/meio_orc$/.test(f.especie || '') ? 1 : 0),
      dd = String(k.dmg || '').match(/\d*d(\d+)/);
    if (q && dd) o.cx = q + 'd' + dd[1] + 'c';
  }
  return o;
}
function bonAtk(X) {
  let v = 0;
  const p = [];
  ((X && X.pA) || []).forEach(d => {
    let t = d.n;
    if (d.hit) t += ' ' + sg(d.hit);
    if (d.hitD) {
      try {
        const r = rollExpr(d.hitD);
        v += r.total;
        t += ' +' + r.det;
      } catch (e) {}
    }
    if (d.adv) t += ' (vantagem)';
    p.push(t);
  });
  if (!(X && X.pA) && X && X.hitD && X.hitD.length) {
    try {
      const r = rollExpr(X.hitD.join('+'));
      v += r.total;
      p.push(r.det);
    } catch (e) {}
  }
  return { v, txt: p.join(', ') };
}
function juntaDano(base, ex) {
  const j = [base, ...ex].filter(Boolean).join('+').replace(/\+\+/g, '+').replace(/\+-/g, '-');
  let k = 0;
  const d = [];
  (j.match(/[+-]?[^+-]+/g) || []).forEach(t => {
    if (/d/i.test(t)) d.push(t.replace(/^\+/, ''));
    else k += +t;
  });
  return d.map((t, i) => (i && t[0] !== '-' ? '+' + t : t)).join('') + (k ? sg(k) : '') || '0';
}
/* usos grátis de recursos que valem como conjuração sem espaço */
/* recursos cujo botão de dado também gasta o uso e aplica o efeito na ficha (ou no token da mesa) */
const RES_USA = {
  sb_int: { k: 'cura', eco: 'bo', ic: '', tx: () => '' },
  folego: {
    k: 'cura',
    eco: 'bo',
    ic: '',
    tx: f => (f.sis === '2014' ? '' : 'Mudança Tática: você pode mover metade do deslocamento sem provocar ataques de oportunidade.')
  },
  incans: { k: 'temp', eco: '', ic: '🌿' }
};
/* recursos que devolvem espaços de magia: Recuperação Arcana, Recuperação Natural, Astúcia Mágica */
function recDe(f, r) {
  if (r.id === 'recup') return { orc: Math.ceil(nvCl(f, 'mago') / 2), max: 5 };
  if (/^Recuperação Natural(?! \(magia)/.test(r.n || '') && nvCl(f, 'druida')) return { orc: Math.ceil(nvCl(f, 'druida') / 2), max: 5 };
  if (r.id === 'astucia') return { pact: 1 };
  return null;
}
/* magia que uma característica deixa conjurar de graça: nome da magia (sem acento) → recurso(s) que pagam; vale o primeiro que a ficha tiver */
const RES_MAG = {
  'destruicao divina': 'destgr',
  'encontrar montaria': 'corcel',
  'marca do cacador': 'marca',
  'contatar outro plano': 'patrono',
  'encontrar familiar': 'forma',
  'passo nebuloso': ['sb_passo', 'sb_nev', 'sb_luar'], // Passos Feéricos (arquifada), Andarilho Nebuloso (feérico), Passo do Luar (Lua)
  'raio guiador': 'sb_raio',
  'invocar dragao': 'sb_drag',
  telecinesia: 'sb_tele',
  'invocar fada': ['sb_ref', 'sb_fant'],
  'invocar fera': 'sb_fant'
};
/* o recurso que paga a magia grátis nesta ficha (ou null) */
const resDaMagiaGratis = (f, c, nome) =>
  [].concat(RES_MAG[semAc(String(nome)).toLowerCase().trim()] || []).find(id => allRes(f, c).some(x => x.id === id)) || null;
const resLivre = (f, c, id) => {
  const R_ = allRes(f, c).find(x => x.id === id);
  return R_ ? Math.max(0, R_.max - (+(f.res || {})[id] || 0)) : 0;
};
function gastaDX(g) {
  if (!g || !g.length) return;
  upd(f => {
    g.forEach(x => {
      if (x.slot) f.slots[x.slot] = (+f.slots[x.slot] || 0) + 1;
      if (x.pacto) f.pactUsed = (+f.pactUsed || 0) + 1;
      if (x.res) {
        f.res = f.res || {};
        f.res[x.res] = (+f.res[x.res] || 0) + 1;
      }
    });
  });
}
function offDX(ids) {
  if (!ids || !ids.length) return;
  upd(f => {
    f.dmgX = f.dmgX || {};
    ids.forEach(i => {
      f.dmgX[i] = false;
      delete f.dmgX[i + 'MV'];
    });
  });
}
function dxHTML(f, c) {
  const L = DMGX(f, c);
  const lv = slotsLivres(f, c);
  const chips = L.map(d => {
    const on = dxOn(f, d),
      ex =
        typeof d.e === 'function'
          ? ''
          : ' · ' +
            [
              d.hit ? sg(d.hit) + ' no acerto' : '',
              d.hitD ? '+' + d.hitD + ' no acerto' : '',
              d.adv ? 'vantagem' : '',
              d.e ? '+' + d.e + (d.hit || d.hitD || d.adv ? ' dano' : '') : ''
            ]
              .filter(Boolean)
              .join(', ');
    if (d.slot) {
      const v = on ? String(f.dmgX[d.id]) : '',
        gr = d.id === 'smite' && f.sis !== '2014' && resLivre(f, c, 'destgr');
      return `<div style="flex-basis:100%"><span class="mute" style="font-size:13px">${esc(d.n)}:</span> ${gr ? `<button class="chip${v === 'g' ? ' on' : ''}" data-a="dxslot" data-v="g" title="Uso grátis (1× por descanso longo)">Grátis · ${d.e(1)}</button> ` : ''}${
        lv.length
          ? lv
              .map(l => {
                const L2 = String(l)[0] === 'p' ? +String(l).slice(1) : l;
                return (
                  `<button class="chip${v === String(l) ? ' on' : ''}" data-a="dxslot" data-v="${l}" title="${esc(d.q)}">${String(l)[0] === 'p' ? 'Pacto ' + L2 : L2}º` +
                  ` · ${d.e(L2)}</button>`
                );
              })
              .join('') +
            (v
              ? ` <button class="chip${f.dmgX.smiteMV ? ' on' : ''}" data-a="dxtog" data-v="smiteMV" title="Morto-vivo ou corruptor: +1d8">vs. morto-vivo/corruptor` +
                ` +1d8</button>`
              : '')
          : '<span class="mute" style="font-size:13px">sem espaços de magia livres</span>'
      }</div>`;
    }
    return `<button class="chip${on ? ' on' : ''}" data-a="dxtog" data-v="${d.id}" title="${esc(d.q)}">${on ? '✓ ' : ''}${esc(d.n)}${esc(ex)}</button>${d.cust ? `<button class="chip" data-a="dxrm" data-v="${d.id}" title="Apagar" aria-label="Apagar ${esc(d.n)}">✕</button>` : ''}`;
  }).join('');
  const ativos = L.filter(d => dxOn(f, d) && !d.slot);
  return (
    `<div style="margin-bottom:12px"><div class="mute dica" style="font-size:13px;margin-bottom:6px">Bônus de combate — ligue o que vale` +
    ` agora e o ataque e o dano já rolam com eles:</div>` +
    `<div class="chips">${chips}<button class="chip" data-a="dxnovo">+ Personalizado</button></div>${sitCfgHTML(f, c)}${reaCfgHTML(f, c)}${ativos.length ? `<ul class="mute" style="font-size:12px;margin:6px 0 0;padding-left:18px">${ativos.map(d => `<li><b>${esc(d.n)}</b>: ${esc(d.q)}</li>`).join('')}</ul>` : ''}</div>`
  );
}
function atkOf(f, w, c) {
  const fl = w.flag,
    a = w.attr && w.attr !== 'auto' ? w.attr : fl === 'r' ? 'des' : fl === 'f' ? (c.m.des > c.m.for ? 'des' : 'for') : 'for';
  const dist = fl === 'r' || (w.base || w.nome) === 'Dardo',
    duo = !dist && !TWOH.has(w.base || w.nome) && !(w.props || []).includes('duas') ? c.ft.duelo : 0,
    bA = sOk(w) ? +w.bonus || 0 : 0,
    bD = sOk(w) ? bdOf(w) : 0,
    db = c.m[a] + bD + duo + (fl === 'f' ? c.wuju : 0);
  const pr = profArma(f, c, w),
    mb = munBon(f, w),
    dT = db + mb;
  return { a, pr, hit: c.m[a] + (pr ? c.pb : 0) + bA + mb + (dist ? c.ft.atkDist : 0), dmg: w.dado + (dT ? sg(dT) : '') };
}
