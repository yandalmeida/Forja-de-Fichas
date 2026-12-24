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
function cpModosDeDisparo(a, valor) {
  const tg = String(a.tags || '') + ' ' + String(a.obs || '') + ' ' + (((window.CPR && CPR.ARMAS.find(y => y[0] === a.k)) || [])[9] || ''),
    M = [];
  const am = tg.match(/autom[aá]tic[oa]\s*\((\d)\)/i);
  if (am && CP_DV_DA_RAJADA[valor]) M.push(['auto', 'Fogo automático (10 balas, até ×' + am[1] + ')', +am[1]]);
  if (/supress/i.test(tg) && CP_DV_DA_RAJADA[valor]) M.push(['sup', 'Fogo de supressão (10 balas)', 0]);
  if (valor === 'escopeta') M.push(['exp', 'Cápsula expansiva (DV 13, 3d6 em todos a 6 m)', 0]);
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
    nome = cpNomeSimples(a.n || '');
  if (a.tp === 'arremesso') return 'arremesso';
  if (per === 'armas_brancas') return 'branca';
  if (per === 'briga') return 'briga';
  if (per === 'artes_marciais') return 'marcial';
  if (CP_TIPO_DA_ARMA[k]) return CP_TIPO_DA_ARMA[k];
  if (/espingard|escopeta|shotgun/.test(nome)) return 'escopeta';
  if (/precisao|sniper/.test(nome)) return 'sniper';
  if (/missil|foguete|rocket/.test(nome)) return 'missil';
  if (/granada|grenade/.test(nome)) return 'granada';
  if (/submetralhadora|smg/.test(nome) || per === 'automatica') return 'smg';
  if (per === 'arqueirismo' || /\barco\b|besta|bow/.test(nome)) return 'arco';
  if (per === 'armas_pesadas') return 'granada';
  if (per === 'fuzil' || /rifle|fuzil/.test(nome)) return 'rifle';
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
  const souMestre = SESSAO.souMestre,
    token = MAPA.sel && MAPA.toks.get(MAPA.sel),
    ctl = MAPA.cpFonte && MAPA.toks.get(MAPA.cpFonte);
  if (ctl) return ctl;
  if (souMestre && token && !token.membro) return token;
  if (souMestre) {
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
  const economia = economiaDe(src);
  if ((+economia.atq || 0) > 0) {
    gravaEconomia(src, { atq: +economia.atq - 1 });
    return true;
  }
  if (temAcaoSobrando(economia)) {
    gravaEconomia(src, { ac: (+economia.ac || 0) + 1, atq: Math.max(0, cdt - 1) });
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
function cpDanoRolaTexto(dados) {
  let total = 0,
    seis = 0;
  const partes = [],
    marcas = [];
  dados.T.forEach((t, i) => {
    const sn = i ? (t.g < 0 ? ' − ' : ' + ') : t.g < 0 ? '−' : '';
    if (t.b != null) {
      total += t.g * t.b;
      partes.push(sn + t.b);
      return;
    }
    const L = Array.from({ length: t.n }, () => 1 + Math.floor(Math.random() * t.s));
    if (t.s === 6) seis += L.filter(x => x === 6).length;
    total += t.g * L.reduce((a, b) => a + b, 0);
    partes.push(sn + t.n + 'd' + t.s + ' (' + L.map(x => `<b>${x}</b>`).join(' + ') + ')');
    marcas.push(cpDadosMarca(t.s, L));
  });
  const tot = Math.max(0, total * dados.x);
  return { v: tot, cr: seis >= 2, tx: `${partes.join('')}${dados.x > 1 ? ' × ' + dados.x : ''} = <b>${tot}</b>${marcas.join('')}` };
}
function cpDanoMesa(id) {
  const objeto = OBJETOS_DA_MESA.m.get(id);
  if (!objeto || !objeto.dados.res || !objeto.dados.res.hit || objeto.dados.dn) return;
  const dados = objeto.dados,
    P = cpLeDano(dados.arma.dano);
  if (!P) {
    avisaNaMesa('Escreva o dano da arma como 3d6 (ou 3d6+1, 4d6x2).');
    return;
  }
  if (dados.arma.amax) P.x = Math.max(1, Math.min(dados.arma.amax, dados.tot - dados.res.def));
  const rolagem = cpDanoRolaTexto(P),
    cr = rolagem.cr;
  let valor = rolagem.v;
  {
    const st = MAPA.toks.get(dados.src),
      f = st && st.membro === usuarioLogado.id ? minhaFicha() : null,
      fr = f && ehCpr(f) && f.cp.papel === 'solo' ? +(f.cp.sol || {}).fraco || 0 : 0,
      rd = cpRodada();
    if (fr && (!rd || f.cp.fracoR !== rd)) {
      valor += fr;
      rolagem.tx += ` + Ponto Fraco ${fr} = <b>${valor}</b>`;
      if (rd) {
        f.cp.fracoR = rd;
        salvaFicha(f);
      }
    }
  }
  /* explosivo e cápsula expansiva: um dano só para todos os atingidos do grupo */
  if (dados.g) {
    const G = cpAtaquesNaMesa().filter(x => x.dados.g === dados.g && x.dados.res && x.dados.res.hit && !x.dados.dn && x.id !== objeto.id);
    for (const x of G) {
      gravaObjeto({ ...x, dados: { ...x.dados, dn: valor, dnc: cr } });
      cpDanoGrupo(x.dados, valor, cr);
    }
    if (G.length) avisaNaMesa('💥 O mesmo dano (' + valor + ') vai em ' + [dados.an, ...G.map(x => x.dados.an)].join(', ') + '.');
  }
  gravaObjeto({ ...objeto, dados: { ...dados, dn: valor, dnc: cr } });
  mostraRolagem({
    label: 'Dano · ' + dados.arma.n + ' em ' + dados.an,
    total: valor,
    det:
      `<span class="cpconta">${rolagem.tx}</span>` +
      (dados.cab ? '<small class="cpnota cpnl">Na cabeça: o que passar do PB dobra.</small>' : '') +
      (cr ? '<div class="cpres crit"><span>Dois 6: lesão crítica e +5 direto nos PV.</span></div>' : ''),
    isCrit: cr,
    critTxt: cr ? 'lesão crítica' : '',
    fica: true
  });
  if (dados.g) cpDanoGrupo(dados, valor, cr);
  else
    danoAplica(dados.alvo, valor, '', dados.de, false, true, false, {
      cp: { loc: dados.cab ? 'cabeca' : 'corpo', meio: !!dados.arma.meio, cr, mira: dados.mira || '', ...cpMarcasDaMunicao(dados.arma) }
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
  cpFonte(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      k = botao.dataset.v;
    if (k === 'core' || !CPR.FONTES[k]) return;
    const s = new Set(ficha.cp.fontes);
    s.has(k) ? s.delete(k) : s.add(k);
    ficha.cp.fontes = [...s];
    cpSalvaFicha(ficha);
  },
  cpQh(botao) {
    const ficha = fichaAberta(),
      contas = cpCalcula(ficha),
      q = CPR.QUICKHACKS[+botao.dataset.i];
    if (!q) return;
    const iv = ficha.cp.papel === 'netrunner' ? ficha.cp.hab : 0;
    cpMostraRolagem(q[0] + ' (DV' + q[1] + ')', iv, contas.mod, [['Interface', iv]]);
  },
  cpHumAj(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      valor = Math.round(Math.abs(+($('#cpHumV') || {}).value || 0)),
      motivo = (($('#cpHumM') || {}).value || '').trim(),
      ganho = botao.dataset.g === '1';
    if (!valor) {
      mostraRolagem({ label: 'Humanidade', total: '✋', det: 'Escreva quantos pontos antes de confirmar.' });
      return;
    }
    const antes = cpCalcula(ficha).hum;
    ficha.cp.humOutro = (+ficha.cp.humOutro || 0) + (ganho ? -valor : valor);
    cpSalvaFicha(ficha);
    mostraRolagem({
      label: (ganho ? 'Ganho' : 'Perda') + ' de Humanidade',
      total: (ganho ? '+' : '−') + valor,
      det: esc((motivo ? motivo + ' · ' : '') + 'Humanidade ' + antes + ' → ' + cpCalcula(fichaAberta()).hum)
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
  cpCyBase(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      s = CP_CAIXAS_DO_CORPO.find(z => z[0] === botao.dataset.slot);
    if (!s || !s[4]) return;
    const i = ficha.cp.cyber.findIndex(y => cpCaixaDaPeca(y) === s[0] && cpEhPecaBase(s, y));
    if (i >= 0) ficha.cp.cyber.splice(i, 1);
    else {
      const c = cpCyberDe(s[4]);
      if (c) ficha.cp.cyber.unshift({ ...cpCyberItem(c), parte: s[2], lado: s[3] });
    }
    telaDoCyberware.ab = -1;
    cpSalvaFicha(ficha);
  },
  cpatq() {
    MAPA.cpFonte = null;
    if (SESSAO && podeAgir(() => act.cpatq())) abreJanela(cpJanelaDeAtaqueHTML());
  },
  cpAtqVai(botao) {
    if (botao) botao.disabled = true;
    Promise.resolve(cpFazAtaque()).then(ok => {
      if (!ok && botao) botao.disabled = false;
    });
  },
  cpDanoMesa(b) {
    cpDanoMesa(b.dataset.v);
  },
  cpDefRola(botao) {
    const objeto = OBJETOS_DA_MESA.m.get(botao.dataset.v);
    MAPA.cpDef = null;
    fechaJanela();
    if (objeto && !cpDefesasDoAtaque(objeto.id).length) cpGravaDefesa(objeto, botao.dataset.e === '1');
  },
  cpHumZera() {
    if (soLeitura) return;
    const f = fichaAberta();
    f.cp.humOutro = 0;
    cpSalvaFicha(f);
  },
  cpHumInc(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      dado = botao.dataset.d,
      ganho = botao.dataset.g === '1',
      n = +dado[0];
    let t = 0;
    for (let i = 0; i < n; i++) t += 1 + Math.floor(Math.random() * 6);
    ficha.cp.humOutro = (+ficha.cp.humOutro || 0) + (ganho ? -t : t);
    cpSalvaFicha(ficha);
    mostraRolagem({
      label: (ganho ? 'Ganho' : 'Perda') + ' de Humanidade',
      total: (ganho ? '+' : '−') + t,
      det: esc(dado + ' rolou ' + t + ' · Humanidade agora ' + cpCalcula(fichaAberta()).hum)
    });
  },
  cpPmTira() {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      v = Math.abs(Math.round(+($('#cpPmV') || {}).value || 0)),
      m = (($('#cpPmM') || {}).value || '').trim();
    if (!v) return;
    const t = Math.min(v, ficha.cp.pm);
    if (!t) {
      avisaNaMesa('Não há PM para tirar.');
      return;
    }
    ficha.cp.pm -= t;
    ficha.cp.pmLog.push({ d: cpDataDeHoje(), v: -t, m: m || 'PM tirados' });
    cpSalvaFicha(ficha);
  },
  cpPmGanha() {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      v = Math.abs(Math.round(+($('#cpPmV') || {}).value || 0)),
      m = (($('#cpPmM') || {}).value || '').trim();
    if (!v) return;
    ficha.cp.pm = Math.max(0, ficha.cp.pm + v);
    ficha.cp.pmLog.push({ d: cpDataDeHoje(), v, m: m || 'PM ganhos' });
    cpSalvaFicha(ficha);
  },
  cpDesc() {
    buscaDePericias.desc = !buscaDePericias.desc;
    desenhaFicha();
  },
  cpSol(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      solo = ficha.cp.sol,
      chave = botao.dataset.k;
    if (chave === '@zero') {
      CP_HABILIDADES_DO_SOLO.forEach(o => (solo[o[0]] = 0));
      cpSalvaFicha(ficha);
      return;
    }
    const o = CP_HABILIDADES_DO_SOLO.find(z => z[0] === chave);
    if (!o) return;
    const v = (solo[chave] || 0) + +botao.dataset.v;
    if (v < 0 || v > o[3]) return;
    if (+botao.dataset.v > 0 && cpPontosGastosDoSolo(solo) + o[2] > ficha.cp.hab) {
      mostraRolagem({ label: 'Consciência de Combate', total: '✋', det: 'Sem pontos livres: você tem ' + ficha.cp.hab + '.' });
      return;
    }
    solo[chave] = v;
    cpSalvaFicha(ficha);
  },
  cpEsp(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      e = ficha.cp.esp,
      k = botao.dataset.k,
      d = +botao.dataset.v,
      v = (e[k] || 0) + d,
      t = CP_ESPECIALIDADES.reduce((s, o) => s + (e[o[0]] || 0), 0);
    if (v < 0 || v > ficha.cp.hab || (d > 0 && t >= ficha.cp.hab * 2)) return;
    e[k] = v;
    cpSalvaFicha(ficha);
  },
  cpMed(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      m = ficha.cp.med,
      k = botao.dataset.k,
      d = +botao.dataset.v,
      v = m[k] + d,
      mx = k === 'cir' ? 5 : 5;
    if (v < 0 || v > mx || (d > 0 && m.cir + m.farm + m.crio >= ficha.cp.hab)) return;
    m[k] = v;
    if (k === 'farm') m.drogas = m.drogas.slice(0, v);
    cpSalvaFicha(ficha);
  },
  cpDroga(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      m = ficha.cp.med,
      k = botao.dataset.k,
      i = m.drogas.indexOf(k);
    if (i >= 0) m.drogas.splice(i, 1);
    else if (m.drogas.length < m.farm) m.drogas.push(k);
    cpSalvaFicha(ficha);
  },
  cpRolaX(botao) {
    const f = fichaAberta(),
      contas = cpCalcula(f),
      v = +botao.dataset.v || 0,
      sem = botao.dataset.semat;
    cpMostraRolagem(
      botao.dataset.n,
      sem ? v : contas.at.tec + v,
      contas.mod,
      sem
        ? [['nível', v]]
        : [
            ['TEC', contas.at.tec],
            ['nível', v]
          ]
    );
  },
  cpIni() {
    const ficha = fichaAberta(),
      contas = cpCalcula(ficha),
      d = 1 + Math.floor(Math.random() * 10),
      b = cpIniciativaBonus(ficha),
      s = ficha.cp.papel === 'solo' ? ficha.cp.sol.ini || 0 : 0,
      T = [['REF', contas.at.ref], ...(b ? [['Kerenzikov', b]] : []), ...(s ? [['Reação de Iniciativa', s]] : [])];
    mostraRolagem({
      label: 'Iniciativa',
      total: contas.at.ref + b + s + d,
      det: `${cpConta({ d: [d], total: contas.at.ref + b + s + d }, T)}<br><small class="cpnota">Na iniciativa o d10 não explode nem implode.</small>`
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
    const ficha = fichaAberta(),
      v = Math.max(0, +($('#cpDanoV') || {}).value || 0);
    if (!v) return;
    ficha.pv.atual = Math.min(cpCalcula(ficha).pv, (+ficha.pv.atual || 0) + v);
    cpSalvaFicha(ficha);
  },
  cpCritRola(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      l = botao.dataset.k === 'cabeca' ? 'cabeca' : 'corpo',
      T = CPR.CRIT[l],
      tem = new Set(ficha.cp.crit.map(y => y.n));
    let i,
      n = 0;
    do {
      i = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6);
      n++;
    } while (tem.has(T[i][0]) && n < 50);
    const z = T[i];
    ficha.cp.crit.push({ n: z[0], tx: (l === 'cabeca' ? 'Cabeça: ' : 'Corpo: ') + z[1] + ' Reparo rápido: ' + z[2] + '. Tratamento: ' + z[3] + '.' });
    ficha.pv.atual = (+ficha.pv.atual || 0) - 5;
    cpSalvaFicha(ficha);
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
  cpRola(botao) {
    if (botao.dataset.atq && SESSAO && mesaEhCyberpunk(SESSAO) && MAPA.alvos && MAPA.alvos.size && minhaFicha() && minhaFicha().id === fichaAberta().id) {
      abreJanela(cpJanelaDeAtaqueHTML({ i: botao.dataset.i }));
      return;
    }
    const ficha = fichaAberta(),
      contas = cpCalcula(ficha),
      chave = botao.dataset.k;
    if (chave === '@hab') {
      const P = CPR.PAPEIS[ficha.cp.papel];
      cpMostraRolagem(P.hab, ficha.cp.hab, contas.mod, [[P.hab, ficha.cp.hab]]);
      return;
    }
    if (chave[0] === '@') {
      const a = chave.slice(1),
        A = CPR.AT.find(x => x[0] === a);
      cpMostraRolagem(A[2], contas.at[a], contas.mod, [[A[1], contas.at[a]]]);
      return;
    }
    if (chave[0] === '#') {
      const e = ficha.cp.perE[+chave.slice(1)],
        p = cpPericiaDe(e.k);
      cpMostraRolagem(p[1] + (e.d ? ' (' + e.d + ')' : ''), contas.at[p[3]] + e.nv, contas.mod, [
        [p[3].toUpperCase(), contas.at[p[3]]],
        ['nível', e.nv]
      ]);
      return;
    }
    const pericia = cpPericiaDe(chave);
    if (!pericia) return;
    const nv = +ficha.cp.per[chave] || 0,
      so = ficha.cp.papel === 'solo' ? ficha.cp.sol : {},
      ex = [];
    if (chave === 'percepcao' && so.amea) ex.push(['Detecção de Ameaça', so.amea]);
    if (botao.dataset.atq && so.prec) ex.push(['Ataque de Precisão', so.prec]);
    if (typeof cpPericiaExtras === 'function') ex.push(...cpPericiaExtras(ficha, chave));
    cpMostraRolagem(
      botao.dataset.atq ? 'Ataque: ' + (botao.dataset.nome || pericia[1]) : pericia[1],
      contas.at[pericia[3]] + nv + ex.reduce((s, e) => s + e[1], 0),
      contas.mod,
      [[pericia[3].toUpperCase(), contas.at[pericia[3]]], ['nível', nv], ...ex]
    );
  },
  cpDano(b) {
    const a = fichaAberta().cp.armas[+b.dataset.i];
    if (!a) return;
    cpDanoRola(a);
  },
  cpTiro(b) {
    const ficha = fichaAberta(),
      a = ficha.cp.armas[+b.dataset.i];
    if (!a || a.mun <= 0) return;
    a.mun--;
    cpSalvaFicha(ficha);
  },
  cpRecarga(b) {
    const ficha = fichaAberta(),
      a = ficha.cp.armas[+b.dataset.i];
    if (!a) return;
    a.mun = a.cap;
    cpSalvaFicha(ficha);
  },
  cpAbl(b) {
    const ficha = fichaAberta(),
      a = ficha.cp.armad[b.dataset.k];
    if (!a || a.pbAt <= 0) return;
    a.pbAt--;
    cpSalvaFicha(ficha);
  },
  cpConserta(b) {
    const ficha = fichaAberta(),
      a = ficha.cp.armad[b.dataset.k];
    if (!a) return;
    a.pbAt = a.pb;
    cpSalvaFicha(ficha);
  },
  cpPv(botao) {
    const ficha = fichaAberta(),
      contas = cpCalcula(ficha);
    let v = botao.dataset.v;
    if (v === 'estab') {
      ficha.pv.atual = Math.max(1, +ficha.pv.atual || 0);
      cpSalvaFicha(ficha);
      return;
    }
    if (v === 'campo') {
      const i = document.querySelector('[data-cp=pvd]');
      v = i ? +i.value || 0 : 0;
    }
    ficha.pv.atual = Math.max(-99, Math.min(contas.pv, (+ficha.pv.atual || 0) + (+v || 0)));
    cpSalvaFicha(ficha);
  },
  cpMorte() {
    if (soLeitura && view === 'ficha') return;
    const ficha = (view !== 'ficha' && SESSAO && minhaFicha()) || fichaAberta();
    if (!ficha || !ehCpr(ficha)) return;
    if (ficha.cp.morto) {
      mostraRolagem({ label: 'Resistência à Morte', total: '💀', det: 'O personagem já morreu.' });
      return;
    }
    const I = SESSAO && iniciativaLigada() && objetoDaIniciativa(),
      vz = I && I.dados && I.dados.on ? (I.dados.r || 0) + '|' + (I.dados.vez || '') : '';
    if (vz && ficha.cp.morteVez === vz) {
      mostraRolagem({ label: 'Resistência à Morte', total: '⏳', det: 'Você já rolou neste turno. O próximo teste é no começo do seu próximo turno.' });
      return;
    }
    if (vz) ficha.cp.morteVez = vz;
    const quantos = (ficha.cp.crit || []).filter(x => /Resistência à Morte/.test(x.tx)).length,
      acc = +ficha.cp.morteN || 0,
      pen = quantos + acc,
      dado = 1 + Math.floor(Math.random() * 10),
      total = dado + pen,
      vive = dado < 10 && total < ficha.cp.at.tco;
    ficha.cp.morteN = acc + 1;
    if (!vive) ficha.cp.morto = true;
    salvaFicha(ficha);
    if (SESSAO) {
      const m = membrosDaMesa.find(y => y.user_id === usuarioLogado.id);
      if (m && m.ficha_id === ficha.id) m.ficha = clone(ficha);
      desenhaMapaTokens();
    }
    if (view === 'ficha') desenhaFicha();
    mostraRolagem({
      label: 'Resistência à Morte',
      total: vive ? 'Vive' : 'Morre',
      det:
        esc(
          'd10 ' +
            dado +
            (quantos ? ' + lesões ' + quantos : '') +
            (acc ? ' + testes anteriores ' + acc : '') +
            ' = ' +
            total +
            ' contra TCO ' +
            ficha.cp.at.tco +
            (dado === 10 ? ' · 10 sempre falha' : vive ? ' · menor que a TCO: continua vivo' : ' · não ficou abaixo da TCO')
        ) + (vive ? `<br>O próximo teste terá +${pen + 1}.` : ''),
      nat: vive ? undefined : 1
    });
  },
  cpSor(b) {
    const f = fichaAberta();
    f.cp.sorUsada = b.dataset.v === '0' ? 0 : Math.min(f.cp.at.sor, f.cp.sorUsada + 1);
    cpSalvaFicha(f);
  },
  cpPM(botao) {
    const ficha = fichaAberta(),
      cp = ficha.cp,
      chave = botao.dataset.k;
    if (chave === '@hab') {
      const cu = cpCustoDaHabilidade(cp.hab + 1);
      if (cp.pm < cu || cp.hab >= 10) return;
      cp.pm -= cu;
      cp.hab++;
      cp.pmLog.push({ d: cpDataDeHoje(), v: -cu, m: (CPR.PAPEIS[cp.papel] || { hab: 'Habilidade' }).hab + ' → ' + cp.hab });
      cpSalvaFicha(ficha);
      return;
    }
    const pericia = cpPericiaDe(chave);
    if (!pericia) return;
    const nv = +cp.per[chave] || 0,
      cu = cpCustoDaPericia(nv + 1, pericia[4]);
    if (cp.pm < cu || nv >= 10) return;
    cp.pm -= cu;
    cp.per[chave] = nv + 1;
    cp.pmLog.push({ d: cpDataDeHoje(), v: -cu, m: pericia[1] + ' → ' + (nv + 1) });
    cpSalvaFicha(ficha);
  },
  cpAdd(botao) {
    const ficha = fichaAberta(),
      cp = ficha.cp,
      tipo = botao.dataset.t;
    if (tipo === 'perE') cp.perE.push({ k: botao.dataset.k, d: '', nv: 0 });
    else if (tipo === 'lista') cp.lista.push({ n: '', t: '', nt: '' });
    else if (tipo === 'item') {
      const i = (CPR.ITENS || []).find(z => z[0] === (($('#cpItemSel') || {}).value || ''));
      if (!i) return;
      cp.equip = (cp.equip ? cp.equip.replace(/\s+$/, '') + '\n' : '') + i[1].replace(/ ✦$/, '');
    } else if (tipo === 'cyber') {
      const c = cpCyberDe(botao.dataset.k || ($('#cpCyberSel') || {}).value || '');
      cp.cyber.push(c ? cpCyberItem(c) : { n: '', parte: '', hum: 0, custo: 0, nt: '' });
      telaDoCyberware.ab = c ? -1 : cp.cyber.length - 1;
    } else if (tipo === 'arma') {
      const k = botao.dataset.k || ($('#cpArmaSel') || {}).value || '',
        a = CPR.ARMAS.find(y => y[0] === k);
      cp.armas.push(
        a
          ? { n: a[1].replace(/ \(.*\)$/, ''), k, dano: a[2], mun: parseInt(a[3]) || 0, cap: parseInt(a[3]) || 0, cdt: a[4], per: a[8], nt: a[9] }
          : { n: '', k: '', dano: '', mun: 0, cap: 0, cdt: 1, per: '', nt: '' }
      );
    } else if (tipo === 'crit') {
      const k = botao.dataset.k || ($('#cpCritSel') || {}).value || '';
      if (!k) return;
      const [l, i] = k.split('.'),
        c = (CPR.CRIT[l] || [])[+i];
      if (!c) return;
      cp.crit.push({ n: c[0], tx: (l === 'cabeca' ? 'Cabeça: ' : 'Corpo: ') + c[1] });
    }
    cpSalvaFicha(ficha);
  },
  cpDel(botao) {
    const ficha = fichaAberta(),
      L = ficha.cp[botao.dataset.t];
    if (Array.isArray(L)) L.splice(+botao.dataset.i, 1);
    cpSalvaFicha(ficha);
  }
});
