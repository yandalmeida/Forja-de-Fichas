/* ---- resumo do combate ----
   cada app avisa o mestre do dano e da cura que aplicou; s = token que causou */
let resumoDoCombate = null;
const chaveDoResumo = () => 'forja.resumo.' + (SESSAO ? SESSAO.id : '');
function leResumo() {
  if (resumoDoCombate && resumoDoCombate.ses === SESSAO.id) return resumoDoCombate;
  try {
    resumoDoCombate = JSON.parse(localStorage.getItem(chaveDoResumo()) || 'null');
  } catch (e) {
    resumoDoCombate = null;
  }
  if (!resumoDoCombate || !Array.isArray(resumoDoCombate.ev)) resumoDoCombate = null;
  return resumoDoCombate;
}
const gravaResumo = () => {
  try {
    localStorage.setItem(chaveDoResumo(), JSON.stringify(resumoDoCombate));
  } catch (e) {}
};
function resumoGarante() {
  const I = objetoDaIniciativa(),
    cid = I && I.dados && I.dados.on && I.dados.cid;
  if (!cid) return null;
  leResumo();
  if (!resumoDoCombate || resumoDoCombate.cid !== cid) {
    resumoDoCombate = { ses: SESSAO.id, cid, ini: Date.now(), ev: [] };
    gravaResumo();
  }
  return resumoDoCombate;
}
function registraNoResumo(o) {
  if (!SESSAO || !iniciativaLigada() || !(o.v > 0)) return;
  if (SESSAO.souMestre) resumoPoe(o);
  else mandaParaMesa('rs', o);
}
function resumoPoe(evento) {
  if (!SESSAO || !SESSAO.souMestre || !evento || !resumoGarante() || resumoDoCombate.ev.length > 3000) return;
  const token = MAPA.toks.get(evento.tok),
    f = evento.s && MAPA.toks.get(evento.s),
    info = token && infoDoToken(token);
  if (!token) return;
  resumoDoCombate.ev.push({
    tok: token.id,
    nm: info.nome,
    v: Math.max(0, Math.min(9999, Math.round(+evento.v) || 0)),
    ...(evento.cura ? { cura: 1 } : {}),
    ...(f ? { s: f.id, sn: infoDoToken(f).nome } : {}),
    ...(evento.ko ? { ko: 1, xp: !token.membro && info.mon && ladoDe(token) !== 'ali' ? XP_POR_DESAFIO[info.mon.nd] || 0 : 0 } : {}),
    ...(evento.ko && !token.membro && info.mon && ladoDe(token) !== 'ali'
      ? { nd: info.mon.nd, tp: info.mon.tipoM, ...(jaEhChefe(info.mon) || (token.dados || {}).fase ? { chefe: 1 } : {}) } // para o tesouro (169)
      : {}),
    ...(evento.oid ? { oid: String(evento.oid) } : {}),
    ts: Date.now()
  });
  gravaResumo();
}
/* o mestre desfez: tira do resumo o que saiu junto */
function desfazNoResumo(E_) {
  if (!leResumo()) return;
  const o = new Set(E_.pc.map(x => x.oid).filter(Boolean)),
    h = new Set(E_.it.filter(i => i.g === 'd' && (i.k === 'hp' || i.k === 'temp')).map(i => i.id)),
    n = resumoDoCombate.ev.length;
  resumoDoCombate.ev = resumoDoCombate.ev.filter(e => !(e.oid && o.has(e.oid)) && !(h.has(e.tok) && e.ts >= E_.h - 200 && e.ts <= E_.t + 600));
  if (resumoDoCombate.ev.length !== n) gravaResumo();
}
/* inimigos que caíram e não voltaram, uma vez cada: [{ nd, tp, chefe }] */
function derrotadosDoResumo() {
  const caidos = new Map();
  resumoDoCombate.ev.forEach(({ tok, cura, ko, nd, tp, chefe }) => {
    if (cura) caidos.delete(tok);
    else if (ko && nd != null) caidos.set(tok, { nd, tp, chefe });
  });
  return [...caidos.values()];
}
function somaResumo() {
  const tokens = new Map(),
    g = (id, n) => tokens.get(id) || tokens.set(id, { n, c: 0, s: 0, h: 0, k: 0 }).get(id),
    ko = new Map();
  resumoDoCombate.ev.forEach(evento => {
    const a = g(evento.tok, evento.nm),
      b = evento.s && g(evento.s, evento.sn);
    if (evento.cura) {
      if (b) b.h += evento.v;
      ko.delete(evento.tok);
      return;
    }
    a.s += evento.v;
    if (b && evento.s !== evento.tok) b.c += evento.v;
    if (evento.ko) {
      if (b && evento.s !== evento.tok) b.k++;
      ko.set(evento.tok, +evento.xp || 0);
    }
  });
  const lista = [...tokens.values()]
      .sort((a, b) => b.c - a.c || b.h - a.h || b.s - a.s)
      .slice(0, 40)
      .map(x => [String(x.n).slice(0, 60), x.c, x.s, x.h, x.k]),
    xp = [...ko.values()].reduce((a, x) => a + x, 0);
  return {
    L: lista,
    r: +resumoDoCombate.r || 1,
    min: Math.max(1, Math.round(((resumoDoCombate.fim || Date.now()) - resumoDoCombate.ini) / 60000)),
    xp,
    pj: +resumoDoCombate.pj || 0
  };
}
function resumoHTML(resumo, souMestre) {
  const numero = v => Math.max(0, Math.round(+v) || 0),
    lista = (resumo.L || []).filter(Array.isArray).slice(0, 40),
    entrega = souMestre && SESSAO.souMestre && leResumo() && resumoDoCombate.fim && !mesaEhCyberpunk(SESSAO);
  return (
    `<h3>🏁 Resumo do combate</h3>` +
    `<p class="mute" style="margin:0 0 10px">${numero(resumo.r)} rodada${numero(resumo.r) === 1 ? '' : 's'} · ${numero(resumo.min)} min</p>` +
    `<div style="overflow-x:auto"><table class="rst"><thead><tr><th>Criatura</th><th>Causou</th><th>Sofreu</th>` +
    `<th>Curou</th><th>Derrubou</th></tr></thead><tbody>` +
    lista.map(x => `<tr><td>${esc(String(x[0]).slice(0, 60))}</td>${[1, 2, 3, 4].map(i => `<td>${numero(x[i]) || '—'}</td>`).join('')}</tr>`).join('') +
    `</tbody></table></div>` +
    (souMestre
      ? `<p class="mute" style="font-size:13px;margin:8px 0 0">Conta o dano e a cura aplicados pela mesa durante o combate. PV` +
        ` mudados direto na ficha não entram.</p>`
      : '') +
    (entrega ? fimDoCombateHTML(resumo) : '') + // mod/mesa/169
    `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">` +
    (souMestre ? '<button class="btn" data-a="rsmostra">Mostrar para a mesa</button>' : '') +
    `<button class="btn${entrega ? '' : ' pri'}" data-a="fechamodal">Fechar</button>` +
    (entrega ? '<button class="btn pri" data-a="fimconclui">Concluir</button>' : '') +
    `</div>`
  );
}
function resumoFecha() {
  const iniciativa = objetoDaIniciativa();
  if (!leResumo() || !iniciativa || !iniciativa.dados || resumoDoCombate.cid !== iniciativa.dados.cid || !resumoDoCombate.ev.length) return false;
  resumoDoCombate.fim = Date.now();
  resumoDoCombate.r = +iniciativa.dados.r || 1;
  resumoDoCombate.pj = new Set(
    entradasDaIniciativa()
      .map(e => e.dados.u)
      .filter(Boolean)
  ).size;
  gravaResumo();
  return true;
}
/* quem está agindo, quando o dano não diz */
function danoAutor() {
  if (!SESSAO.souMestre) {
    const t = meuTokenNaCena();
    return t ? t.id : null;
  }
  const L = iniciativaLigada() ? [...MAPA.toks.values()].filter(t => ehAVezDoToken(t) && !t.membro) : [],
    t = L.find(x => x.id === MAPA.vezTok) || L.find(estaDePe);
  return t ? t.id : null;
}
/* dano sem autor (queda, armadilha): danoAutor daria a culpa a quem está na vez */
const SEM_AUTOR = 'ambiente';
function aplicaDanoDe(src, ...a) {
  const k = COMBATE.fonte;
  COMBATE.fonte = src || null;
  try {
    return danoAplica(...a);
  } finally {
    COMBATE.fonte = k;
  }
}
/* aplica dano/cura: direto quando posso, senão pede para quem pode */
async function danoAplica(tid, dano, tipo, de, cura, mudo, cr, ataque) {
  const token = MAPA.toks.get(tid);
  if (!token || !dano) return;
  // Toque Arrepiante, Lâmina Suga-Vida (efeito scura): não recupera PV enquanto durar
  const semCura = cura && efeitosDoToken(token).find(e => e.scura);
  if (semCura) {
    avisaNaMesa('💀 ' + esc(infoDoToken(token).nome) + ' não pode recuperar PV agora (' + esc(semCura.n || 'Toque Arrepiante') + ').');
    return;
  }
  if (cura)
    try {
      mostraEfeitoVisual({ k: 'cura', x: token.x, y: token.y, r: tamanhoDaCelula() * (+token.tam || 1) * 0.7, c: 'cura' });
    } catch (e) {}
  const souMestre = SESSAO.souMestre,
    me = usuarioLogado.id,
    src = COMBATE.fonte || (ataque && ataque.s) || danoAutor(),
    k0 = COMBATE.fonte;
  if (typeof ajustaDano14A === 'function') dano = ajustaDano14A(token, src, dano, cura, de); // Protetor Ancestral, Círculo da Mortalidade (40-ficha/202)
  if (token.membro === me || (!token.membro && (souMestre || token.dono === me))) {
    COMBATE.fonte = src;
    try {
      if (token.membro) danoNaFicha(token, dano, tipo, de, cura, cr, ataque);
      else danoNoToken(token, dano, tipo, de, cura, me, ataque);
    } finally {
      COMBATE.fonte = k0;
    }
    if (cura && tipo !== 'temp') fechaFeridas(token); // mod/mesa/160
    if (!cura) recompoeAoFerir(token); // Oração da Recomposição (mod/ficha/222)
    return;
  }
  const oid = 'dn' + uid();
  if (souMestre && token.membro) anotaDanoNoPersonagem({ oid, tok: tid, mb: token.membro, nm: infoDoToken(token).nome, v: dano, cura: !!cura });
  await gravaObjeto({
    id: oid,
    tipo: 'dano',
    dados: {
      tok: tid,
      mb: token.membro || null,
      v: dano,
      tp: tipo || '',
      de: de || meuApelido(),
      u: me,
      cura: !!cura,
      ...(cr ? { cr: 1 } : {}),
      ...(ataque ? { q: ataque } : {}),
      ...(src ? { s: src } : {}),
      ts: Date.now()
    }
  });
  if (!mudo)
    mostraRolagem({
      label: cura ? 'Cura enviada' : 'Dano enviado',
      total: (cura ? '+' : '−') + dano,
      informa: true, // não cobre um ataque que ainda espera o dano
      det:
        esc(infoDoToken(token).nome) +
        (token.membro
          ? ' · entra na ficha do jogador assim que o app dele estiver aberto (fica guardado por 24 h se ele estiver offline)'
          : ' · o mestre aplica')
    });
}
function curaMorto(token, de) {
  if (SESSAO.souMestre || COMBATE.quem === SESSAO.mestre || /reviv|reviver|ressur|reencarn|toque da vida/i.test(de || '')) return false;
  const tx = '💀 ' + infoDoToken(token).nome + ' está morto: cura comum não funciona. Use uma magia de ressurreição.';
  avisaNaMesa(esc(tx));
  publicaNaMesa({ label: infoDoToken(token).nome, total: '💀', det: 'Está morto: a cura não teve efeito.' });
  return true;
}
/* o número que sobe do token, aqui e na tela dos outros; devolve o texto (+5, −3) */
function mostraMudancaDePv(token, valor, cura) {
  const texto = (cura ? '+' : '−') + valor;
  const cor = cura ? '#22c55e' : '#ef4444';
  numeroFlutuante(token.id, texto, cor);
  mandaParaMesa('fx', { tok: token.id, txt: texto, cor });
  return texto;
}
function mudaPvNoCyberpunk(token, v, tipo, de, cura) {
  if (cura && tipo === 'temp') return;
  const dados = token.dados || {},
    hp0 = +dados.hp || 0,
    hp = cura ? Math.min(+dados.max || 9999, hp0 + v) : hp0 - v;
  salvaDadosDoToken(token, { hp });
  registraNoResumo({ tok: token.id, v: cura ? hp - hp0 : v, cura: !!cura, s: COMBATE.fonte, ko: !cura && hp0 > 0 && hp <= 0 });
  const texto = mostraMudancaDePv(token, v, cura);
  const st = +dados.max ? (hp < 1 ? ' · 💀 Mortalmente ferido' : hp <= Math.ceil(+dados.max / 2) ? ' · Gravemente ferido' : '') : '';
  avisaNaMesa(infoDoToken(token).nome + ': ' + texto + ' PV' + (de ? ' · de ' + de : '') + st);
}
/* chegou a 0 PV: algum efeito segura em 1? (Fortitude Morta-viva pede salvaguarda de CON) */
function seguraEmUmPv(token, dados, tipo, q, dano) {
  const efeito = efeitoSalva0(token);
  if (efeito) {
    efeitoSalvou(token, efeito);
    return { fica: true, texto: '' };
  }
  const fortitude = dados.mon && (dados.mon.tr || []).some(x => /^fortitude (de )?mort/i.test(x.n || ''));
  const passaPorCima = /radiante/i.test(String(tipo || '')) || (q && (q.n === 20 || q.vt > 0));
  if (!fortitude || passaPorCima) return { fica: false, texto: '' };
  const b = salvaguardaDoMonstro({ ...monstroVazio(), ...dados.mon, at: { ...monstroVazio().at, ...(dados.mon.at || {}) } }, 'con'),
    k = sorteiaFace(20),
    cd = 5 + dano,
    ok = k + b >= cd;
  return {
    fica: ok,
    texto: ' · Fortitude Morta-viva: CON d20[' + k + '] ' + comSinal(b) + ' = ' + (k + b) + ' contra CD ' + cd + (ok ? ', ficou com 1 PV' : ', caiu')
  };
}
/* tira a condição de concentração se ela se perdeu com o dano; devolve o que dizer no aviso */
function perdeConcentracao(token, cond, dano, caiu) {
  const teste = caiu && cond.includes('concentrando') ? { ok: false, txt: 'perdeu a concentração' } : concentracaoTesta(token, dano);
  if (!teste) return '';
  const onde = cond.indexOf('concentrando');
  if (!teste.ok && onde >= 0) cond.splice(onde, 1);
  return ' · ' + teste.txt;
}
function danoNoToken(token, quanto, tipo, de, cura, uAtk, ataque) {
  if (!cura && ataque && ataque.cp && SESSAO && mesaEhCyberpunk(SESSAO)) return cpDanoAtaqueToken(token, quanto, de, ataque.cp);
  if (SESSAO && mesaEhCyberpunk(SESSAO)) {
    mudaPvNoCyberpunk(token, quanto, tipo, de, cura);
    return;
  }
  if (cura && condicoesDe(token).includes('morto') && uAtk !== SESSAO.mestre && !/reviv|ressur|reencarn/i.test(de || '')) {
    avisaNaMesa('💀 ' + esc(infoDoToken(token).nome) + ' está morto: a cura não teve efeito.');
    return;
  }
  if (cura && tipo === 'temp') {
    if (quanto > (+(token.dados || {}).temp || 0)) {
      salvaDadosDoToken(token, { temp: quanto });
      numeroFlutuante(token.id, '+' + quanto + ' temp.', '#60a5fa');
    }
    return;
  }
  if (!cura && ataque && reacaoSegura(token, quanto, tipo, de, 0, ataque, uAtk)) return;
  const dados = token.dados || {},
    hp0 = +dados.hp || 0;
  const reduzido = cura ? { v: quanto, txt: '' } : danoDepoisDasDefesas(defesasDoToken(token), tipo, quanto),
    val = reduzido.v;
  let hp = +dados.hp || 0,
    tmp = +dados.temp || 0;
  const cond = [...(dados.cond || [])];
  let extra = '';
  let fase = -1;
  if (cura) {
    hp = Math.min(+dados.max || 9999, hp + val);
    const k = cond.indexOf('inconsciente');
    if (hp > 0 && k >= 0) cond.splice(k, 1);
  } else {
    const u = Math.min(tmp, val);
    tmp -= u;
    hp = Math.max(0, hp - (val - u));
    fase = hp0 > 0 ? faseQueVira(token, hp) : -1; // chefe com outra fase: não cai (mod/mesa/160)
    if (fase >= 0) hp = Math.max(1, hp);
    if (hp === 0 && hp0 > 0) {
      const salvo = seguraEmUmPv(token, dados, tipo, ataque, val - u);
      if (salvo.fica) hp = 1;
      extra += salvo.texto;
    }
    if (hp === 0 && hp0 > 0 && ataque && ataque.nl) {
      if (regraDe(token) !== '2014') hp = 1;
      if (!cond.includes('inconsciente')) cond.push('inconsciente');
      extra += ' · desacordado, dano não letal';
    }
    if (hp === 0 && !dados.mon && !cond.includes('inconsciente') && !cond.includes('morto')) cond.push('inconsciente');
    const caiu = hp0 > 0 && (hp === 0 || !!(ataque && ataque.nl && cond.includes('inconsciente')));
    extra += perdeConcentracao(token, cond, val, caiu);
  }
  salvaDadosDoToken(token, { hp, temp: tmp, cond });
  if (fase >= 0) viraFase(token, fase);
  registraNoResumo({ tok: token.id, v: cura ? hp - hp0 : val, cura: !!cura, s: COMBATE.fonte, ko: !cura && hp0 > 0 && hp === 0 });
  if (!cura) contaDanoDeDentro(token, val, COMBATE.fonte); // mod/mesa/162
  if (!cura && hp0 > 0 && hp === 0 && fase < 0) soltaEngolidos(token, infoDoToken(token).nome + ' caiu');
  if (!cura) setTimeout(() => ofereceDivisao(token, hp0, hp, tipo), 0); // mod/mesa/167
  if (!cura) drenaVida(token, de, val); // mod/ficha/219
  if (!cura) guardiaoSofre(token, val, tipo); // mod/ficha/240
  if (!cura && hp0 > 0 && hp === 0 && !token.membro)
    setTimeout(() => abateAvisa({ tok: token.id, x: token.x, y: token.y, tam: +token.tam || 1, u: uAtk || null, n: infoDoToken(token).nome }), 0);
  const texto = mostraMudancaDePv(token, val, cura);
  avisaNaMesa(`${esc(infoDoToken(token).nome)}: ${texto} PV${reduzido.txt ? ' (' + esc(reduzido.txt) + ')' : ''}${de ? ' · de ' + esc(de) : ''}${extra}`);
}
/* Conjuração Focada (2014): dano não quebra a concentração em magias de conjuração */
const concentracaoFoca = f => {
  const d = MAGIAS_DND.porNome[String(f.conc || '').toLowerCase()];
  return !!d && /^conj|^con$/i.test(d.e || d.esc || '') && opcoesDeFeitico(f).some(x => /^Conjuração Focada$/i.test(x.n));
};
/* Guerreiro Ressurgente é da Espada de Thay. As do SW5e: Segundo e Três Corações (espécies), Marcado pela Guerra (talento) e as armaduras modificadas */
const FICA_COM_1_PV = /^(Resistência Implacável|Segundo Coração|Três Corações|Marcado pela Guerra|Vigor Aprimorado|Autodesfibrilador|Guerreiro Ressurgente)/i;
function quedaSegura(ficha, contas) {
  const r = recursosDaFicha(ficha, contas).find(z => FICA_COM_1_PV.test(z.n) && z.max - (+(ficha.res || {})[z.id] || 0) > 0);
  if (r) {
    ficha.res = { ...(ficha.res || {}), [r.id]: (+(ficha.res || {})[r.id] || 0) + 1 };
    return { hp: 1, tx: r.n.replace(/ \(.*/, '') + ': ficou com 1 PV' };
  }
  if ((ficha.dmgX || {}).furia && opcoesDeFeitico(ficha).some(x => /^Fúria Implacável$/i.test(x.n))) {
    const n = +(ficha.rx || {}).implac || 0,
      cd = 10 + 5 * n,
      d = sorteiaFace(20),
      tot = d + contas.sv.con,
      ok = tot >= cd,
      hp = ficha.sis === '2014' ? 1 : 2 * nivelNaClasse(ficha, 'barbaro');
    ficha.rx = { ...(ficha.rx || {}), implac: n + 1 };
    return {
      hp: ok ? hp : 0,
      tx:
        'Fúria Implacável: CON d20[' +
        d +
        '] ' +
        comSinal(contas.sv.con) +
        ' = ' +
        tot +
        ' contra CD ' +
        cd +
        (ok ? ', ficou com ' + hp + ' PV' : ', não resistiu')
    };
  }
  return quedaDosLivros(ficha, contas); // Domínio da Morte, Casca Necrótica (40-ficha/208)
}
function cpDanoNaFicha(token, ficha, dano, de, cura) {
  const c0 = cpCalcula(ficha),
    pvAntes = +ficha.pv.atual || 0;
  ficha.pv.atual = cura ? Math.min(c0.pv, pvAntes + dano) : pvAntes - dano;
  ficha.pv.temp = 0;
  if (ficha.pv.atual >= 1) {
    ficha.cp.morteN = 0;
    ficha.cp.morto = false;
  }
  salvaFicha(ficha);
  const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
  if (m) m.ficha = clone(ficha);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  desenhaMapaTokens();
  const texto = (cura ? '+' : '−') + dano,
    contas = cpCalcula(ficha);
  numeroFlutuante(token.id, texto, cura ? '#22c55e' : '#ef4444');
  mandaParaMesa('fx', { tok: token.id, txt: texto, cor: cura ? '#22c55e' : '#ef4444' });
  registraNoResumo({
    tok: token.id,
    v: cura ? ficha.pv.atual - pvAntes : dano,
    cura: !!cura,
    s: COMBATE.fonte,
    ko: !cura && pvAntes > 0 && ficha.pv.atual <= 0,
    oid: COMBATE.ref || null
  });
  const fer =
    contas.ferido === 'mortal'
      ? ' · 💀 Mortalmente ferido: −4 em tudo, −6 em MOV e Resistência à Morte no começo de cada turno'
      : contas.ferido === 'grave'
        ? ' · Gravemente ferido: −2 em tudo'
        : '';
  mostraRolagem({
    label: (cura ? 'Cura recebida' : 'Dano recebido') + (de ? ' · de ' + de : ''),
    total: texto,
    det: `${esc(ficha.nome || '')}: ${ficha.pv.atual}/${contas.pv} PV${fer}`
  });
}
/* Matador de Magos (2014 e 2024): quem ele fere faz a salvaguarda de concentração com desvantagem */
function feridoPorMatadorDeMagos() {
  const fonte = COMBATE.fonte && MAPA.toks.get(COMBATE.fonte);
  const atacante = fonte ? infoDoToken(fonte).f : null;
  return !!atacante && temTalento(atacante, ['matamagos', 'matamagos14']);
}
async function semConcentracaoRola(dc, matador) {
  const ficha = minhaFicha();
  if (!ficha) return;
  const contas = calcula(ficha),
    aura = auraMinha(),
    V0 = conjuradorDeGuerra(ficha, vantagemNoTeste(meuTokenNaCena(), 'sv', 'con')),
    vantagem = matador ? { ...V0, d: [...V0.d, 'Matador de Magos'] } : V0,
    extras = rolaDadosExtras(vantagem.dd),
    vm = juntaVantagem(vantagem, modoDoD20 === 1, modoDoD20 === -1),
    piso = minimoDoDragao(ficha, 'conc').min || 0, // Forma Estrelada (Dragão): 9 ou menos vale 10
    primeiro = Math.max(piso, sorteiaFace(20)),
    segundo = vm ? Math.max(piso, sorteiaFace(20)) : null,
    nat = vm === 1 ? Math.max(primeiro, segundo) : vm === -1 ? Math.min(primeiro, segundo) : primeiro,
    bonus = contas.sv.con + aura.v + vantagem.pen + extras.v,
    nome = ficha.conc;
  const teste = {
    n: nat,
    tot: nat + bonus,
    b: bonus,
    cd: dc,
    modo: vm,
    outro: segundo == null ? null : primeiro === nat ? segundo : primeiro,
    tx: '',
    concentracao: 1
  };
  if (teste.tot < dc && regraLigada('rea'))
    await salvaguardaResgata(ficha, contas, meuTokenNaCena(), { dados: { at: 'con', nome: 'a perda da concentração' } }, teste);
  const total = teste.tot,
    ok = total >= dc;
  if (!ok) {
    ficha.conc = '';
    salvaFicha(ficha);
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (m) m.ficha = clone(ficha);
    desenhaMapaTokens();
  }
  mostraRolagem({
    label: `Concentração (CD ${dc})`,
    total: total,
    det:
      `d20[${primeiro}${segundo ? ',' + segundo : ''}] ${comSinal(contas.sv.con + aura.v)}${aura.v ? ' (inclui ' + esc(aura.n) + ')' : ''} · ` +
      (teste.tx ? esc(teste.tx) + ' · ' : '') +
      (ok ? 'manteve ' + esc(nome) : 'perdeu ' + esc(nome)) +
      ([textoDaVantagem(vantagem), extras.txt].filter(Boolean).length ? '<br>' + [textoDaVantagem(vantagem), extras.txt].filter(Boolean).join(' · ') : ''),
    nat: teste.n
  });
}
/* processa pedidos de dano dos outros */
function danoResolve() {
  if (!SESSAO || OBJETOS_DA_MESA.off) return;
  const souMestre = SESSAO.souMestre,
    fe = jaResolvidos(),
    agora = Date.now();
  [...OBJETOS_DA_MESA.m.values()]
    .filter(o => o.tipo === 'dano' && o.dados)
    .forEach(objeto => {
      const dados = objeto.dados;
      let token = MAPA.toks.get(dados.tok);
      if (souMestre && agora - (+dados.ts || 0) > 24 * 3600 * 1000) {
        apagaObjetos(objeto.id);
        return;
      }
      if (fe.has(objeto.id) || objeto.dono === usuarioLogado.id) return;
      if (!token && dados.mb === usuarioLogado.id) token = { id: dados.tok, membro: dados.mb, dados: {} };
      if (!token) return;
      const meu = token.membro ? token.membro === usuarioLogado.id : souMestre;
      if (souMestre && !meu && token.membro && agora - (+dados.ts || 0) < 60000)
        anotaDanoNoPersonagem({ oid: objeto.id, tok: token.id, mb: token.membro, nm: infoDoToken(token).nome, v: +dados.v || 0, cura: !!dados.cura });
      if (!meu) return;
      if (token.membro && !minhaFicha()) return;
      marcaResolvido(objeto.id);
      COMBATE.fonte = dados.s || null;
      try {
        if (token.membro) {
          COMBATE.ref = objeto.id;
          COMBATE.quem = dados.u || null;
          try {
            danoNaFicha(token, +dados.v || 0, dados.tp, dados.de, dados.cura, dados.cr, dados.q);
          } finally {
            COMBATE.ref = null;
            COMBATE.quem = null;
          }
        } else {
          danoNoToken(token, +dados.v || 0, dados.tp, dados.de, dados.cura, dados.u || null, dados.q);
          apagaObjetos(objeto.id);
        }
      } finally {
        COMBATE.fonte = null;
      }
    });
}
/* salvaguardas */
const salvaguardasPedidas = () =>
  [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'sv' && o.dados).sort((a, b) => (+a.dados.ts || 0) - (+b.dados.ts || 0));
const respostasDaSalvaguarda = id => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'svr' && o.dados && o.dados.sv === id);
/* tira da salvaguarda de uma magia quem está protegido por uma barreira (barreiraContraMagia) e avisa */
function foraDasBarreiras(pedido, alvos) {
  alvos = foraDaVontade(pedido, alvos); // Vontade Indomável (mod/ficha/240)
  alvos = foraDaProtecaoNatural(pedido, alvos); // mod/ficha/244
  const magia = MAGIAS_DND.porNome[String(pedido.nome || '').toLowerCase()];
  if (!magia) return alvos;
  const circulo = +pedido.nv || +magia.nv || 0;
  const fonte = pedido.src && MAPA.toks.get(pedido.src);
  const barrados = alvos.map(id => [id, barreiraContraMagia(MAPA.toks.get(id), circulo, fonte)]).filter(([, b]) => b);
  if (!barrados.length) return alvos;
  avisaNaMesa('🛡 ' + barrados.map(([id, b]) => esc(nomeVisto(MAPA.toks.get(id))) + ' (' + b + ')').join(', ') + ': a magia não os afeta.');
  return alvos.filter(id => !barrados.some(([b]) => b === id));
}
async function pedeSalvaguarda(pedido) {
  let alvos = (pedido.alvos || [...MAPA.alvos]).filter(id => MAPA.toks.has(id));
  alvos = esculpirMagias(pedido, alvos); // Esculpir Magias (40-ficha/192): aliados na área ficam de fora
  alvos = magiaCuidadosa(pedido, alvos); // Magia Cuidadosa (40-ficha/198)
  alvos = foraDasBarreiras(pedido, alvos); // Globo de Invulnerabilidade e Campo Antimagia (080)
  if (!alvos.length) {
    avisaNaMesa('Marque os alvos primeiro (🎯 no card do token ou na área).');
    return false;
  }
  // Magia Elevada escolhida há pouco (metaGasta): vale para esta salvaguarda
  const elevada = Date.now() - (+COMBATE.metaElevada || 0) < 120000;
  if (elevada) {
    COMBATE.metaElevada = 0;
    if (alvos.length > 1) avisaNaMesa('✨ Magia Elevada: com vários alvos, combine com o mestre qual deles tem desvantagem.');
  }
  const ok = await gravaObjeto({
    id: 'sv' + uid(),
    tipo: 'sv',
    dados: {
      at: pedido.at,
      cd: +pedido.cd || 10,
      nome: String(pedido.nome || '').slice(0, 60),
      alvos,
      dano: pedido.dano || null,
      cond: pedido.cond && (pedido.cond.length || pedido.ef) ? pedido.cond : null,
      ef: pedido.ef || null,
      // Magia Elevada: um alvo tem desvantagem nesta salvaguarda (com vários alvos, o mestre escolhe; fica no aviso)
      ...(elevada && alvos.length === 1 ? { elev: alvos[0] } : {}),
      // efeito em quem PASSA (Golpe Atordoante de 2024: deslocamento pela metade e vantagem no próximo ataque contra ele)
      ...(pedido.efOk ? { efOk: pedido.efOk } : {}),
      // alvos com vantagem nesta salvaguarda e o motivo (rajada do SW5e no alcance longo)
      ...(pedido.van && pedido.van.length ? { van: pedido.van, vanN: pedido.vanN || 'Vantagem' } : {}),
      // e com desvantagem (Maestria de Venenos do SW5e); cobMenos: a cobertura contra esta área cai um passo (Maestria de Área)
      ...(pedido.des && pedido.des.length ? { des: pedido.des, desN: pedido.desN || 'Desvantagem' } : {}),
      ...(pedido.cobMenos ? { cobMenos: 1 } : {}),
      ...(pedido.auto ? { auto: 1 } : {}),
      ...(pedido.mg ? { mg: 1 } : {}),
      ...(pedido.org ? { org: { x: Math.round(pedido.org.x), y: Math.round(pedido.org.y) } } : {}),
      src: pedido.src || danoAutor(),
      de: meuApelido(),
      ts: Date.now()
    }
  });
  if (ok) {
    MAPA.svAb = true;
    desenhaSalvaguardas();
    if (!pedido.semFx)
      try {
        alvos.forEach(id => {
          const t = MAPA.toks.get(id);
          if (t)
            mostraEfeitoVisual({
              k: 'pulso',
              x: t.x,
              y: t.y,
              r: tamanhoDaCelula() * (+t.tam || 1) * 0.9,
              c: coresDoEfeito((pedido.dano && pedido.dano.tipo) || pedido.nome)
            });
        });
      } catch (e) {}
  }
  return ok;
}
/* vantagens que dependem de contra o quê é a salvaguarda */
const SALVAGUARDA_CONDICAO = {
  enfeiticado: /enfeiti|encant/,
  amedrontado: /amedront|\bmedo\b/,
  envenenado: /venen/,
  paralisado: /paralis/,
  caido: /derrub|caid/,
  cego: /cego/,
  surdo: /surdo/,
  atordoado: /atordo/,
  petrificado: /petrific/,
  inconsciente: /inconsc|\bsono\b|adormec/
};
function ajusteDaSalvaguarda(vantagem, token, objeto) {
  try {
    const dados = objeto.dados,
      at = dados.at,
      mg = !!(dados.mg || (dados.dano && dados.dano.mg)),
      condicoes = dados.cond || [],
      info = infoDoToken(token),
      vv = n => {
        if (!vantagem.v.includes(n)) vantagem.v.push(n);
      };
    if (info.mon && !info.f)
      (info.mon.tr || []).forEach(x => {
        if (mg && /^resist[êe]ncia [àa] magia/i.test(x.n || '')) vv(String(x.n).replace(/\s*\(.*/, ''));
      });
    if ((dados.van || []).includes(token.id)) vv(dados.vanN);
    if ((dados.des || []).includes(token.id)) vantagem.d.push(dados.desN);
    if (dados.elev && dados.elev === token.id) vantagem.d.push('Magia Elevada');
    if (mg && itemResisteAMagia(token)) vv('Item contra magia'); // 40-ficha/227
    if (mg) efeitosDoToken(token).forEach(efeito => efeito.vmg && vv(efeito.n)); // Criatura de Faéria (mod/ficha/234)
    if (info.f && personalidadeFeerica(info.f, dados.src)) vv('Personalidade Feérica'); // mod/ficha/234
    demonologiaNaSalvaguarda(token, dados, vantagem); // mod/ficha/238
    tatuagemNaSalvaguarda(info.f, dados, vantagem); // mod/ficha/239
    juramentosNaSalvaguarda(token, dados, vantagem); // mod/ficha/240
    if (coroaAtrapalha(token, { mg, nome: dados.nome, dano: dados.dano })) vantagem.d.push('Coroa de Luz'); // mod/ficha/221
    if (pisaNasPlantas(info.f, dados.nome)) vv('Caminho da Floresta'); // mod/ficha/244
    salvaguardaPertoDosFas(token, dados, vantagem); // mod/ficha/249
    antitoxinaNaSalvaguarda(token, dados, vantagem); // mod/ficha/262
    salvaguardaDasClassesDeFas(token, dados, vantagem); // mod/ficha/260
    if (mg && caiuNaEmboscada(dados)) vantagem.d.push('Emboscada Mágica'); // mod/ficha/243
    if (mg && magiaDeQuemMarcou(token, dados.src)) vantagem.d.push(magiaDeQuemMarcou(token, dados.src)); // mod/ficha/248
    if (mg && golpeMisticoVale(token, dados.src)) vantagem.d.push('Golpe Místico'); // Cavaleiro Arcano (40-ficha/192)
    // contra = texto sem acentos: condições, veneno ou magia
    const valeContra = contra =>
      (/magias?\b/.test(contra) && mg) ||
      condicoes.some(k => SALVAGUARDA_CONDICAO[k] && SALVAGUARDA_CONDICAO[k].test(contra)) ||
      (/venen/.test(contra) && !!dados.dano && /veneno/.test(String(dados.dano.tipo || '')));
    const ficha = info.f;
    if (ficha) {
      const T = tracosDe(ficha);
      ((T && T.van) || []).forEach(s => {
        const busca = tiraAcentos(s);
        if (!/salvaguarda|^contra/.test(busca)) return;
        const at_ = / de /.test(busca.split('contra')[0]) ? ATRIBUTOS.filter(a => new RegExp('\\b' + a + '\\b').test(busca.split('contra')[0])) : null;
        if (at_ && at_.length && !at_.includes(at)) return;
        const c = busca.split('contra')[1];
        if (!c || valeContra(c)) vv(especieDe(ficha).n);
      });
      lidoDosTextos(ficha).vantagens.forEach(({ nome, contra }) => valeContra(contra) && vv(nome)); // 40-ficha/229
      if (at === 'des' && !incapacitadoPor(token) && opcoesDeFeitico(ficha).some(x => /^Sentido de Perigo$/i.test(x.n))) vv('Sentido de Perigo');
      if (at === 'for' && (ficha.dmgX || {}).furia) vv('Fúria');
      if (mg) {
        const x = opcoesDeFeitico(ficha).find(x => /^Resistência [àa] Magia$/i.test(x.n));
        if (x) vv(x.n);
      }
    }
    const dosLivros = vantagemDosLivrosNaSalvaguarda(token, at, condicoes); // 40-ficha/208
    if (dosLivros) vv(dosLivros);
    if (mg && circuloDePoderProtege(token)) vv('Círculo de Poder');
    const cb = salvaguardaCobre(token, objeto);
    if (cb) {
      vantagem.cobS = cb;
      vantagem.dd.push([String(cb), cb === 5 ? 'três quartos de cobertura' : 'meia cobertura']);
    }
  } catch (e) {}
  return vantagem;
}
/* Evasão: quem passa não sofre nada, quem falha sofre metade */
function salvaguardaEvasao(token, sv) {
  const d = sv.dados;
  if (d.at !== 'des' || !d.dano || !d.dano.metade || d.dano.metade === 2 || incapacitadoPor(token)) return false;
  if (evasaoCoordenada(token, sv)) return true; // mod/ficha/221
  const i = infoDoToken(token);
  if (i.f && usaTatica(i.f, 'Evasão')) return true; // Caçador de 2014, 15º (mod/ficha/255)
  return i.f ? opcoesDeFeitico(i.f).some(x => /^Evasão$/i.test(x.n)) : !!(i.mon && (i.mon.tr || []).some(x => /^evas[ãa]o/i.test(x.n || '')));
}
const danoDaSalvaguarda = (d, r, tot) =>
  r && r.cp && r.ok ? 0 : r && r.ev ? (r.ok ? 0 : Math.floor(tot / 2)) : r && r.ok ? salvaguardaParte(d.dano, tot) : tot;
/* o que a própria pessoa pode usar depois de falhar */
function ajudasNaSalvaguarda(token, t, d) {
  const K = token.membro ? fichaDoMembro(token.membro) : {},
    f = K.f,
    c = K.c,
    O = [];
  if (!f || !c || (+f.pv.atual || 0) <= 0) return O;
  if (token.id !== t.id) O.push(...resilienciaCompartilhada(f)); // mod/ficha/248
  if (token.id !== t.id && metrosEntre(token, t) > 9.01) return O.filter(o => modoDaReacao(f, o.n) !== 'n');
  const r = recursosDaFicha(f, c).find(z => /^Lampejo de Genialidade/i.test(z.n)),
    n = r ? r.max - (+(f.res || {})[r.id] || 0) : 0,
    b = Math.max(1, c.m.int);
  if (r && n > 0 && +d.tot + b >= +d.cd)
    O.push({ n: 'Lampejo de Genialidade', d: 'soma ' + b + ': ' + (+d.tot + b) + ' contra CD ' + +d.cd + ' · gasta 1 uso (' + n + ')', res: r.id, soma: b });
  if (f.sis !== '2014' && (d.cond || []).some(k => k === 'enfeiticado' || k === 'amedrontado') && opcoesDeFeitico(f).some(x => /^Contraencanto$/i.test(x.n)))
    O.push({ n: 'Contraencanto', d: 'rola de novo, com vantagem', van: 1 });
  O.push(...ajudasQueFaltavamNaSalvaguarda(f, c, +d.cd - +d.tot)); // 40-ficha/232
  return O.filter(o => modoDaReacao(f, o.n) !== 'n');
}
function salvaguardaAjudaUsa(pedido, opcao, resp) {
  const token = MAPA.toks.get(pedido.e),
    ficha = minhaFicha();
  if (!ficha) {
    resp(null);
    return;
  }
  if (!opcao.semReacao) {
    gravaEconomia(token, { re: 1 });
    COMBATE.reac = true;
  }
  if (opcao.res) {
    ficha.res = ficha.res || {};
    ficha.res[opcao.res] = (+ficha.res[opcao.res] || 0) + 1;
  }
  if (opcao.paga) opcao.paga(ficha);
  const soma = opcao.dado ? rolaExpressao(opcao.dado).total : opcao.soma || 0;
  salvaFicha(ficha);
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  publicaNaMesa({
    label: infoDoToken(token).nome + ' · 🤝 ' + opcao.n,
    total: soma ? '+' + soma : '▲',
    det: esc('na salvaguarda de ' + nomeVisto(MAPA.toks.get(pedido.ds.t)))
  });
  desenhaIniciativa();
  resp({ n: opcao.n, soma, van: opcao.van ? 1 : 0, ...(opcao.novo ? { novo: 1, b: opcao.b } : {}) });
}
/* um d20 meu que falhou fora de salvaguarda (morte, agarrar, esconder): pergunta se gasta a Inspiração; devolve { novo, nat } ou null */
async function inspiracaoNaFalha(ficha, teste, texto) {
  if (!podeUsarInspiracao(ficha, teste.modo || 0)) return null;
  const k = await reacaoEscolhe('✨ Falhou', texto + ' Quer usar a sua Inspiração?', [{ n: nomeDaInspiracao(ficha), d: textoDaInspiracao(ficha) }], ficha);
  if (k < 0 || !ficha.insp) return null;
  gastaInspiracao(ficha);
  return rolaComInspiracao(ficha, teste);
}
/* falhou: oferece o que ainda pode virar o resultado */
async function salvaguardaResgata(f, contas, token, sv, rolagem) {
  const ja = new Set(),
    dados = sv.dados,
    texto = [],
    refaz = (van, b, maior) => {
      const a = sorteiaFace(20),
        x = van ? sorteiaFace(20) : a,
        k = Math.max(a, x),
        n = maior ? Math.max(rolagem.n, k) : k;
      rolagem.n = n;
      rolagem.tot = n + rolagem.b + (b || 0);
      texto.push('novo d20[' + a + (van ? ',' + x : '') + ']' + (b ? ' +' + b : '') + ' = ' + rolagem.tot);
    };
  Object.assign(rolagem, { cond: dados.cond || [], mg: dados.mg || (dados.dano && dados.dano.mg), src: dados.src });
  for (let i = 0; i < 6 && rolagem.tot < rolagem.cd; i++) {
    const O = salvaguardaOpcoes(f, contas, dados.at, rolagem, ja);
    if (!O.length) break;
    const k = await reacaoEscolhe(
      '⚡ A salvaguarda falhou',
      `Salvaguarda de ${NOME_DO_ATRIBUTO[dados.at]}${dados.nome ? ' contra ' + esc(dados.nome) : ''}: ` +
        `<b>${rolagem.tot}</b> contra CD <b>${rolagem.cd}</b>. Quer usar algo?`,
      O,
      f
    );
    if (k < 0) break;
    const opcao = O[k];
    ja.add(opcao.n);
    const ficha = minhaFicha() || f;
    if (opcao.res) {
      ficha.res = ficha.res || {};
      ficha.res[opcao.res] = (+ficha.res[opcao.res] || 0) + 1;
    }
    if (opcao.rx) ficha.rx = { ...(ficha.rx || {}), [opcao.rx[0]]: opcao.rx[1] };
    if (opcao.paga) opcao.paga(ficha);
    if (opcao.insp) {
      ficha.insp = false;
      vigorAmani(ficha); // 40-ficha/242
    }
    if (opcao.pressagio) pressagioGasta(ficha, opcao.pressagio);
    if (opcao.anel) tiraCargas(ficha, 'anel_evasao', 1); // 40-ficha/214
    if (opcao.reacao && token) {
      gravaEconomia(token, { re: 1 });
      COMBATE.reac = true;
    }
    salvaFicha(ficha);
    f = ficha;
    texto.push(opcao.n);
    if (opcao.passa) rolagem.tot = Math.max(rolagem.tot, rolagem.cd);
    else if (opcao.pressagio) {
      rolagem.tot += opcao.pressagio - rolagem.n;
      rolagem.n = opcao.pressagio;
      texto.push('Presságio: d20 vira ' + opcao.pressagio + ' = ' + rolagem.tot);
    } else if (opcao.vinte) {
      rolagem.n = 20;
      rolagem.tot = 20 + rolagem.b;
    } else if (opcao.soma) {
      const q = rolaExpressao(opcao.soma);
      rolagem.tot += q.total;
      texto.push('+' + q.total + ' = ' + rolagem.tot);
    } else if (opcao.insp) {
      const chance = rolaComInspiracao(f, { nat: rolagem.n, outro: rolagem.outro, modo: rolagem.modo }); // 10-nucleo/093
      rolagem.n = chance.nat;
      rolagem.tot = chance.nat + rolagem.b;
      texto.push('novo d20[' + chance.novo + '] = ' + rolagem.tot);
    } else refaz(false, opcao.b, opcao.maior);
  }
  if (token && rolagem.tot < rolagem.cd && regraLigada('aju')) {
    const ds = { t: token.id, at: dados.at, cd: rolagem.cd, tot: rolagem.tot, cond: dados.cond || [], nome: dados.nome || '' },
      lista = [...MAPA.toks.values()].filter(E => {
        try {
          return (
            (E.id === token.id
              ? temReacaoLivre(E) && alcancaODono(E)
              : podeAjudar(E, token) && metrosEntre(E, token) <= (temResiliencia(infoDoToken(E).f) ? ALCANCE_DA_RESILIENCIA : 9.01)) &&
            (fichaEscondida(E) || ajudasNaSalvaguarda(E, token, ds).length)
          );
        } catch (e) {
          return false;
        }
      });
    if (lista.length) {
      const A_ = await pedeReacao('sv', ds, lista);
      if (A_ && SESSAO) {
        texto.push(A_.r.n);
        if (A_.r.van) refaz(true);
        else if (A_.r.novo) refaz(false, Math.min(20, +A_.r.b || 0));
        else {
          rolagem.tot += +A_.r.soma || 0;
          texto.push('+' + (+A_.r.soma || 0) + ' = ' + rolagem.tot);
        }
      }
    }
  }
  rolagem.tx = texto.join(' · ');
  return rolagem;
}
async function salvaguardaRolaMonstro(objeto, token) {
  const dados = token.dados || {},
    mon = dados.mon ? { ...monstroVazio(), ...dados.mon, at: { ...monstroVazio().at, ...(dados.mon.at || {}) } } : null,
    vantagem = ajusteDaSalvaguarda(vantagemNoTeste(token, 'sv', objeto.dados.at), token, objeto),
    DD = rolaDadosExtras(vantagem.dd),
    mod = (mon ? salvaguardaDoMonstro(mon, objeto.dados.at) : +(dados.sv || {})[objeto.dados.at] || 0) + bonusDoCavaleiro(token) + vantagem.pen + DD.v,
    vm = juntaVantagem(vantagem),
    n1 = sorteiaFace(20),
    n2 = vm ? sorteiaFace(20) : n1,
    presagio = pressagioDoToken(token), // Presságio de um adivinho (40-ficha/192): troca o d20
    rolado = presagio ? +presagio.pres : vm > 0 ? Math.max(n1, n2) : Math.min(n1, n2);
  if (presagio) tiraEfeito(token.id, [presagio.id]);
  gastaNaSalvaguarda(token);
  // passou: um personagem do outro lado pode usar Farpas Prateadas (mod/mesa/252)
  const existia = OBJETOS_DA_MESA.m.has(objeto.id);
  const passou = !vantagem.falha && rolado + mod >= objeto.dados.cd;
  const farpas = passou ? await farpasNaSalvaguarda(token, { tot: rolado + mod, cd: objeto.dados.cd, at: objeto.dados.at }) : 0;
  const n = farpas ? Math.min(rolado, farpas) : rolado,
    tot = n + mod;
  if (!SESSAO || (existia && !OBJETOS_DA_MESA.m.has(objeto.id))) return; // o pedido foi cancelado enquanto o jogador decidia
  return gravaObjeto({
    id: 'svr-' + objeto.id + '-' + token.id,
    tipo: 'svr',
    dados: {
      sv: objeto.id,
      tok: token.id,
      t: tot,
      n,
      ok: !vantagem.falha && tot >= objeto.dados.cd,
      ...(salvaguardaEvasao(token, objeto) ? { ev: 1 } : {}),
      ...(salvaguardaCirculo(token, objeto) ? { cp: 1 } : {}),
      ...(textoDaVantagem(vantagem) || vantagem.falha
        ? { vt: vantagem.falha ? 'falha automática: ' + vantagem.falha : textoDaVantagem(vantagem).replace(/&[^;]+;/g, '') }
        : {})
    }
  });
}
/* efeito para quem passou na salvaguarda (d.efOk: lista de moldes, cada um vira um efeito) */
function efeitoDeQuemPassou(dados, porT) {
  if (!dados.efOk) return;
  const passaram = (dados.alvos || []).filter(tid => (porT.get(tid) || {}).ok && !temperaProtege(tid, dados)); // Têmpera (mod/ficha/251)
  if (!passaram.length) return;
  // nomes diferentes: dois efeitos com o mesmo nome e a mesma origem se substituem (pedeCondicoes)
  for (const molde of [].concat(dados.efOk)) pedeCondicoes(passaram, [], dados.nome + (molde.rot ? ': ' + molde.rot : ' (passou)'), molde);
}
const condicoesJaPostas = new Set(); /* condições sem dano entram sozinhas depois que todos rolam */
function salvaguardaAutoCondicao() {
  if (!regraLigada('sva')) return;
  salvaguardasPedidas().forEach(sv => {
    const dados = sv.dados;
    if (
      !dados.cond ||
      dados.dano ||
      dados.efx ||
      condicoesJaPostas.has(sv.id) ||
      !(sv.dono === usuarioLogado.id || (SESSAO.souMestre && Date.now() - (+dados.ts || 0) > 4000))
    )
      return;
    const A_ = (dados.alvos || []).filter(id => MAPA.toks.has(id)),
      R_ = respostasDaSalvaguarda(sv.id);
    if (!A_.length || !A_.every(id => R_.some(x => x.dados.tok === id))) return;
    if (R_.some(x => !x.dados.ok && MAPA.toks.get(x.dados.tok) && !MAPA.toks.get(x.dados.tok).membro && resistenciasLendarias(MAPA.toks.get(x.dados.tok))))
      return;
    condicoesJaPostas.add(sv.id);
    setTimeout(() => {
      if (SESSAO && OBJETOS_DA_MESA.m.has(sv.id)) act.svcond({ dataset: { v: sv.id } });
    }, 1400);
  });
}
function salvaguardaResolve() {
  if (!SESSAO || OBJETOS_DA_MESA.off) return;
  const souMestre = SESSAO.souMestre,
    fe = jaResolvidos();
  salvaguardaAutoCondicao();
  /* pedido respondido pelo mestre ou cancelado: fecha a janela do jogador */
  if (
    MAPA.svPrompt &&
    $('#svpm') &&
    !salvaguardasPedidas().some(sv =>
      (sv.dados.alvos || []).some(tid => 'svp-' + sv.id + '-' + tid === MAPA.svPrompt && !respostasDaSalvaguarda(sv.id).some(r => r.dados.tok === tid))
    )
  ) {
    MAPA.svPrompt = null;
    fechaJanela();
  }

  salvaguardasPedidas().forEach(objeto => {
    const feitos = new Set(respostasDaSalvaguarda(objeto.id).map(r => r.dados.tok));
    (objeto.dados.alvos || []).forEach(tid => {
      const token = MAPA.toks.get(tid);
      if (!token || feitos.has(tid)) return;
      const k = 'svp-' + objeto.id + '-' + tid;
      if (!token.membro && souMestre) {
        if (fe.has(k)) return;
        marcaResolvido(k);
        salvaguardaRolaMonstro(objeto, token);
        return;
      }
      if (token.membro === usuarioLogado.id) {
        if (fe.has(k) || MAPA.svPrompt === k) return;
        MAPA.svPrompt = k;
        pedeSalvaguardaNaMesa(objeto, token);
      }
    });
  });
}
function pedeSalvaguardaNaMesa(objeto, token) {
  const dados = objeto.dados,
    ficha = minhaFicha();
  if ($('#modalroot').innerHTML && !$('#svpm')) {
    setTimeout(() => {
      MAPA.svPrompt = null;
    }, 2500);
    return;
  }
  abreJanela(
    `<div id="svpm"><h3>🛡 Salvaguarda de ${NOME_DO_ATRIBUTO[dados.at]}</h3>` +
      `<p style="font-size:17px;margin:0 0 6px"><b>CD ${dados.cd}</b>${dados.nome ? ' · ' + esc(dados.nome) : ''}</p>` +
      `<p class="mute" style="margin:0 0 12px">Pedida por ${esc(dados.de || '?')} para ${esc(infoDoToken(token).nome)}.` +
      (dados.dano ? ` Em falha: ${esc(dados.dano.expr)} ${esc(dados.dano.tipo || '')}${metadeTx(dados.dano.metade)}.` : '') +
      `</p>\n ` +
      (ficha
        ? (() => {
            const V = ajusteDaSalvaguarda(vantagemNoTeste(token, 'sv', dados.at), token, objeto),
              x = textoDaVantagem(V);
            return V.falha
              ? `<p style="color:var(--acc);font-weight:700">Você está ${esc(V.falha)}: falha automaticamente.</p>`
              : x
                ? `<p style="font-size:13px">${x}</p>`
                : '';
          })() +
          `<button class="btn pri" data-a="svrola" data-v="${esc(objeto.id)}" data-t="${esc(token.id)}"` +
          ` style="width:100%">🎲 Rolar salvaguarda (${comSinal(calcula(ficha).sv[dados.at])})</button>`
        : '<p>Escolha seu personagem na sessão para rolar.</p>') +
      `</div>`
  );
}
function salvaguardaPainelHTML() {
  const souMestre = SESSAO.souMestre,
    L = salvaguardasPedidas().filter(o => souMestre || o.dono === usuarioLogado.id);
  if (!L.length) return '';
  return L.map(objeto => {
    const dados = objeto.dados,
      respostas = respostasDaSalvaguarda(objeto.id),
      porT = new Map(respostas.map(r => [r.dados.tok, r.dados])),
      pode = podeMexerNoObjeto(objeto);
    const lin = (dados.alvos || [])
      .map(tid => {
        const token = MAPA.toks.get(tid),
          r = porT.get(tid);
        return (
          `<span class="svl ${r ? (r.ok ? 'ok' : 'no') : ''}">${r ? (r.ok ? '✅' : '❌') : '⏳'} ${esc(nomeVisto(token))}` +
          (r ? ` <b>${r.t}</b>${r.vt ? ` <small>${esc(r.vt)}</small>` : ''}` : '') +
          (souMestre && r && !r.ok && token && !token.membro && !dados.efx && resistenciasLendarias(token)
            ? `<button class="btn sm" data-a="usarl" data-v="${esc(objeto.id)}" data-t="${esc(token.id)}" style="margin-left:6px"` +
              ` title="Resistência Lendária: transforma a falha em sucesso">👑 Resistir (${resistenciasLendarias(token)})</button>`
            : '') +
          (souMestre && !r && token && token.membro && token.membro !== usuarioLogado.id && fichaDoMembro(token.membro).f
            ? `<button class="btn sm" data-a="svrola" data-v="${esc(objeto.id)}" data-t="${esc(token.id)}" style="margin-left:6px"` +
              ` title="Se o jogador estiver fora, role com a ficha dele">🎲 Rolar por ele</button>`
            : '') +
          `</span>`
        );
      })
      .join('');
    const todos = respostas.length >= (dados.alvos || []).length;
    return (
      `<div class="card" style="margin:0 0 8px">` +
      `<div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">` +
      `<b>🛡 ${NOME_DO_ATRIBUTO[dados.at]} CD ${dados.cd}${dados.nome ? ' · ' + esc(dados.nome) : ''}</b>` +
      (dados.cond ? `<span class="mute" style="font-size:12px">🎭 ${esc(dados.cond.map(nomeDaCondicao).join(', ') || 'Efeito')} se falhar</span>` : '') +
      `<span class="mute" style="font-size:13px">${respostas.length}/${(dados.alvos || []).length} rolaram</span>` +
      `<span style="flex:1"></span>\n  ` +
      (dados.dano && pode
        ? `<button class="btn sm${todos ? ' pri' : ''}" data-a="svdano"` +
          ` data-v="${esc(objeto.id)}">🎲 Rolar e aplicar` +
          ` ${esc(dados.dano.expr)}${dados.dano.tipo ? ' ' + esc(dados.dano.tipo) : ''}</button>`
        : '') +
      (dados.cond && !dados.dano && pode
        ? `<button class="btn sm${todos ? ' pri' : ''}" data-a="svcond" data-v="${esc(objeto.id)}">🎭 Aplicar a quem falhou</button>`
        : '') +
      (pode ? `<button class="x" data-a="svfecha" data-v="${esc(objeto.id)}" aria-label="Fechar salvaguarda">×</button>` : '') +
      `</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${lin}</div></div>`
    );
  }).join('');
}
function desenhaSalvaguardas() {
  const elemento = $('#mpSvBox');
  if (!elemento) return;
  const h = combateExtraHTML() + salvaguardaPainelHTML();
  if (elemento._h !== h || !elemento.innerHTML) {
    elemento._h = h;
    elemento.innerHTML = h;
  }
}
function salvaguardaJanelaHTML(pedido) {
  pedido = pedido || {};
  const nome = alvoNomes();
  return (
    `<h3>🛡 Pedir salvaguarda</h3>` +
    `<p class="mute" style="margin:0 0 10px">Alvos: <b>${nome.map(esc).join(', ') || 'nenhum'}</b></p>\n <div class="mini">` +
    `<div><label for="sv-a">Atributo</label><select id="sv-a">` +
    ATRIBUTOS.map(a => `<option value="${a}"${(pedido.at || 'des') === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
    `</select></div><div><label for="sv-cd">CD</label>` +
    `<input id="sv-cd" type="number" min="1" inputmode="numeric" value="${esc(pedido.cd || 13)}"></div>` +
    `<div><label for="sv-n">Nome (opcional)</label>` +
    `<input id="sv-n" maxlength="60" value="${esc(pedido.nome || '')}" placeholder="Ex.: Bola de Fogo"></div></div>\n ` +
    `<div class="mini" style="margin-top:8px"><div><label for="sv-d">Dano em falha (opcional)</label>` +
    `<input id="sv-d" placeholder="Ex.: 8d6" value="${esc((pedido.dano || {}).expr || '')}"></div>` +
    `<div><label for="sv-t">Tipo</label><select id="sv-t"><option value="">—</option>` +
    TIPOS_DE_DANO.map(t => `<option${((pedido.dano || {}).tipo || '') === t ? ' selected' : ''}>${t}</option>`).join('') +
    `</select></div></div>\n <label class="row" style="gap:8px;cursor:pointer;margin:10px 0 0">` +
    `<input type="checkbox" id="sv-m"${!pedido.dano || pedido.dano.metade ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> Metade do dano se passar</label>\n ` +
    `<p class="mute" style="font-size:13px;margin:8px 0 0">Cada jogador recebe o pedido para rolar; os monstros o mestre` +
    ` rola sozinho. Depois um toque rola o dano e aplica: inteiro em quem falhou, metade em quem passou, já contando` +
    ` resistências.</p>\n <div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="svenvia"${nome.length ? '' : ' disabled'}>Pedir</button></div>`
  );
}
function alvoBarHTML() {
  const alvos = [...(MAPA.alvos || [])].map(id => MAPA.toks.get(id)).filter(Boolean);
  if (!alvos.length) return '';
  const nomes = alvos.map(token => nomeVisto(token));
  const texto = nomes.length > 1 ? nomes.length + ' alvos' : nomes[0];
  return (
    `<span class="alvochip" title="Alvo: ${esc(nomes.join(', '))}">🎯 <b class="alvonome">${esc(texto)}</b>` +
    (mesaEhCyberpunk(SESSAO) ? '' : '<button data-a="svnovo" title="Pedir salvaguarda dos alvos">🛡</button>') +
    `<button data-a="alvolimpa" title="Limpar alvos" aria-label="Limpar alvos">✕</button></span>`
  );
}
/* ---- ping ---- */
function mapaPing(w) {
  const p = { x: w.x, y: w.y, n: meuApelido(), c: '#f5c542' };
  mostraPing(p);
  mandaParaMesa('ping', p);
  if (navigator.vibrate)
    try {
      navigator.vibrate(30);
    } catch (e) {}
}
function mostraPing(p) {
  const elemento = $('#mapaSinais'); // o #mapaFx é a tela dos efeitos de magia
  if (!elemento || !isFinite(p.x) || !isFinite(p.y)) return;
  const c = tamanhoDaCelula() * 1.6,
    el = document.createElement('div');
  el.className = 'ping';
  el.style.cssText = `left:${p.x}px;top:${p.y}px;width:${c}px;height:${c}px;--pc:${/^#[0-9a-f]{6}$/i.test(p.c || '') ? p.c : '#f5c542'}`;
  el.innerHTML = `<i></i><i></i><b style="font-size:${Math.max(10, tamanhoDaCelula() * 0.22)}px">${esc(p.n || '')}</b>`;
  elemento.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
