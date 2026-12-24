/* exported cpDepoisDoClique, cpEhArmaDeArea, cpArmaTipo, cpDvDoAlcance, cpDvDaRajada, cpGastaAtaque */
/* ---------- combate automático de Cyberpunk RED na mesa ----------
   Ataque: obj 'cpa' (do atacante) com o total e o DV ou a defesa pedida. Defesa: obj 'cpd' (do defensor, ou do atacante
   quando o tempo acaba). O app do atacante decide o acerto e mostra o botão de dano; o dano vai por danoAplica com
   q.cp = {loc, meio, cr}, e quem é dono do alvo aplica armadura, desgaste, cabeça ×2 e lesão crítica. */
const CP_FAIXA = [6, 12, 25, 50, 100, 200, 400, 800];
/* fogo automático: tabela própria de DV (0-6, 7-12, 13-25, 26-50, 51-100 m) */
const CP_DV_DA_RAJADA = { smg: [20, 17, 20, 25, 30], rifle: [22, 20, 17, 20, 25] };
const cpDvDaRajada = (tp, m) => {
  const i = [6, 12, 25, 50, 100].findIndex(x => m <= x);
  return i < 0 ? 0 : (CP_DV_DA_RAJADA[tp] || [])[i] || 0;
};
/* modos de disparo que a arma permite: pelas características do catálogo ou do PNJ */
function cpModosDeDisparo(a, tp) {
  const tg = String(a.tags || '') + ' ' + String(a.obs || '') + ' ' + (((window.CPR && CPR.ARMAS.find(y => y[0] === a.k)) || [])[9] || ''),
    M = [];
  const am = tg.match(/autom[aá]tic[oa]\s*\((\d)\)/i);
  if (am && CP_DV_DA_RAJADA[tp]) M.push(['auto', 'Fogo automático (10 balas, até ×' + am[1] + ')', +am[1]]);
  if (/supress/i.test(tg) && CP_DV_DA_RAJADA[tp]) M.push(['sup', 'Fogo de supressão (10 balas)', 0]);
  if (tp === 'escopeta') M.push(['exp', 'Cápsula expansiva (DV 13, 3d6 em todos a 6 m)', 0]);
  return M;
}
const cpEhArmaDeArea = tp => tp === 'granada' || tp === 'missil' || tp === 'arremesso';
/* tipo da arma para a tabela: pelo catálogo, depois pelo nome, depois pela perícia */
const CP_TIPO_DA_ARMA = {
  pistola_m: 'pistola',
  pistola_p: 'pistola',
  pistola_mp: 'pistola',
  smg: 'smg',
  smg_p: 'smg',
  escopeta: 'escopeta',
  fuzil_assalto: 'rifle',
  fuzil_precisao: 'sniper',
  arco: 'arco',
  lanca_granadas: 'granada',
  lanca_foguetes: 'missil',
  yukimura: 'pistola',
  unity: 'pistola',
  lexington: 'pistola',
  omaha: 'pistola',
  burya: 'pistola',
  shingen: 'smg',
  masamune: 'rifle',
  carnage: 'escopeta',
  zhuo: 'escopeta',
  crusher: 'escopeta',
  satara: 'escopeta',
  grad: 'sniper',
  nekomata: 'sniper',
  pistola_ar: 'pistola',
  hurricane: 'escopeta',
  dardos: 'pistola',
  lanca_chamas: 'escopeta',
  malorian: 'pistola',
  microondas: 'pistola',
  cowboy: 'granada',
  railgun: 'rifle',
  shrieker: 'pistola',
  pistola_choque: 'pistola',
  helix: 'rifle'
};
function cpArmaTipo(a) {
  const k = a.k || '',
    per = a.per || '',
    n = cpNomeSimples(a.n || '');
  if (a.tp === 'arremesso') return 'arremesso';
  if (per === 'armas_brancas') return 'branca';
  if (per === 'briga') return 'briga';
  if (per === 'artes_marciais') return 'marcial';
  if (CP_TIPO_DA_ARMA[k]) return CP_TIPO_DA_ARMA[k];
  if (/espingard|escopeta|shotgun/.test(n)) return 'escopeta';
  if (/precisao|sniper/.test(n)) return 'sniper';
  if (/missil|foguete|rocket/.test(n)) return 'missil';
  if (/granada|grenade/.test(n)) return 'granada';
  if (/submetralhadora|smg/.test(n) || per === 'automatica') return 'smg';
  if (per === 'arqueirismo' || /\barco\b|besta|bow/.test(n)) return 'arco';
  if (per === 'armas_pesadas') return 'granada';
  if (per === 'fuzil' || /rifle|fuzil/.test(n)) return 'rifle';
  return 'pistola';
}
function cpDvDoAlcance(tp, m) {
  const T = CP_DV_POR_ALCANCE[tp];
  if (!T) return null;
  const i = CP_FAIXA.findIndex(x => m <= x);
  return i < 0 ? 0 : T[1][i];
}
/* modal de ataque: o jogador escolhe a arma da ficha; o mestre ataca com o PNJ selecionado */
/* MAPA.cpFonte: token que o netrunner controla pela NET (torreta, drone); vale só para o ataque aberto pelo quadro da NET */
/* mestre: o PNJ selecionado; se a seleção foi para o alvo (um jogador), vale o PNJ da vez na iniciativa */
function cpQuemAtaca() {
  const M = SESSAO.souMestre,
    s = MAPA.sel && MAPA.toks.get(MAPA.sel),
    ctl = MAPA.cpFonte && MAPA.toks.get(MAPA.cpFonte);
  if (ctl) return ctl;
  if (M && s && !s.membro) return s;
  if (M) {
    const daVez = [...MAPA.toks.values()].find(t => !t.membro && typeof ehAVezDoToken === 'function' && ehAVezDoToken(t));
    if (daVez) return daVez;
  }
  return meuTokenNaCena();
}
async function cpFazAtaque() {
  const m = cpAtaqueMod || (await cpAtaqueCarrega());
  return m.cpFazAtaque();
}
/* economia do turno: o primeiro ataque gasta a ação; com CDT 2 sobra um ataque na mesma ação */
function cpGastaAtaque(src, cdt) {
  /* netrunner: atirar é Ação Carnal; não cabe no turno em que já usou Ações na NET */
  const meuT = typeof meuTokenNaCena === 'function' && meuTokenNaCena();
  if (meuT && src && src.id === meuT.id && typeof cpNetPodeCarnal === 'function' && !cpNetPodeCarnal()) return false;
  if (!economiaLigada(src)) return true;
  const e = economiaDe(src);
  if ((+e.atq || 0) > 0) {
    gravaEconomia(src, { atq: +e.atq - 1 });
    return true;
  }
  if (temAcaoSobrando(e)) {
    gravaEconomia(src, { ac: (+e.ac || 0) + 1, atq: Math.max(0, cdt - 1) });
    return true;
  }
  if (SESSAO.souMestre || !limiteDeAcoesLigado()) {
    avisaNaMesa('⚠ ' + infoDoToken(src).nome + ' já usou a ação neste turno.');
    return true;
  }
  avisaNaMesa('⏳ Você já usou a ação deste turno' + (cdt > 1 ? '' : ' (essa arma faz um ataque por ação)') + '.');
  return false;
}
/* rola o dano de um ataque que acertou */
/* lê o dano da arma: 3d6, d6, 3d6+1, 3d6+1d6, 4d6x2 */
function cpLeDano(tx) {
  const s = String(tx || '')
      .replace(/\s/g, '')
      .toLowerCase()
      .replace(/×/g, 'x'),
    m = s.match(/^([+-]?(?:\d*d\d+|\d+)(?:[+-](?:\d*d\d+|\d+))*)(?:x(\d+))?$/);
  if (!m) return null;
  const T = m[1].match(/[+-]?(?:\d*d\d+|\d+)/g).map(x => {
    const g = +(x[0] !== '-') * 2 - 1,
      y = x.replace(/^[+-]/, ''),
      q = y.match(/^(\d*)d(\d+)$/);
    return q ? { g, n: +(q[1] || 1), s: +q[2] } : { g, b: +y };
  });
  return { T, x: +(m[2] || 1) };
}
function cpDanoRolaTexto(P) {
  let v = 0,
    seis = 0;
  const p = [],
    marcas = [];
  P.T.forEach((t, i) => {
    const sn = i ? (t.g < 0 ? ' − ' : ' + ') : t.g < 0 ? '−' : '';
    if (t.b != null) {
      v += t.g * t.b;
      p.push(sn + t.b);
      return;
    }
    const L = Array.from({ length: t.n }, () => 1 + Math.floor(Math.random() * t.s));
    if (t.s === 6) seis += L.filter(x => x === 6).length;
    v += t.g * L.reduce((a, b) => a + b, 0);
    p.push(sn + t.n + 'd' + t.s + ' (' + L.map(x => '<b>' + x + '</b>').join(' + ') + ')');
    marcas.push(cpDadosMarca(t.s, L));
  });
  const tot = Math.max(0, v * P.x);
  return { v: tot, cr: seis >= 2, tx: p.join('') + (P.x > 1 ? ' × ' + P.x : '') + ' = <b>' + tot + '</b>' + marcas.join('') };
}
function cpDanoMesa(id) {
  const o = OBJETOS_DA_MESA.m.get(id);
  if (!o || !o.dados.res || !o.dados.res.hit || o.dados.dn) return;
  const d = o.dados,
    P = cpLeDano(d.arma.dano);
  if (!P) {
    avisaNaMesa('Escreva o dano da arma como 3d6 (ou 3d6+1, 4d6x2).');
    return;
  }
  if (d.arma.amax) P.x = Math.max(1, Math.min(d.arma.amax, d.tot - d.res.def));
  const R_ = cpDanoRolaTexto(P),
    cr = R_.cr;
  let v = R_.v;
  {
    const st = MAPA.toks.get(d.src),
      f = st && st.membro === usuarioLogado.id ? minhaFicha() : null,
      fr = f && ehCpr(f) && f.cp.papel === 'solo' ? +(f.cp.sol || {}).fraco || 0 : 0,
      rd = cpRodada();
    if (fr && (!rd || f.cp.fracoR !== rd)) {
      v += fr;
      R_.tx += ' + Ponto Fraco ' + fr + ' = <b>' + v + '</b>';
      if (rd) {
        f.cp.fracoR = rd;
        salvaFicha(f);
      }
    }
  }
  /* explosivo e cápsula expansiva: um dano só para todos os atingidos do grupo */
  if (d.g) {
    const G = cpAtaquesNaMesa().filter(x => x.dados.g === d.g && x.dados.res && x.dados.res.hit && !x.dados.dn && x.id !== o.id);
    for (const x of G) {
      gravaObjeto({ ...x, dados: { ...x.dados, dn: v, dnc: cr } });
      cpDanoGrupo(x.dados, v, cr);
    }
    if (G.length) avisaNaMesa('💥 O mesmo dano (' + v + ') vai em ' + [d.an, ...G.map(x => x.dados.an)].join(', ') + '.');
  }
  gravaObjeto({ ...o, dados: { ...d, dn: v, dnc: cr } });
  mostraRolagem({
    label: 'Dano · ' + d.arma.n + ' em ' + d.an,
    total: v,
    det:
      `<span class="cpconta">${R_.tx}</span>` +
      (d.cab ? '<small class="cpnota cpnl">Na cabeça: o que passar do PB dobra.</small>' : '') +
      (cr ? '<div class="cpres crit"><span>Dois 6: lesão crítica e +5 direto nos PV.</span></div>' : ''),
    isCrit: cr,
    critTxt: cr ? 'lesão crítica' : '',
    fica: true
  });
  if (d.g) cpDanoGrupo(d, v, cr);
  else
    danoAplica(d.alvo, v, '', d.de, false, true, false, {
      cp: { loc: d.cab ? 'cabeca' : 'corpo', meio: !!d.arma.meio, cr, mira: d.mira || '', ...cpMarcasDaMunicao(d.arma) }
    });
}
/* fontes (livros): o conteúdo do Edgerunners Mission Kit só aparece em fichas que usam essa fonte */
const cpFonteLiberada = (fontes, k) => {
  const s = (CPR.SRC || {})[k];
  return !s || (fontes || ['core']).includes(s);
};
const cpTemKit = f => !!(f && f.cp && f.cp.fontes.includes('cemk'));
/* roda fn depois que o clique em andamento terminar (ou já, se não houver clique) */
function cpDepoisDoClique(fn) {
  const vai = () => {
    if (cpApertadoDesde && Date.now() - cpApertadoDesde < 1500) {
      setTimeout(vai, 80);
      return;
    }
    setTimeout(fn, 0);
  };
  vai();
}
Object.assign(act, {
  cpVolta() {
    vaiPara('inicio');
  },
  cpFonte(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      k = b.dataset.v;
    if (k === 'core' || !CPR.FONTES[k]) return;
    const s = new Set(f.cp.fontes);
    s.has(k) ? s.delete(k) : s.add(k);
    f.cp.fontes = [...s];
    cpSalvaFicha(f);
  },
  cpQh(b) {
    const f = fichaAberta(),
      c = cpCalcula(f),
      q = CPR.QUICKHACKS[+b.dataset.i];
    if (!q) return;
    const iv = f.cp.papel === 'netrunner' ? f.cp.hab : 0;
    cpMostraRolagem(q[0] + ' (DV' + q[1] + ')', iv, c.mod, [['Interface', iv]]);
  },
  cpHumAj(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      v = Math.round(Math.abs(+($('#cpHumV') || {}).value || 0)),
      m = (($('#cpHumM') || {}).value || '').trim(),
      ganho = b.dataset.g === '1';
    if (!v) {
      mostraRolagem({ label: 'Humanidade', total: '✋', det: 'Escreva quantos pontos antes de confirmar.' });
      return;
    }
    const antes = cpCalcula(f).hum;
    f.cp.humOutro = (+f.cp.humOutro || 0) + (ganho ? -v : v);
    cpSalvaFicha(f);
    mostraRolagem({
      label: (ganho ? 'Ganho' : 'Perda') + ' de Humanidade',
      total: (ganho ? '+' : '−') + v,
      det: esc((m ? m + ' · ' : '') + 'Humanidade ' + antes + ' → ' + cpCalcula(fichaAberta()).hum)
    });
  },
  cpCyAbre(b) {
    const i = +b.dataset.i;
    telaDoCyberware.ab = telaDoCyberware.ab === i ? -1 : i;
    telaDoCyberware.add = '';
    desenhaFicha();
  },
  cpCyNovo(b) {
    const k = b.dataset.slot;
    telaDoCyberware.add = telaDoCyberware.add === k ? '' : k;
    telaDoCyberware.ab = -1;
    desenhaFicha();
    const s = $(':is(#v-ficha,#fichaRapB) select[data-cyadd]');
    if (s) s.focus();
  },
  cpCyBase(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      s = CP_CAIXAS_DO_CORPO.find(z => z[0] === b.dataset.slot);
    if (!s || !s[4]) return;
    const i = f.cp.cyber.findIndex(y => cpCaixaDaPeca(y) === s[0] && cpEhPecaBase(s, y));
    if (i >= 0) f.cp.cyber.splice(i, 1);
    else {
      const c = cpCyberDe(s[4]);
      if (c) f.cp.cyber.unshift({ ...cpCyberItem(c), parte: s[2], lado: s[3] });
    }
    telaDoCyberware.ab = -1;
    cpSalvaFicha(f);
  },
  cpatq() {
    MAPA.cpFonte = null;
    if (SESSAO && podeAgir(() => act.cpatq())) abreJanela(cpJanelaDeAtaqueHTML());
  },
  cpAtqVai(b) {
    if (b) b.disabled = true;
    Promise.resolve(cpFazAtaque()).then(ok => {
      if (!ok && b) b.disabled = false;
    });
  },
  cpDanoMesa(b) {
    cpDanoMesa(b.dataset.v);
  },
  cpDefRola(b) {
    const o = OBJETOS_DA_MESA.m.get(b.dataset.v);
    MAPA.cpDef = null;
    fechaJanela();
    if (o && !cpDefesasDoAtaque(o.id).length) cpGravaDefesa(o, b.dataset.e === '1');
  },
  cpHumZera() {
    if (soLeitura) return;
    const f = fichaAberta();
    f.cp.humOutro = 0;
    cpSalvaFicha(f);
  },
  cpHumInc(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      dado = b.dataset.d,
      ganho = b.dataset.g === '1',
      n = +dado[0];
    let t = 0;
    for (let i = 0; i < n; i++) t += 1 + Math.floor(Math.random() * 6);
    f.cp.humOutro = (+f.cp.humOutro || 0) + (ganho ? -t : t);
    cpSalvaFicha(f);
    mostraRolagem({
      label: (ganho ? 'Ganho' : 'Perda') + ' de Humanidade',
      total: (ganho ? '+' : '−') + t,
      det: esc(dado + ' rolou ' + t + ' · Humanidade agora ' + cpCalcula(fichaAberta()).hum)
    });
  },
  cpPmTira() {
    if (soLeitura) return;
    const f = fichaAberta(),
      v = Math.abs(Math.round(+($('#cpPmV') || {}).value || 0)),
      m = (($('#cpPmM') || {}).value || '').trim();
    if (!v) return;
    const t = Math.min(v, f.cp.pm);
    if (!t) {
      avisaNaMesa('Não há PM para tirar.');
      return;
    }
    f.cp.pm -= t;
    f.cp.pmLog.push({ d: cpDataDeHoje(), v: -t, m: m || 'PM tirados' });
    cpSalvaFicha(f);
  },
  cpPmGanha() {
    if (soLeitura) return;
    const f = fichaAberta(),
      v = Math.abs(Math.round(+($('#cpPmV') || {}).value || 0)),
      m = (($('#cpPmM') || {}).value || '').trim();
    if (!v) return;
    f.cp.pm = Math.max(0, f.cp.pm + v);
    f.cp.pmLog.push({ d: cpDataDeHoje(), v, m: m || 'PM ganhos' });
    cpSalvaFicha(f);
  },
  cpDesc() {
    buscaDePericias.desc = !buscaDePericias.desc;
    desenhaFicha();
  },
  cpSol(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      s = f.cp.sol,
      k = b.dataset.k;
    if (k === '@zero') {
      CP_HABILIDADES_DO_SOLO.forEach(o => (s[o[0]] = 0));
      cpSalvaFicha(f);
      return;
    }
    const o = CP_HABILIDADES_DO_SOLO.find(z => z[0] === k);
    if (!o) return;
    const v = (s[k] || 0) + +b.dataset.v;
    if (v < 0 || v > o[3]) return;
    if (+b.dataset.v > 0 && cpPontosGastosDoSolo(s) + o[2] > f.cp.hab) {
      mostraRolagem({ label: 'Consciência de Combate', total: '✋', det: 'Sem pontos livres: você tem ' + f.cp.hab + '.' });
      return;
    }
    s[k] = v;
    cpSalvaFicha(f);
  },
  cpEsp(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      e = f.cp.esp,
      k = b.dataset.k,
      d = +b.dataset.v,
      v = (e[k] || 0) + d,
      t = CP_ESPECIALIDADES.reduce((s, o) => s + (e[o[0]] || 0), 0);
    if (v < 0 || v > f.cp.hab || (d > 0 && t >= f.cp.hab * 2)) return;
    e[k] = v;
    cpSalvaFicha(f);
  },
  cpMed(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      m = f.cp.med,
      k = b.dataset.k,
      d = +b.dataset.v,
      v = m[k] + d,
      mx = k === 'cir' ? 5 : 5;
    if (v < 0 || v > mx || (d > 0 && m.cir + m.farm + m.crio >= f.cp.hab)) return;
    m[k] = v;
    if (k === 'farm') m.drogas = m.drogas.slice(0, v);
    cpSalvaFicha(f);
  },
  cpDroga(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      m = f.cp.med,
      k = b.dataset.k,
      i = m.drogas.indexOf(k);
    if (i >= 0) m.drogas.splice(i, 1);
    else if (m.drogas.length < m.farm) m.drogas.push(k);
    cpSalvaFicha(f);
  },
  cpRolaX(b) {
    const f = fichaAberta(),
      c = cpCalcula(f),
      v = +b.dataset.v || 0,
      sem = b.dataset.semat;
    cpMostraRolagem(
      b.dataset.n,
      sem ? v : c.at.tec + v,
      c.mod,
      sem
        ? [['nível', v]]
        : [
            ['TEC', c.at.tec],
            ['nível', v]
          ]
    );
  },
  cpIni() {
    const f = fichaAberta(),
      c = cpCalcula(f),
      d = 1 + Math.floor(Math.random() * 10),
      b = cpIniciativaBonus(f),
      s = f.cp.papel === 'solo' ? f.cp.sol.ini || 0 : 0,
      T = [['REF', c.at.ref], ...(b ? [['Kerenzikov', b]] : []), ...(s ? [['Reação de Iniciativa', s]] : [])];
    mostraRolagem({
      label: 'Iniciativa',
      total: c.at.ref + b + s + d,
      det: cpConta({ d: [d], total: c.at.ref + b + s + d }, T) + '<br><small class="cpnota">Na iniciativa o d10 não explode nem implode.</small>'
    });
  },
  cpDanoBriga() {
    const f = fichaAberta();
    cpDanoRola({ n: 'Briga', dano: cpBrigaDano(f) });
  },
  cpRecebe() {
    if (soLeitura) return;
    const valor = Math.max(0, +($('#cpDanoV') || {}).value || 0);
    if (!valor) return;
    cpAplicaDano(fichaAberta(), valor, ($('#cpDanoL') || {}).value || 'corpo', !!($('#cpDanoB') || {}).checked);
  },
  cpCura() {
    if (soLeitura) return;
    const f = fichaAberta(),
      v = Math.max(0, +($('#cpDanoV') || {}).value || 0);
    if (!v) return;
    f.pv.atual = Math.min(cpCalcula(f).pv, (+f.pv.atual || 0) + v);
    cpSalvaFicha(f);
  },
  cpCritRola(b) {
    if (soLeitura) return;
    const f = fichaAberta(),
      l = b.dataset.k === 'cabeca' ? 'cabeca' : 'corpo',
      T = CPR.CRIT[l],
      tem = new Set(f.cp.crit.map(y => y.n));
    let i,
      n = 0;
    do {
      i = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6);
      n++;
    } while (tem.has(T[i][0]) && n < 50);
    const z = T[i];
    f.cp.crit.push({ n: z[0], tx: (l === 'cabeca' ? 'Cabeça: ' : 'Corpo: ') + z[1] + ' Reparo rápido: ' + z[2] + '. Tratamento: ' + z[3] + '.' });
    f.pv.atual = (+f.pv.atual || 0) - 5;
    cpSalvaFicha(f);
    mostraRolagem({ label: 'Lesão crítica: ' + z[0], total: i + 2, det: esc('2d6 · ' + z[1] + ' · +5 de dano direto nos PV') });
  },
  cpEditaAt() {
    cpEditandoAtributos = !cpEditandoAtributos;
    desenhaFicha();
  },
  cpAba(b) {
    if (CP_ABAS.some(a => a[0] === b.dataset.v)) {
      abaDoCyberpunk = b.dataset.v;
      desenhaFicha();
    }
  },
  cpRola(b) {
    if (b.dataset.atq && SESSAO && mesaEhCyberpunk(SESSAO) && MAPA.alvos && MAPA.alvos.size && minhaFicha() && minhaFicha().id === fichaAberta().id) {
      abreJanela(cpJanelaDeAtaqueHTML({ i: b.dataset.i }));
      return;
    }
    const f = fichaAberta(),
      c = cpCalcula(f),
      k = b.dataset.k;
    if (k === '@hab') {
      const P = CPR.PAPEIS[f.cp.papel];
      cpMostraRolagem(P.hab, f.cp.hab, c.mod, [[P.hab, f.cp.hab]]);
      return;
    }
    if (k[0] === '@') {
      const a = k.slice(1),
        A = CPR.AT.find(x => x[0] === a);
      cpMostraRolagem(A[2], c.at[a], c.mod, [[A[1], c.at[a]]]);
      return;
    }
    if (k[0] === '#') {
      const e = f.cp.perE[+k.slice(1)],
        p = cpPericiaDe(e.k);
      cpMostraRolagem(p[1] + (e.d ? ' (' + e.d + ')' : ''), c.at[p[3]] + e.nv, c.mod, [
        [p[3].toUpperCase(), c.at[p[3]]],
        ['nível', e.nv]
      ]);
      return;
    }
    const p = cpPericiaDe(k);
    if (!p) return;
    const nv = +f.cp.per[k] || 0,
      so = f.cp.papel === 'solo' ? f.cp.sol : {},
      ex = [];
    if (k === 'percepcao' && so.amea) ex.push(['Detecção de Ameaça', so.amea]);
    if (b.dataset.atq && so.prec) ex.push(['Ataque de Precisão', so.prec]);
    if (typeof cpPericiaExtras === 'function') ex.push(...cpPericiaExtras(f, k));
    cpMostraRolagem(b.dataset.atq ? 'Ataque: ' + (b.dataset.nome || p[1]) : p[1], c.at[p[3]] + nv + ex.reduce((s, e) => s + e[1], 0), c.mod, [
      [p[3].toUpperCase(), c.at[p[3]]],
      ['nível', nv],
      ...ex
    ]);
  },
  cpDano(b) {
    const a = fichaAberta().cp.armas[+b.dataset.i];
    if (!a) return;
    cpDanoRola(a);
  },
  cpTiro(b) {
    const f = fichaAberta(),
      a = f.cp.armas[+b.dataset.i];
    if (!a || a.mun <= 0) return;
    a.mun--;
    cpSalvaFicha(f);
  },
  cpRecarga(b) {
    const f = fichaAberta(),
      a = f.cp.armas[+b.dataset.i];
    if (!a) return;
    a.mun = a.cap;
    cpSalvaFicha(f);
  },
  cpAbl(b) {
    const f = fichaAberta(),
      a = f.cp.armad[b.dataset.k];
    if (!a || a.pbAt <= 0) return;
    a.pbAt--;
    cpSalvaFicha(f);
  },
  cpConserta(b) {
    const f = fichaAberta(),
      a = f.cp.armad[b.dataset.k];
    if (!a) return;
    a.pbAt = a.pb;
    cpSalvaFicha(f);
  },
  cpPv(b) {
    const f = fichaAberta(),
      c = cpCalcula(f);
    let v = b.dataset.v;
    if (v === 'estab') {
      f.pv.atual = Math.max(1, +f.pv.atual || 0);
      cpSalvaFicha(f);
      return;
    }
    if (v === 'campo') {
      const i = document.querySelector('[data-cp=pvd]');
      v = i ? +i.value || 0 : 0;
    }
    f.pv.atual = Math.max(-99, Math.min(c.pv, (+f.pv.atual || 0) + (+v || 0)));
    cpSalvaFicha(f);
  },
  cpMorte() {
    if (soLeitura && view === 'ficha') return;
    const f = (view !== 'ficha' && SESSAO && minhaFicha()) || fichaAberta();
    if (!f || !ehCpr(f)) return;
    if (f.cp.morto) {
      mostraRolagem({ label: 'Resistência à Morte', total: '💀', det: 'O personagem já morreu.' });
      return;
    }
    const I = SESSAO && iniciativaLigada() && objetoDaIniciativa(),
      vz = I && I.dados && I.dados.on ? (I.dados.r || 0) + '|' + (I.dados.vez || '') : '';
    if (vz && f.cp.morteVez === vz) {
      mostraRolagem({ label: 'Resistência à Morte', total: '⏳', det: 'Você já rolou neste turno. O próximo teste é no começo do seu próximo turno.' });
      return;
    }
    if (vz) f.cp.morteVez = vz;
    const lc = (f.cp.crit || []).filter(x => /Resistência à Morte/.test(x.tx)).length,
      acc = +f.cp.morteN || 0,
      pen = lc + acc,
      d = 1 + Math.floor(Math.random() * 10),
      t = d + pen,
      vive = d < 10 && t < f.cp.at.tco;
    f.cp.morteN = acc + 1;
    if (!vive) f.cp.morto = true;
    salvaFicha(f);
    if (SESSAO) {
      const m = membrosDaMesa.find(y => y.user_id === usuarioLogado.id);
      if (m && m.ficha_id === f.id) m.ficha = clone(f);
      desenhaMapaTokens();
    }
    if (view === 'ficha') desenhaFicha();
    mostraRolagem({
      label: 'Resistência à Morte',
      total: vive ? 'Vive' : 'Morre',
      det:
        esc(
          'd10 ' +
            d +
            (lc ? ' + lesões ' + lc : '') +
            (acc ? ' + testes anteriores ' + acc : '') +
            ' = ' +
            t +
            ' contra TCO ' +
            f.cp.at.tco +
            (d === 10 ? ' · 10 sempre falha' : vive ? ' · menor que a TCO: continua vivo' : ' · não ficou abaixo da TCO')
        ) + (vive ? '<br>O próximo teste terá +' + (pen + 1) + '.' : ''),
      nat: vive ? undefined : 1
    });
  },
  cpSor(b) {
    const f = fichaAberta();
    f.cp.sorUsada = b.dataset.v === '0' ? 0 : Math.min(f.cp.at.sor, f.cp.sorUsada + 1);
    cpSalvaFicha(f);
  },
  cpPM(b) {
    const f = fichaAberta(),
      x = f.cp,
      k = b.dataset.k;
    if (k === '@hab') {
      const cu = cpCustoDaHabilidade(x.hab + 1);
      if (x.pm < cu || x.hab >= 10) return;
      x.pm -= cu;
      x.hab++;
      x.pmLog.push({ d: cpDataDeHoje(), v: -cu, m: (CPR.PAPEIS[x.papel] || { hab: 'Habilidade' }).hab + ' → ' + x.hab });
      cpSalvaFicha(f);
      return;
    }
    const p = cpPericiaDe(k);
    if (!p) return;
    const nv = +x.per[k] || 0,
      cu = cpCustoDaPericia(nv + 1, p[4]);
    if (x.pm < cu || nv >= 10) return;
    x.pm -= cu;
    x.per[k] = nv + 1;
    x.pmLog.push({ d: cpDataDeHoje(), v: -cu, m: p[1] + ' → ' + (nv + 1) });
    cpSalvaFicha(f);
  },
  cpAdd(b) {
    const f = fichaAberta(),
      x = f.cp,
      t = b.dataset.t;
    if (t === 'perE') x.perE.push({ k: b.dataset.k, d: '', nv: 0 });
    else if (t === 'lista') x.lista.push({ n: '', t: '', nt: '' });
    else if (t === 'item') {
      const i = (CPR.ITENS || []).find(z => z[0] === (($('#cpItemSel') || {}).value || ''));
      if (!i) return;
      x.equip = (x.equip ? x.equip.replace(/\s+$/, '') + '\n' : '') + i[1].replace(/ ✦$/, '');
    } else if (t === 'cyber') {
      const c = cpCyberDe(b.dataset.k || ($('#cpCyberSel') || {}).value || '');
      x.cyber.push(c ? cpCyberItem(c) : { n: '', parte: '', hum: 0, custo: 0, nt: '' });
      telaDoCyberware.ab = c ? -1 : x.cyber.length - 1;
    } else if (t === 'arma') {
      const k = b.dataset.k || ($('#cpArmaSel') || {}).value || '',
        a = CPR.ARMAS.find(y => y[0] === k);
      x.armas.push(
        a
          ? { n: a[1].replace(/ \(.*\)$/, ''), k, dano: a[2], mun: parseInt(a[3]) || 0, cap: parseInt(a[3]) || 0, cdt: a[4], per: a[8], nt: a[9] }
          : { n: '', k: '', dano: '', mun: 0, cap: 0, cdt: 1, per: '', nt: '' }
      );
    } else if (t === 'crit') {
      const k = b.dataset.k || ($('#cpCritSel') || {}).value || '';
      if (!k) return;
      const [l, i] = k.split('.'),
        c = (CPR.CRIT[l] || [])[+i];
      if (!c) return;
      x.crit.push({ n: c[0], tx: (l === 'cabeca' ? 'Cabeça: ' : 'Corpo: ') + c[1] });
    }
    cpSalvaFicha(f);
  },
  cpDel(b) {
    const f = fichaAberta(),
      L = f.cp[b.dataset.t];
    if (Array.isArray(L)) L.splice(+b.dataset.i, 1);
    cpSalvaFicha(f);
  }
});
