const segmentosCruzam = (a, b, c, d) => {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
};
/* 0 nada · 2 meia · 5 três quartos · 9 total */
function cobertura(a, b, soPar) {
  const c = tamanhoDaCelula(),
    S = [];
  muros(andarDe(b)).forEach(o => {
    const d = o.dados;
    if (d.porta && d.aberta) return;
    for (let i = 1; i < d.pts.length; i++) S.push([d.pts[i - 1], d.pts[i]]);
  });
  let pa = 0;
  const q = (t, k) => {
    const r = c * Math.max(0.5, +t.tam || 1) * k;
    return [
      [t.x - r, t.y - r],
      [t.x + r, t.y - r],
      [t.x - r, t.y + r],
      [t.x + r, t.y + r]
    ];
  };
  if (S.length) {
    const B = q(b, 0.42);
    let min = 4;
    [[a.x, a.y], ...q(a, 0.42)].forEach(p => {
      if (S.some(s => segmentosCruzam([a.x, a.y], p, s[0], s[1]))) return;
      min = Math.min(min, B.filter(z => S.some(s => segmentosCruzam(p, z, s[0], s[1]))).length);
    });
    pa = min === 4 ? 9 : min === 3 ? 5 : min ? 2 : 0;
  }
  if (!soPar && pa < 2 && quadradosEntre(a, b) > 1) {
    const L = Math.hypot(b.x - a.x, b.y - a.y);
    if (
      [...MAPA.toks.values()].some(t => {
        if (t.id === a.id || t.id === b.id || (+t.tam || 1) < 1 || planoDe(t) !== planoDe(a)) return false;
        const i = infoDoToken(t);
        if ((i.pv && i.pv[0] <= 0) || i.cond.includes('morto') || i.cond.includes('caido')) return false;
        const k = ((t.x - a.x) * (b.x - a.x) + (t.y - a.y) * (b.y - a.y)) / (L * L);
        return k > 0.05 && k < 0.95 && Math.hypot(a.x + (b.x - a.x) * k - t.x, a.y + (b.y - a.y) * k - t.y) < c * (+t.tam || 1) * 0.34;
      })
    )
      pa = 2;
  }
  return pa;
}
/* completa o resultado de vantagemNoAtaque com alcance, inimigo colado e cobertura */
function vantagemPeloAlcance(o, a, b, alc, pt) {
  if (!a || !alc || !regraLigada('alc')) return;
  const f = infoDoToken(a).f,
    elite = temTalento(f, ['atirador', 'atirador14']),
    besta = temTalento(f, ['besteiro', 'besta14']);
  const D = b ? metrosEntre(a, b) : 0,
    longe = alc.t === 'dist' || (!!alc.arr && b && D > alc.n + 0.01),
    r = alc.t === 'dist' ? alc.r : alc.arr;
  if (longe) {
    if (!elite && !besta) {
      const E = [...MAPA.toks.values()].find(
        t =>
          t.id !== a.id &&
          opostos(t, a) &&
          quadradosEntre(t, a) <= 1 &&
          !incapacitadoPor(t) &&
          !condicoesDe(t).includes('cego') &&
          planoDe(t) === planoDe(a) &&
          !(infoDoToken(t).pv && infoDoToken(t).pv[0] <= 0) &&
          !(condicoesDe(a).includes('invisivel') && !veInvisivel(t, a))
      );
      if (E) o.d.push('inimigo colado');
    }
    if (b && r && !pt) {
      if (D > r[1] + 0.01) o.av = 'fora do alcance (' + textoEmMetros(D) + ' de ' + textoEmMetros(r[1]) + ')';
      else if (D > r[0] + 0.01 && !elite) o.d.push('longo alcance');
    }
  } else if (b && !pt && D > alc.n + 0.01) o.av = 'fora do alcance corpo a corpo (' + textoEmMetros(D) + ' de ' + textoEmMetros(alc.n) + ')';
  if (b && !pt) {
    const k = cobertura(a, b);
    if (k === 9) o.av = [o.av, 'sem linha de visão (parede no caminho)'].filter(Boolean).join(' · ');
    else if (
      k &&
      // Atirador de Elite (2014 e 2024) e Atirador Mágico (nas magias) ignoram meia e três quartos de cobertura
      !(temTalento(f, ['atirador14', 'atirador']) || (alc.mag && temTalento(f, ['atiradormagico', 'atiradormagico14']))) &&
      (longe || k === 5 || quadradosEntre(a, b) > 1)
    )
      o.cob = k;
  }
}

/* ---------- conferência antes do ataque ----------
   Avisa antes de gastar a ação: sem alvo, fora do alcance, sem linha de visão, alvo caído ou você mesmo */
function avisoDoAtaque(src, t, alc) {
  if (t.id === src.id) return 'é você';
  if (planoDe(t) !== planoDe(src)) return andarDe(t) !== andarDe(src) ? 'está em outro andar' : 'está em outro plano';
  const i = infoDoToken(t);
  if (i.cond.includes('morto')) return 'já está morto';
  if (regraLigada('efx') && efeitosDoToken(src).some(e => (e.cond || []).includes('enfeiticado') && e.src === t.id))
    return 'enfeitiçou ' + (src.membro === usuarioLogado.id ? 'você' : nomeVisto(src)) + ', que não pode atacar nem mirar nele';
  if (i.pv && i.pv[0] <= 0 && !t.membro) return 'já está com 0 PV';
  if (!alc) return '';
  const o = { v: [], d: [], pen: 0, cob: 0, av: '' };
  vantagemPeloAlcance(o, src, t, alc);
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
/* dano que ficou para trás: se outro aviso cobriu o resultado, ele continua no painel até ser usado ou o turno virar */
function pendenteHTML() {
  const p = COMBATE.pend,
    d = MAPA.dnPend && !MAPA.dnPend.ok ? MAPA.dnPend : null;
  if (d)
    return (
      `<div class="itpw" style="margin-top:8px"><span><b>💥 ${d.cura ? 'Cura' : 'Dano'} a aplicar: ${esc(d.v)}</b> <small>${esc(
        d.alvos
          .filter(id => !(d.foi || []).includes(id))
          .map(id => nomeVisto(MAPA.toks.get(id)))
          .join(', ')
      )}</small>` +
      `</span><button class="btn sm pri" data-a="aplicadano" data-v="todos">Aplicar</button><button class="x" data-a="pendfora" aria-label="Descartar">×</button>` +
      `</div>`
    );
  if (p && p.espera && esperasDaReacao.has(p.espera))
    return (
      `<div class="itpw" style="margin-top:8px"><span><b>⏳ Esperando a reação</b> <small>` +
      esc((p.alvos || []).map(id => nomeVisto(MAPA.toks.get(id))).join(', ')) +
      `</small>` +
      `</span><button class="btn sm" data-a="acsegue">Seguir sem esperar</button></div>`
    );
  return p
    ? `<div class="itpw" style="margin-top:8px"><span><b>🎲 Falta o dano</b> <small>${esc(p.label.replace(/^Dano · /, ''))} em ` +
        esc((p.alvos || []).map(id => nomeVisto(MAPA.toks.get(id))).join(', ')) +
        `</small>` +
        `</span><button class="btn sm pri" data-a="pendrola">Rolar dano</button><button class="x" data-a="pendfora" aria-label="Descartar">×</button>` +
        `</div>`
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
function janelaDoAtaqueRapido(t) {
  const q = (t.dados || {}).aqr || { b: 4, d: '1d6+2', tp: 'cortante', al: 'cac' };
  abreJanela(
    `<h3>⚔ Ataque de ${esc(infoDoToken(t).nome)}</h3><p class="mute" style="font-size:13px;margin:0 0 8px">Fica guardado neste token.</p>` +
      `<div class="mini"><div><label for="aq-b">Bônus</label><input id="aq-b" type="number" inputmode="numeric" value="${esc(q.b)}">` +
      `</div><div><label for="aq-d">Dano</label><input id="aq-d" value="${esc(q.d)}" placeholder="Ex.: 1d8+3">` +
      `</div><div><label for="aq-t">Tipo</label><select id="aq-t">${TIPOS_DE_DANO.map(x => `<option${x === q.tp ? ' selected' : ''}>${x}</option>`).join('')}</select>` +
      `</div><div><label for="aq-a">Alcance</label><select id="aq-a"><option value="cac"${q.al === 'cac' ? ' selected' : ''}>Corpo a corpo (1,5 m)</option>` +
      (`<option value="cac3"${q.al === 'cac3' ? ' selected' : ''}>Corpo a corpo (3 m)</option><option value="dist"${q.al === 'dist' ? ' selected' : ''}>À` +
        ` distância</option>`) +
      `</select></div></div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="aqrola" data-v="${esc(t.id)}">Atacar</button></div>`
  );
}
/* ---- teste contra a morte ---- */
/* vantagem nas salvaguardas contra a morte: Renascido e Durável */
function pedeSalvaguardaDeMorte() {
  const f = minhaFicha();
  if (f && ehCpr(f)) {
    cpMorteVez();
    return;
  }
  if (!f || (+f.pv.atual || 0) > 0) return;
  const m = f.morte || { s: 0, f: 0 };
  if (m.s >= 3 || m.f >= 3) return;
  const t = meuTokenNaCena(),
    V = vantagemDaEspecie(f, t ? vantagemNoTeste(t, 'sv', '') : { v: [], d: [], dd: [] }),
    x = textoDaVantagem(V);
  abreJanela(
    `<h3>💀 Teste contra a morte</h3><p><b>${esc(f.nome || 'Você')}</b> está com 0 PV. Sucessos: <b>${m.s}/3</b> · Falhas: <b>${m.f}/3</b>` +
      `</p>${x ? `<p style="font-size:13px">${x}</p>` : ''}<button class="btn pri" data-a="morterola" style="width:100%">🎲 Rolar</button>`
  );
}
const salvaguardaParte = (d, tot) => (d.metade === 2 ? tot : d.metade ? Math.floor(tot / 2) : 0),
  metadeTx = m => (m === 2 ? ' (o mesmo se passar)' : m ? ' (metade se passar)' : '');
const zonas = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'area' && o.dados && o.dados.a && o.dados.b && o.dados.z);
const areaPos = d => {
  if (d && d.z && d.z.em) {
    const t = MAPA.toks.get(d.z.src);
    if (t) return { ...d, a: { x: t.x, y: t.y }, b: { x: t.x + (+d.z.L || tamanhoDaCelula()), y: t.y } };
  }
  return d;
};
const zonaAlcanca = (G, t, x, y) => {
  x = x ?? t.x;
  y = y ?? t.y;
  if (areaContem(G, x, y)) return true;
  const r = tamanhoDaCelula() * (+t.tam || 1) * 0.42;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.FOLHA_DO_PDF) / 4;
    if (areaContem(G, x + Math.cos(a) * r, y + Math.sin(a) * r)) return true;
  }
  return false;
};
/* Círculo de Poder: quem conjurou e os aliados dentro da aura têm Vantagem nas salvaguardas contra magia e, numa salvaguarda
   de meio dano, não sofrem nada se passarem. Lido por ajusteDaSalvaguarda (vantagem) e pelo resultado da salvaguarda (cp, em danoDaSalvaguarda). */
function circuloDePoderProtege(t) {
  if (!t || !SESSAO) return '';
  try {
    for (const o of zonas()) {
      const z = o.dados.z,
        dono = z.cp && MAPA.toks.get(z.src);
      if (dono && ladoDe(dono) === ladoDe(t) && zonaAlcanca(geometriaDaArea(o.dados), t)) return 'Círculo de Poder';
    }
  } catch (e) {} // mapa ainda montando: sem aura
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
function zonaPode(o, t) {
  const k = vezDaZona(),
    z = o.dados.z;
  if (!k) return false;
  if (z.em && t.id === z.src) return false;
  const s = z.src && MAPA.toks.get(z.src);
  if (z.op && s && !opostos(s, t)) return false;
  if (andarDoObjeto(o) !== andarDe(t) || (s && planoBase(s) !== planoBase(t))) return false;
  const i = infoDoToken(t);
  if (i.cond.includes('morto') || (!t.membro && i.pv && i.pv[0] <= 0)) return false;
  const c = (t.dados || {}).zt;
  return !zonasJaAvisadas.has(k + o.id + t.id) && !(c && c.k === k && (c.l || []).includes(o.id));
}
function zonaMarca(o, t) {
  const k = vezDaZona();
  zonasJaAvisadas.add(k + o.id + t.id);
  if (podeMexerNoToken(t)) {
    const c = (t.dados || {}).zt;
    salvaDadosDoToken(t, { zt: { k, l: [...new Set([...((c && c.k === k && c.l) || []), o.id])] } });
  }
}
/* dispara um efeito da zona numa criatura */
async function zonaDisponivel(o, x, t, mult) {
  const z = o.dados.z,
    ef = x.ef ? { ...x.ef, ...(x.ef.zn ? { zn: o.id } : {}) } : null;
  if (x.auto || !x.sv) {
    if (x.dano) {
      let e = x.dano.expr;
      if (mult > 1) e = Array(mult).fill(e).join('+');
      let r;
      try {
        r = rolaExpressao(e);
      } catch (_) {
        return;
      }
      avisaNaMesa('🌀 ' + z.n + ': ' + nomeVisto(t) + ' −' + r.total + (x.dano.tipo ? ' ' + x.dano.tipo : ''));
      if (!t.oculto) publicaNaMesa({ label: '🌀 ' + z.n + ' · ' + nomeVisto(t), total: r.total, det: r.det + (x.dano.tipo ? ' ' + esc(x.dano.tipo) : '') });
      await aplicaDanoDe(z.src, t.id, r.total, tipoDoDano(x.dano), z.n, false, true);
    }
    if (x.cond && x.cond.length) pedeCondicoes([t.id], x.cond, z.n, ef);
    return;
  }
  await gravaObjeto({
    id: 'sv' + uid(),
    tipo: 'sv',
    oculto: !!t.oculto && SESSAO.souMestre,
    dados: {
      at: x.sv,
      cd: +x.cd || 10,
      nome: z.n,
      alvos: [t.id],
      dano: x.dano || null,
      cond: x.cond && x.cond.length ? x.cond : null,
      ef,
      auto: 1,
      zn: o.id,
      de: meuApelido(),
      ts: Date.now()
    }
  });
}
async function zonaGatilho(o, w, t) {
  if (!zonaPode(o, t) || (alturaDe(t) && alturaDe(t) - (+o.dados.z.alt || 0) > (+o.dados.z.m || 6))) return;
  const L = (o.dados.z.tr || []).filter(x => x.w.includes(w));
  if (!L.length) return;
  zonaMarca(o, t);
  for (const x of L) await zonaDisponivel(o, x, t);
}
/* depois que um token andou: entrou em zonas? a emanação dele alcançou alguém? */
const zonaAnda = async (t, S) => {
  for (const s of S) await zonaAndou(t, ...s);
};
async function zonaAndou(t, x0, y0, x1 = t.x, y1 = t.y) {
  if (!SESSAO || !regraLigada('zon') || !iniciativaLigada()) return;
  const c = tamanhoDaCelula(),
    q = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / c,
    n = Math.max(1, Math.round(q));
  if (q < 0.1) return;
  for (const o of zonas()) {
    const z = o.dados.z;
    if (z.em && z.src === t.id) {
      const G1 = geometriaDaArea(o.dados),
        G0 = geometriaDaArea({ ...o.dados, z: undefined, a: { x: x0, y: y0 }, b: { x: x0 + (+z.L || c), y: y0 } });
      for (const v of [...MAPA.toks.values()]) if (v.id !== t.id && !zonaAlcanca(G0, v) && zonaAlcanca(G1, v)) await zonaGatilho(o, 'ent', v);
      continue;
    }
    if (andarDoObjeto(o) !== andarDe(t)) continue;
    const G = geometriaDaArea(o.dados);
    let k = 0,
      en = false;
    const d0 = zonaAlcanca(G, t, x0, y0);
    for (let i = 1; i <= n; i++) {
      const d = zonaAlcanca(G, t, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
      if (d) {
        k++;
        if (!d0) en = true;
      }
    }
    const P = (z.tr || []).find(x => x.w.includes('passo'));
    if (P && k && !(z.em && t.id === z.src)) await zonaDisponivel(o, P, t, k);
    if (en) await zonaGatilho(o, 'ent', t);
    if (!zonaAlcanca(G, t)) {
      const L = efeitosDoToken(MAPA.toks.get(t.id) || t).filter(e => e.zn === o.id);
      if (L.length)
        tiraEfeito(
          t.id,
          L.map(e => e.id)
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
    for (const t of T) if (zonaAlcanca(G, t)) await zonaGatilho(o, q, t);
    if (z.rest != null && ((z.q === q && ids.has(z.anc)) || (volta && q === 'ini' && !entradaDoToken(MAPA.toks.get(z.anc))))) {
      const r = z.rest - 1,
        v = OBJETOS_DA_MESA.m.get(o.id);
      if (r <= 0) {
        fim.push(o);
      } else if (v) await gravaObjeto({ ...v, dados: { ...v.dados, z: { ...v.dados.z, rest: r } } });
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
      const r = respostasDaSalvaguarda(sv.id)[0],
        d = sv.dados,
        t = MAPA.toks.get((d.alvos || [])[0]),
        o = OBJETOS_DA_MESA.m.get(d.zn);
      if (t && o && !((t.dados || {}).zt && t.dados.zt.k === vezDaZona() && t.dados.zt.l.includes(o.id)) && !zonasJaAvisadas.has('m' + sv.id)) {
        zonasJaAvisadas.add('m' + sv.id);
        if (!t.membro) zonaMarca(o, t);
      }
      if (!r || !t) return;
      if (!r.dados.ok && !t.membro && resistenciasLendarias(t) > 0) return;
      chaveDasZonasSalvas.add(sv.id);
      setTimeout(async () => {
        const rr = (respostasDaSalvaguarda(sv.id)[0] || r).dados,
          out = [];
        if (d.dano) {
          let x;
          try {
            x = rolaExpressao(d.dano.expr);
          } catch (e) {}
          if (x) {
            const v = danoDaSalvaguarda(d, rr, x.total);
            if (v > 0) {
              await aplicaDanoDe(o && o.dados.z && o.dados.z.src, t.id, v, tipoDoDano(d.dano), d.nome, false, true);
              out.push('−' + v + (d.dano.tipo ? ' ' + d.dano.tipo : ''));
            }
          }
        }
        if (d.cond && !rr.ok) {
          pedeCondicoes([t.id], d.cond, d.nome, d.ef);
          out.push(d.cond.map(nomeDaCondicao).join(', '));
        }
        const tx = (rr.ok ? 'passou' : 'falhou') + ' (' + rr.t + ')' + (out.length ? ' · ' + out.join(' · ') : '');
        avisaNaMesa('🌀 ' + d.nome + ' · ' + infoDoToken(t).nome + ': ' + tx);
        if (!t.oculto) publicaNaMesa({ label: '🌀 ' + d.nome + ' · ' + infoDoToken(t).nome, total: rr.t, det: esc(tx) });
        apagaObjetos([sv.id, r.id]);
      }, 900);
    });
}
/* zonas sem concentração e efeitos de zonas que sumiram */
const chaveDasZonasVistas = new Set();
function zonaVigia() {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
  if (!SESSAO || !MAPA.toks || !MAPA.toks.size || !OBJETOS_DA_MESA.last || !regraLigada('zon')) return;
  const mt = meuTokenNaCena(),
    f = mt && minhaFicha(),
    rm = [];
  zonas().forEach(o => {
    const z = o.dados.z;
    if (!z.conc || !z.src) return;
    if (mt && z.src === mt.id && f) {
      if (z.mag !== f.conc && podeMexerNoObjeto(o)) rm.push(o);
      return;
    }
    if (!SESSAO.souMestre) return;
    const i = MAPA.toks.get(z.src) && infoDoToken(MAPA.toks.get(z.src));
    if (i && (i.f ? i.f.conc === z.mag : i.cond.includes('concentrando'))) chaveDasZonasVistas.add(o.id);
    else if (chaveDasZonasVistas.has(o.id)) rm.push(o);
  });
  if (rm.length) {
    apagaObjetos(rm.map(o => o.id));
    avisaNaMesa('🌀 Concentração encerrada: ' + rm.map(o => o.dados.z.n).join(', ') + ' saiu do mapa.');
  }
  if (SESSAO.souMestre)
    for (const t of MAPA.toks.values()) {
      const L = efeitosDoToken(t).filter(e => e.zn && !OBJETOS_DA_MESA.m.has(e.zn) && Date.now() - (+e.ts || 0) > 4000);
      if (L.length)
        tiraEfeito(
          t.id,
          L.map(e => e.id)
        );
    }
}
/* terreno difícil: quantos quadrados extras o caminho custa */
function terrenoDificilExtra(t, x0, y0, x1, y1) {
  if (alturaDe(t) > 0) return 0;
  const Z =
    SESSAO && regraLigada('zon')
      ? zonas().filter(o => {
          const z = o.dados.z;
          if (!z.dif || andarDoObjeto(o) !== andarDe(t) || (z.em && z.src === t.id)) return false;
          const s = z.src && MAPA.toks.get(z.src);
          return !(z.op && s && !opostos(s, t));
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
function trechoDificil(t, D, x, y) {
  const c = tamanhoDaCelula(),
    n = Math.round(Math.max(Math.abs(x - D.x0), Math.abs(y - D.y0)) / c),
    ca = custoDoPasso(t),
    max = Math.round((D.r / c) * ca);
  for (let k = n; k > 0; k--) {
    const px = D.x0 + ((x - D.x0) * k) / n,
      py = D.y0 + ((y - D.y0) * k) / n;
    if (k * ca + terrenoDificilExtra(t, D.x0, D.y0, px, py) <= max) return k === n ? [x, y] : [px, py];
  }
  return n ? [D.x0, D.y0] : [x, y];
}
const QUANDO_A_ZONA_AGE = { ent: 'ao entrar', ini: 'no começo do turno', fim: 'no fim do turno', passo: 'a cada 1,5 m andado' };
function zonaTexto(z) {
  const p = (z.tr || []).map(x =>
    [
      x.w.map(w => QUANDO_A_ZONA_AGE[w]).join(' ou ') + ':',
      x.sv ? NOME_DO_ATRIBUTO[x.sv] + ' CD ' + x.cd : '',
      x.dano ? x.dano.expr + (x.dano.tipo ? ' ' + x.dano.tipo : '') + (x.sv ? metadeTx(x.dano.metade) : '') : '',
      x.cond && x.cond.length ? x.cond.map(nomeDaCondicao).join(', ') : ''
    ]
      .filter(Boolean)
      .join(' ')
  );
  if (z.dif) p.push('terreno difícil' + (z.op ? ' para inimigos' : ''));
  if (z.rest != null) p.push('dura ' + (z.rest >= 10 ? Math.ceil(z.rest / 10) + ' min' : z.rest + ' rodada(s)'));
  if (z.conc) p.push('concentração');
  return p.join(' · ');
}
function zonaJanelaHTML(o) {
  const z = o.dados.z || {},
    x = (z.tr || [])[0] || { w: ['ent', 'ini'] };
  return (
    `<h3>🌀 Efeito da área</h3><div><label for="zn-n">Nome</label><input id="zn-n" maxlength="60" value="${esc(z.n || o.dados.n || '')}"` +
    ` placeholder="Ex.: Lava, gás venenoso">` +
    (`</div>
 <label style="margin-top:8px">Quando age</label><div class="chips" id="zn-w">${[
   ['ent', 'Ao entrar'],
   ['ini', 'Começo do turno'],
   ['fim', 'Fim do turno'],
   ['passo', 'A cada 1,5 m']
 ]
   .map(
     ([k, n]) => `<button type="button" class="chip${x.w.includes(k) ? ' on' : ''}" data-a="efxc" data-v="${k}" aria-pressed="${x.w.includes(k)}">${n}</button>`
   )
   .join('')}</div>
` +
      ` <div class="mini" style="margin-top:8px">`) +
    (`<div><label for="zn-s">Salvaguarda</label><select id="zn-s"><option value="">Nenhuma (automático)</option>` +
      ATRIBUTOS.map(a => `<option value="${a}"${x.sv === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
      `</select>`) +
    `</div><div><label for="zn-c">CD</label><input id="zn-c" type="number" min="1" max="40" inputmode="numeric" value="${esc(x.cd || 13)}">` +
    (`</div><div><label for="zn-r">Dura (rodadas)</label><input id="zn-r" type="number" min="1" max="600" inputmode="numeric" value="${esc(z.rest ?? '')}"` +
      ` placeholder="sem prazo">`) +
    (`</div></div>
 <div class="mini" style="margin-top:8px"><div><label for="zn-d">Dano</label><input id="zn-d" value="${esc((x.dano || {}).expr || '')}"` +
      ` placeholder="Ex.: 2d6">`) +
    (`</div><div><label for="zn-t">Tipo</label><select id="zn-t"><option value="">—</option>` +
      TIPOS_DE_DANO.map(t => `<option${(x.dano || {}).tipo === t ? ' selected' : ''}>${t}</option>`).join('') +
      `</select>`) +
    (`</div></div>
 <label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0"><input type="checkbox" id="zn-m"` +
      `${!x.dano || x.dano.metade ? ' checked' : ''} style="width:20px;min-height:20px">` +
      ` Metade do dano se passar</label>`) +
    (`<label class="row" style="gap:8px;cursor:pointer;margin:6px 0 0"><input type="checkbox" id="zn-f"${z.dif ? ' checked' : ''} style="width:20px;min-height:20px">` +
      ` Terreno difícil</label>
 <label style="margin-top:8px">Condições (enquanto estiver na área)</label>`) +
    (`<div class="chips" id="zn-k">` +
      condicoesDoSistema()
        .filter(c => !['morto', 'concentrando'].includes(c[0]))
        .map(
          c =>
            `<button type="button" class="chip${(x.cond || []).includes(c[0]) ? ' on' : ''}" data-a="efxc" data-v="${c[0]}">${c[1]} ${c[2].split(' (')[0]}</button>`
        )
        .join('') +
      `</div>`) +
    (`<p class="mute" id="zn-st" style="font-size:13px;margin:8px 0 0">Age só durante o combate, uma vez por turno em cada criatura.</p>
` +
      (` <div class="row" style="justify-content:space-between;gap:8px;margin-top:10px">` +
        (o.dados.z ? `<button class="btn ghost" data-a="zonarm" data-v="${esc(o.id)}" style="color:var(--acc)">Tirar o efeito</button>` : '<span></span>') +
        `<span`) +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="zonaok" data-v="${esc(o.id)}">Salvar</button>` +
    `</span></div>`
  );
}

/* ---- reações de defesa: oferecidas antes de o dano entrar ----
   q = dados do ataque {t:total, n:dado, ca, c:corpo a corpo, s:token atacante} */
function gastaMagia(f, m) {
  const sp = f.magias[m.i];
  if (m.modo === 'slot') f.slots[m.lv] = (+f.slots[m.lv] || 0) + 1;
  else if (m.modo === 'pact') f.pactUsed = (+f.pactUsed || 0) + 1;
  else if (m.modo === 'uso') sp.usos.u = (+sp.usos.u || 0) + 1;
  else if (m.modo === 'pontos') swGastaPontos(f, calcula(f), sp, m.lv);
}
/* opções do jogador. fx(v) devolve o novo dano */
function reacaoMonstro(t, v, q) {
  const m = infoDoToken(t).mon,
    ca = q.ca ?? infoDoToken(t).ca ?? 10,
    O = [];
  ((m && m.re) || []).forEach((x, i) => {
    const s = String(x.t || '');
    if (!usoDisponivel(t, 're', i).ok) return;
    let k;
    if ((k = s.match(/soma (\d+) à CA/i)) && q.n !== 20 && q.t < ca + +k[1] && !(/corpo a corpo/i.test(s) && q.c === false))
      O.push({ n: x.n, d: `CA ${ca + +k[1]} contra ${q.t}: o ataque erra`, fx: () => 0, i, ac: 1 });
    else if (/escudo arcano/i.test(s) && q.n !== 20 && q.t < ca + 5)
      O.push({ n: 'Escudo Arcano', d: `CA ${ca + 5} contra ${q.t}: o ataque erra`, fx: () => ({ v: 0, tx: 'CA +5 até o próximo turno', ca: 5 }), i, ac: 1 });
    else if ((k = s.match(/reduz o dano[^.]*? em (\d+)/i))) O.push({ n: x.n, d: 'reduz ' + k[1], fx: y => Math.max(0, y - k[1]), i });
    else if (/metade/i.test(s) && /dano/i.test(s) && !/salvaguarda/i.test(s))
      O.push({ n: x.n, d: 'metade do dano: ' + Math.floor(v / 2), fx: y => Math.floor(y / 2), i });
  });
  return O;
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
  const t = MAPA.toks.get(it.tok);
  if (!t || !regraLigada('rea') || !temReacaoLivre(t)) return [];
  const so = L => (it.q && it.q.ac ? L.filter(o => !o.ac) : L);
  if (t.membro) {
    if (t.membro !== usuarioLogado.id) return [];
    const f = minhaFicha();
    if (!f || (+f.pv.atual || 0) <= 0) return [];
    return so(reacaoFicha(f, calcula(f), t, it.v, textoDoTipoDeDano(String(it.tipo).replace(/=\d+/g, '')), it.q, it.de));
  }
  return SESSAO.souMestre && it.q ? so(reacaoMonstro(t, it.v, it.q)) : [];
}
/* segura o dano se houver reação útil */
function reacaoSegura(t, v, tipo, de, cr, q, u) {
  if (COMBATE.semReac || !SESSAO || !t || !(v > 0)) return false;
  const it = {
    id: uid(),
    tok: t.id,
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
  if (!O.length) return ajudaSegura(t, it);
  leRolagensPedidas().push(it);
  gravaPedidos();
  setTimeout(reacaoMostra, 0);
  return true;
}
function reacaoAplica(it, v) {
  const t = MAPA.toks.get(it.tok) || { id: it.tok, membro: usuarioLogado.id, dados: {} };
  const k0 = COMBATE.fonte;
  COMBATE.semReac = true;
  COMBATE.ref = it.ref || null;
  COMBATE.fonte = it.s || null;
  try {
    if (v > 0) {
      if (t.membro) danoNaFicha(t, v, it.tipo, it.de, false, it.cr, it.q);
      else danoNoToken(t, v, it.tipo, it.de, false, it.u, it.q);
    }
  } finally {
    COMBATE.semReac = false;
    COMBATE.ref = null;
    COMBATE.fonte = k0;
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
  let O = [];
  try {
    O = opcoesDeReacao(it);
  } catch (e) {}
  if (!O.length || Date.now() - it.ts >= 60000) {
    tiraPedido(it);
    reacaoPassa(it, it.v);
    setTimeout(reacaoMostra, 300);
    return;
  }
  const t = MAPA.toks.get(it.tok),
    fR = t.membro ? minhaFicha() : null,
    aut = O.findIndex(o => modoDaReacao(fR, o.n) === 's');
  if (aut >= 0) {
    reacaoResolve(aut);
    return;
  }
  if (navigator.vibrate)
    try {
      navigator.vibrate(60);
    } catch (e) {}
  desenhaCaixaDaReacao(
    `<div id="rcm" data-id="${esc(it.id)}"><h3>⚡ Usar a reação?</h3><p style="margin:0 0 4px"><b>${esc(infoDoToken(t).nome)}</b> vai sofrer <b>` +
      `${it.v}</b>${it.tipo ? ' de dano ' + esc(textoDoTipoDeDano(it.tipo)) : ' de dano'}${it.de ? ' · ' + esc(it.de) : ''}` +
      `${it.cr ? ' · <b style="color:var(--gold)">crítico</b>' : ''}.</p>` +
      (it.q ? `<p class="mute" style="margin:0 0 10px;font-size:13px">Ataque: ${it.q.t}${it.q.n === 20 ? ' (20 natural)' : ''}</p>` : '') +
      `${botoesDaReacao(O, fR, k => `data-a="reacusa" data-v="${k}"`)}<button` +
      ` class="btn ghost reanao" data-a="reacusa" data-v="-1">Não usar, sofrer o dano</button>` +
      `<p class="mute" style="font-size:12px;margin:8px 0 0">Sem resposta em 1 minuto, o dano entra normalmente.</p>` +
      `</div>`
  );
}
/* gasta a reação, o espaço e o uso, e deixa o efeito da magia */
function reacaoPaga(t, o, r) {
  if (t.membro) {
    const f = minhaFicha();
    if (o.depois === undefined) {
      gravaEconomia(t, { re: 1 });
      COMBATE.reac = true;
    }
    if (o.mag) {
      if (o.cast) {
        const c0 = idDaFichaAberta;
        idDaFichaAberta = f.id;
        COMBATE.mag = null;
        try {
          conjuraMagia(o.mag.i, o.mag.modo, o.mag.lv);
        } finally {
          if (view !== 'sessao') idDaFichaAberta = c0;
        }
      } else {
        gastaMagia(f, o.mag);
        salvaFicha(f);
      }
    }
    if (o.res) {
      f.res = f.res || {};
      f.res[o.res] = (+f.res[o.res] || 0) + 1;
      salvaFicha(f);
    }
    if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === f.id) desenhaFicha();
  } else {
    gravaEconomia(t, { re: 1 });
    marcaUsoDoMonstro(t, 're', o.i);
    if (r.ca) pedeCondicoes([t.id], [], 'Escudo Arcano', { src: t.id, ca: r.ca, n: 1, q: 'ini', anc: 'src' });
  }
}
function reacaoResolve(k) {
  const it = leRolagensPedidas()[0];
  if ($('#rcm')) fechaReacao();
  if (!it) return;
  const o = k >= 0 ? opcoesDeReacao(it)[k] : null,
    t = MAPA.toks.get(it.tok);
  tiraPedido(it);
  if (!o || !t) {
    reacaoPassa(it, it.v);
    setTimeout(reacaoMostra, 400);
    return;
  }
  let r = o.fx(it.v);
  if (typeof r !== 'object') r = { v: r, tx: '' };
  const nome = infoDoToken(t).nome;
  reacaoPaga(t, o, r);
  reacaoPassa(r.cr0 ? semCritico(it) : it, r.v);
  const tx =
    o.depois !== undefined
      ? 'vai revidar'
      : (r.v <= 0 ? (o.cast || /erra$/.test(o.d) || /errou$/.test(r.tx) ? 'o ataque errou' : 'anulou o dano') : 'dano caiu de ' + it.v + ' para ' + r.v) +
        (r.tx ? ' · ' + r.tx : '');
  if (r.v <= 0) mostraRolagem({ label: nome + ' · ' + o.n, total: '⚡', det: esc(tx) });
  else avisaNaMesa('⚡ ' + nome + ' · ' + o.n + ': ' + tx);
  if (!t.oculto) publicaNaMesa({ label: nome + ' · ⚡ ' + o.n, total: r.v <= 0 ? '0' : r.v, det: esc(tx) });
  desenhaIniciativa();
  if (o.apos) setTimeout(() => o.apos(it), 500); // revide depois do dano (Ira da Tempestade)
  if (o.depois !== undefined) {
    const f = minhaFicha();
    if (f && (+f.pv.atual || 0) > 0)
      setTimeout(() => {
        if (view === 'sessao') idDaFichaAberta = f.id;
        if (!fichaAberta() || fichaAberta().id !== f.id) return;
        marcaAlvos([it.q.s]);
        menuDeConjurar(o.depois);
      }, 500);
  }
  setTimeout(reacaoMostra, 900);
}
