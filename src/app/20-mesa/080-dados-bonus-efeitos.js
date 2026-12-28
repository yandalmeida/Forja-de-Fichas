/* ---- dados e bônus vindos de efeitos, alcance e cobertura ---- */
/* efeito: da/ds = dado em ataques/salvaguardas, dc = dado em quem ataca o alvo, ca = bônus na CA, vel = multiplicador */
function rolaDadosExtras(L, label) {
  let v = 0;
  const p = [];
  (L || []).forEach(([x, n]) => {
    if (label && String(label).includes(n)) return;
    try {
      const r = rolaExpressao(x);
      v += r.total;
      p.push(esc(n) + ' ' + (r.total < 0 ? '' : '+') + r.det);
    } catch (e) {}
  });
  return { v, txt: p.join(' · ') };
}
const ALCANCE_D = {
    'Arco curto': [24, 96],
    'Arco longo': [45, 180],
    'Besta leve': [24, 96],
    'Besta pesada': [30, 120],
    'Besta de mão': [9, 36],
    Funda: [9, 36],
    Zarabatana: [7.5, 30],
    Mosquete: [12, 36],
    Pistola: [9, 27],
    Dardo: [6, 18],
    Rede: [1.5, 4.5]
  },
  ALCANCE_A = { Adaga: [6, 18], Azagaia: [9, 36], Machadinha: [6, 18], Lança: [6, 18], 'Martelo leve': [6, 18], Tridente: [6, 18] };
const alcanceDaArma = w => {
  const b = armaBase(w) || '',
    P = w.props || [];
  const doSw5e = w.swk ? swAlcanceDaArma(w) : null;
  if (w.flag === 'r') return { t: 'dist', r: doSw5e || ALCANCE_D[b] || null, base: b };
  return {
    t: 'cac',
    n: (P.includes('alcance') || ARMADURA_ALCANCE.test(w.base || w.nome || '') ? 3 : 1.5) + (+w.alcMais || 0), // alcMais: Estatura Gigante (40-ficha/204)
    arr: doSw5e || ALCANCE_A[b] || (P.includes('arremesso') ? [6, 18] : null),
    base: b // a arma de base: a Lança de montaria tem regra própria de perto (lancaDeMontariaColada, mod/mesa/080)
  };
};
const numeroDoAlcance = s => +String(s).replace(',', '.');
function alcanceDoMonstro(x) {
  const s = String((x && x.al) || (x && /^\s*Ataque/i.test(x.t || '') ? x.t.split(/Acerto/i)[0].replace(/^[^,]*,/, '') : '')),
    c = s.match(/alcance (\d+(?:,\d+)?)/i) || s.match(/^\s*(\d+(?:,\d+)?) m\s*$/i),
    d = s.match(/distância (\d+(?:,\d+)?)(?:\/(\d+(?:,\d+)?))?/i) || s.match(/(\d+(?:,\d+)?)\s*\/\s*(\d+(?:,\d+)?)/),
    r = d ? [numeroDoAlcance(d[1]), numeroDoAlcance(d[2] || d[1])] : null;
  return c ? { t: 'cac', n: numeroDoAlcance(c[1]), arr: r } : r ? { t: 'dist', r } : null;
}
const temTalento = (f, L) => !!f && (f.tl || []).some(x => L.includes(x.k));
/* o atacante faz uma salvaguarda na hora, sem pedido na tela: { ok, tx } */
function rolaSalvaguardaNaHora(token, atributo, cd) {
  const { f: ficha } = infoDoToken(token);
  const vantagem = vantagemNoTeste(token, 'sv', atributo);
  const modo = juntaVantagem(vantagem);
  const dados = modo ? [sorteiaFace(20), sorteiaFace(20)] : [sorteiaFace(20)];
  const dado = modo > 0 ? Math.max(...dados) : Math.min(...dados);
  const { mon, sv = {} } = token.dados || {};
  const vazio = monstroVazio();
  let bonus = +sv[atributo] || 0;
  if (ficha) bonus = calcula(ficha).sv[atributo] + auraSalvaguardaBonus(token).v;
  else if (mon) bonus = salvaguardaDoMonstro({ ...vazio, ...mon, at: { ...vazio.at, ...(mon.at || {}) } }, atributo);
  bonus += vantagem.pen + rolaDadosExtras(vantagem.dd).v;
  return { ok: dado + bonus >= cd, tx: 'd20[' + dado + '] ' + comSinal(bonus) + ' = ' + (dado + bonus) };
}
/* quem ataca alguém protegido faz uma salvaguarda antes: efeito.san = CD (Santuário, SAB); Majestade Inquebrável de 2014 traz também
   sanA (o atributo) e sanN (o nome). Passou: não testa de novo contra ele neste turno */
const santuarioJaTestado = new Set();
function santuarioDeixaAtacar(src, go) {
  if (!SESSAO || !src || !iniciativaLigada() || !regraLigada('efx') || COMBATE.livre) return true;
  for (const id of MAPA.alvos) {
    const token = MAPA.toks.get(id),
      protecao = token && (efeitosDoToken(token).find(x => x.san) || window.santuarioNatural(token, src) || window.entreOsMortos(token, src)); // mod/ficha/244 e 247
    if (!protecao || id === src.id) continue;
    const chave = src.id + '|' + id + '|' + (protecao.dia ? 'dia' : situacaoTurno()) + '|' + protecao.id; // Santuário Natural: imune por 24 horas
    if (santuarioJaTestado.has(chave)) continue;
    const cd = Math.max(1, +protecao.san || 13);
    const atributo = ATRIBUTOS.includes(protecao.sanA) ? protecao.sanA : 'sab';
    const nome = esc(protecao.sanN || 'Santuário'); // o efeito pode vir do aparelho de outra pessoa
    const sigla = SIGLA_DO_ATRIBUTO[atributo];
    const resultado = rolaSalvaguardaNaHora(src, atributo, cd);
    const tx = '🛡 ' + nome + ' protege ' + esc(nomeVisto(token)) + ': ' + sigla + ' CD ' + cd + ', ' + resultado.tx;
    avisaNaMesa(tx + (resultado.ok ? '. Pode atacar.' : '. Precisa escolher outro alvo.'));
    if (resultado.ok) {
      santuarioJaTestado.add(chave);
      continue;
    }
    COMBATE.confGo = go;
    COMBATE.confSrc = src.id;
    abreJanela(
      `<h3>🛡 ${nome}</h3>` +
        `<p>` +
        `<b>${esc(nomeVisto(token))}` +
        `</b> está sob ${nome} e ${esc(nomeVisto(src))} falhou na salvaguarda de ${sigla} (${esc(resultado.tx)}, CD ${cd}).</p>` +
        `<p class="mute" style="font-size:13px">Nada foi gasto. Escolha outro alvo ou perca o ataque.</p>` +
        `<div style="display:grid;gap:8px"><button class="btn pri" data-a="conftroca">🎯 Escolher outro alvo</button>` +
        `<button class="btn" data-a="fechamodal">Perder o ataque</button></div>`
    );
    return false;
  }
  return true;
}
/* Majestade Inquebrável de 2024 (efeito.maj = CD): no primeiro acerto do turno, o atacante faz CAR ou o ataque erra.
   Devolve o texto do erro, ou '' se o acerto vale (resultadoNoAlvo, 10-nucleo/092) */
const majestadeJaTestada = new Set();
function majestadeDesvia(token, src) {
  const majestade = src && iniciativaLigada() && efeitosDoToken(token).find(x => x.maj);
  if (!majestade || incapacitadoPor(token)) return '';
  const chave = token.id + '|' + situacaoTurno() + '|' + majestade.id;
  if (majestadeJaTestada.has(chave)) return '';
  majestadeJaTestada.add(chave);
  const cd = +majestade.maj || 10;
  const resultado = rolaSalvaguardaNaHora(src, 'car', cd);
  avisaNaMesa(`👑 Majestade Inquebrável: ${esc(nomeVisto(src))} faz CAR CD ${cd}, ${resultado.tx}. ${resultado.ok ? 'O ataque vale.' : 'O ataque erra.'}`);
  return resultado.ok ? '' : '<b style="color:#a78bfa">👑 a Majestade fez errar</b>';
}
function confirmaAtaque(alc, src, go, opcoes = {}) {
  if (!opcoes.varios && !santuarioDeixaAtacar(src, go)) return false;
  if (COMBATE.conf) {
    COMBATE.conf = false;
    return true;
  }
  if (!SESSAO || !src || !iniciativaLigada() || !regraLigada('alc') || COMBATE.oa || COMBATE.viaReac || COMBATE.livre || MAPA.v2 === false) return true;
  COMBATE.confGo = go;
  COMBATE.confSrc = src.id;
  const alv = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
  if (!alv.length) {
    const lista = [...MAPA.toks.values()]
      .filter(
        token =>
          token.id !== src.id &&
          andarDe(token) === andarDe(src) &&
          (SESSAO.souMestre ||
            (!token.oculto && tokenVisivel(token) && planoVisivel(token) && (token.dono === usuarioLogado.id || !nevoaTapa(token.x, token.y))) ||
            !!presencaParaMim(token)) && // sinto onde está, sem ver (mod/mesa/225)
          !infoDoToken(token).cond.includes('morto') &&
          !(infoDoToken(token).pv && infoDoToken(token).pv[0] <= 0 && !token.membro)
      )
      .map(t => ({ t, m: metrosEntre(src, t), op: opostos(t, src), av: avisoDoAtaque(src, t, alc) }))
      .sort((a, b) => b.op - a.op || !!a.av - !!b.av || a.m - b.m)
      .slice(0, 12);
    if (!lista.length) return true;
    abreJanela(
      `<h3>🎯 Em quem?</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Nenhum alvo marcado. Escolha um` +
        (opcoes.varios ? ', ou cancele e marque vários com 🎯 nos tokens' : '') +
        `.</p><div class="cfgl" style="max-height:50vh;overflow:auto">` +
        lista
          .map(
            x =>
              `<button class="cfgi" data-a="confalvo" data-v="${esc(x.t.id)}"><b>${esc(nomeVisto(x.t))}</b>` +
              `<i>${textoEmMetros(x.m)}</i>${x.av ? `<small>⚠ ${esc(x.av)}</small>` : ''}</button>`
          )
          .join('') +
        `</div><div class="row" style="justify-content:space-between;margin-top:12px">` +
        `<button class="btn ghost" data-a="confok">Rolar sem alvo</button>` +
        `<button class="btn" data-a="fechamodal">Cancelar</button></div>`
    );
    return false;
  }
  const R_ = alv.map(t => [t, avisoDoAtaque(src, t, alc)]).filter(x => x[1]);
  if (!R_.length) return true;
  abreJanela(
    `<h3>⚠ Confira o alvo</h3>` +
      R_.map(([t, a]) => `<p style="margin:0 0 6px"><b>${esc(nomeVisto(t))}</b>: ${esc(a)}.</p>`).join('') +
      `<p class="mute" style="font-size:13px">Nada foi gasto ainda.</p><div style="display:grid;gap:8px">` +
      `<button class="btn pri" data-a="conftroca">🎯 Escolher outro alvo</button>` +
      `<button class="btn" data-a="confok">Seguir mesmo assim</button>` +
      `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
  return false;
}
/* uma vez por turno para cada zona e criatura */
const ELEM = ['acido', 'frio', 'fogo', 'eletrico', 'trovejante'];
function opcoesDeFeitico(ficha) {
  const lista = [];
  (ficha.classes || []).forEach(classe => {
    const l = Math.min(30, +classe.n || 0);
    for (let i = 1; i <= l; i++) {
      try {
        doNivelF(ficha, classe, i).forEach(z => lista.push({ n: z.n, t: String(z.t || ''), c: classe.c, l, k: z.k }));
      } catch (e) {
        break;
      }
    }
  });
  // SW5e: das habilidades "escolhe uma", só a escolhida vale (Presa do Caçador, Armadura Personalizada)
  if (ehSw(ficha)) lista.splice(0, lista.length, ...lista.filter(x => !swAlternativaNaoEscolhida(ficha, x.n)));
  (ficha.feats || []).forEach(z => {
    if (z && z.n && caracteristicaVale(ficha, z))
      lista.push({ n: z.n, t: String(z.t || ''), c: /^[cs]:/.test(z.g || '') ? z.g.slice(2) : '', l: nivelParaCaracteristica(ficha, z) });
  });
  return lista;
}
const NOME_DA_MAGIA_EM_PORTUGUES = new Proxy(
  {},
  {
    get(o, k) {
      if (!o.__) o.__ = Object.fromEntries(Object.entries(MAGIA_EM_INGLES).map(([a, b]) => [b.toLowerCase(), a.toLowerCase()]));
      return o.__[k];
    }
  }
);
/* as formas de pagar uma magia, da mais barata para a mais cara: { i, modo, lv, tx, res? }. Sem nenhuma, [] */
function pagamentosDaMagia(ficha, contas, nome) {
  const mesmoNome = magia => {
    const escrito = String(magia.nome || '')
      .trim()
      .toLowerCase();
    return escrito === nome || NOME_DA_MAGIA_EM_PORTUGUES[escrito] === nome;
  };
  const i = (ficha.magias || []).findIndex(magia => mesmoNome(magia) && magia.prep !== false);
  if (i < 0) return [];
  const magia = ficha.magias[i],
    nivel = +magia.nv || 1,
    formas = [];
  if (conjuraAVontade(ficha, magia)) formas.push({ i, modo: 'free', lv: nivel, tx: 'nada (Maestria em Magia)' });
  if (magia.usos && +magia.usos.max > (+magia.usos.u || 0)) formas.push({ i, modo: 'uso', lv: nivel, tx: 'uso sem espaço' });
  const res = recursoDaMagiaGratis(ficha, contas, magia.nome);
  if (res && usosLivres(ficha, contas, res) > 0) formas.push({ i, modo: 'res', res, lv: circuloPelaMarca(ficha, res, magia) || nivel, tx: 'o uso grátis' });
  const daMarca = espacoDaMarca(ficha, contas, magia); // 40-ficha/230
  if (daMarca && daMarca.sobra > 0) formas.push({ i, modo: 'res', res: daMarca.res, lv: daMarca.lv, tx: 'o Espaço da Marca' });
  if (ehSw(ficha)) return [...formas, swPoderBarato(ficha, contas, i, nivel)].filter(Boolean);
  const circulo = contas.slots.findIndex((quantos, k) => k + 1 >= nivel && quantos - (+ficha.slots[k + 1] || 0) > 0) + 1;
  if (circulo) formas.push({ i, modo: 'slot', lv: circulo, tx: 'espaço de ' + circulo + 'º' });
  else if (contas.pact && contas.pact.lv >= nivel && contas.pact.q - (+ficha.pactUsed || 0) > 0)
    formas.push({ i, modo: 'pact', lv: contas.pact.lv, tx: 'espaço de pacto' });
  return formas;
}
const magiaMaisBarata = (ficha, contas, nome) => pagamentosDaMagia(ficha, contas, nome)[0] || null;
function poeAparar(ficha, contas, q, O, recursos) {
  {
    const g = recursos.find(z => z.id === 'sup'),
      m = g && String(g.roll || '').match(/d(\d+)/),
      n_ = g ? g.max - (+(ficha.res || {}).sup || 0) : 0;
    if (q && q.c !== false && m && n_ > 0 && Object.values(ficha.esc || {}).some(L => Array.isArray(L) && L.includes('aparar'))) {
      const b = ficha.sis === '2014' ? contas.m.des : Math.max(contas.m.des, contas.m.for);
      O.push({
        n: 'Aparar',
        d: 'reduz 1d' + m[1] + comSinal(b) + ' · gasta 1 dado de superioridade (' + n_ + ')',
        res: 'sup',
        fx: y => {
          const r = rolaExpressao('1d' + m[1] + comSinal(b));
          return { v: Math.max(0, y - r.total), tx: 'reduziu ' + r.total + ' · ' + r.det };
        }
      });
    }
  }
}
/* lê no texto da característica o que a reação faz: reduz, corta à metade, soma na CA ou faz errar */
function reacaoDeCaracteristica(ficha, contas, dano, ataque, ev, busca, ele, ca, opcoes, add) {
  opcoes.forEach(opcao => {
    const texto = opcao.t;
    if (
      !/rea[çc][ãa]o/i.test(texto) ||
      /aliado|acrobacia|crítico ou golpe|queda/i.test(texto) ||
      /^(Canalizar Divindade|Espíritos do Além|Manobra de Proteção|Pele Reflexiva|Postura Defensiva|Meditação da Lâmina|Cavaleiro Protetor|Técnica da Lâmina Furtiva|Inversão do Medo|Pavor Atormentador)$/i.test(
        opcao.n
      )
    )
      return;
    if (/^Defesa Superior do Caçador$/i.test(opcao.n) && ficha.sis === '2014' && !((ficha.esc || {}).cacador14 || []).includes('esquivasob')) return;
    let achado;
    if (/^(Defletir Projéteis|Desviar Ataques)$/i.test(opcao.n)) {
      if (!ataque || (/Projéteis/i.test(opcao.n) && ataque.c !== false) || (opcao.l < 13 && !/concuss|perfur|cortan/.test(busca) && busca)) return;
      add(opcao, 'reduz 1d10' + comSinal(contas.m.des + opcao.l), y => {
        const r = rolaExpressao('1d10' + comSinal(contas.m.des + opcao.l));
        const zerou = r.total >= y;
        if (zerou) COMBATE.desviou = { em: Date.now(), tipo: tipoDevolvido(busca), corpo: ataque.c !== false }; // Devolver o Ataque (mod/ficha/256)
        return { v: Math.max(0, y - r.total), tx: 'reduziu ' + r.total + ' · ' + r.det + (zerou ? ' · zerou: dá para devolver' : '') };
      });
      return;
    }
    if (ataque && /metade/i.test(texto) && /dano/i.test(texto)) {
      add(opcao, 'metade do dano: ' + Math.floor(dano / 2), y => Math.floor(y / 2));
      return;
    }
    if (/resistência/i.test(texto) && /dano/i.test(texto) && (!/elemental|ácido, elétrico/i.test(texto) || ele) && (ataque || !/ataque/i.test(texto))) {
      add(opcao, 'resistência: ' + Math.floor(dano / 2), y => Math.floor(y / 2));
      return;
    }
    if ((achado = texto.match(/rea[çc][ãa]o:? \+(\d+) na CA/i)) && ataque) {
      const bonus = +achado[1],
        erra = ev(bonus),
        // "até o começo do seu próximo turno": o bônus fica, então vale oferecer mesmo quando este ataque ainda acerta
        dura = /at[ée] o (come[çc]o|in[íi]cio) do (seu )?pr[óo]ximo turno/i.test(texto);
      const ainda = `CA ${ca + bonus} até o seu próximo turno; este ataque (${ataque.t}) ainda acerta`;
      if (erra)
        add(opcao, `CA ${ca + bonus} contra ${ataque.t}: o ataque erra` + (dura ? ' (e fica até o seu próximo turno)' : ''), () => 0, 1, dura && { ca: bonus });
      else if (dura) add(opcao, ainda, y => ({ v: y, tx: ainda }), 1, { ca: bonus });
      return;
    }
    if ((/faz um ataque errar/i.test(texto) || /^Eu Ilusório$/i.test(opcao.n)) && ataque) {
      add(opcao, 'o ataque erra', () => 0, 1);
    }
  });
}
/* reações ao dano que servem para qualquer dano, não só o de um ataque: precisam de quem o causou, a até 18 m.
   ataque.s = quem atacou; fonte = quem conjurou, soprou... (it.s, reacaoSegura em mod/mesa/080) */
const ALCANCE_DO_REVIDE = 18.01;
function quemCausouODano(token, ataque, fonte) {
  const autor = token && MAPA.toks.get((ataque && ataque.s) || fonte);
  return autor && autor.id !== token.id && metrosEntre(token, autor) <= ALCANCE_DO_REVIDE ? autor : null;
}
/* Duelista Defensivo: reação ao ser acertado corpo a corpo, empunhando arma de acuidade. Em 2014 vale só para este ataque, então só
   aparece quando faz errar. Em 2024 a proficiência fica na CA contra corpo a corpo até o começo do seu próximo turno (efeito cac),
   então aparece em todo acerto corpo a corpo: mesmo que este ainda acerte, protege dos próximos (Ataques Múltiplos) */
function duelistaDefensivo(ficha, contas, ataque, ca, ev, token) {
  const de2024 = temTalento(ficha, ['duelista']),
    comAcuidade = (ficha.armas || []).some(w => w.ativa !== false && (w.flag === 'f' || ARMAS_DE_ACUIDADE.includes(armaBase(w))));
  if (!comAcuidade || !(de2024 || temTalento(ficha, ['duelista14']))) return null;
  const erra = ev(contas.pb);
  if (!de2024) return erra ? { n: 'Duelista Defensivo', d: `CA ${ca + contas.pb} contra ${ataque.t}: o ataque erra`, fx: () => 0, ac: 1 } : null;
  return {
    n: 'Duelista Defensivo',
    d:
      `CA ${ca + contas.pb} contra corpo a corpo até o seu próximo turno` +
      (erra ? `: este ataque (${ataque.t}) erra` : `; este ataque (${ataque.t}) ainda acerta`),
    // fx recebe 1 na janela do acerto e o dano na hora do dano: se este ataque ainda acerta, devolve o que recebeu
    fx: y => (erra ? 0 : { v: y, tx: `CA ${ca + contas.pb} contra corpo a corpo até o seu próximo turno; este ataque ainda acerta` }),
    ac: 1,
    paga: () => token && pedeCondicoes([token.id], [], 'Duelista Defensivo', { src: token.id, cac: contas.pb, n: 1, q: 'ini', anc: 'src' })
  };
}
function reacaoFicha(ficha, contas, token, dano, tipo, ataque, de, fonte) {
  const autor = quemCausouODano(token, ataque, fonte);
  const O = [],
    ev = b => ataque && ataque.n !== 20 && ataque.t < (ataque.ca ?? contas.ca) + b,
    busca = tiraAcentos(tipo || ''),
    ele = ELEM.some(e => busca.includes(e)),
    ca = ataque ? (ataque.ca ?? contas.ca) : contas.ca;
  // com uso grátis e espaço ao mesmo tempo, a pessoa escolhe qual gastar
  // o +5 dura até o começo do seu próximo turno: num acerto que ele não desfaz, ainda serve contra os próximos ataques
  const escudoErra = ev(5) || /mísseis mágicos/i.test(de || ''),
    escudoServe = escudoErra || !!ataque;
  (escudoServe ? pagamentosDaMagia(ficha, contas, 'escudo arcano') : []).forEach((M, k) =>
    O.push({
      n: 'Escudo Arcano' + (k ? ' (com espaço)' : ''),
      d: !ataque
        ? 'anula os mísseis · gasta ' + M.tx
        : escudoErra
          ? `CA ${ca + 5} contra ${ataque.t}: o ataque erra · gasta ${M.tx}`
          : `CA ${ca + 5} até o seu próximo turno; este ataque (${ataque.t}) ainda acerta · gasta ${M.tx}`,
      fx: y => (escudoErra ? 0 : { v: y, tx: `CA ${ca + 5} até o seu próximo turno; este ataque ainda acerta` }),
      mag: M,
      cast: 1,
      ...(/mísseis mágicos/i.test(de || '') ? {} : { ac: 1 })
    })
  );
  const opcoes = opcoesDeFeitico(ficha),
    recursos = recursosDaFicha(ficha, contas),
    vis = new Set(),
    // fica: o bônus que a reação deixa no token até o começo do seu próximo turno (ex.: { ca: 2 })
    add = (x, d, fx, ac, fica) => {
      if (vis.has(x.n)) return;
      const fe = edicaoDaCaracteristica(ficha, x.k),
        recurso = recursos.find(z => (fe.u ? z.id === fe.u.id : fe.rid !== undefined ? z.id === fe.rid : tiraAcentos(z.n) === tiraAcentos(x.n)) && +z.max > 0);
      if (recurso && recurso.max - (+(ficha.res || {})[recurso.id] || 0) < 1) return;
      vis.add(x.n);
      O.push({
        n: x.n,
        d: d + (recurso ? ' · gasta 1 uso' : ''),
        fx,
        res: recurso && recurso.id,
        ...(ac ? { ac: 1 } : {}),
        ...(fica && token ? { paga: () => pedeCondicoes([token.id], [], x.n, { src: token.id, n: 1, q: 'ini', anc: 'src', ...fica }) } : {}),
        ...depoisDaReacaoDoTexto(x.n) // 40-ficha/245
      });
    };
  reacaoDeCaracteristica(ficha, contas, dano, ataque, ev, busca, ele, ca, opcoes, add);
  if (token) {
    const A_ = opcoesDeAjuda(token, token, { v: dano, tipo, q: ataque, de });
    A_.forEach(o => {
      if (!vis.has(o.n)) {
        vis.add(o.n);
        O.push(o);
      }
    });
  }
  const duelista = ataque && ataque.c !== false && duelistaDefensivo(ficha, contas, ataque, ca, ev, token);
  if (duelista) O.push(duelista);
  poeAparar(ficha, contas, ataque, O, recursos);
  const E_ = ele && magiaMaisBarata(ficha, contas, 'absorver elementos');
  if (E_)
    O.push({
      n: 'Absorver Elementos',
      d: 'resistência a ' + tipo + ': ' + Math.floor(dano / 2) + ' · gasta ' + E_.tx,
      fx: y => ({ v: Math.floor(y / 2), tx: `seu próximo acerto corpo a corpo causa +${E_.lv}d6 ${tipo}` }),
      mag: E_
    });
  const I_ = autor && magiaMaisBarata(ficha, contas, 'repreensão infernal');
  if (I_) O.push({ n: 'Repreensão Infernal', d: 'sofre o dano e revida contra ' + nomeVisto(autor), fx: y => y, depois: I_.i, contra: autor.id });
  const ira = iraDaTempestadeOpcao(ficha, contas, ataque); // 40-ficha/192
  if (ira) O.push(ira);
  const defesa = inspiracaoDefesaOpcao(token, contas, ataque); // 40-ficha/192
  if (defesa) O.push(defesa);
  O.push(...reacoesDaSubclasse(ficha, contas)); // Fuga Nebulosa, Campo Protetor (40-ficha/198)
  if (typeof reacoesDosLivros === 'function') O.push(...reacoesDosLivros(ficha, contas, ataque)); // 40-ficha/208
  if (typeof reacoesDoPirata === 'function') O.push(...reacoesDoPirata(ficha, contas, ataque)); // 40-ficha/209
  if (typeof reacoesDoHomebrew2 === 'function') O.push(...reacoesDoHomebrew2(ficha, contas, ataque, dano, tipo)); // 40-ficha/210
  if (typeof reacoesDoWarcraft === 'function') O.push(...reacoesDoWarcraft(ficha, contas, ataque), ...reacoesEmMagiaDoWarcraft(ficha, contas, dano)); // 40-ficha/211 e 222
  if (typeof reacoesDaBase === 'function')
    O.push(...reacoesDaBase(ficha), ...reacoesDeSuplementos(ficha, contas, ataque, dano, tipo), ...reacoesDeItens(ficha, contas, ataque, autor)); // 40-ficha/212 a 214
  if (typeof reacoesDosOficiais === 'function')
    O.push(
      ...reacoesDosOficiais(ficha, contas, ataque),
      ...reacoesDosFas(ficha, contas, ataque, dano, tipo),
      ...reacoesDoPrestigio(ficha, contas, ataque, dano, tipo),
      ...reacoesDosPatronos(ficha, contas, ataque, dano),
      ...reacoesDasOrigens(ficha, contas, ataque, dano, tipo),
      ...reacoesDosGuerreiros(ficha, contas, ataque),
      ...reacoesDosLadinos(ficha, contas, ataque),
      ...reacoesDosPatrulheiros(ficha, contas, ataque)
    ); // 40-ficha/215 a 217, 232 e 235
  if (typeof reacoesDoSw5e === 'function') O.push(...reacoesDoSw5e(ficha, contas, ataque, dano)); // maestrias do SW5e (40-ficha/223)
  if (typeof reacoesDeSubclasses14b === 'function') O.push(...reacoesDeSubclasses14b(ficha, contas, ataque, dano)); // Deflexão Arcana... (40-ficha/203)
  if (typeof reacoesDaEspecie === 'function') O.push(...reacoesDaEspecie(ficha, contas, autor)); // Pedra e Tempestade do golias (40-ficha/199)
  if (typeof reacoesDasSubclasses14A === 'function') O.push(...reacoesDasSubclasses14A(ficha, contas, token, dano, tipo, ataque)); // 40-ficha/202
  O.push(...reacoesQueFaltavam(ficha, contas, token, dano, tipo, ataque, autor)); // talentos, espécies e itens (40-ficha/232)
  completaDefesasSedutoras(O, ficha, contas, token, autor);
  return O.filter(o => modoDaReacao(ficha, o.n) !== 'n');
}
/* opções de monstro, para o mestre */
