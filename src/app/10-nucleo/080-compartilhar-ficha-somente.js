/* ---------- Compartilhar ficha (somente leitura) ---------- */
function linkFicha(f) {
  return location.origin + location.pathname + '#ver/' + usuarioLogado.id + '/' + f.id;
}
function compartilharHTML(ficha) {
  if (ficha.id === ID_SO_LEITURA) return '';
  if (!SUPABASE || !usuarioLogado)
    return (
      `<div class="card"><h3>Compartilhar ficha</h3><p class="mute" style="margin:0;font-size:14px">` +
      (window.NUVEM ? 'Entre na sua conta (botão no topo) para gerar um link de visualização.' : 'Disponível no site com conta (banco de dados conectado).') +
      `</p></div>`
    );
  return (
    `<div class="card"><h3>Compartilhar ficha</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 8px">Gera um link para amigos verem esta ficha. Eles podem olhar e` +
    ` rolar dados, mas não editam nada.</p>\n <label class="row" style="gap:8px;cursor:pointer">` +
    `<input type="checkbox" data-a="compart" ${ficha.compartilhada ? 'checked' : ''}` +
    ` style="width:20px;min-height:20px"> Permitir visualização por link</label>\n ` +
    (ficha.compartilhada
      ? `<div class="expr" style="margin-top:8px">` +
        `<input id="comp-l" readonly value="${esc(linkFicha(ficha))}" aria-label="Link da ficha">` +
        `<button class="btn pri" data-a="compcopia">Copiar</button></div>` +
        `<p class="mute" style="font-size:13px;margin:6px 0 0">Desmarque para parar de compartilhar: o link deixa de funcionar.` +
        `</p>`
      : '') +
    `</div>`
  );
}
async function verFicha(usuario, i) {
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
    const r = await SUPABASE.rpc('ficha_compartilhada', { p_user: usuario, p_id: i });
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
      `<div class="info" style="margin-top:20px">Não foi possível abrir essa ficha. O link pode estar errado ou o dono parou` +
      ` de compartilhar.<br><button class="btn sm" data-a="versair" style="margin-top:8px">Ir para o início</button></div>`;
  }
}
function grupoAuto(item) {
  const d = TALENTOS_E_ITENS.I[item.k] || {};
  if (d.cat === 'Aprimorado') return 'Aprimorados';
  if (d.cat === 'Modificação') return 'Modificações';
  if (d.rar || d.cat === 'Mágico' || (d.pk === 'hb' && d.fx)) return d.uso ? 'Consumíveis' : 'Mágicos';
  if (d.cat === 'Poção' || d.cat === 'Alquímico' || d.uso || /poção|ração|frasco|antitoxina|água benta|óleo/i.test(item.n)) return 'Consumíveis';
  if (/flecha|virote|bala|dardo|adaga|azagaia|machadinha|lança|arma/i.test(item.n)) return 'Armas e munição';
  if (/ferramenta|kit|suprimento|utensílio|instrumento|alaúde|flauta|lira|tambor|jogo|baralho/i.test(item.n)) return 'Ferramentas e kits';
  if (d.cat === 'Equipamento' || /pacote|mochila|corda|tocha|saco|barraca|roupa|robe/i.test(item.n)) return 'Equipamento';
  return 'Outros';
}
function aplicaMaestria(maestria, src, alv, atingidos) {
  if (!SESSAO || !maestria) return;
  const marca = { src: src.id, n: 1, anc: 'src' };
  if (maestria.k === 'raspao') {
    if (maestria.mod > 0)
      alv
        .filter(t => !atingidos.includes(t.id))
        .forEach(t => {
          danoAplica(t.id, maestria.mod, maestria.tp, 'Raspão', false, true);
          avisaNaMesa('Raspão: ' + nomeVisto(t) + ' sofre ' + maestria.mod + ' mesmo com o erro.');
        });
    return;
  }
  if (!atingidos.length) return;
  if (maestria.k === 'derrubar') {
    pedeSalvaguarda({ alvos: atingidos, at: 'con', cd: maestria.cd, nome: 'Derrubar', cond: ['caido'], src: src.id });
    return;
  }
  if (maestria.k === 'lentidao') {
    pedeCondicoes(atingidos, [], 'Lentidão', { ...marca, vp: -3, q: 'ini' });
    return;
  }
  if (maestria.k === 'enfraquecer') {
    pedeCondicoes(atingidos, [], 'Enfraquecer', { ...marca, aa: -1, atk: 2, q: 'ini' });
    return;
  }
  if (maestria.k === 'afligir') {
    pedeCondicoes(atingidos, [], 'Afligir', { ...marca, vx: 1, uma: 1, q: 'fim' });
    return;
  }
  if (maestria.k === 'empurrao') {
    const G = atingidos.filter(id => {
      const t = MAPA.toks.get(id);
      return t && (+t.tam || 1) <= 2;
    });
    if (G.length) pedeCondicoes(G, [], 'Empurrão', { emp: 1, mt: 3, src: src.id });
    return;
  }
  if (maestria.k === 'trespassar') avisaNaMesa('Trespassar: você pode atacar outra criatura a 1,5 m do alvo (sem o modificador no dano, 1×/turno).');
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
      artifice: { armeiro: ['', 'p'], ferreiro: ['m', ''], ef24_artilheiro: ['Arco longo,Besta de mão,Besta pesada,Zarabatana,Mosquete,Pistola', ''] },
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
      artifice: { armeiro: ['', 'p'], ferreiro: ['m', ''], ef24_artilheiro: ['Arco longo,Besta de mão,Besta pesada,Zarabatana,Mosquete,Pistola', ''] },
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
    lista = [],
    ar = ARMADURAS[ficha.armadura] || ARMADURAS.nenhuma;
  if (contas.trArm)
    lista.push([
      1,
      `Sem treino em armadura ${CATEGORIA_DA_ARMADURA[ar[2]]}: desvantagem em testes de atributo, salvaguardas e ataques de Força e Destreza, e você não pode` +
        ` conjurar magias. As rolagens já aplicam a desvantagem.`
    ]);
  if (contas.trEsc)
    lista.push([
      1,
      v14 ? 'Sem proficiência com escudo: você sofre as mesmas penalidades de armadura sem proficiência.' : 'Sem treino com escudo: ele não soma à sua CA.'
    ]);
  if (contas.forBaixa) lista.push([1, `Força abaixo de ${contas.forReq} para esta armadura: −3 m de deslocamento.`]);
  if (contas.furtDes) lista.push([0, 'Esta armadura dá desvantagem em Furtividade (já aplicada na rolagem).']);
  return lista
    .map(([w, t]) => `<p style="margin:8px 0 0;font-size:13px;${w ? 'color:var(--acc)' : ''}" class="${w ? '' : 'mute'}">${w ? '⚠ ' : ''}${esc(t)}</p>`)
    .join('');
}
function treinoHTML(f, contas) {
  const automatico = treinoDe({ ...f, treinoX: {} }),
    manual = f.treinoX || {},
    treino = contas.tr;
  const item = (k, n, auto) =>
    auto
      ? `<span class="chip on" style="cursor:default">✓ ${n}</span>`
      : manual[k]
        ? `<button class="chip on" data-a="trtog" data-v="${k}" title="Marcado por você. Toque para remover.">✓ ${n} ✕</button>`
        : `<button class="chip" data-a="trtog" data-v="${k}" title="Marcar à mão">+ ${n}</button>`;
  const esp =
    [...automatico.armas].map(n => `<span class="chip on" style="cursor:default">✓ ${esc(n)}</span>`).join('') +
    (manual.armas || [])
      .filter(n => !automatico.armas.has(n))
      .map(n => `<button class="chip on" data-a="trarmrm" data-v="${esc(n)}" title="Toque para remover">✓ ${esc(n)} ✕</button>`)
      .join('');
  const opc = ARMAS_DND.map(w => w[0]).filter(n => !treino.armas.has(n));
  return (
    `<div class="card"><h3>Treinamento com armas e armaduras</h3>` +
    `<p class="mute dica" style="font-size:13px;margin:0 0 8px">Calculado pelas suas classes, subclasse, escolhas, espécie` +
    ` e talentos. Marque à mão o que vier de outra fonte.</p>\n ` +
    `<div class="chips">${item('s', 'Armas simples', automatico.s)}${item('m', 'Armas marciais', automatico.m)}` +
    (automatico.fl && !automatico.m && !manual.m ? '<span class="chip on" style="cursor:default">✓ Marciais com Acuidade ou Leve</span>' : '') +
    (automatico.L && !automatico.m && !manual.m ? '<span class="chip on" style="cursor:default">✓ Marciais Leves</span>' : '') +
    `${esp}</div>\n ` +
    `<div class="chips" style="margin-top:6px">${item('l', 'Armadura leve', automatico.l)}${item('md', 'Armadura média', automatico.md)}${item('p', 'Armadura pesada', automatico.p)}${item('e', 'Escudo', automatico.e)}` +
    `</div>\n ` +
    (opc.length
      ? `<div class="expr" style="margin-top:8px">` +
        `<select id="tr-arma" aria-label="Arma específica">${opc.map(n => `<option>${esc(n)}</option>`).join('')}</select>` +
        `<button class="btn sm" data-a="trarmadd">+ Arma específica</button></div>`
      : '') +
    `\n <details style="margin-top:8px">` +
    `<summary class="mute" style="font-size:13px;cursor:pointer">De onde vem cada treinamento</summary>` +
    `<ul style="margin:6px 0 0;padding-left:18px;font-size:13px">` +
    (treino.fontes.map(([fo, l]) => `<li><b>${esc(fo)}:</b> ${esc(l.join(', '))}</li>`).join('') || '<li>Nenhum</li>') +
    `</ul>` +
    (treino.auto
      ? ''
      : `<p class="mute" style="font-size:13px;margin:6px 0 0">Sua classe principal não tem esses dados aqui, então as` +
        ` penalidades não são aplicadas e as armas contam como proficientes. Para tirar a proficiência de uma arma, use Editar nela.</p>`) +
    `</details></div>`
  );
}
function treinoDe(ficha) {
  const v = ficha.sis === '2014' ? '2014' : '2024',
    tabela = TREINO[v],
    treino = { s: false, m: false, fl: false, L: false, armas: new Set(), l: false, md: false, p: false, e: false, fontes: [], auto: true };
  const dar = (par, fonte) => {
    if (!par) return;
    const [w, a] = par;
    let deu = [];
    (w || '')
      .split(',')
      .map(x => x.trim())
      .filter(Boolean)
      .forEach(parte => {
        if (parte === 's') {
          treino.s = true;
          deu.push('armas simples');
        } else if (parte === 'm') {
          treino.m = true;
          deu.push('armas marciais');
        } else if (parte === 'fl') {
          treino.fl = true;
          deu.push('marciais com Acuidade ou Leve');
        } else if (parte === 'L') {
          treino.L = true;
          deu.push('marciais Leves');
        } else {
          treino.armas.add(parte);
          deu.push(parte);
        }
      });
    (a || '')
      .split(',')
      .map(x => x.trim())
      .filter(Boolean)
      .forEach(x => {
        if (x === 'l') {
          treino.l = true;
          deu.push('armadura leve');
        } else if (x === 'm') {
          treino.md = true;
          deu.push('armadura média');
        } else if (x === 'p') {
          treino.p = true;
          deu.push('armadura pesada');
        } else if (x === 'e') {
          treino.e = true;
          deu.push('escudo');
        }
      });
    if (deu.length) treino.fontes.push([fonte, deu]);
  };
  (ficha.classes || []).forEach((classe, i) => {
    const k = classe.c,
      primeira = primeiraDoLado(ficha, i), // em gestalt, a primeira de cada lado dá o treino completo
      tab = primeira ? tabela.base : tabela.multi;
    // classe sem dados de treino (a maioria das de fãs): não há penalidade, e a subclasse ainda dá o treino dela
    if (!(k in tabela.base)) {
      if (i === 0) treino.auto = false;
    } else dar(tab[k], (CLASSES[k] || { n: k }).n + (primeira ? '' : ' (multiclasse)'));
    // a chave da ficha traz o livro (tce_armeiro, phb14_vida); a da tabela, só o nome
    const daClasse = tabela.sub[k] || {},
      sb = classe.sk && (daClasse[classe.sk] || daClasse[classe.sk.replace(/^[a-z]+\d*_/, '')]);
    if (sb) {
      const S = (REGRAS_DND.SUB[k] || {})[classe.sk];
      dar(sb, S ? S.n : classe.sk);
    }
  });
  if (tabela.esp && tabela.esp[ficha.especie]) dar(tabela.esp[ficha.especie], 'Espécie');
  const E = ficha.esc || {};
  if ((E.ordemD || []).includes('protetor')) dar(['m', 'p'], 'Ordem Divina: Protetor');
  if ((E.ordemP || []).includes('guardiao')) dar(['m', 'm'], 'Ordem Primal: Guardião');
  (ficha.tl || []).forEach(t => {
    if (TREINO_DE_ARMADURA[t.k]) dar(TREINO_DE_ARMADURA[t.k], (TALENTOS_E_ITENS.T[t.k] || { n: t.k }).n);
  });
  // armas à escolha de subclasse, espécie e talento (40-ficha/266)
  const escolhidas = ehSw(ficha) ? [] : Object.keys(ficha.escAp || {}).filter(id => id.startsWith('arma:'));
  if (escolhidas.length) dar([escolhidas.map(id => id.slice(5)).join(','), ''], 'Suas escolhas');
  const X = ficha.treinoX || {};
  const xw = [X.s && 's', X.m && 'm', ...(X.armas || [])].filter(Boolean).join(','),
    xa = [X.l && 'l', X.md && 'm', X.p && 'p', X.e && 'e'].filter(Boolean).join(',');
  if (xw || xa) dar([xw, xa], 'Marcado por você');
  return treino;
}
function armaBase(nome) {
  if (nome && typeof nome === 'object') {
    if (nome.base) return nome.base;
    if (nome.swk) return null; // arma do SW5e: "Pistola blaster" não é a Pistola do D&D
    nome = nome.nome;
  }
  return (
    Object.keys(PROFS.MAEST)
      .filter(k => new RegExp('^' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\b|$)', 'i').test(String(nome || '').trim()))
      .sort((a, b) => b.length - a.length)[0] || null
  );
}
const ARMAS_SIMPLES = PROFS.SIMPLES || [
  ...['Adaga', 'Azagaia', 'Bordão', 'Clava', 'Clava grande', 'Foice curta', 'Lança', 'Maça', 'Machadinha', 'Martelo leve'],
  ...['Dardo', 'Besta leve', 'Arco curto', 'Funda']
];
function profArma(ficha, contas, w) {
  if (w.profMan !== undefined && w.profMan !== '') return !!w.profMan;
  // a arma do SW5e guarda a proficiência de quando entrou na ficha; a subclasse pode ter vindo depois
  if (w.profMan === undefined && w.prof === false) return !!SW_ARMAS[w.swk] && swProficiente(ficha, SW_ARMAS[w.swk]);
  if (treinoDaArmaEscolhida(ficha, w) || ehArmaDoPacto(ficha, w)) return true; // arma de kensei (40-ficha/246) e do pacto (255)
  if (w.swk) return true; // arma do SW5e: a proficiência já foi decidida pela classe (swProficiente)
  const treino = (contas && contas.tr) || treinoDe(ficha),
    base = armaBase(w);
  if (!base || treino.auto === false) return true; // sem os dados da classe, ninguém perde a proficiência
  if (treino.armas.has(base) || treino.armas.has(w.profComo)) return true; // profComo: a Lâmina Solar aceita quem usa espada curta
  const simples = ARMAS_SIMPLES.includes(base);
  if (simples) return treino.s;
  if (treino.m) return true;
  if (treino.fl && (ARMAS_LEVES.includes(base) || ARMAS_DE_ACUIDADE.includes(base))) return true;
  if (treino.L && ARMAS_LEVES.includes(base)) return true;
  return false;
}

/* ---------- Oportunidades de dano ----------
   Ao acertar com o combate automático, confere na ficha, no mapa e no turno o que pode entrar no dano e pergunta antes de rolar.
   Cada recurso tem um modo por ficha, em f.sit: '' pergunta, 's' usa sempre que valer, 'n' nunca. */
const OPORTUNIDADES_DE_DANO = {
  furtivo: { t: 1 },
  fanatico: { t: 1, furia: 1 },
  frenesi: { t: 1, furia: 1, descuid: 1 }, // Frenesi (2024): em fúria e usando o Ataque Descuidado, com ou sem a vantagem (Golpe Brutal)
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
  sobren: { t: 1 },
  // livros extras (bloco K, 40-ficha/208)
  aasimar: { t: 1 },
  revelacao: { t: 1 },
  surpresa: { t: 1 },
  angelical: { t: 1 },
  elemfuria: { furia: 1 },
  // subclasses de 2014, bloco B (40-ficha/203): Poder Gigante, Golpe Hábil, Corpo Astral, Emboscador Terrível, Enxame Reunido
  gigante: { t: 1 },
  golpehabil: { t: 1 },
  corpoastral: { t: 1 },
  emboscador: { t: 1 },
  enxame: { t: 1 },
  // maestrias do SW5e (40-ficha/223). perto: outro inimigo do alvo colado nele
  mae_furtiva: { t: 1, van: 'ataque com vantagem: vale se você estava escondido' },
  mae_guerrilha: { t: 1, perto: 1 },
  mae_investida: { t: 1 },
  mae_montada: { t: 1 },
  // Golpe Duplo do sentinela: um dos dois por rodada (ou)
  golpeduplo: { t: 1, rodada: 1, ou: 'golpefocado' },
  golpefocado: { t: 1, rodada: 1, ou: 'golpeduplo' }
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
/* já usou nesta rodada, mesmo que na vez de outra criatura? */
const rodadaDaChave = chave => String(chave || '').replace(/\|.*\|/, '|');
const usouNaRodada = (token, id) => {
  const agora = situacaoTurno();
  const marcas = [((idDoTurnoAtual(token) && economiaDe(token).us) || {})[id], (COMBATE.us || {})[id]];
  return !!agora && marcas.some(chave => chave && rodadaDaChave(chave) === rodadaDaChave(agora));
};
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
/* Ataque Furtivo: em quais alvos vale e por quê (vantagem, aliado colado ou o duelo do Espadachim) */
function alvosDoFurtivo(ficha, src, alvos, van, nivelDeLadino) {
  const espadachim = nivelDeLadino >= 3 && /espadachim$/.test(subclasseDe(ficha, 'ladino'));
  const duelo = token =>
    espadachim &&
    quadradosEntre(src, token) <= 1 &&
    ![...MAPA.toks.values()].some(x => x.id !== src.id && x.id !== token.id && quadradosEntre(x, src) <= 1 && estaDePe(x));
  const motivoNoAlvo = id => {
    const token = MAPA.toks.get(id);
    const vantagem = van(id);
    if (!token || vantagem < 0) return '';
    if (vantagem > 0) return 'ataque com vantagem';
    const aliado = situacaoAliado(src, token);
    if (aliado) return nomeVisto(aliado) + ' está colado no alvo';
    if (typeof furtivoPerspicaz === 'function' && furtivoPerspicaz(ficha)) return 'Combatente Perspicaz'; // 40-ficha/203
    return duelo(token) ? 'duelo: ninguém mais perto de você' : '';
  };
  const motivos = [...alvos].map(id => [id, motivoNoAlvo(id)]).filter(x => x[1]);
  return { ids: motivos.map(x => x[0]), motivo: motivos.length ? motivos[0][1] : '' };
}
function poeGolpesAstutos(ficha, contas, lad, o) {
  const cd = 8 + contas.pb + contas.m.des;
  o.gol = GOLPES_ASTUTOS.filter(g => lad >= g.nv && (!g.sk || subclasseDe(ficha, 'ladino') === g.sk)).map(g => g.k);
  o.gmax = lad >= 11 ? 2 : 1;
  o.cd = cd;
  o.dados = Math.ceil(lad / 2);
}
/* o Golpe Brutal só vale sem vantagem: ligado na ficha, o Ataque Descuidado deixa de dar vantagem (extrasDoAtaque acima) */
const golpeBrutalLigado = (ficha, contas) =>
  !!(ficha.dmgX || {}).brutal && !!(ficha.dmgX || {}).descuid && danosExtras(ficha, contas).some(dano => dano.id === 'brutal');
/* quantas vezes ainda dá para gastar o recurso do dano extra */
function usosQueRestam(ficha, contas, d) {
  if (d.gasta === 'swforca') return { n: 'pontos de Força', q: ((contas.swp || {}).forca || {}).resta || 0 };
  return d.gasta === 'pacto'
    ? { n: 'espaço de pacto', q: contas.pact ? contas.pact.q - (+ficha.pactUsed || 0) : 0 }
    : (x => (x ? { n: x.n, q: x.max - (+(ficha.res || {})[d.gasta] || 0) } : { q: 0 }))(recursosDaFicha(ficha, contas).find(x => x.id === d.gasta));
}
function situacaoOpcoes(ficha, w, src, alvos, van) {
  const contas = calcula(ficha),
    k = contaDoAtaque(ficha, w, contas),
    arma = dadosDaArma(w, k),
    v14 = ficha.sis === '2014',
    oportunidades = [],
    lad = nivelNaClasse(ficha, 'ladino'),
    sl = espacosLivres(ficha, contas);
  for (const dano of danosExtras(ficha, contas)) {
    const regra = OPORTUNIDADES_DE_DANO[dano.id];
    if (!regra || modoDaOportunidade(ficha, dano.id) === 'n' || (dano.w && !dano.w(arma))) continue;
    if ((regra.t || (dano.id === 'smite' && !v14)) && situacaoUsou(src, dano.id)) continue;
    if (regra.rodada && (usouNaRodada(src, dano.id) || usouNaRodada(src, regra.ou))) continue;
    if (regra.furia && !(ficha.dmgX || {}).furia) continue;
    let mot = '',
      ids;
    if (dano.id === 'furtivo') {
      const furtivo = alvosDoFurtivo(ficha, src, alvos, van, lad);
      ids = furtivo.ids;
      mot = furtivo.motivo;
      if (!ids.length) continue;
    }
    if (regra.descuid) {
      if (!(ficha.dmgX || {}).descuid) continue;
      mot = 'em fúria, usando o Ataque Descuidado';
    }
    // semVan (Golpe Brutal): precisa do Ataque Descuidado ligado e de um ataque que saiu sem vantagem
    if (regra.semVan) {
      if (!(ficha.dmgX || {}).descuid || alvos.some(id => van(id) > 0)) continue;
      mot = 'sem a vantagem do Ataque Descuidado';
    }
    if (regra.van) {
      if (!alvos.some(id => van(id) > 0)) continue;
      mot = typeof regra.van === 'string' ? regra.van : 'ataque com vantagem, em fúria';
    } else if (regra.furia && !mot) mot = 'em fúria';
    if (regra.perto) {
      const colado = id => MAPA.toks.has(id) && situacaoAliado(src, MAPA.toks.get(id));
      ids = alvos.filter(colado);
      if (!ids.length) continue;
      mot = nomeVisto(colado(ids[0])) + ' está colado no alvo';
    }
    if (regra.favorito) {
      ids = alvos.filter(id => window.ehInimigoFavorito(ficha, MAPA.toks.get(id)));
      if (!ids.length) continue;
      mot = 'inimigo favorito';
    }
    if (regra.ferido) {
      ids = alvos.filter(id => {
        const i = infoDoToken(MAPA.toks.get(id) || {});
        return i.pv && i.pv[1] > 0 && i.pv[0] < i.pv[1];
      });
      if (!ids.length) continue;
      mot = 'o alvo já está ferido';
    }
    const oportunidade = {
      id: dano.id,
      n: dano.n,
      tp: tiposDe(dano.tp || dano.q)[0] || '',
      mot: mot || (regra.t ? 'uma vez por turno' : ''),
      livre: !!regra.t && !dano.gasta && !dano.slot
    };
    if (dano.slot) {
      const gr = dano.id === 'smite' && !v14 ? usosLivres(ficha, contas, 'destgr') : 0;
      if ((!sl.length && !gr) || (ficha.dmgX || {})[dano.id]) continue;
      if (!v14 && !ehAVezDoToken(src)) continue;
      if (!v14 && economiaLigada(src) && economiaDe(src).bo) continue;
      oportunidade.op = [
        ...(gr ? [{ v: 'g', n: 'Grátis', e: dano.e(1) }] : []),
        ...sl.map(l => {
          const L = String(l)[0] === 'p' ? +String(l).slice(1) : l;
          return { v: String(l), n: (String(l)[0] === 'p' ? 'Pacto ' : '') + L + 'º', e: dano.e(L) };
        })
      ];
      oportunidade.mot = v14
        ? 'gasta um espaço de magia'
        : gr
          ? 'grátis 1×/descanso longo, ou um espaço; gasta a ação bônus'
          : 'gasta um espaço e a ação bônus';
    } else {
      oportunidade.e = dano.e;
      if (dano.gasta) {
        const R_ = usosQueRestam(ficha, contas, dano);
        if (R_.q <= 0) continue;
        oportunidade.gasta = dano.gasta;
        oportunidade.mot = 'restam ' + R_.q + ' de ' + R_.n;
      }
    }
    if (dano.id === 'furtivo' && !v14 && lad >= 5) {
      poeGolpesAstutos(ficha, contas, lad, oportunidade);
    }
    if (dano.medico) oportunidade.medico = 1;
    if (dano.efx && EFEITOS_EXTRAS[dano.efx]) {
      oportunidade.efx = dano.efx;
      oportunidade.cdx = 8 + contas.pb + contas.m.sab;
    }
    if (dano.id === 'manobra') {
      const mk = manobrasConhecidas(ficha); // 40-ficha/267
      oportunidade.mn = MANOBRAS_COM_SALVAGUARDA.filter(x => mk.includes(x.k)).map(x => x.k);
      oportunidade.cdm = 8 + contas.pb + Math.max(contas.m.for, contas.m.des);
    }
    oportunidade.modo = modoDaOportunidade(ficha, dano.id);
    oportunidades.push(oportunidade);
  }
  // Destruições em magia (Colérica, Cegante...): 40-ficha/165-destruicoes
  oportunidades.push(...destruicoesNoAcerto(ficha, contas, arma, src, sl));
  // talentos de 2024 que mexem no golpe (Atacante Selvagem, Esmagador...): 40-ficha/065-talentos-de-golpe
  oportunidades.push(...talentosDeGolpe(ficha, w, src));
  return oportunidades;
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
function situacaoErro(ficha, w, src, alvo, falta, refaz, inspiracao, natural) {
  const lista = situacaoLigada(src)
    ? [...ajudasNoErro(ficha, falta), ...caosNoErro(ficha, natural, falta), ...window.matadorNoErro(ficha, src, alvo, falta)]
    : []; // 40-ficha/242 e mod/ficha/244
  if (!lista.length && !inspiracao) return;
  COMBATE.sitE = { refaz, L: lista, f: ficha.id, src };
  const soUma = lista.length === 1 && modoDaOportunidade(ficha, lista[0].d.id) === 's';
  if (soUma) {
    const aviso = $('#toast');
    if (aviso) aviso.classList.remove('show');
    act.siterro({ dataset: { v: lista[0].d.id } });
    return;
  }
  janelaDoErro(alvo, lista, inspiracao);
}
/* o que soma ao ataque e ainda pode alcançar a CA (falta: quanto faltou) */
function ajudasNoErro(ficha, falta) {
  const contas = calcula(ficha);
  return danosExtras(ficha, contas)
    .filter(d => SITUACAO_ERRO[d.id] && modoDaOportunidade(ficha, d.id) !== 'n')
    .map(d => {
      const recurso = recursosDaFicha(ficha, contas).find(x => x.id === d.gastaAtk);
      const q = recurso ? recurso.max - (+(ficha.res || {})[d.gastaAtk] || 0) : 0;
      return { d, q, mx: d.hit || +(String(d.hitD).match(/d(\d+)/) || [])[1] || 0 };
    })
    .filter(x => x.q > 0 && x.mx >= falta);
}
/* inspiracao: o que inspiracaoNoAtaque (093) devolve, ou null */
function janelaDoErro(alvo, lista, inspiracao) {
  COMBATE.inspAtaque = inspiracao;
  const aviso = $('#toast');
  if (aviso) aviso.classList.remove('show');
  abreJanela(
    `<h3>🎯 Errou${lista.length ? ' por pouco' : ''}</h3><p>O ataque contra <b>${esc(nomeVisto(alvo))}</b> ${lista.length ? 'quase acertou' : 'errou'}. ` +
      `Quer usar algo?</p><div style="display:grid;gap:8px">` +
      lista
        .map(
          x =>
            `<button class="btn" data-a="siterro" data-v="${x.d.id}" style="justify-content:space-between">` +
            `<span>${esc(x.d.n)}</span><b>${x.d.hit ? '+' + x.d.hit : '+' + x.d.hitD} ` +
            `<small class="mute">(restam ${x.q})</small></b></button>`
        )
        .join('') +
      (inspiracao ? botaoDaInspiracaoNoAtaque(inspiracao) : '') +
      `<button class="btn ghost" data-a="fechamodal">Deixar errar</button></div>`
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
    chei = { ...ficha, insp: true, res: {}, slots: {}, pactUsed: 0, rx: {}, reaM: {}, magias: (ficha.magias || []).map(m => ({ ...m, prep: true })) },
    tenta = ficha => {
      const nomes = new Set();
      for (const q of [
        { t: contas.ca, n: 10, ca: contas.ca, c: true },
        { t: contas.ca, n: 10, ca: contas.ca, c: false }
      ])
        for (const tp of ['cortante', 'fogo'])
          try {
            reacaoFicha(ficha, contas, null, 9, tp, q, '').forEach(x => nomes.add(x.n));
          } catch (e) {}
      try {
        for (const at of ['des', 'sab']) salvaguardaOpcoes(ficha, contas, at, { tot: 5, cd: 15, n: 5, b: 20 }, new Set()).forEach(x => nomes.add(x.n));
      } catch (e) {}
      if (magiaMaisBarata(ficha, contas, 'contramágica')) nomes.add('Contramágica');
      if (magiaMaisBarata(ficha, contas, 'farpas prateadas')) nomes.add('Farpas Prateadas');
      if ((ficha.magias || []).length && magiaMaisBarata(ficha, contas, 'repreensão infernal')) nomes.add('Repreensão Infernal');
      return nomes;
    },
    T = tenta(chei),
    A_ = tenta({ ...ficha, reaM: {} });
  T.forEach(n => vis.set(n, A_.has(n) ? '' : (ficha.magias || []).some(m => m.nome === n && m.prep === false) ? 'não preparada' : 'sem uso ou espaço agora'));
  opcoesDeFeitico(ficha).forEach(x => {
    const n = String(x.n).replace(/^.*[:·] ?/, '');
    if (REACAO_AJUDA.test(n) && !vis.has(n)) vis.set(n, '');
  });
  if (Object.values(ficha.esc || {}).some(L => Array.isArray(L) && L.includes('riposte'))) vis.set('Contra-ataque', '');
  revidesDoSw5e(ficha).forEach(n => vis.set(n, '')); // 40-ficha/223
  [
    [['sentinela', 'sentinela14'], 'Sentinela'],
    [['haste', 'haste14'], 'Ataque Reativo'],
    [['matamagos14'], 'Matador de Magos']
  ].forEach(([k, n]) => {
    if (temTalento(ficha, k)) vis.set(n, n === 'Ataque Reativo' && !(ficha.armas || []).some(w => armaHaste(w, ficha)) ? 'sem arma de haste em uso' : '');
  });
  nomesDasReacoesQueFaltavam(ficha, contas).forEach(([nome, falta]) => vis.set(nome, falta)); // 40-ficha/232
  if (temGuardiaoVigilante(ficha)) {
    const usos = recursosDaFicha(ficha, contas).find(recurso => /^Guardião Vigilante/.test(recurso.n));
    vis.set('Guardião Vigilante', usos && usosLivres(ficha, contas, usos.id) < 1 ? 'sem uso agora' : '');
  }
  return [...vis];
}
function reacaoConfigHTML(ficha, contas) {
  let lista = [];
  try {
    lista = reacaoLista(ficha, contas);
  } catch (e) {}
  if (!lista.length) return '';
  return (
    `<details class="pvmax reacfg" data-pko="reacfg"${livrosAbertos.reacfg ? ' open' : ''}>` +
    `<summary>⚡ Reações no combate automático ` +
    `<span class="mute">(${lista.filter(x => !x[1]).length} de ${lista.length} prontas)</span></summary>` +
    `<p class="mute" style="font-size:13px;margin:6px 0">Na mesa, com a iniciativa rolando, o site pergunta na hora certa:` +
    ` depois do acerto e antes do dano, ou quando uma salvaguarda falha.</p>` +
    lista
      .map(
        ([n, e]) =>
          `<div class="realst"><span><b>${esc(n)}</b><small>${e ? esc(e) : 'pronta'}</small></span>` +
          (n === 'Contramágica' ? '<span class="mute" style="font-size:13px">sempre pergunta</span>' : reacaoSelecionado(n, modoDaReacao(ficha, n))) +
          `</div>`
      )
      .join('') +
    `</details>`
  );
}
function situacaoConfigHTML(ficha, c) {
  const lista = danosExtras(ficha, c).filter(d => OPORTUNIDADES_DE_DANO[d.id] || SITUACAO_ERRO[d.id]);
  if (!lista.length) return '';
  return (
    `<details class="pvmax sitcfg" data-pko="sitcfg"${livrosAbertos.sitcfg ? ' open' : ''}>` +
    `<summary>🎯 Perguntas no combate automático</summary>` +
    `<p class="mute" style="font-size:13px;margin:6px 0">Na mesa, com o combate ligado, o site percebe quando cada recurso` +
    ` vale. Escolha o que ele faz.</p>` +
    lista
      .map(
        d =>
          `<label class="sitm" style="padding:6px 0;border-top:1px solid var(--line)"><span>${esc(d.n)}</span>` +
          `<select data-sitm="${d.id}">${situacaoSelecionado(modoDaOportunidade(ficha, d.id))}</select></label>`
      )
      .join('') +
    `</details>`
  );
}

/* ---------- Dano extra ligável (Ataque Furtivo, Fúria, Destruição Divina...) ---------- */
const ARMAS_PESADAS = ['Alabarda', 'Espada grande', 'Glaive', 'Machado grande', 'Malho', 'Pique', 'Lança de montaria', 'Besta pesada', 'Arco longo'];
const nivelNaClasse = (f, k) => (f.classes || []).filter(x => x.c === k).reduce((s, x) => s + (+x.n || 0), 0),
  subclasseSemPacote = (sk, v14) => String(sk || '').replace(v14 ? /^(phb14|xge14|tce14|scag14|dmo14)_/ : /^(xge|tce|scag)_/, ''),
  subclasseDe = (f, k) => subclasseSemPacote(((f.classes || []).find(x => x.c === k) || {}).sk, f.sis === '2014');
function dadosDaArma(w, ataque) {
  const b = armaBase(w) || '',
    p = w.props || [];
  return {
    dist: w.flag === 'r',
    corpo: w.flag !== 'r',
    acui: w.flag === 'f' || ARMAS_DE_ACUIDADE.includes(b),
    pes: p.includes('pesada') || ARMAS_PESADAS.includes(b),
    forca: ataque.a === 'for',
    arma: w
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
/* dano extra preso a um alvo só: com alguém marcado no mapa, vale apenas contra o token guardado na ficha.
   Quem guarda e passa adiante: mod/ficha/250 (arco) e 254 (Marca do Caçador e Bruxaria) */
const CAMPO_DO_ALVO_UNICO = { marca: 'marcaAlvo', bruxaria: 'bruxAlvo', arcojura: 'juraAlvo' };
function valeSoContraOutro(ficha, idDoDano) {
  const escolhido = ficha[CAMPO_DO_ALVO_UNICO[idDoDano]];
  return !!(SESSAO && escolhido && MAPA.toks && MAPA.toks.has(escolhido) && MAPA.alvos.size && !MAPA.alvos.has(escolhido));
}
function extrasDoAtaque(ficha, contas, w, ataque) {
  const arma = dadosDaArma(w, ataque),
    extras = { e: [], hit: 0, labs: [], labsA: [], gasta: [], off: [], hitD: [], adv: false, gAtk: [], offAtk: [] };
  const sit_ = ataque && ataque.sit;
  danosExtras(ficha, contas).forEach(dano => {
    if (!danoExtraLigado(ficha, dano)) return;
    if (valeSoContraOutro(ficha, dano.id)) return;
    // Voto de Inimizade: com alvo no mapa, a vantagem é só contra o jurado (vantagemNoAtaque, mod/mesa/239)
    if (dano.id === 'votoini' && SESSAO && MAPA.toks && MAPA.alvos.size && regraLigada('van') && tokenDaFichaAberta()) return;
    if (sit_ && OPORTUNIDADES_DE_DANO[dano.id] && !dano.slot) return;
    // soNoTurno (Ataque Descuidado): em combate, fora do seu turno (ataque de oportunidade, reação) não vale
    if (dano.soNoTurno && SESSAO && iniciativaLigada() && tokenDaFichaAberta() && !ehAVezDoToken(tokenDaFichaAberta())) return;
    // Golpe Brutal (bárbaro 9º, 2024) ligado antes de atacar: abre mão da vantagem do Ataque Descuidado neste ataque
    if (dano.id === 'descuid' && golpeBrutalLigado(ficha, contas)) return;
    if (dano.w && !dano.w(arma)) return;
    let expressao = dano.e;
    const et = tiposDe(dano.tp || dano.q)[0] || '';
    if (dano.slot) {
      const escolhido = String(ficha.dmgX[dano.id]);
      if (escolhido === 'g') {
        if (!usosLivres(ficha, contas, 'destgr')) return;
        expressao = dano.e(1);
        if (ficha.dmgX[dano.id + 'MV']) expressao += '+1d8';
        extras.gasta.push({ res: 'destgr' });
        extras.off.push(dano.id);
      } else {
        const nivel = escolhido[0] === 'p' ? +escolhido.slice(1) : +escolhido;
        if (!espacosLivres(ficha, contas).map(String).includes(escolhido)) return;
        expressao = dano.e(nivel);
        if (ficha.dmgX[dano.id + 'MV']) expressao += '+1d8';
        extras.gasta.push(escolhido[0] === 'p' ? { pacto: 1 } : { slot: nivel });
        extras.off.push(dano.id);
      }
    } else if (dano.gasta) {
      const r =
        dano.gasta === 'pacto'
          ? contas.pact && contas.pact.q - (+ficha.pactUsed || 0) > 0
          : (recursosDaFicha(ficha, contas).find(x => x.id === dano.gasta) || { max: 0 }).max - (+(ficha.res || {})[dano.gasta] || 0) > 0;
      if (!r) return;
      extras.gasta.push(dano.gasta === 'pacto' ? { pacto: 1 } : { res: dano.gasta });
      extras.off.push(dano.id);
    } else if (dano.gastaAtk) {
      const r = (recursosDaFicha(ficha, contas).find(x => x.id === dano.gastaAtk) || { max: 0 }).max - (+(ficha.res || {})[dano.gastaAtk] || 0) > 0;
      if (!r) return;
      extras.gAtk.push({ res: dano.gastaAtk });
      extras.offAtk.push(dano.id);
    }
    if (expressao) {
      extras.e.push(expressao);
      (extras.et = extras.et || []).push(et);
      extras.labs.push(dano.n);
    }
    extras.hit += dano.hit || 0;
    if (dano.hitD) extras.hitD.push(dano.hitD);
    if (dano.adv) extras.adv = true;
    if (dano.hit || dano.hitD || dano.adv) {
      extras.labsA.push(dano.n);
      (extras.pA = extras.pA || []).push(dano);
    }
  });
  /* dados a mais só no crítico corpo a corpo: Crítico Brutal (bárbaro 2014: 1/2/3 no 9º/13º/17º) e Ataques Selvagens (meio-orc 2014) */
  if (arma.corpo && ficha.sis === '2014' && ataque) {
    const nb = nivelNaClasse(ficha, 'barbaro'),
      q = (nb >= 17 ? 3 : nb >= 13 ? 2 : nb >= 9 ? 1 : 0) + (/^(meio_orc|orc_ixalan)$/.test(ficha.especie || '') ? 1 : 0),
      dd = String(ataque.dmg || '').match(/\d*d(\d+)/);
    if (q && dd) extras.cx = q + 'd' + dd[1] + 'c';
  }
  if (typeof extrasDaArmaEspecial === 'function') extrasDaArmaEspecial(ficha, w, extras); // Espada Flamejante, Matadoras... (40-ficha/197)
  return extras;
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
  'invocar fera': 'sb_fant',
  escuridao: 'foco' // Artes das Sombras (monge da Sombra de 2024): 1 Foco
};
const nomeSimples = nome =>
  tiraAcentos(String(nome || ''))
    .toLowerCase()
    .trim();
/* o recurso que paga a magia grátis nesta ficha (ou null): o da tabela, ou o que se chama "<magia> grátis", como "Escudo Arcano grátis (marca)" */
function recursoDaMagiaGratis(ficha, contas, nome) {
  const recursos = recursosDaFicha(ficha, contas);
  const daTabela = ficha.sis === '2014' ? [] : [].concat(RECURSO_MAGIA[nomeSimples(nome)] || []);
  const peloNome = recursos.find(recurso => nomeSimples(recurso.n).startsWith(nomeSimples(nome) + ' gratis'));
  return daTabela.find(id => recursos.some(recurso => recurso.id === id)) || (peloNome && peloNome.id) || null;
}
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
function recargaDe(f, recurso) {
  if (recurso.id === 'recup') return { orc: Math.ceil(nivelNaClasse(f, 'mago') / 2), max: 5 };
  if (/^Recuperação Natural(?! \(magia)/.test(recurso.n || '') && nivelNaClasse(f, 'druida')) return { orc: Math.ceil(nivelNaClasse(f, 'druida') / 2), max: 5 };
  if (recurso.id === 'astucia') return { pact: 1 };
  return drenarEnergia(f, recurso); // 40-ficha/234
}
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
      if (x.res === 'swforca') f.swPts = { ...f.swPts, forca: (+(f.swPts || {}).forca || 0) + 1 };
      else if (x.res) {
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
  const lista = danosExtras(ficha, contas);
  const nivel = espacosLivres(ficha, contas);
  const chips = lista
    .map(dano => {
      const on = danoExtraLigado(ficha, dano),
        ex =
          typeof dano.e === 'function'
            ? ''
            : ' · ' +
              [
                dano.hit ? comSinal(dano.hit) + ' no acerto' : '',
                dano.hitD ? '+' + dano.hitD + ' no acerto' : '',
                dano.adv ? 'vantagem' : '',
                dano.e ? '+' + dano.e + (dano.hit || dano.hitD || dano.adv ? ' dano' : '') : ''
              ]
                .filter(Boolean)
                .join(', ');
      if (dano.slot) {
        const escolhido = on ? String(ficha.dmgX[dano.id]) : '',
          gr = dano.id === 'smite' && ficha.sis !== '2014' && usosLivres(ficha, contas, 'destgr');
        return (
          `<div style="flex-basis:100%"><span class="mute" style="font-size:13px">${esc(dano.n)}:</span> ` +
          (gr
            ? `<button class="chip${escolhido === 'g' ? ' on' : ''}" data-a="dxslot" data-v="g"` +
              ` title="Uso grátis (1× por descanso longo)">Grátis · ${dano.e(1)}</button> `
            : '') +
          (nivel.length
            ? nivel
                .map(l => {
                  const L2 = String(l)[0] === 'p' ? +String(l).slice(1) : l;
                  return (
                    `<button class="chip${escolhido === String(l) ? ' on' : ''}" data-a="dxslot" data-v="${l}"` +
                    ` title="${esc(dano.q)}">${String(l)[0] === 'p' ? 'Pacto ' + L2 : L2}º · ${dano.e(L2)}</button>`
                  );
                })
                .join('') +
              (escolhido && !destruicaoIgual(ficha) // Destruição Igualitária (40-ficha/240): sem dado a mais
                ? ` ` +
                  `<button class="chip${ficha.dmgX.smiteMV ? ' on' : ''}" data-a="dxtog" data-v="smiteMV"` +
                  ` title="Morto-vivo ou corruptor: +1d8">vs. morto-vivo/corruptor +1d8</button>`
                : '')
            : '<span class="mute" style="font-size:13px">sem espaços de magia livres</span>') +
          `</div>`
        );
      }
      return (
        `<button class="chip${on ? ' on' : ''}" data-a="dxtog" data-v="${dano.id}"` +
        ` title="${esc(dano.q)}">${on ? '✓ ' : ''}${esc(dano.n)}${esc(ex)}</button>` +
        (dano.cust ? `<button class="chip" data-a="dxrm" data-v="${dano.id}" title="Apagar" aria-label="Apagar ${esc(dano.n)}">✕</button>` : '')
      );
    })
    .join('');
  const ativos = lista.filter(d => danoExtraLigado(ficha, d) && !d.slot);
  return (
    `<div style="margin-bottom:12px">` +
    `<div class="mute dica" style="font-size:13px;margin-bottom:6px">Bônus de combate — ligue o que vale agora e o ataque e` +
    ` o dano já rolam com eles:</div><div class="chips">${chips}` +
    `<button class="chip" data-a="dxnovo">+ Personalizado</button>` +
    `</div>${situacaoConfigHTML(ficha, contas)}${reacaoConfigHTML(ficha, contas)}` +
    (ativos.length
      ? `<ul class="mute" style="font-size:12px;margin:6px 0 0;padding-left:18px">` +
        ativos.map(d => `<li><b>${esc(d.n)}</b>: ${esc(d.q)}</li>`).join('') +
        `</ul>`
      : '') +
    `</div>`
  );
}
/* { a: atributo, pr: proficiente, hit, dmg: dano para mostrar, rola: dano para os dados, crit: margem de crítico, cd: 8 + bônus de ataque, notas } */
function contaDoAtaque(ficha, w, contas) {
  // ataque da Forma Selvagem (40-ficha/256): os números já vêm prontos da fera
  if (w.fera !== undefined) return { a: 'for', pr: true, hit: w.fera, cd: 8 + w.fera, dmg: w.dado, rola: w.dado, crit: 20, notas: [] };
  const fl = w.flag;
  const automatico = fl === 'r' ? 'des' : fl === 'f' ? (contas.m.des > contas.m.for ? 'des' : 'for') : 'for';
  const daClasse = typeof atributoDoArtifice === 'function' ? atributoDoArtifice(ficha, w, contas, automatico) : ''; // INT do artífice (40-ficha/204)
  const bordao = bordaoMistico(ficha, w, contas); // 40-ficha/196
  const a = bordao
    ? bordao.a
    : w.attr && w.attr !== 'auto'
      ? w.attr
      : swAtributoDaArma(ficha, w, contas) || daClasse || atributoDaArmaEscolhida(ficha, w, contas, automatico) || automatico; // 40-ficha/246
  const dist = fl === 'r' || (w.base || w.nome) === 'Dardo',
    umaMao = !ARMAS_DE_DUAS_MAOS.has(w.base || w.nome) && !(w.props || []).includes('duas'),
    lancaMontada = typeof lancaComUmaMao === 'function' && lancaComUmaMao(ficha, w), // 20-mesa/020
    duo = !dist && (umaMao || lancaMontada) ? contas.ft.duelo : 0,
    magica = typeof armaMagicaBonus === 'function' ? armaMagicaBonus(ficha, w) : 0, // magia Arma Mágica (40-ficha/196)
    bA = (itemFunciona(w) ? +w.bonus || 0 : 0) + magica,
    bD = (itemFunciona(w) ? bonusDeDanoDe(w) : 0) + magica;
  const sw = swContaDaArma(ficha, w, a, contas); // modificações e propriedades do SW5e (zerado nas outras fichas)
  const mod = sw.mod === undefined ? contas.m[a] : sw.mod;
  const db = mod + bD + duo + (fl === 'f' ? contas.wuju : 0);
  const pr = profArma(ficha, contas, w),
    mb = municaoBonus(ficha, w),
    dT = db + mb + sw.dn;
  const resto = sw.dados.map(d => '+' + d).join('') + (dT ? comSinal(dT) : '');
  const crit = criticoDaArma(ficha, w, contas, sw.afiada); // 029-margem-de-critico
  const proficiencia = sw.pb === undefined ? contas.pb : sw.pb;
  const hit = mod + (pr ? proficiencia : 0) + bA + mb + sw.at + (dist ? contas.ft.atkDist : 0);
  return {
    a,
    pr,
    hit,
    cd: 8 + hit - (sw.escolhido || 0),
    dmg: (bordao ? bordao.dado : dadoDoKensei(ficha, w)) + resto,
    rola: swDadoDaArma(bordao ? bordao.dado : dadoDoKensei(ficha, w), sw) + resto,
    crit,
    notas: swNotasDaArma({ ...sw, afiada: sw.afiada || margemDaArma(w) }, crit)
  };
}
