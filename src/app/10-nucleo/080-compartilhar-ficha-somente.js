/* ---------- Compartilhar ficha (somente leitura) ---------- */
function linkFicha(f) {
  return location.origin + location.pathname + '#ver/' + usuarioLogado.id + '/' + f.id;
}
function compartilharHTML(ficha) {
  if (ficha.id === ID_SO_LEITURA) return '';
  if (!SUPABASE || !usuarioLogado)
    return (
      `<div class="card"><h3>Compartilhar ficha</h3><p class="mute" style="margin:0;font-size:14px">${window.NUVEM ? 'Entre na sua conta (botão no topo) para gerar um link de visualização.' : 'Disponível no site com conta (banco de dados conectado).'}</p>` +
      `</div>`
    );
  return (
    `<div class="card"><h3>Compartilhar ficha</h3><p class="mute" style="font-size:14px;margin:0 0 8px">Gera um link para amigos verem esta` +
    ` ficha. Eles podem olhar e rolar dados, mas não editam nada.</p>
 <label class="row" style="gap:8px;cursor:pointer">` +
    (`<input type="checkbox" data-a="compart" ${ficha.compartilhada ? 'checked' : ''} style="width:20px;min-height:20px"> Permitir visualização` +
      ` por link</label>
 ${ficha.compartilhada ? `<div class="expr" style="margin-top:8px"><input id="comp-l" readonly value="${esc(linkFicha(ficha))}" aria-label="Link da ficha">` + (`<button class="btn pri" data-a="compcopia">Copiar</button></div><p class="mute" style="font-size:13px;margin:6px 0 0">Desmarque para` + ` parar de compartilhar: o link deixa de funcionar.</p>`) : ''}</div>`)
  );
}
async function verFicha(u, i) {
  view = 'ficha';
  ['inicio', 'nova', 'ficha', 'oficina', 'tomo', 'sessoes', 'sessao', 'novidades', 'conta'].forEach(v => ($('#v-' + v).hidden = v !== 'ficha'));
  document.body.dataset.view = 'ficha';
  $('#v-ficha').innerHTML = '<div class="info" style="margin-top:20px">Carregando ficha compartilhada…</div>';
  try {
    for (let k = 0; k < 40 && !SUPABASE; k++) await new Promise(r => setTimeout(r, 150));
    if (!SUPABASE) {
      const N = window.NUVEM;
      if (!N || !N.url) throw new Error('sem banco');
      const lib = window.__supaMock || (await bibliotecaDoSupabase());
      SUPABASE = supabaseComRepeticao(
        lib.createClient(
          String(N.url)
            .trim()
            .replace(/\/(rest|auth)\/v1\/?.*$/, '')
            .replace(/\/+$/, ''),
          String(N.chave).trim()
        )
      );
    }
    const r = await SUPABASE.rpc('ficha_compartilhada', { p_user: u, p_id: i });
    if (r.error) throw r.error;
    const d = r.data;
    if (!d || !d.compartilhada || d.deleted) throw new Error('nao');
    soLeitura = true;
    INFO_SO_LEITURA = { dono: d.donoNick || '' };
    const ficha = arrumaFicha(clone(d));
    ficha.id = ID_SO_LEITURA;
    fichas[ID_SO_LEITURA] = ficha;
    idDaFichaAberta = ID_SO_LEITURA;
    // mostra a ficha no sistema dela só durante a visita: o sistema de quem visita volta ao sair (act.versair) e nunca é gravado
    if (mundoDe(ficha) !== modoDoSite()) {
      INFO_SO_LEITURA.modoAntes = modoDoSite();
      PERFIL.sis = mundoDe(ficha);
      document.documentElement.dataset.sis = modoDoSite();
    }
    document.body.classList.add('ro');
    abaDaFicha = 'geral';
    desenhaFicha();
    scrollTo(0, 0);
  } catch (e) {
    $('#v-ficha').innerHTML =
      `<div class="info" style="margin-top:20px">Não foi possível abrir essa ficha. O link pode estar errado ou o dono parou de compartilhar.<br>` +
      `<button class="btn sm" data-a="versair" style="margin-top:8px">Ir para o início</button></div>`;
  }
}
function grupoAuto(item) {
  const d = TALENTOS_E_ITENS.I[item.k] || {};
  if (d.rar || d.cat === 'Mágico' || (d.pk === 'hb' && d.fx)) return d.uso ? 'Consumíveis' : 'Mágicos';
  if (d.cat === 'Poção' || d.cat === 'Alquímico' || d.uso || /poção|ração|frasco|antitoxina|água benta|óleo/i.test(item.n)) return 'Consumíveis';
  if (/flecha|virote|bala|dardo|adaga|azagaia|machadinha|lança|arma/i.test(item.n)) return 'Armas e munição';
  if (/ferramenta|kit|suprimento|utensílio|instrumento|alaúde|flauta|lira|tambor|jogo|baralho/i.test(item.n)) return 'Ferramentas e kits';
  if (d.cat === 'Equipamento' || /pacote|mochila|corda|tocha|saco|barraca|roupa|robe/i.test(item.n)) return 'Equipamento';
  return 'Outros';
}
function maestriaAplicavel(ficha, arma, k, contas) {
  try {
    if (ficha.sis === '2014') return null;
    const M = maestriaDaArma(ficha, arma.nome, arma);
    if (!M) return null;
    const key = Object.keys(PROFS.MPROP).find(q => PROFS.MPROP[q] === M);
    const mod = contas.m[k.a] || 0;
    return { k: key, n: M[0], mod, cd: 8 + mod + contas.pb, tp: tiposDe(arma.tipo)[0] || arma.tipo || '' };
  } catch (e) {
    return null;
  }
}
function aplicaMaestria(M, src, alv, H) {
  if (!SESSAO || !M) return;
  const E = { src: src.id, n: 1, anc: 'src' };
  if (M.k === 'raspao') {
    if (M.mod > 0)
      alv
        .filter(t => !H.includes(t.id))
        .forEach(t => {
          danoAplica(t.id, M.mod, M.tp, 'Raspão', false, true);
          avisaNaMesa('Raspão: ' + nomeVisto(t) + ' sofre ' + M.mod + ' mesmo com o erro.');
        });
    return;
  }
  if (!H.length) return;
  if (M.k === 'derrubar') {
    pedeSalvaguarda({ alvos: H, at: 'con', cd: M.cd, nome: 'Derrubar', cond: ['caido'], src: src.id });
    return;
  }
  if (M.k === 'lentidao') {
    pedeCondicoes(H, [], 'Lentidão', { ...E, vp: -3, q: 'ini' });
    return;
  }
  if (M.k === 'enfraquecer') {
    pedeCondicoes(H, [], 'Enfraquecer', { ...E, aa: -1, atk: 2, q: 'ini' });
    return;
  }
  if (M.k === 'afligir') {
    pedeCondicoes(H, [], 'Afligir', { ...E, vx: 1, uma: 1, q: 'fim' });
    return;
  }
  if (M.k === 'empurrao') {
    const G = H.filter(id => {
      const t = MAPA.toks.get(id);
      return t && (+t.tam || 1) <= 2;
    });
    if (G.length) pedeCondicoes(G, [], 'Empurrão', { emp: 1, mt: 3, src: src.id });
    return;
  }
  if (M.k === 'trespassar') avisaNaMesa('Trespassar: você pode atacar outra criatura a 1,5 m do alvo (sem o modificador no dano, 1×/turno).');
}
function maestriaDaArma(ficha, nome, w) {
  if (w && !profArma(ficha, null, w)) return null;
  if (caracteristicaSem(ficha, '', /^maestria em armas/i)) return null;
  const n =
    w && w.base && PROFS.MAEST[w.base]
      ? w.base
      : Object.keys(PROFS.MAEST)
          .filter(k => new RegExp('^' + k + '(\\b|$)', 'i').test(nome || ''))
          .sort((a, b) => b.length - a.length)[0];
  if (!n) return null;
  const tem = Object.entries(ficha.esc || {}).some(([g, L]) => /^maest/.test(g) && L.includes('w:' + n));
  return tem ? PROFS.MPROP[PROFS.MAEST[n]] : null;
}
function ferramentaBonus(ficha, contas, k) {
  const d = PROFS.FN[k] || [k, k, 'int'],
    v = ficha.ferr[k] || 0;
  return contas.m[(ficha.ferA || {})[k] || d[2]] + (v ? (v === 2 || ferramentaExpAuto(ficha) ? 2 : 1) * contas.pb : 0);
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
const TREINO_DE_ARMADURA = { leve: ['', 'l,e'], moderado: ['', 'm,e'], blindado: ['', 'p'], marciais: ['m', ''] };
const ARMAS_LEVES = ['Adaga', 'Foice curta', 'Machadinha', 'Martelo leve', 'Clava', 'Cimitarra', 'Espada curta', 'Besta de mão'],
  ARMAS_DE_ACUIDADE = ['Adaga', 'Dardo', 'Chicote', 'Cimitarra', 'Espada curta', 'Rapieira'];
const CATEGORIA_DA_ARMADURA = { l: 'leve', m: 'média', p: 'pesada' };
const ARMADURA_FOR = { malha: 13, talas: 15, placas: 15 },
  ARMADURAS_BARULHENTAS = ['acolchoada', 'brunea', 'meia', 'aneis', 'malha', 'talas', 'placas'];
function avisoArmadura(ficha, contas) {
  const v14 = ficha.sis === '2014',
    L = [],
    ar = ARMADURAS[ficha.armadura] || ARMADURAS.nenhuma;
  if (contas.trArm)
    L.push([
      1,
      `Sem treino em armadura ${CATEGORIA_DA_ARMADURA[ar[2]]}: desvantagem em testes de atributo, salvaguardas e ataques de Força e Destreza, e você não pode` +
        ` conjurar magias. As rolagens já aplicam a desvantagem.`
    ]);
  if (contas.trEsc)
    L.push([
      1,
      v14 ? 'Sem proficiência com escudo: você sofre as mesmas penalidades de armadura sem proficiência.' : 'Sem treino com escudo: ele não soma à sua CA.'
    ]);
  if (contas.forBaixa) L.push([1, `Força abaixo de ${contas.forReq} para esta armadura: −3 m de deslocamento.`]);
  if (contas.furtDes) L.push([0, 'Esta armadura dá desvantagem em Furtividade (já aplicada na rolagem).']);
  return L.map(
    ([w, t]) => `<p style="margin:8px 0 0;font-size:13px;${w ? 'color:var(--acc)' : ''}" class="${w ? '' : 'mute'}">${w ? '⚠ ' : ''}${esc(t)}</p>`
  ).join('');
}
function treinoHTML(f, contas) {
  const A = treinoDe({ ...f, treinoX: {} }),
    X = f.treinoX || {},
    T = contas.tr;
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
  const opc = ARMAS_DND.map(w => w[0]).filter(n => !T.armas.has(n));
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
function treinoDe(ficha) {
  const v = ficha.sis === '2014' ? '2014' : '2024',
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
  (ficha.classes || []).forEach((classe, i) => {
    const k = classe.c,
      tab = i === 0 ? T.base : T.multi;
    if (!(k in T.base)) {
      if (i === 0) o.auto = false;
      return;
    }
    dar(tab[k], (CLASSES[k] || { n: k }).n + (i === 0 ? '' : ' (multiclasse)'));
    const sb = T.sub[k] && classe.sk && T.sub[k][classe.sk];
    if (sb) {
      const S = (REGRAS_DND.SUB[k] || {})[classe.sk];
      dar(sb, S ? S.n : classe.sk);
    }
  });
  if (T.esp && T.esp[ficha.especie]) dar(T.esp[ficha.especie], 'Espécie');
  const E = ficha.esc || {};
  if ((E.ordemD || []).includes('protetor')) dar(['m', 'p'], 'Ordem Divina: Protetor');
  if ((E.ordemP || []).includes('guardiao')) dar(['m', 'm'], 'Ordem Primal: Guardião');
  (ficha.tl || []).forEach(t => {
    if (TREINO_DE_ARMADURA[t.k]) dar(TREINO_DE_ARMADURA[t.k], (TALENTOS_E_ITENS.T[t.k] || { n: t.k }).n);
  });
  const X = ficha.treinoX || {};
  const xw = [X.s && 's', X.m && 'm', ...(X.armas || [])].filter(Boolean).join(','),
    xa = [X.l && 'l', X.md && 'm', X.p && 'p', X.e && 'e'].filter(Boolean).join(',');
  if (xw || xa) dar([xw, xa], 'Marcado por você');
  return o;
}
function armaBase(nome) {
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
function profArma(ficha, contas, w) {
  if (w.profMan !== undefined && w.profMan !== '') return !!w.profMan;
  if (w.profMan === undefined && w.prof === false) return false;
  const T = (contas && contas.tr) || treinoDe(ficha),
    b = armaBase(w);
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
  if (T.fl && (ARMAS_LEVES.includes(b) || ARMAS_DE_ACUIDADE.includes(b))) return true;
  if (T.L && ARMAS_LEVES.includes(b)) return true;
  return false;
}

/* ---------- Oportunidades de dano ----------
   Ao acertar com o combate automático, confere na ficha, no mapa e no turno o que pode entrar no dano e pergunta antes de rolar.
   Cada recurso tem um modo por ficha, em f.sit: '' pergunta, 's' usa sempre que valer, 'n' nunca. */
const OPORTUNIDADES_DE_DANO = {
  furtivo: { t: 1 },
  fanatico: { t: 1, furia: 1 },
  frenesi: { t: 1, furia: 1, van: 1 },
  golpecl: { t: 1 },
  primal: { t: 1 },
  colosso: { t: 1, ferido: 1 },
  terrivel: { t: 1 },
  temiveis: { t: 1 },
  genio: { t: 1 },
  maodano: { t: 1 },
  planar: { t: 1 },
  presa: { t: 1 },
  smite: {},
  manobra: {},
  psiq: {},
  floreio: {},
  sobren: { t: 1 }
};
const situacaoLigada = t => !!t && regraLigada('sit') && iniciativaLigada();
const situacaoTurno = () => {
  const I = objetoDaIniciativa();
  return I && I.dados && I.dados.on ? (I.dados.cid || 'x') + '|' + I.dados.vez + '|' + (I.dados.r || 1) : '';
};
const situacaoUsou = (t, id) => {
  const k = situacaoTurno(),
    e = idDoTurnoAtual(t) ? economiaDe(t).us : null;
  return !!k && ((e || {})[id] === k || (COMBATE.us || {})[id] === k);
};
function situacaoMarca(token, id) {
  const k = situacaoTurno();
  COMBATE.us = { ...(COMBATE.us || {}), [id]: k };
  if (idDoTurnoAtual(token)) gravaEconomia(token, { us: { ...(economiaDe(token).us || {}), [id]: k } });
}
const modoDaOportunidade = (f, id) => (f.sit || {})[id] || (id !== 'smite' && OPORTUNIDADES_DE_DANO[id] && (f.dmgX || {})[id] ? 's' : '');
/* aliado em pé a 1,5 m do alvo, que não seja o atacante */
const situacaoAliado = (src, alvo) =>
  [...MAPA.toks.values()].find(
    token =>
      token.id !== src.id &&
      token.id !== alvo.id &&
      opostos(token, alvo) &&
      !opostos(token, src) &&
      ladoDe(token) !== 'neu' &&
      quadradosEntre(token, alvo) <= 1 &&
      !incapacitadoPor(token) &&
      estaDePe(token) &&
      planoDe(token) === planoDe(alvo) &&
      !(infoDoToken(token).pv && infoDoToken(token).pv[0] <= 0)
  ) || null;
function situacaoOpcoes(ficha, w, src, alvos, van) {
  const contas = calcula(ficha),
    k = contaDoAtaque(ficha, w, contas),
    arma = dadosDaArma(w, k),
    v14 = ficha.sis === '2014',
    O = [],
    lad = nivelNaClasse(ficha, 'ladino'),
    sl = espacosLivres(ficha, contas);
  for (const d of danosExtras(ficha, contas)) {
    const r = OPORTUNIDADES_DE_DANO[d.id];
    if (!r || modoDaOportunidade(ficha, d.id) === 'n' || (d.w && !d.w(arma))) continue;
    if ((r.t || (d.id === 'smite' && !v14)) && situacaoUsou(src, d.id)) continue;
    if (r.furia && !(ficha.dmgX || {}).furia) continue;
    let mot = '',
      ids;
    if (d.id === 'furtivo') {
      ids = [];
      for (const id of alvos) {
        const token = MAPA.toks.get(id),
          m = van(id);
        if (!token || m < 0) continue;
        if (m > 0) {
          mot = mot || 'ataque com vantagem';
          ids.push(id);
          continue;
        }
        const al = situacaoAliado(src, token);
        if (al) {
          mot = mot || nomeVisto(al) + ' está colado no alvo';
          ids.push(id);
          continue;
        }
        if (
          lad >= 3 &&
          /espadachim$/.test(subclasseDe(ficha, 'ladino')) &&
          quadradosEntre(src, token) <= 1 &&
          ![...MAPA.toks.values()].some(x => x.id !== src.id && x.id !== token.id && quadradosEntre(x, src) <= 1 && estaDePe(x))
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
        const i = infoDoToken(MAPA.toks.get(id) || {});
        return i.pv && i.pv[1] > 0 && i.pv[0] < i.pv[1];
      });
      if (!ids.length) continue;
      mot = 'o alvo já está ferido';
    }
    const o = { id: d.id, n: d.n, tp: tiposDe(d.tp || d.q)[0] || '', mot: mot || (r.t ? 'uma vez por turno' : ''), livre: !!r.t && !d.gasta && !d.slot };
    if (d.slot) {
      const gr = d.id === 'smite' && !v14 ? usosLivres(ficha, contas, 'destgr') : 0;
      if ((!sl.length && !gr) || (ficha.dmgX || {})[d.id]) continue;
      if (!v14 && !ehAVezDoToken(src)) continue;
      if (!v14 && economiaLigada(src) && economiaDe(src).bo) continue;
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
            ? { n: 'espaço de pacto', q: contas.pact ? contas.pact.q - (+ficha.pactUsed || 0) : 0 }
            : (x => (x ? { n: x.n, q: x.max - (+(ficha.res || {})[d.gasta] || 0) } : { q: 0 }))(recursosDaFicha(ficha, contas).find(x => x.id === d.gasta));
        if (R_.q <= 0) continue;
        o.gasta = d.gasta;
        o.mot = 'restam ' + R_.q + ' de ' + R_.n;
      }
    }
    if (d.id === 'furtivo' && !v14 && lad >= 5) {
      const cd = 8 + contas.pb + contas.m.des;
      o.gol = GOLPES_ASTUTOS.filter(g => lad >= g.nv && (!g.sk || subclasseDe(ficha, 'ladino') === g.sk)).map(g => g.k);
      o.gmax = lad >= 11 ? 2 : 1;
      o.cd = cd;
      o.dados = Math.ceil(lad / 2);
    }
    if (d.medico) o.medico = 1;
    if (d.efx && EFEITOS_EXTRAS[d.efx]) {
      o.efx = d.efx;
      o.cdx = 8 + contas.pb + contas.m.sab;
    }
    if (d.id === 'manobra') {
      const mk = (ficha.esc || {}).manobras || [];
      o.mn = MANOBRAS_COM_SALVAGUARDA.filter(x => mk.includes(x.k)).map(x => x.k);
      o.cdm = 8 + contas.pb + Math.max(contas.m.for, contas.m.des);
    }
    o.modo = modoDaOportunidade(ficha, d.id);
    O.push(o);
  }
  // Destruições em magia (Colérica, Cegante...): 40-ficha/165-destruicoes
  O.push(...destruicoesNoAcerto(ficha, contas, arma, src, sl));
  // talentos de 2024 que mexem no golpe (Atacante Selvagem, Esmagador...): 40-ficha/065-talentos-de-golpe
  O.push(...talentosDeGolpe(ficha, w, src));
  return O;
}
/* manobras do Mestre de Batalha que pedem salvaguarda (escolhidas em f.esc.manobras): CD 8 + bônus de proficiência + FOR ou DES */
const MANOBRAS_COM_SALVAGUARDA = [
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
const GOLPES_ASTUTOS = [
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
const EFEITOS_EXTRAS = {
  rajada: [
    { k: 'subito', n: 'Golpe Súbito', t: 'outro ataque com a mesma arma contra alguém a até 1,5 m do alvo' },
    { k: 'medo', n: 'Medo em Massa', t: 'o alvo e quem estiver a até 3 m dele fazem SAB ou ficam amedrontados até o começo do seu próximo turno' }
  ]
};
const situacaoSelecionado = m =>
  [
    ['', 'perguntar'],
    ['s', 'usar sempre que valer'],
    ['n', 'não usar nem perguntar']
  ]
    .map(([k, n]) => `<option value="${k}"${(m || '') === k ? ' selected' : ''}>${n}</option>`)
    .join('');
const SITUACAO_ERRO = { preciso: 1, golpeg: 1, golpecq: 1, mirafoc: 1 };
function situacaoErro(ficha, w, src, alvo, falta, refaz) {
  const contas = calcula(ficha);
  if (!situacaoLigada(src)) return;
  const L = danosExtras(ficha, contas)
    .filter(d => SITUACAO_ERRO[d.id] && modoDaOportunidade(ficha, d.id) !== 'n')
    .map(d => {
      const R_ = recursosDaFicha(ficha, contas).find(x => x.id === d.gastaAtk),
        q = R_ ? R_.max - (+(ficha.res || {})[d.gastaAtk] || 0) : 0,
        mx = d.hit || +(String(d.hitD).match(/d(\d+)/) || [])[1] || 0;
      return { d, q, mx };
    })
    .filter(x => x.q > 0 && x.mx >= falta);
  if (!L.length) return;
  COMBATE.sitE = { refaz, L, f: ficha.id };
  {
    const tt = $('#toast');
    if (tt) tt.classList.remove('show');
  }
  const un = L.length === 1 && modoDaOportunidade(ficha, L[0].d.id) === 's';
  if (un) {
    act.siterro({ dataset: { v: L[0].d.id } });
    return;
  }
  abreJanela(
    `<h3>🎯 Errou por pouco</h3><p>O ataque contra <b>${esc(nomeVisto(alvo))}</b> quase acertou. Quer usar algo?</p>` +
      (`<div style="display:grid;gap:8px">${L.map(x => `<button class="btn" data-a="siterro" data-v="${x.d.id}" style="justify-content:space-between"><span>${esc(x.d.n)}</span>` + `<b>${x.d.hit ? '+' + x.d.hit : '+' + x.d.hitD} <small class="mute">(restam ${x.q})</small></b></button>`).join('')}<button` +
        ` class="btn ghost" data-a="fechamodal">Deixar errar</button>`) +
      `</div>`
  );
}
document.addEventListener('change', evento => {
  const k = evento.target.dataset && evento.target.dataset.sitm;
  if (!k) return;
  const valor = evento.target.value;
  mudaFicha(f => {
    f.sit = { ...(f.sit || {}) };
    if (valor) f.sit[k] = valor;
    else delete f.sit[k];
  });
});
/* reações que o combate automático oferece, com o estado de cada uma */
const REACAO_AJUDA =
  /^(Interceptação|Proteção|Escudo Espiritual|Palavras (Cortantes|de Interrupção)|Espiral Protetora|Clarão Protetor|Labareda Protetora|Proteção Entrópica|Evasiva Sombria|Sentinela na Porta da Morte|Escudo Rúnico|Manobra de Proteção|Proteção Projetada|Lealdade Divina|Aura do Guardião|Contraencanto|Lampejo de Genialidade|Retaliação)$/i;
function reacaoLista(ficha, contas) {
  const vis = new Map(),
    chei = { ...ficha, res: {}, slots: {}, pactUsed: 0, rx: {}, reaM: {}, magias: (ficha.magias || []).map(m => ({ ...m, prep: true })) },
    tenta = ficha => {
      const o = new Set();
      for (const q of [
        { t: contas.ca, n: 10, ca: contas.ca, c: true },
        { t: contas.ca, n: 10, ca: contas.ca, c: false }
      ])
        for (const tp of ['cortante', 'fogo'])
          try {
            reacaoFicha(ficha, contas, null, 9, tp, q, '').forEach(x => o.add(x.n));
          } catch (e) {}
      try {
        for (const at of ['des', 'sab']) salvaguardaOpcoes(ficha, contas, at, { tot: 5, cd: 15, n: 5, b: 20 }, new Set()).forEach(x => o.add(x.n));
      } catch (e) {}
      if (magiaMaisBarata(ficha, contas, 'contramágica')) o.add('Contramágica');
      if ((ficha.magias || []).length && magiaMaisBarata(ficha, contas, 'repreensão infernal')) o.add('Repreensão Infernal');
      return o;
    },
    T = tenta(chei),
    A_ = tenta({ ...ficha, reaM: {} });
  T.forEach(n => vis.set(n, A_.has(n) ? '' : (ficha.magias || []).some(m => m.nome === n && m.prep === false) ? 'não preparada' : 'sem uso ou espaço agora'));
  opcoesDeFeitico(ficha).forEach(x => {
    const n = String(x.n).replace(/^.*[:·] ?/, '');
    if (REACAO_AJUDA.test(n) && !vis.has(n)) vis.set(n, '');
  });
  if (Object.values(ficha.esc || {}).some(L => Array.isArray(L) && L.includes('riposte'))) vis.set('Contra-ataque', '');
  [
    [['sentinela', 'sentinela14'], 'Sentinela'],
    [['haste', 'haste14'], 'Ataque Reativo'],
    [['matamagos14'], 'Matador de Magos']
  ].forEach(([k, n]) => {
    if (temTalento(ficha, k)) vis.set(n, n === 'Ataque Reativo' && !(ficha.armas || []).some(w => armaHaste(w, ficha)) ? 'sem arma de haste em uso' : '');
  });
  return [...vis];
}
function reacaoConfigHTML(ficha, contas) {
  let L = [];
  try {
    L = reacaoLista(ficha, contas);
  } catch (e) {}
  if (!L.length) return '';
  return (
    `<details class="pvmax reacfg" data-pko="reacfg"${livrosAbertos.reacfg ? ' open' : ''}><summary>⚡ Reações no combate automático <span class="mute">(${L.filter(x => !x[1]).length} de` +
    ` ${L.length} prontas)</span>` +
    (`</summary><p class="mute" style="font-size:13px;margin:6px 0">Na mesa, com a iniciativa rolando, o site pergunta na hora certa: depois` +
      ` do acerto e antes do dano, ou quando uma salvaguarda falha.</p>${L.map(([n, e]) => `<div class="realst"><span><b>${esc(n)}</b><small>${e ? esc(e) : 'pronta'}</small></span>${n === 'Contramágica' ? '<span class="mute" style="font-size:13px">sempre pergunta</span>' : reacaoSelecionado(n, modoDaReacao(ficha, n))}</div>`).join('')}</details>`)
  );
}
function situacaoConfigHTML(ficha, c) {
  const L = danosExtras(ficha, c).filter(d => OPORTUNIDADES_DE_DANO[d.id] || SITUACAO_ERRO[d.id]);
  if (!L.length) return '';
  return (
    `<details class="pvmax sitcfg" data-pko="sitcfg"${livrosAbertos.sitcfg ? ' open' : ''}><summary>🎯 Perguntas no combate automático</summary>` +
    (`<p class="mute" style="font-size:13px;margin:6px 0">Na mesa, com o combate ligado, o site percebe quando cada recurso vale. Escolha` +
      ` o que ele faz.</p>${L.map(d => `<label class="sitm" style="padding:6px 0;border-top:1px solid var(--line)"><span>${esc(d.n)}</span><select data-sitm="${d.id}">${situacaoSelecionado(modoDaOportunidade(ficha, d.id))}</select>` + `</label>`).join('')}</details>`)
  );
}

/* ---------- Dano extra ligável (Ataque Furtivo, Fúria, Destruição Divina...) ---------- */
const ARMAS_PESADAS = ['Alabarda', 'Espada grande', 'Glaive', 'Machado grande', 'Malho', 'Pique', 'Lança de montaria', 'Besta pesada', 'Arco longo'];
const nivelNaClasse = (f, k) => (f.classes || []).filter(x => x.c === k).reduce((s, x) => s + (+x.n || 0), 0),
  subclasseSemPacote = (sk, v14) => String(sk || '').replace(v14 ? /^(phb14|xge14|tce14|scag14|dmo14)_/ : /^(xge|tce|scag)_/, ''),
  subclasseDe = (f, k) => subclasseSemPacote(((f.classes || []).find(x => x.c === k) || {}).sk, f.sis === '2014');
function dadosDaArma(w, k) {
  const b = armaBase(w) || '',
    p = w.props || [];
  return {
    dist: w.flag === 'r',
    corpo: w.flag !== 'r',
    acui: w.flag === 'f' || ARMAS_DE_ACUIDADE.includes(b),
    pes: p.includes('pesada') || ARMAS_PESADAS.includes(b),
    forca: k.a === 'for'
  };
}
function espacosLivres(ficha, contas) {
  const o = [];
  (contas.slots || []).forEach((q, j) => {
    if (q - (+ficha.slots[j + 1] || 0) > 0) o.push(j + 1);
  });
  if (contas.pact && contas.pact.q - (+ficha.pactUsed || 0) > 0) o.push('p' + contas.pact.lv);
  return o;
}
function danosExtras(ficha, contas) {
  const v14 = ficha.sis === '2014',
    L = [],
    add = o => L.push(o),
    tem = n => (ficha.magias || []).some(m => m.nome === n),
    feat = k => (ficha.tl || []).some(t => t.k === k),
    inv = k => (ficha.inv || []).some(x => x.split('#')[0] === k),
    res = id => recursosDaFicha(ficha, contas).find(r => r.id === id);
  let n, s;
  if ((n = nivelNaClasse(ficha, 'ladino')))
    add({
      id: 'furtivo',
      n: 'Ataque Furtivo',
      e:
        Math.ceil(n / 2) +
        'd6' +
        (!v14 && n >= 3 && /assassino$/.test(subclasseDe(ficha, 'ladino')) && SESSAO && typeof rodada1 === 'function' && rodada1() ? '+' + n : ''),
      w: W => W.acui || W.dist,
      q: '1×/turno, com vantagem ou aliado perto do alvo · arma de acuidade ou à distância'
    });
  if ((n = nivelNaClasse(ficha, 'barbaro'))) {
    const b = n >= 16 ? 4 : n >= 9 ? 3 : 2;
    s = subclasseDe(ficha, 'barbaro');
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
  n = nivelNaClasse(ficha, 'paladino');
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
  if (tem('Marca do Caçador') || (!v14 && nivelNaClasse(ficha, 'patrulheiro')))
    add({
      id: 'marca',
      n: 'Marca do Caçador',
      e: !v14 && nivelNaClasse(ficha, 'patrulheiro') >= 20 ? '1d10' : '1d6',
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
  n = nivelNaClasse(ficha, 'clerigo');
  s = subclasseDe(ficha, 'clerigo');
  if (v14 && n >= 8 && temOpcionalDeClasse(ficha, 'clerigo', 'golpesabenc')) add({ id: 'golpecl', n: 'Golpes Abençoados', e: '1d8', q: '1×/turno · radiante' });
  else if (v14 ? n >= 8 && ['vida', 'guerra', 'natureza', 'tempestade', 'enganacao', 'forja', 'ordem', 'crepusculo', 'morte'].includes(s) : n >= 7)
    add({ id: 'golpecl', n: 'Golpe Divino', e: (n >= 14 ? 2 : 1) + 'd8', q: '1×/turno' + (v14 ? '' : ' · se escolheu Golpe Divino em Golpes Abençoados') });
  n = nivelNaClasse(ficha, 'druida');
  if (!v14 && n >= 7) add({ id: 'primal', n: 'Golpe Primitivo', e: (n >= 15 ? 2 : 1) + 'd8', q: '1×/turno · se escolheu Golpe Primitivo na Fúria Elemental' });
  n = nivelNaClasse(ficha, 'patrulheiro');
  s = subclasseDe(ficha, 'patrulheiro');
  if (n && temOpcionalDeClasse(ficha, 'patrulheiro', 'inimfav'))
    add({
      id: 'inimfav',
      n: 'Inimigo Favorecido',
      e: n >= 14 ? '1d8' : n >= 6 ? '1d6' : '1d4',
      q: '1×/turno contra o alvo marcado · gaste um uso em Recursos ao marcar'
    });
  if (n >= 3) {
    if (s === 'cacador' && (!v14 || ((ficha.esc || {}).cacador14 || []).includes('colossos')))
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
     No 6º, o Toque do Médico deixa o alvo envenenado (situacaoAplica) */
  if (ehMonjeMisericordia(ficha)) {
    const medico = nivelNaClasse(ficha, 'monge') >= 6;
    add({
      id: 'maodano',
      n: 'Mão do Dano',
      e: dadoArtesMarciais(ficha) + comSinal(contas.m.sab),
      gasta: pontoDoMonge(ficha),
      medico,
      w: W => W.corpo,
      q:
        '1×/turno, golpe desarmado · necrótico · gasta 1 ponto de ' +
        (ficha.sis === '2014' ? 'ki' : 'Foco') +
        (medico ? ' · Toque do Médico: alvo envenenado até o fim do seu próximo turno' : '')
    });
  }
  let r = res('sup');
  if (r && r.roll) add({ id: 'manobra', n: 'Manobra', e: r.roll, gasta: 'sup', q: 'gasta 1 dado de superioridade ao rolar o dano e desliga sozinha' });
  if (
    nivelNaClasse(ficha, 'guerreiro') &&
    subclasseDe(ficha, 'guerreiro') === 'psiquico' &&
    (r = res('psi') || res('sub_guerreiro_tce14_psiquico_0')) &&
    r.roll
  )
    add({
      id: 'psiq',
      n: 'Golpe Psiônico',
      e: r.roll + comSinal(contas.m.int),
      gasta: r.id,
      q: 'gasta 1 dado psiônico ao rolar o dano e desliga sozinho · energia'
    });
  if (subclasseDe(ficha, 'bardo') === 'espadas' && (r = res('insp')) && r.roll)
    add({ id: 'floreio', n: 'Floreio de Lâmina', e: r.roll, gasta: 'insp', q: 'gasta 1 Inspiração de Bardo ao rolar o dano e desliga sozinho' });
  if (subclasseDe(ficha, 'bruxo') === 'laminamaldita') add({ id: 'hexblade', n: 'Maldição da Lâmina', e: String(contas.pb), q: 'contra o alvo amaldiçoado' });
  // Ira do Gênio (bruxo Gênio, Tasha): 1×/turno ao acertar um ataque, + proficiência do tipo do gênio escolhido (escolhas.js, grupo genio)
  if (/(^|_)genio$/.test(subclasseDe(ficha, 'bruxo') || '')) {
    const tipo = { dao: 'concussão', djinni: 'trovejante', efreeti: 'fogo', marid: 'frio' }[((ficha.esc || {}).genio || [])[0]];
    if (tipo) add({ id: 'genio', n: 'Ira do Gênio', e: String(contas.pb), tp: tipo, q: '1×/turno, ao acertar · ' + tipo });
  }
  if ((inv('golpe24') || inv('golpe')) && contas.pact)
    add({
      id: 'sobren',
      n: 'Golpe Sobrenatural',
      e: (inv('golpe') ? 1 + contas.pact.lv : contas.pact.lv) + 'd8',
      gasta: 'pacto',
      q: 'gasta 1 espaço de pacto ao rolar o dano e desliga sozinho · energia'
    });
  if (inv('bebvida24')) add({ id: 'bebvida', n: 'Bebedor de Vida', e: '1d6', q: 'arma do pacto' });
  else if (inv('bebvida')) add({ id: 'bebvida', n: 'Bebedor de Vida', e: String(Math.max(1, contas.m.car)), q: 'arma do pacto · necrótico' });
  if (feat('armasgrandes'))
    add({ id: 'gwm', n: 'Mestre de Armas Grandes', e: String(contas.pb), w: W => W.pes, q: 'arma pesada, como parte da ação de Ataque' });
  if (feat('armasgrandes14'))
    add({ id: 'gwm14', n: 'Mestre de Armas Grandes (−5/+10)', e: '10', hit: -5, w: W => W.pes && W.corpo, q: 'arma pesada corpo a corpo' });
  if (feat('atirador14')) add({ id: 'ss14', n: 'Atirador de Elite (−5/+10)', e: '10', hit: -5, w: W => W.dist, q: 'ataque à distância' });
  /* bônus no ataque / vantagem (Canalizar Divindade e afins) */
  n = nivelNaClasse(ficha, 'paladino');
  s = subclasseDe(ficha, 'paladino');
  if (n >= 3 && s === 'devocao')
    add({
      id: 'armasag',
      n: 'Arma Sagrada',
      e: '',
      hit: Math.max(1, contas.m.car),
      liga: 'canal_p',
      w: v14 ? null : W => W.corpo,
      q:
        (v14 ? '1 minuto · ataques com arma' : '10 minutos · ataques com arma corpo a corpo') +
        ' · soma CAR (' +
        comSinal(Math.max(1, contas.m.car)) +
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
  n = nivelNaClasse(ficha, 'clerigo');
  s = subclasseDe(ficha, 'clerigo');
  if (s === 'guerra' && n >= (v14 ? 2 : 3))
    add({
      id: 'golpeg',
      n: 'Golpe Guiado',
      e: '',
      hit: 10,
      gastaAtk: 'canal_c',
      q: '+10 em um ataque · gasta 1 Canalizar Divindade ao rolar e desliga sozinho'
    });
  if (nivelNaClasse(ficha, 'monge') >= 5 && temOpcionalDeClasse(ficha, 'monge', 'mirafocada'))
    add({ id: 'mirafoc', n: 'Mira Focada', e: '', hit: 2, gastaAtk: 'ki', q: '+2 em um ataque · gasta 1 ponto de ki ao rolar e desliga sozinho' });
  // Bênção fora da mesa (na mesa, o efeito da magia no token já soma o 1d4: com os dois, somava duas vezes)
  if (tem('Bênção') && !SESSAO)
    add({ id: 'bencao', n: 'Bênção', e: '', hitD: '1d4', mag: true, conc: 'Bênção', q: 'enquanto a magia durar · +1d4 nos ataques (e salvaguardas)' });
  r = res('sup');
  if (r && r.roll && /^(phb14_)?mestre$/.test(subclasseDe(ficha, 'guerreiro')))
    add({
      id: 'preciso',
      n: 'Ataque Preciso',
      e: '',
      hitD: r.roll,
      gastaAtk: 'sup',
      q: 'soma 1 dado de superioridade ao ataque · gasta ao rolar e desliga sozinho'
    });
  (ficha.dmgCustom || []).forEach(d =>
    add({ id: d.id, n: d.n, e: d.e, cust: true, q: d.q || 'criado por você', w: d.so === 'corpo' ? W => W.corpo : d.so === 'dist' ? W => W.dist : null })
  );
  return L;
}
/* o.conc: dano extra de magia de concentração. Liga sozinho enquanto a ficha concentra nela (dá para desligar com o botão)
   e desliga quando a concentração acaba. Sem concentrar nela, só vale se a pessoa ligou à mão fora da mesa (conjurada sem o site). */
function danoExtraLigado(ficha, o) {
  const v = (ficha.dmgX || {})[o.id];
  if (o.conc) {
    const concentrando = tiraAcentos(String(ficha.conc || '')).toLowerCase() === tiraAcentos(o.conc).toLowerCase();
    return concentrando ? v !== false : !SESSAO && !!v && !ficha.conc;
  }
  return o.sempre ? v !== false : o.slot ? !!v : !!v;
}
function extrasDoAtaque(ficha, contas, w, k) {
  const arma = dadosDaArma(w, k),
    o = { e: [], hit: 0, labs: [], labsA: [], gasta: [], off: [], hitD: [], adv: false, gAtk: [], offAtk: [] };
  const sit_ = k && k.sit;
  danosExtras(ficha, contas).forEach(d => {
    if (!danoExtraLigado(ficha, d)) return;
    if (
      d.id === 'marca' &&
      SESSAO &&
      ficha.marcaAlvo &&
      MAPA.toks &&
      MAPA.toks.has(ficha.marcaAlvo) &&
      MAPA.alvos.size &&
      ![...MAPA.alvos].includes(ficha.marcaAlvo)
    )
      return;
    /* Marca do Caçador: só contra o token marcado */ if (sit_ && OPORTUNIDADES_DE_DANO[d.id] && !d.slot) return;
    if (d.w && !d.w(arma)) return;
    let e = d.e;
    const et = tiposDe(d.tp || d.q)[0] || '';
    if (d.slot) {
      const v = String(ficha.dmgX[d.id]);
      if (v === 'g') {
        if (!usosLivres(ficha, contas, 'destgr')) return;
        e = d.e(1);
        if (ficha.dmgX[d.id + 'MV']) e += '+1d8';
        o.gasta.push({ res: 'destgr' });
        o.off.push(d.id);
      } else {
        const lv = v[0] === 'p' ? +v.slice(1) : +v;
        if (!espacosLivres(ficha, contas).map(String).includes(v)) return;
        e = d.e(lv);
        if (ficha.dmgX[d.id + 'MV']) e += '+1d8';
        o.gasta.push(v[0] === 'p' ? { pacto: 1 } : { slot: lv });
        o.off.push(d.id);
      }
    } else if (d.gasta) {
      const r =
        d.gasta === 'pacto'
          ? contas.pact && contas.pact.q - (+ficha.pactUsed || 0) > 0
          : (recursosDaFicha(ficha, contas).find(x => x.id === d.gasta) || { max: 0 }).max - (+(ficha.res || {})[d.gasta] || 0) > 0;
      if (!r) return;
      o.gasta.push(d.gasta === 'pacto' ? { pacto: 1 } : { res: d.gasta });
      o.off.push(d.id);
    } else if (d.gastaAtk) {
      const r = (recursosDaFicha(ficha, contas).find(x => x.id === d.gastaAtk) || { max: 0 }).max - (+(ficha.res || {})[d.gastaAtk] || 0) > 0;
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
  if (arma.corpo && ficha.sis === '2014' && k) {
    const nb = nivelNaClasse(ficha, 'barbaro'),
      q = (nb >= 17 ? 3 : nb >= 13 ? 2 : nb >= 9 ? 1 : 0) + (/meio_orc$/.test(ficha.especie || '') ? 1 : 0),
      dd = String(k.dmg || '').match(/\d*d(\d+)/);
    if (q && dd) o.cx = q + 'd' + dd[1] + 'c';
  }
  return o;
}
function bonusAtaque(X) {
  let v = 0;
  const p = [];
  ((X && X.pA) || []).forEach(d => {
    let t = d.n;
    if (d.hit) t += ' ' + comSinal(d.hit);
    if (d.hitD) {
      try {
        const r = rolaExpressao(d.hitD);
        v += r.total;
        t += ' +' + r.det;
      } catch (e) {}
    }
    if (d.adv) t += ' (vantagem)';
    p.push(t);
  });
  if (!(X && X.pA) && X && X.hitD && X.hitD.length) {
    try {
      const r = rolaExpressao(X.hitD.join('+'));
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
  return d.map((t, i) => (i && t[0] !== '-' ? '+' + t : t)).join('') + (k ? comSinal(k) : '') || '0';
}
/* usos grátis de recursos que valem como conjuração sem espaço */
/* recursos cujo botão de dado também gasta o uso e aplica o efeito na ficha (ou no token da mesa) */
const RECURSOS_DE_USAR = {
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
function recargaDe(f, r) {
  if (r.id === 'recup') return { orc: Math.ceil(nivelNaClasse(f, 'mago') / 2), max: 5 };
  if (/^Recuperação Natural(?! \(magia)/.test(r.n || '') && nivelNaClasse(f, 'druida')) return { orc: Math.ceil(nivelNaClasse(f, 'druida') / 2), max: 5 };
  if (r.id === 'astucia') return { pact: 1 };
  return null;
}
/* magia que uma característica deixa conjurar de graça: nome da magia (sem acento) → recurso(s) que pagam; vale o primeiro que a ficha tiver */
const RECURSO_MAGIA = {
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
const recursoDaMagiaGratis = (f, c, nome) =>
  [].concat(RECURSO_MAGIA[tiraAcentos(String(nome)).toLowerCase().trim()] || []).find(id => recursosDaFicha(f, c).some(x => x.id === id)) || null;
const usosLivres = (f, c, id) => {
  const R_ = recursosDaFicha(f, c).find(x => x.id === id);
  return R_ ? Math.max(0, R_.max - (+(f.res || {})[id] || 0)) : 0;
};
function gastaDanoExtra(g) {
  if (!g || !g.length) return;
  mudaFicha(f => {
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
function desligaDanoExtra(ids) {
  if (!ids || !ids.length) return;
  mudaFicha(f => {
    f.dmgX = f.dmgX || {};
    ids.forEach(i => {
      f.dmgX[i] = false;
      delete f.dmgX[i + 'MV'];
    });
  });
}
function danosExtrasHTML(ficha, contas) {
  const L = danosExtras(ficha, contas);
  const lv = espacosLivres(ficha, contas);
  const chips = L.map(d => {
    const on = danoExtraLigado(ficha, d),
      ex =
        typeof d.e === 'function'
          ? ''
          : ' · ' +
            [
              d.hit ? comSinal(d.hit) + ' no acerto' : '',
              d.hitD ? '+' + d.hitD + ' no acerto' : '',
              d.adv ? 'vantagem' : '',
              d.e ? '+' + d.e + (d.hit || d.hitD || d.adv ? ' dano' : '') : ''
            ]
              .filter(Boolean)
              .join(', ');
    if (d.slot) {
      const v = on ? String(ficha.dmgX[d.id]) : '',
        gr = d.id === 'smite' && ficha.sis !== '2014' && usosLivres(ficha, contas, 'destgr');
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
              ? ` <button class="chip${ficha.dmgX.smiteMV ? ' on' : ''}" data-a="dxtog" data-v="smiteMV" title="Morto-vivo ou corruptor: +1d8">vs. morto-vivo/corruptor` +
                ` +1d8</button>`
              : '')
          : '<span class="mute" style="font-size:13px">sem espaços de magia livres</span>'
      }</div>`;
    }
    return `<button class="chip${on ? ' on' : ''}" data-a="dxtog" data-v="${d.id}" title="${esc(d.q)}">${on ? '✓ ' : ''}${esc(d.n)}${esc(ex)}</button>${d.cust ? `<button class="chip" data-a="dxrm" data-v="${d.id}" title="Apagar" aria-label="Apagar ${esc(d.n)}">✕</button>` : ''}`;
  }).join('');
  const ativos = L.filter(d => danoExtraLigado(ficha, d) && !d.slot);
  return (
    `<div style="margin-bottom:12px"><div class="mute dica" style="font-size:13px;margin-bottom:6px">Bônus de combate — ligue o que vale` +
    ` agora e o ataque e o dano já rolam com eles:</div>` +
    `<div class="chips">${chips}<button class="chip" data-a="dxnovo">+ Personalizado</button></div>${situacaoConfigHTML(ficha, contas)}${reacaoConfigHTML(ficha, contas)}${ativos.length ? `<ul class="mute" style="font-size:12px;margin:6px 0 0;padding-left:18px">${ativos.map(d => `<li><b>${esc(d.n)}</b>: ${esc(d.q)}</li>`).join('')}</ul>` : ''}</div>`
  );
}
function contaDoAtaque(ficha, w, contas) {
  const fl = w.flag,
    a = w.attr && w.attr !== 'auto' ? w.attr : fl === 'r' ? 'des' : fl === 'f' ? (contas.m.des > contas.m.for ? 'des' : 'for') : 'for';
  const dist = fl === 'r' || (w.base || w.nome) === 'Dardo',
    duo = !dist && !ARMAS_DE_DUAS_MAOS.has(w.base || w.nome) && !(w.props || []).includes('duas') ? contas.ft.duelo : 0,
    bA = itemFunciona(w) ? +w.bonus || 0 : 0,
    bD = itemFunciona(w) ? bonusDeDanoDe(w) : 0,
    db = contas.m[a] + bD + duo + (fl === 'f' ? contas.wuju : 0);
  const pr = profArma(ficha, contas, w),
    mb = municaoBonus(ficha, w),
    dT = db + mb;
  return { a, pr, hit: contas.m[a] + (pr ? contas.pb : 0) + bA + mb + (dist ? contas.ft.atkDist : 0), dmg: w.dado + (dT ? comSinal(dT) : '') };
}
