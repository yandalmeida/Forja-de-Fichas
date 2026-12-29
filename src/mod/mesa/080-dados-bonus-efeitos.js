const segmentosCruzam = (a, b, c, d) => {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
};
/* 0 nada · 2 meia · 5 três quartos · 9 total */
function cobertura(atacante, alvo, soPar) {
  const celula = tamanhoDaCelula(),
    obstaculos = [];
  muros(andarDe(alvo)).forEach(o => {
    const d = o.dados;
    if (d.porta && d.aberta) return;
    for (let i = 1; i < d.pts.length; i++) obstaculos.push([d.pts[i - 1], d.pts[i]]);
  });
  let pa = 0;
  const cantos = (t, k) => {
    const r = celula * Math.max(0.5, +t.tam || 1) * k;
    return [
      [t.x - r, t.y - r],
      [t.x + r, t.y - r],
      [t.x - r, t.y + r],
      [t.x + r, t.y + r]
    ];
  };
  if (obstaculos.length) {
    const B = cantos(alvo, 0.42);
    let min = 4;
    [[atacante.x, atacante.y], ...cantos(atacante, 0.42)].forEach(p => {
      if (obstaculos.some(s => segmentosCruzam([atacante.x, atacante.y], p, s[0], s[1]))) return;
      min = Math.min(min, B.filter(z => obstaculos.some(s => segmentosCruzam(p, z, s[0], s[1]))).length);
    });
    pa = min === 4 ? 9 : min === 3 ? 5 : min ? 2 : 0;
  }
  if (!soPar && pa < 2 && quadradosEntre(atacante, alvo) > 1) {
    const L = Math.hypot(alvo.x - atacante.x, alvo.y - atacante.y);
    if (
      [...MAPA.toks.values()].some(token => {
        if (token.id === atacante.id || token.id === alvo.id || (+token.tam || 1) < 1 || planoDe(token) !== planoDe(atacante)) return false;
        const i = infoDoToken(token);
        if ((i.pv && i.pv[0] <= 0) || i.cond.includes('morto') || i.cond.includes('caido')) return false;
        const k = ((token.x - atacante.x) * (alvo.x - atacante.x) + (token.y - atacante.y) * (alvo.y - atacante.y)) / (L * L);
        return (
          k > 0.05 &&
          k < 0.95 &&
          Math.hypot(atacante.x + (alvo.x - atacante.x) * k - token.x, atacante.y + (alvo.y - atacante.y) * k - token.y) < celula * (+token.tam || 1) * 0.34
        );
      })
    )
      pa = 2;
  }
  if (!soPar && pa < 2 && canhaoDaCobertura(alvo)) pa = 2; // canhão do Artilheiro (40-ficha/204)
  return pa;
}
/* completa o resultado de vantagemNoAtaque com alcance, inimigo colado e cobertura */
function vantagemPeloAlcance(conta, atacante, alvo, alc, pt) {
  if (!atacante || !alc || !regraLigada('alc')) return;
  const ficha = infoDoToken(atacante).f,
    maestria = k => !!ficha && temEscolhaSw(ficha, k), // SW5e (40-ficha/223)
    elite = temTalento(ficha, ['atirador', 'atirador14']),
    besta = temTalento(ficha, ['besteiro', 'besta14']);
  const distancia = alvo ? metrosEntre(atacante, alvo) : 0,
    longe = alc.t === 'dist' || (!!alc.arr && alvo && distancia > alc.n + 0.01),
    alcance = alc.t === 'dist' ? alc.r : alc.arr;
  if (longe) {
    const estremecedor = alc.t === 'cac' && efeitosDoToken(atacante).some(efeito => efeito.n === 'Arremesso Estremecedor'); // mod/ficha/236
    if (!elite && !besta && !estremecedor) {
      const token = [...MAPA.toks.values()].find(
        token =>
          token.id !== atacante.id &&
          opostos(token, atacante) &&
          quadradosEntre(token, atacante) <= 1 &&
          !incapacitadoPor(token) &&
          !condicoesDe(token).includes('cego') &&
          planoDe(token) === planoDe(atacante) &&
          !(infoDoToken(token).pv && infoDoToken(token).pv[0] <= 0) &&
          !(condicoesDe(atacante).includes('invisivel') && !veInvisivel(token, atacante))
      );
      if (token) conta.d.push('inimigo colado');
    }
    if (alvo && alcance && !pt) {
      if (distancia > alcance[1] + 0.01) conta.av = 'fora do alcance (' + textoEmMetros(distancia) + ' de ' + textoEmMetros(alcance[1]) + ')';
      else if (
        distancia > alcance[0] + 0.01 &&
        !elite &&
        !ignoraLongoAlcance(ficha, alc) &&
        !maestria(alc.t === 'dist' ? 'sharpshooter_mastery' : 'throwing_mastery')
      )
        conta.d.push('longo alcance');
    }
  } else if (alvo && !pt && distancia > alc.n + 0.01)
    conta.av = 'fora do alcance corpo a corpo (' + textoEmMetros(distancia) + ' de ' + textoEmMetros(alc.n) + ')';
  if (lancaDeMontariaColada(ficha, atacante, alvo, alc)) conta.d.push('Lança de montaria colada');
  if (alvo && !pt) {
    const k = cobertura(atacante, alvo);
    if (k === 9) conta.av = [conta.av, 'sem linha de visão (parede no caminho)'].filter(Boolean).join(' · ');
    else if (
      k &&
      // Atirador de Elite (2014 e 2024) e Atirador Mágico (nas magias) ignoram meia e três quartos de cobertura
      !(temTalento(ficha, ['atirador14', 'atirador']) || (alc.mag && temTalento(ficha, ['atiradormagico', 'atiradormagico14']))) &&
      (longe || k === 5 || quadradosEntre(atacante, alvo) > 1)
    )
      // Maestrias do SW5e: um degrau a menos de cobertura, de longe (Atirador de Elite) ou de perto (Tiro Rápido)
      conta.cob = longe && maestria(distancia > 9.01 ? 'sharpshooter_mastery' : 'snapshot_mastery') ? (k === 5 ? 2 : 0) : k;
  }
}

/* ---------- conferência antes do ataque ----------
   Avisa antes de gastar a ação: sem alvo, fora do alcance, sem linha de visão, alvo caído ou você mesmo */
function avisoDoAtaque(src, token, alc) {
  if (token.id === src.id) return 'é você';
  if (planoDe(token) !== planoDe(src)) return andarDe(token) !== andarDe(src) ? 'está em outro andar' : 'está em outro plano';
  const info = infoDoToken(token);
  if (info.cond.includes('morto')) return 'já está morto';
  if (regraLigada('efx') && efeitosDoToken(src).some(e => (e.cond || []).includes('enfeiticado') && e.src === token.id))
    return 'enfeitiçou ' + (src.membro === usuarioLogado.id ? 'você' : nomeVisto(src)) + ', que não pode atacar nem mirar nele';
  if (info.pv && info.pv[0] <= 0 && !token.membro) return 'já está com 0 PV';
  if (!alc) return '';
  const o = { v: [], d: [], pen: 0, cob: 0, av: '' };
  vantagemPeloAlcance(o, src, token, alc);
  return o.av || '';
}
/* true = pode seguir; false = abriu uma pergunta e chama go() se a pessoa quiser */
const confereSegue = () => {
  const g = COMBATE.confGo;
  COMBATE.confGo = null;
  fechaJanela();
  COMBATE.conf = true;
  try {
    if (g) g();
  } finally {
    COMBATE.conf = false;
  }
};
/* no painel do mestre: reações que alguém está esperando (dele mesmo ou de um jogador), com "Seguir sem esperar" */
function esperasNoPainelHTML() {
  if (!SESSAO || !SESSAO.souMestre) return '';
  const linha = (texto, acao, id) =>
    `<div class="itpw" style="margin-top:8px"><span><b>⏳ Esperando a reação</b> <small>${esc(texto)}</small></span>` +
    `<button class="btn sm" data-a="${acao}" data-v="${esc(id)}">Seguir sem esperar</button></div>`;
  const minhas = [...REACOES_PEDIDAS.ped.values()].filter(S => S.esp).map(S => linha(S.esp, 'rpsegue', S.id));
  const alheias = [...REACOES_PEDIDAS.alheias].map(([id, espera]) => linha(espera.esp + (espera.nomes ? ' · ' + espera.nomes : ''), 'rppula', id));
  return [...minhas, ...alheias].join('');
}
/* dano que ficou para trás: se outro aviso cobriu o resultado, ele continua no painel até ser usado ou o turno virar */
function pendenteHTML() {
  return esperasNoPainelHTML() + pendenteSoHTML();
}
function pendenteSoHTML() {
  const pendente = COMBATE.pend,
    d = MAPA.dnPend && !MAPA.dnPend.ok ? MAPA.dnPend : null;
  if (d)
    return (
      `<div class="itpw" style="margin-top:8px"><span><b>💥 ${d.cura ? 'Cura' : 'Dano'} a aplicar: ${esc(d.v)}</b> <small>` +
      esc(
        d.alvos
          .filter(id => !(d.foi || []).includes(id))
          .map(id => nomeVisto(MAPA.toks.get(id)))
          .join(', ')
      ) +
      `</small></span><button class="btn sm pri" data-a="aplicadano" data-v="todos">Aplicar</button>` +
      `<button class="x" data-a="pendfora" aria-label="Descartar">×</button></div>`
    );
  if (pendente && pendente.espera && esperasDaReacao.has(pendente.espera))
    return (
      `<div class="itpw" style="margin-top:8px"><span><b>⏳ Esperando a reação</b> <small>` +
      esc((pendente.alvos || []).map(id => nomeVisto(MAPA.toks.get(id))).join(', ')) +
      `</small></span><button class="btn sm" data-a="acsegue">Seguir sem esperar</button></div>`
    );
  return pendente
    ? `<div class="itpw" style="margin-top:8px"><span><b>🎲 Falta o dano</b> ` +
        `<small>${esc(pendente.label.replace(/^Dano · /, ''))} em ` +
        esc((pendente.alvos || []).map(id => nomeVisto(MAPA.toks.get(id))).join(', ')) +
        `</small></span><button class="btn sm pri" data-a="pendrola">Rolar dano</button>` +
        `<button class="x" data-a="pendfora" aria-label="Descartar">×</button></div>`
    : '';
}
/* magias cujo dado é dano extra nos seus acertos: não causam dano ao conjurar */
async function tiraDaIniciativa(ids) {
  ids = ids.filter(id => OBJETOS_DA_MESA.m.has(id));
  if (!ids.length) return;
  if (SESSAO.souMestre && iniciativaLigada() && entradasDaIniciativa().length > ids.length)
    for (let k = 0; k < 12 && ids.includes(objetoDaIniciativa().dados.vez); k++) await iniciativaAvanca(1);
  await apagaObjetos(ids);
}
const lugarNaFila = e => (e ? [+e.dados.v || 0, +e.dados.d || 0, String(e.dados.n || '')] : null);
const posAntes = (a, b) => (a[0] !== b[0] ? a[0] > b[0] : a[1] !== b[1] ? a[1] > b[1] : a[2].localeCompare(b[2]) <= 0);
const personagemMorto = t => {
  const f = t.membro && infoDoToken(t).f;
  if (f && ehCpr(f)) return !!f.cp.morto;
  return !!f && (+(f.morte || {}).f || 0) >= 3 && !(+(f.pv || {}).atual > 0);
};
/* ataque rápido para tokens sem ficha de monstro */
function janelaDoAtaqueRapido(token) {
  const q = (token.dados || {}).aqr || { b: 4, d: '1d6+2', tp: 'cortante', al: 'cac' };
  abreJanela(
    `<h3>⚔ Ataque de ${esc(infoDoToken(token).nome)}</h3>` +
      `<p class="mute" style="font-size:13px;margin:0 0 8px">Fica guardado neste token.</p><div class="mini">` +
      `<div><label for="aq-b">Bônus</label><input id="aq-b" type="number" inputmode="numeric" value="${esc(q.b)}"></div>` +
      `<div><label for="aq-d">Dano</label><input id="aq-d" value="${esc(q.d)}" placeholder="Ex.: 1d8+3"></div>` +
      `<div><label for="aq-t">Tipo</label><select id="aq-t">` +
      TIPOS_DE_DANO.map(x => `<option${x === q.tp ? ' selected' : ''}>${x}</option>`).join('') +
      `</select></div><div><label for="aq-a">Alcance</label><select id="aq-a">` +
      `<option value="cac"${q.al === 'cac' ? ' selected' : ''}>Corpo a corpo (1,5 m)</option>` +
      `<option value="cac3"${q.al === 'cac3' ? ' selected' : ''}>Corpo a corpo (3 m)</option>` +
      `<option value="dist"${q.al === 'dist' ? ' selected' : ''}>À distância</option></select></div></div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="aqrola" data-v="${esc(token.id)}">Atacar</button></div>`
  );
}
/* ---- teste contra a morte ---- */
/* vantagem nas salvaguardas contra a morte: Renascido e Durável */
function pedeSalvaguardaDeMorte() {
  const ficha = minhaFicha();
  if (ficha && ehCpr(ficha)) {
    cpMorteVez();
    return;
  }
  if (!ficha || (+ficha.pv.atual || 0) > 0) return;
  const m = ficha.morte || { s: 0, f: 0 };
  if (m.s >= 3 || m.f >= 3) return;
  const t = meuTokenNaCena(),
    V = vantagemDaEspecie(ficha, t ? vantagemNoTeste(t, 'sv', '') : { v: [], d: [], dd: [] }),
    x = textoDaVantagem(V);
  abreJanela(
    `<h3>💀 Teste contra a morte</h3>` +
      `<p><b>${esc(ficha.nome || 'Você')}</b> está com 0 PV. Sucessos: <b>${m.s}/3</b> · Falhas: ` +
      `<b>${m.f}/3</b></p>${x ? `<p style="font-size:13px">${x}</p>` : ''}` +
      `<button class="btn pri" data-a="morterola" style="width:100%">🎲 Rolar</button>`
  );
}
const salvaguardaParte = (d, tot) => (d.metade === 2 ? tot : d.metade ? Math.floor(tot / 2) : 0);
const metadeTx = m => (m === 2 ? ' (o mesmo se passar)' : m ? ' (metade se passar)' : '');
const zonas = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'area' && o.dados && o.dados.a && o.dados.b && o.dados.z);
const areaPos = d => {
  if (d && d.z && d.z.em) {
    const t = MAPA.toks.get(d.z.src);
    if (t) return { ...d, a: { x: t.x, y: t.y }, b: { x: t.x + (+d.z.L || tamanhoDaCelula()), y: t.y } };
  }
  return d;
};
const zonaAlcanca = (geometria, token, x, y) => {
  x = x ?? token.x;
  y = y ?? token.y;
  if (areaContem(geometria, x, y)) return true;
  const r = tamanhoDaCelula() * (+token.tam || 1) * 0.42;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    if (areaContem(geometria, x + Math.cos(a) * r, y + Math.sin(a) * r)) return true;
  }
  return false;
};
/* Círculo de Poder: quem conjurou e os aliados dentro da aura têm Vantagem nas salvaguardas contra magia e, numa salvaguarda
   de meio dano, não sofrem nada se passarem. Lido por ajusteDaSalvaguarda (vantagem) e pelo resultado da salvaguarda (cp, em danoDaSalvaguarda). */
/* zona.skm: bônus ou penalidade numa perícia para quem está dentro (bonusNaPericia, mod/ficha/060) */
const zonasComPericia = token =>
  zonas()
    .map(({ dados }) => dados)
    .filter(dados => dados.z.skm && zonaAlcanca(geometriaDaArea(dados), token))
    .map(({ z }) => ({ n: z.n, skm: z.skm }));
function circuloDePoderProtege(token) {
  if (!token || !SESSAO) return '';
  try {
    for (const o of zonas()) {
      const z = o.dados.z,
        dono = z.cp && MAPA.toks.get(z.src);
      if (dono && ladoDe(dono) === ladoDe(token) && zonaAlcanca(geometriaDaArea(o.dados), token)) return 'Círculo de Poder';
    }
  } catch (e) {} // mapa ainda montando: sem aura
  return '';
}
/* Globo de Invulnerabilidade e Campo Antimagia: o nome da barreira que impede uma magia de `circulo` lançada por `fonte` de
   afetar o token (ou ''). O Globo barra magias até o 5º vindas de fora dele; o Campo barra qualquer magia, de dentro ou de fora.
   O Globo conjurado num círculo maior barra também magias desse círculo menos um (zona.gi). Chamada por pedeSalvaguarda (130). */
function barreiraContraMagia(token, circulo, fonte) {
  if (!token || !SESSAO) return '';
  try {
    for (const o of zonas()) {
      const zona = o.dados.z;
      if (!zona.gi && !zona.am) continue;
      const area = geometriaDaArea(o.dados);
      const dentro = zonaAlcanca(area, token);
      const fonteDentro = fonte && zonaAlcanca(area, fonte);
      if (zona.am && (dentro || fonteDentro)) return 'Campo Antimagia';
      if (zona.gi && dentro && !fonteDentro && +circulo <= +zona.gi) return 'Globo de Invulnerabilidade';
    }
  } catch (e) {} // mapa ainda montando
  return '';
}
const salvaguardaCirculo = (t, sv) => {
  const d = sv.dados || {};
  return !!(d.dano && d.dano.metade && (d.mg || d.dano.mg) && circuloDePoderProtege(t));
};
/* monta a zona de uma magia */
const zonasJaAvisadas = new Set();
const vezDaZona = () => {
  const I = objetoDaIniciativa();
  return I && I.dados && I.dados.on ? (I.dados.cid || 'x') + '|' + I.dados.vez + '|' + (I.dados.r || 1) : '';
};
/* zona.vivo: a aura some com a criatura de quem ela sai (mod/ficha/265) */
const auraSemDono = zona => !!zona.vivo && !(MAPA.toks.has(zona.src) && estaDePe(MAPA.toks.get(zona.src)));
function zonaPode(objeto, token) {
  const k = vezDaZona(),
    z = objeto.dados.z;
  if (!k || auraSemDono(z)) return false;
  if ((z.em && token.id === z.src) || z.poupa === token.id) return false; // poupa: imune à própria área (Esfera de Obliteração)
  const s = z.src && MAPA.toks.get(z.src);
  if (z.op && s && !opostos(s, token)) return false;
  if (andarDoObjeto(objeto) !== andarDe(token) || (s && planoBase(s) !== planoBase(token))) return false;
  const i = infoDoToken(token);
  if (i.cond.includes('morto') || (!token.membro && i.pv && i.pv[0] <= 0)) return false;
  const c = (token.dados || {}).zt;
  return !zonasJaAvisadas.has(k + objeto.id + token.id) && !(c && c.k === k && (c.l || []).includes(objeto.id));
}
function zonaMarca(objeto, token) {
  const k = vezDaZona();
  zonasJaAvisadas.add(k + objeto.id + token.id);
  if (podeMexerNoToken(token)) {
    const c = (token.dados || {}).zt;
    salvaDadosDoToken(token, { zt: { k, l: [...new Set([...((c && c.k === k && c.l) || []), objeto.id])] } });
  }
}
/* dispara um efeito da zona numa criatura */
async function zonaDisponivel(objeto, regra, token, mult) {
  const zona = objeto.dados.z,
    ef = regra.ef ? { ...regra.ef, ...(regra.ef.zn ? { zn: objeto.id } : {}) } : null;
  if (regra.auto || !regra.sv) {
    if (regra.dano) {
      let e = regra.dano.expr;
      if (mult > 1) e = Array(mult).fill(e).join('+');
      let rolagem;
      try {
        rolagem = rolaExpressao(e);
      } catch (_) {
        return;
      }
      avisaNaMesa('🌀 ' + zona.n + ': ' + nomeVisto(token) + ' −' + rolagem.total + (regra.dano.tipo ? ' ' + regra.dano.tipo : ''));
      if (!token.oculto)
        publicaNaMesa({
          label: '🌀 ' + zona.n + ' · ' + nomeVisto(token),
          total: rolagem.total,
          det: rolagem.det + (regra.dano.tipo ? ' ' + esc(regra.dano.tipo) : '')
        });
      await aplicaDanoDe(zona.src, token.id, rolagem.total, tipoDoDano(regra.dano), zona.n, false, true);
    }
    if (regra.cond && regra.cond.length) pedeCondicoes([token.id], regra.cond, zona.n, ef);
    return;
  }
  await gravaObjeto({
    id: 'sv' + uid(),
    tipo: 'sv',
    oculto: !!token.oculto && SESSAO.souMestre,
    dados: {
      at: regra.sv,
      cd: +regra.cd || 10,
      nome: zona.n,
      alvos: [token.id],
      dano: regra.dano || null,
      cond: regra.cond && regra.cond.length ? regra.cond : null,
      ef,
      auto: 1,
      ...(regra.van === token.id ? { van: [token.id], vanN: regra.vanN } : {}), // Maestria de Explosivos (mod/ficha/224)
      zn: objeto.id,
      de: meuApelido(),
      ts: Date.now()
    }
  });
}
async function zonaGatilho(objeto, w, token) {
  if (!zonaPode(objeto, token) || (alturaDe(token) && alturaDe(token) - (+objeto.dados.z.alt || 0) > (+objeto.dados.z.m || 6))) return;
  const lista = (objeto.dados.z.tr || []).filter(x => w === 'mov' || x.w.includes(w)); // mov: a zona foi levada até o token
  if (!lista.length) return;
  zonaMarca(objeto, token);
  for (const x of lista) await zonaDisponivel(objeto, x, token);
}
/* depois que um token andou: entrou em zonas? a emanação dele alcançou alguém? */
const zonaAnda = async (t, S) => {
  for (const s of S) await zonaAndou(t, ...s);
};
async function zonaAndou(token, x0, y0, x1 = token.x, y1 = token.y) {
  if (!SESSAO || !regraLigada('zon') || !iniciativaLigada()) return;
  const celula = tamanhoDaCelula(),
    q = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / celula,
    passos = Math.max(1, Math.round(q));
  if (q < 0.1) return;
  for (const objeto of zonas()) {
    const zona = objeto.dados.z;
    if (zona.em && zona.src === token.id) {
      const G1 = geometriaDaArea(objeto.dados),
        G0 = geometriaDaArea({ ...objeto.dados, z: undefined, a: { x: x0, y: y0 }, b: { x: x0 + (+zona.L || celula), y: y0 } });
      for (const v of [...MAPA.toks.values()]) if (v.id !== token.id && !zonaAlcanca(G0, v) && zonaAlcanca(G1, v)) await zonaGatilho(objeto, 'ent', v);
      continue;
    }
    if (andarDoObjeto(objeto) !== andarDe(token)) continue;
    const geometria = geometriaDaArea(objeto.dados);
    let k = 0,
      en = false;
    const d0 = zonaAlcanca(geometria, token, x0, y0);
    for (let i = 1; i <= passos; i++) {
      const d = zonaAlcanca(geometria, token, x0 + ((x1 - x0) * i) / passos, y0 + ((y1 - y0) * i) / passos);
      if (d) {
        k++;
        if (!d0) en = true;
      }
    }
    const P = (zona.tr || []).find(x => x.w.includes('passo'));
    if (P && k && !(zona.em && token.id === zona.src)) await zonaDisponivel(objeto, P, token, k);
    if (en) await zonaGatilho(objeto, 'ent', token);
    if (!zonaAlcanca(geometria, token)) {
      const lista = efeitosDoToken(MAPA.toks.get(token.id) || token).filter(e => e.zn === objeto.id);
      if (lista.length)
        tiraEfeito(
          token.id,
          lista.map(e => e.id)
        );
    }
  }
}
/* virada do turno: quem está dentro, duração e limpeza (app do mestre) */
async function zonaTurno(ent, q, volta) {
  if (!SESSAO || !SESSAO.souMestre || !regraLigada('zon')) return;
  const T = tokensDaEntrada(ent),
    ids = new Set(T.map(t => t.id)),
    fim = [];
  for (const o of zonas()) {
    const z = o.dados.z,
      G = geometriaDaArea(o.dados);
    if (auraSemDono(z)) {
      fim.push(o);
      continue;
    }
    for (const t of T) if (zonaAlcanca(G, t)) await zonaGatilho(o, q, t);
    if (z.rest != null && ((z.q === q && ids.has(z.anc)) || (volta && q === 'ini' && !entradaDoToken(MAPA.toks.get(z.anc))))) {
      const r = z.rest - 1,
        objeto = OBJETOS_DA_MESA.m.get(o.id);
      if (r <= 0) {
        fim.push(o);
      } else if (objeto) await gravaObjeto({ ...objeto, dados: { ...objeto.dados, z: { ...objeto.dados.z, rest: r } } });
    }
  }
  if (fim.length) {
    apagaObjetos(fim.map(o => o.id));
    avisaNaMesa('🌀 Acabou: ' + fim.map(o => o.dados.z.n).join(', ') + '.');
  }
}
/* salvaguardas de zona: aplica sozinho quando o resultado chega */
const chaveDasZonasSalvas = new Set();
function zonaSalvaguardaResolve() {
  if (!SESSAO || !SESSAO.souMestre || OBJETOS_DA_MESA.off) return;
  salvaguardasPedidas()
    .filter(s => s.dados.auto && !chaveDasZonasSalvas.has(s.id))
    .forEach(sv => {
      const resposta = respostasDaSalvaguarda(sv.id)[0],
        dados = sv.dados,
        token = MAPA.toks.get((dados.alvos || [])[0]),
        objeto = OBJETOS_DA_MESA.m.get(dados.zn);
      if (
        token &&
        objeto &&
        !((token.dados || {}).zt && token.dados.zt.k === vezDaZona() && token.dados.zt.l.includes(objeto.id)) &&
        !zonasJaAvisadas.has('m' + sv.id)
      ) {
        zonasJaAvisadas.add('m' + sv.id);
        if (!token.membro) zonaMarca(objeto, token);
      }
      if (!resposta || !token) return;
      if (!resposta.dados.ok && !token.membro && resistenciasLendarias(token) > 0) return;
      chaveDasZonasSalvas.add(sv.id);
      setTimeout(async () => {
        const rr = (respostasDaSalvaguarda(sv.id)[0] || resposta).dados,
          out = [];
        if (dados.dano) {
          let rolagem;
          try {
            rolagem = rolaExpressao(dados.dano.expr);
          } catch (e) {}
          if (rolagem) {
            const v = danoDaSalvaguarda(dados, rr, rolagem.total);
            if (v > 0) {
              await aplicaDanoDe((objeto && objeto.dados.z && objeto.dados.z.src) || dados.src, token.id, v, tipoDoDano(dados.dano), dados.nome, false, true);
              out.push('−' + v + (dados.dano.tipo ? ' ' + dados.dano.tipo : ''));
            }
          }
        }
        if (dados.cond && !rr.ok) {
          pedeCondicoes([token.id], dados.cond, dados.nome, dados.ef);
          out.push(dados.cond.map(nomeDaCondicao).join(', '));
        }
        efeitoDeQuemPassou(dados, new Map([[token.id, rr]])); // imune à aura por 24 horas (mod/mesa/162)
        const tx = (rr.ok ? 'passou' : 'falhou') + ' (' + rr.t + ')' + (out.length ? ' · ' + out.join(' · ') : '');
        avisaNaMesa('🌀 ' + dados.nome + ' · ' + infoDoToken(token).nome + ': ' + tx);
        if (!token.oculto) publicaNaMesa({ label: '🌀 ' + dados.nome + ' · ' + infoDoToken(token).nome, total: rr.t, det: esc(tx) });
        apagaObjetos([sv.id, resposta.id]);
      }, 900);
    });
}
/* zonas sem concentração e efeitos de zonas que sumiram */
const chaveDasZonasVistas = new Set();
function zonaVigia() {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
  if (!SESSAO || !MAPA.toks || !MAPA.toks.size || !OBJETOS_DA_MESA.last || !regraLigada('zon')) return;
  const token = meuTokenNaCena(),
    ficha = token && minhaFicha(),
    rm = [];
  zonas().forEach(objeto => {
    const z = objeto.dados.z;
    if (!z.conc || !z.src) return;
    if (token && z.src === token.id && ficha) {
      if (z.mag !== ficha.conc && podeMexerNoObjeto(objeto)) rm.push(objeto);
      return;
    }
    if (!SESSAO.souMestre) return;
    const i = MAPA.toks.get(z.src) && infoDoToken(MAPA.toks.get(z.src));
    if (i && (i.f ? i.f.conc === z.mag : i.cond.includes('concentrando'))) chaveDasZonasVistas.add(objeto.id);
    else if (chaveDasZonasVistas.has(objeto.id)) rm.push(objeto);
  });
  if (rm.length) {
    apagaObjetos(rm.map(o => o.id));
    avisaNaMesa('🌀 Concentração encerrada: ' + rm.map(o => o.dados.z.n).join(', ') + ' saiu do mapa.');
  }
  if (SESSAO.souMestre)
    for (const token of MAPA.toks.values()) {
      const lista = efeitosDoToken(token).filter(e => e.zn && !OBJETOS_DA_MESA.m.has(e.zn) && Date.now() - (+e.ts || 0) > 4000);
      if (lista.length)
        tiraEfeito(
          token.id,
          lista.map(e => e.id)
        );
    }
}
/* terreno difícil: quantos quadrados extras o caminho custa */
function terrenoDificilExtra(token, x0, y0, x1, y1) {
  if (alturaDe(token) > 0) return 0;
  const Z =
    SESSAO && regraLigada('zon')
      ? zonas().filter(o => {
          const z = o.dados.z;
          if (!z.dif || auraSemDono(z) || andarDoObjeto(o) !== andarDe(token) || (z.em && z.src === token.id)) return false;
          const s = z.src && MAPA.toks.get(z.src);
          return !(z.op && s && !opostos(s, token));
        })
      : [];
  if (!Z.length) return 0;
  const G = Z.map(o => geometriaDaArea(o.dados)),
    n = Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / tamanhoDaCelula());
  let k = 0;
  for (let i = 1; i <= n; i++) if (G.some(g => areaContem(g, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n))) k++;
  return k;
}
/* corta o arraste quando o terreno difícil consome o movimento */
function trechoDificil(token, D, x, y) {
  const celula = tamanhoDaCelula(),
    n = Math.round(Math.max(Math.abs(x - D.x0), Math.abs(y - D.y0)) / celula),
    ca = custoDoPasso(token),
    max = Math.round((D.r / celula) * ca);
  for (let k = n; k > 0; k--) {
    const px = D.x0 + ((x - D.x0) * k) / n,
      py = D.y0 + ((y - D.y0) * k) / n;
    if (k * ca + terrenoDificilExtra(token, D.x0, D.y0, px, py) <= max) return k === n ? [x, y] : [px, py];
  }
  return n ? [D.x0, D.y0] : [x, y];
}
const QUANDO_A_ZONA_AGE = { ent: 'ao entrar', ini: 'no começo do turno', fim: 'no fim do turno', passo: 'a cada 1,5 m andado' };
function zonaTexto(zona) {
  const partes = (zona.tr || []).map(x =>
    [
      x.w.map(w => QUANDO_A_ZONA_AGE[w]).join(' ou ') + ':',
      x.sv ? NOME_DO_ATRIBUTO[x.sv] + ' CD ' + x.cd : '',
      x.dano ? x.dano.expr + (x.dano.tipo ? ' ' + x.dano.tipo : '') + (x.sv ? metadeTx(x.dano.metade) : '') : '',
      x.cond && x.cond.length ? x.cond.map(nomeDaCondicao).join(', ') : ''
    ]
      .filter(Boolean)
      .join(' ')
  );
  for (const pericia in zona.skm || {}) partes.push(comSinal(+zona.skm[pericia]) + ' em ' + (NOME_DA_PERICIA[pericia] || pericia));
  if (zona.dif) partes.push('terreno difícil' + (zona.op ? ' para inimigos' : ''));
  if (zona.rest != null) partes.push('dura ' + (zona.rest >= 10 ? Math.ceil(zona.rest / 10) + ' min' : zona.rest + ' rodada(s)'));
  if (zona.conc) partes.push('concentração');
  return partes.join(' · ');
}
function zonaJanelaHTML(objeto) {
  const zona = objeto.dados.z || {},
    regra = (zona.tr || [])[0] || { w: ['ent', 'ini'] };
  return (
    `<h3>🌀 Efeito da área</h3><div><label for="zn-n">Nome</label>` +
    `<input id="zn-n" maxlength="60" value="${esc(zona.n || objeto.dados.n || '')}" placeholder="Ex.: Lava, gás venenoso">` +
    `</div>\n <label style="margin-top:8px">Quando age</label><div class="chips" id="zn-w">` +
    [
      ['ent', 'Ao entrar'],
      ['ini', 'Começo do turno'],
      ['fim', 'Fim do turno'],
      ['passo', 'A cada 1,5 m']
    ]
      .map(
        ([k, n]) =>
          `<button type="button" class="chip${regra.w.includes(k) ? ' on' : ''}" data-a="efxc" data-v="${k}"` +
          ` aria-pressed="${regra.w.includes(k)}">${n}</button>`
      )
      .join('') +
    `</div>\n <div class="mini" style="margin-top:8px"><div><label for="zn-s">Salvaguarda</label><select id="zn-s">` +
    `<option value="">Nenhuma (automático)</option>` +
    ATRIBUTOS.map(a => `<option value="${a}"${regra.sv === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
    `</select></div><div><label for="zn-c">CD</label>` +
    `<input id="zn-c" type="number" min="1" max="40" inputmode="numeric" value="${esc(regra.cd || 13)}"></div>` +
    `<div><label for="zn-r">Dura (rodadas)</label>` +
    `<input id="zn-r" type="number" min="1" max="600" inputmode="numeric" value="${esc(zona.rest ?? '')}"` +
    ` placeholder="sem prazo"></div></div>\n <div class="mini" style="margin-top:8px"><div><label for="zn-d">Dano</label>` +
    `<input id="zn-d" value="${esc((regra.dano || {}).expr || '')}" placeholder="Ex.: 2d6"></div>` +
    `<div><label for="zn-t">Tipo</label><select id="zn-t"><option value="">—</option>` +
    TIPOS_DE_DANO.map(t => `<option${(regra.dano || {}).tipo === t ? ' selected' : ''}>${t}</option>`).join('') +
    `</select></div></div>\n <label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0">` +
    `<input type="checkbox" id="zn-m"${!regra.dano || regra.dano.metade ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> Metade do dano se passar</label>` +
    `<label class="row" style="gap:8px;cursor:pointer;margin:6px 0 0">` +
    `<input type="checkbox" id="zn-f"${zona.dif ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> Terreno difícil</label>\n ` +
    `<label style="margin-top:8px">Condições (enquanto estiver na área)</label><div class="chips" id="zn-k">` +
    condicoesDoSistema()
      .filter(c => !['morto', 'concentrando'].includes(c[0]))
      .map(
        c =>
          `<button type="button" class="chip${(regra.cond || []).includes(c[0]) ? ' on' : ''}" data-a="efxc"` +
          ` data-v="${c[0]}">${c[1]} ${c[2].split(' (')[0]}</button>`
      )
      .join('') +
    `</div>` +
    `<p class="mute" id="zn-st"` +
    ` style="font-size:13px;margin:8px 0 0">Age só durante o combate, uma vez por turno em cada criatura.</p>\n ` +
    `<div class="row" style="justify-content:space-between;gap:8px;margin-top:10px">` +
    (objeto.dados.z
      ? `<button class="btn ghost" data-a="zonarm" data-v="${esc(objeto.id)}" style="color:var(--acc)">Tirar o efeito</button>`
      : '<span></span>') +
    `<span class="row" style="gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="zonaok" data-v="${esc(objeto.id)}">Salvar</button></span></div>`
  );
}

/* ---- reações de defesa: oferecidas antes de o dano entrar ----
   q = dados do ataque {t:total, n:dado, ca, c:corpo a corpo, s:token atacante} */
/* paga com o uso grátis da própria magia ('uso') ou de uma característica ('res') */
const pagaSemEspaco = pagamento => pagamento.modo === 'uso' || pagamento.modo === 'res';
function gastaMagia(ficha, m) {
  const magia = ficha.magias[m.i];
  if (m.modo === 'slot') ficha.slots[m.lv] = (+ficha.slots[m.lv] || 0) + 1;
  else if (m.modo === 'pact') ficha.pactUsed = (+ficha.pactUsed || 0) + 1;
  else if (m.modo === 'uso') magia.usos.u = (+magia.usos.u || 0) + 1;
  else if (m.modo === 'res') ficha.res = { ...ficha.res, [m.res]: (+(ficha.res || {})[m.res] || 0) + 1 };
  else if (m.modo === 'pontos') swGastaPontos(ficha, calcula(ficha), magia, m.lv);
}
/* opções do jogador. fx(v) devolve o novo dano */
function reacaoMonstro(token, dano, q) {
  const m = infoDoToken(token).mon,
    ca = q.ca ?? infoDoToken(token).ca ?? 10,
    opcoes = [];
  ((m && m.re) || []).forEach((x, i) => {
    const s = String(x.t || '');
    if (!usoDisponivel(token, 're', i).ok) return;
    let k;
    if ((k = s.match(/soma (\d+) à CA/i)) && q.n !== 20 && q.t < ca + +k[1] && !(/corpo a corpo/i.test(s) && q.c === false))
      opcoes.push({ n: x.n, d: `CA ${ca + +k[1]} contra ${q.t}: o ataque erra`, fx: () => 0, i, ac: 1 });
    else if (/escudo arcano/i.test(s)) {
      // o +5 fica até o próximo turno: mesmo sem desfazer este acerto, protege dos próximos ataques
      const erra = q.n !== 20 && q.t < ca + 5;
      opcoes.push({
        n: 'Escudo Arcano',
        d: erra ? `CA ${ca + 5} contra ${q.t}: o ataque erra` : `CA ${ca + 5} até o próximo turno; este ataque (${q.t}) ainda acerta`,
        fx: y => (erra ? { v: 0, tx: 'CA +5 até o próximo turno', ca: 5 } : { v: y, tx: 'CA +5 até o próximo turno; este ataque ainda acerta', ca: 5 }),
        i,
        ac: 1
      });
    } else if ((k = s.match(/reduz o dano[^.]*? em (\d+)/i))) opcoes.push({ n: x.n, d: 'reduz ' + k[1], fx: y => Math.max(0, y - k[1]), i });
    else if (/metade/i.test(s) && /dano/i.test(s) && !/salvaguarda/i.test(s))
      opcoes.push({ n: x.n, d: 'metade do dano: ' + Math.floor(dano / 2), fx: y => Math.floor(y / 2), i });
  });
  return opcoes;
}
const chaveDosPedidos = () => 'forja.rq.' + (SESSAO ? SESSAO.id : '');
function gravaPedidos() {
  try {
    if (MAPA.rq && MAPA.rq.length) localStorage.setItem(chaveDosPedidos(), JSON.stringify(MAPA.rq));
    else localStorage.removeItem(chaveDosPedidos());
  } catch (e) {}
}
function leRolagensPedidas() {
  if (MAPA.rq) return MAPA.rq;
  try {
    MAPA.rq = JSON.parse(localStorage.getItem(chaveDosPedidos()) || '[]') || [];
  } catch (e) {
    MAPA.rq = [];
  }
  return MAPA.rq;
}
function opcoesDeReacao(it) {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return [];
  const token = MAPA.toks.get(it.tok);
  if (!token || !regraLigada('rea') || !temReacaoLivre(token)) return [];
  const so = L => (it.q && it.q.ac ? L.filter(o => !o.ac) : L);
  if (token.membro) {
    if (token.membro !== usuarioLogado.id) return [];
    const f = minhaFicha();
    if (!f || (+f.pv.atual || 0) <= 0) return [];
    return so(reacaoFicha(f, calcula(f), token, it.v, textoDoTipoDeDano(String(it.tipo).replace(/=\d+/g, '')), it.q, it.de, it.s));
  }
  return SESSAO.souMestre && it.q ? so(reacaoMonstro(token, it.v, it.q)) : [];
}
/* segura o dano se houver reação útil */
function reacaoSegura(token, v, tipo, de, cr, q, u) {
  if (COMBATE.semReac || !SESSAO || !token || !(v > 0)) return false;
  const it = {
    id: uid(),
    tok: token.id,
    v,
    tipo: tipo || '',
    de: de || '',
    cr: cr || (q && q.vt > 0) ? 1 : 0,
    q: q || null,
    u: u || null,
    ref: COMBATE.ref || null,
    s: COMBATE.fonte || null,
    ts: Date.now()
  };
  let O;
  try {
    O = opcoesDeReacao(it);
  } catch (e) {
    O = [];
  }
  if (!O.length) return ajudaSegura(token, it);
  leRolagensPedidas().push(it);
  gravaPedidos();
  setTimeout(reacaoMostra, 0);
  return true;
}
function reacaoAplica(it, v) {
  const token = MAPA.toks.get(it.tok) || { id: it.tok, membro: usuarioLogado.id, dados: {} };
  const fonteAntes = COMBATE.fonte;
  COMBATE.semReac = true;
  COMBATE.ref = it.ref || null;
  COMBATE.fonte = it.s || null;
  try {
    if (v > 0) {
      if (token.membro) danoNaFicha(token, v, it.tipo, it.de, false, it.cr, it.q);
      else danoNoToken(token, v, it.tipo, it.de, false, it.u, it.q);
    }
  } finally {
    COMBATE.semReac = false;
    COMBATE.ref = null;
    COMBATE.fonte = fonteAntes;
  }
}
function tiraPedido(it) {
  MAPA.rq = leRolagensPedidas().filter(x => x.id !== it.id);
  gravaPedidos();
}
function reacaoMostra() {
  if (!SESSAO || !MAPA.toks || !MAPA.toks.size || !OBJETOS_DA_MESA.last) return;
  const Q = leRolagensPedidas();
  if (!Q.length) return;
  const it = Q[0],
    aberto = reacaoAberta(),
    meu = $('#rcm');
  if (meu && meu.dataset.id === it.id) {
    if (Date.now() - it.ts < 60000) return;
    fechaReacao();
  } else if (aberto && !meu && Date.now() - it.ts < 60000) return;
  let opcoes = [];
  try {
    opcoes = opcoesDeReacao(it);
  } catch (e) {}
  if (!opcoes.length || Date.now() - it.ts >= 60000) {
    tiraPedido(it);
    reacaoPassa(it, it.v);
    setTimeout(reacaoMostra, 300);
    return;
  }
  const token = MAPA.toks.get(it.tok),
    minha = token.membro ? minhaFicha() : null,
    aut = opcoes.findIndex(o => modoDaReacao(minha, o.n) === 's');
  if (aut >= 0) {
    reacaoResolve(aut);
    return;
  }
  if (navigator.vibrate)
    try {
      navigator.vibrate(60);
    } catch (e) {}
  desenhaCaixaDaReacao(
    `<div id="rcm" data-id="${esc(it.id)}"><h3>⚡ Usar a reação?</h3>` +
      `<p style="margin:0 0 4px"><b>${esc(infoDoToken(token).nome)}</b> vai sofrer <b>${it.v}</b>` +
      (it.tipo ? ' de dano ' + esc(textoDoTipoDeDano(it.tipo)) : ' de dano') +
      `${it.de ? ' · ' + esc(it.de) : ''}${it.cr ? ' · <b style="color:var(--gold)">crítico</b>' : ''}.</p>` +
      (it.q ? `<p class="mute" style="margin:0 0 10px;font-size:13px">Ataque: ${it.q.t}${it.q.n === 20 ? ' (20 natural)' : ''}</p>` : '') +
      `${botoesDaReacao(opcoes, minha, k => `data-a="reacusa" data-v="${k}"`)}` +
      `<button class="btn ghost reanao" data-a="reacusa" data-v="-1">Não usar, sofrer o dano</button>` +
      `<p class="mute" style="font-size:12px;margin:8px 0 0">Sem resposta em 1 minuto, o dano entra normalmente.</p></div>`
  );
}
/* gasta a reação, o espaço e o uso, e deixa o efeito da magia */
function reacaoPaga(token, opcao, resultado) {
  if (token.membro) {
    const ficha = minhaFicha();
    if (opcao.depois === undefined) {
      gravaEconomia(token, { re: 1 });
      COMBATE.reac = true;
    }
    if (opcao.mag) {
      if (opcao.cast) {
        const c0 = idDaFichaAberta;
        idDaFichaAberta = ficha.id;
        COMBATE.mag = null;
        try {
          // o uso grátis é gasto aqui: conjuraMagia só desconta espaço, pacto, pontos e carga
          if (pagaSemEspaco(opcao.mag)) gastaMagia(ficha, opcao.mag);
          conjuraMagia(opcao.mag.i, pagaSemEspaco(opcao.mag) ? 'free' : opcao.mag.modo, opcao.mag.lv);
        } finally {
          if (view !== 'sessao') idDaFichaAberta = c0;
        }
      } else {
        gastaMagia(ficha, opcao.mag);
        salvaFicha(ficha);
      }
    }
    if (opcao.paga) opcao.paga(ficha); // dado de vida, carga ou espaço de magia (40-ficha/232)
    if (opcao.res) {
      ficha.res = ficha.res || {};
      ficha.res[opcao.res] = (+ficha.res[opcao.res] || 0) + 1;
    }
    if (opcao.paga || opcao.res) salvaFicha(ficha);
    if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  } else {
    gravaEconomia(token, { re: 1 });
    marcaUsoDoMonstro(token, 're', opcao.i);
    if (resultado.ca) pedeCondicoes([token.id], [], 'Escudo Arcano', { src: token.id, ca: resultado.ca, n: 1, q: 'ini', anc: 'src' });
  }
}
function reacaoResolve(k) {
  const it = leRolagensPedidas()[0];
  if ($('#rcm')) fechaReacao();
  if (!it) return;
  const opcao = k >= 0 ? opcoesDeReacao(it)[k] : null,
    token = MAPA.toks.get(it.tok);
  tiraPedido(it);
  if (!opcao || !token) {
    reacaoPassa(it, it.v);
    setTimeout(reacaoMostra, 400);
    return;
  }
  let resultado = opcao.fx(it.v);
  if (typeof resultado !== 'object') resultado = { v: resultado, tx: '' };
  const nome = infoDoToken(token).nome;
  reacaoPaga(token, opcao, resultado);
  reacaoPassa(resultado.cr0 ? semCritico(it) : it, resultado.v);
  const texto =
    opcao.depois !== undefined
      ? 'vai revidar'
      : (resultado.v <= 0
          ? opcao.cast || /erra$/.test(opcao.d) || /errou$/.test(resultado.tx)
            ? 'o ataque errou'
            : 'anulou o dano'
          : resultado.v === it.v
            ? 'sofre ' + it.v + ' de dano'
            : 'dano caiu de ' + it.v + ' para ' + resultado.v) + (resultado.tx ? ' · ' + resultado.tx : '');
  if (resultado.v <= 0) mostraRolagem({ label: nome + ' · ' + opcao.n, total: '⚡', det: esc(texto) });
  else avisaNaMesa('⚡ ' + nome + ' · ' + opcao.n + ': ' + texto);
  if (!token.oculto) publicaNaMesa({ label: nome + ' · ⚡ ' + opcao.n, total: resultado.v <= 0 ? '0' : resultado.v, det: esc(texto) });
  desenhaIniciativa();
  if (opcao.apos) setTimeout(() => opcao.apos(it), 500); // revide depois do dano (Ira da Tempestade)
  if (opcao.depois !== undefined) {
    const ficha = minhaFicha();
    if (ficha && (+ficha.pv.atual || 0) > 0)
      setTimeout(() => {
        if (view === 'sessao') idDaFichaAberta = ficha.id;
        if (!fichaAberta() || fichaAberta().id !== ficha.id) return;
        marcaAlvos([opcao.contra]);
        menuDeConjurar(opcao.depois);
      }, 500);
  }
  setTimeout(reacaoMostra, 900);
}
/* Lança de montaria na regra de 2014: atacar alguém a até 1,5 m tem desvantagem (na de 2024 a regra saiu) */
function lancaDeMontariaColada(ficha, atacante, alvo, alcance) {
  if (!ficha || ficha.sis !== '2014' || !alvo || !alcance || alcance.t !== 'cac' || alcance.base !== 'Lança de montaria') return false;
  return metrosEntre(atacante, alvo) <= 1.51; // montado, conta do corpo da montaria (corpoDe)
}

/* Ataque Descuidado (bárbaro): quem ataca com ele ligado (a vantagem dele entrou neste ataque) fica de guarda aberta:
   ataques contra ele têm vantagem até o começo do próximo turno dele (efeito com ac > 0, vantagemNoAtaque em 060) */
function descuidadoAbreGuarda({ extra, src }) {
  const { f: ficha } = (src && infoDoToken(src)) || {};
  // sem vantagem só se abriu mão dela pelo Golpe Brutal: o Descuidado foi usado do mesmo jeito
  if (!ficha || ehCpr(ficha) || !extra.ataque || !(ficha.dmgX || {}).descuid) return;
  if (!extra.adv && !golpeBrutalLigado(ficha, calcula(ficha))) return;
  if (iniciativaLigada() && !ehAVezDoToken(src)) return; // fora do próprio turno (ataque de oportunidade) o Descuidado não vale
  if (efeitosDoToken(src).some(efeito => efeito.n === 'Ataque Descuidado' && efeito.src === src.id)) return;
  pedeCondicoes([src.id], [], 'Ataque Descuidado', { src: src.id, n: 1, q: 'ini', anc: 'src', ac: 1, nt: 'ataques contra você têm vantagem' });
  // Abandono Imprudente (Furioso de Batalha, 6º): a cada uso do Descuidado em fúria, PV temporários (não somam com os que já tem)
  if ((ficha.dmgX || {}).furia && ehDoLivro(ficha, 'barbaro', 'scag_batalha', 6) && window.recebeDoLivro)
    window.recebeDoLivro({ eu: src }, Math.max(1, calcula(ficha).m.con), 'Abandono Imprudente', true); // mod/ficha/208
}
