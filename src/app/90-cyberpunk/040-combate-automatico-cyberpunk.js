/* exported cpDepoisDoClique, cpArea, cpArmaTipo, cpDV, cpDVA, cpGastaAtq */
/* ---------- combate automático de Cyberpunk RED na mesa ----------
   Ataque: obj 'cpa' (do atacante) com o total e o DV ou a defesa pedida. Defesa: obj 'cpd' (do defensor, ou do atacante
   quando o tempo acaba). O app do atacante decide o acerto e mostra o botão de dano; o dano vai por danoAplica com
   q.cp = {loc, meio, cr}, e quem é dono do alvo aplica armadura, desgaste, cabeça ×2 e lesão crítica. */
const CP_FAIXA = [6, 12, 25, 50, 100, 200, 400, 800];
const CP_DVT = {
  pistola: ['Pistola', [13, 15, 20, 25, 30, 30, 0, 0]],
  smg: ['Submetralhadora', [15, 13, 15, 20, 25, 25, 30, 0]],
  escopeta: ['Escopeta', [13, 15, 20, 25, 30, 35, 0, 0]],
  rifle: ['Fuzil de assalto', [17, 16, 15, 13, 15, 20, 25, 30]],
  sniper: ['Fuzil de precisão', [30, 25, 25, 20, 15, 16, 17, 20]],
  arco: ['Arco ou besta', [15, 13, 15, 17, 20, 22, 0, 0]],
  granada: ['Lança-granadas', [16, 15, 15, 17, 20, 22, 25, 0]],
  arremesso: ['Granada arremessada', [16, 15, 15, 0, 0, 0, 0, 0]],
  missil: ['Lança-mísseis', [17, 16, 15, 15, 20, 20, 25, 30]]
};
const CP_CC = { branca: ['Arma branca (metade do PB)', 1], briga: ['Briga ou soco', 0], marcial: ['Artes marciais (metade do PB)', 1] };
const CP_DEF_MS = 25000;
/* fogo automático: tabela própria de DV (0-6, 7-12, 13-25, 26-50, 51-100 m) */
const CP_DVA = { smg: [20, 17, 20, 25, 30], rifle: [22, 20, 17, 20, 25] };
const cpDVA = (tp, m) => {
  const i = [6, 12, 25, 50, 100].findIndex(x => m <= x);
  return i < 0 ? 0 : (CP_DVA[tp] || [])[i] || 0;
};
/* modos de disparo que a arma permite: pelas características do catálogo ou do PNJ */
function cpModos(a, tp) {
  const tg = String(a.tags || '') + ' ' + String(a.obs || '') + ' ' + (((window.CPR && CPR.ARMAS.find(y => y[0] === a.k)) || [])[9] || ''),
    M = [];
  const am = tg.match(/autom[aá]tic[oa]\s*\((\d)\)/i);
  if (am && CP_DVA[tp]) M.push(['auto', 'Fogo automático (10 balas, até ×' + am[1] + ')', +am[1]]);
  if (/supress/i.test(tg) && CP_DVA[tp]) M.push(['sup', 'Fogo de supressão (10 balas)', 0]);
  if (tp === 'escopeta') M.push(['exp', 'Cápsula expansiva (DV 13, 3d6 em todos a 6 m)', 0]);
  return M;
}
const cpArea = tp => tp === 'granada' || tp === 'missil' || tp === 'arremesso';
/* tipo da arma para a tabela: pelo catálogo, depois pelo nome, depois pela perícia */
const CP_TIPO_K = {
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
    n = cpiN(a.n || '');
  if (a.tp === 'arremesso') return 'arremesso';
  if (per === 'armas_brancas') return 'branca';
  if (per === 'briga') return 'briga';
  if (per === 'artes_marciais') return 'marcial';
  if (CP_TIPO_K[k]) return CP_TIPO_K[k];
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
const cpMetros = (a, b) => Math.round(tokQuad(a, b) * (+mpG().m || 2) * 10) / 10;
function cpDV(tp, m) {
  const T = CP_DVT[tp];
  if (!T) return null;
  const i = CP_FAIXA.findIndex(x => m <= x);
  return i < 0 ? 0 : T[1][i];
}
/* quem defende: dados para rolar a Evasão (ficha do jogador ou o PNJ) */
function cpDefDe(t) {
  if (cpCobEh(t)) return { ref: 0, semEsq: true, base: null, cob: true, txt: 'Cobertura (não esquiva)' };
  if (t.membro) {
    const F_ = mpFicha(t.membro);
    if (!F_.f || !ehCpr(F_.f)) return null;
    const c = F_.c,
      ev = +F_.f.cp.per.evasao || 0;
    const escudo = typeof cpEscudoAtivo === 'function' && cpEscudoAtivo(F_.f);
    if (escudo) return { ref: c.at.ref, semEsq: true, base: null, txt: 'Escudo erguido (não esquiva)' };
    return {
      ref: c.at.ref,
      semEsq: !!c.lz.semEsq,
      base: c.at.des + ev + c.mod,
      txt: 'DES ' + c.at.des + ' + Evasão ' + ev + (c.mod ? ' − ferimento e lesões ' + -c.mod : '')
    };
  }
  const d = t.dados || {},
    pm = cpPnjMod(d);
  return {
    ref: +d.ref || 0,
    semEsq: !!cpCritMods({ crit: d.crit || [] }).semEsq,
    base: d.esq != null && d.esq !== '' ? +d.esq + pm : null,
    txt: 'Evasão do PNJ' + (pm ? ' − ferimento ' + -pm : '')
  };
}
/* PNJ gravemente ferido (metade dos PV) −2; mortalmente ferido −4 */
const cpPnjMod = d => {
  const hp = +d.hp,
    mx = +d.max,
    lz = cpCritMods({ crit: d.crit || [] }).todas;
  if (!mx || !Number.isFinite(hp)) return lz;
  return (hp < 1 ? -4 : hp <= Math.ceil(mx / 2) ? -2 : 0) + lz;
}; /* + lesões críticas guardadas no token (dados.crit) */
const cpAtqs = () => [...MO.m.values()].filter(o => o.tipo === 'cpa' && o.dados);
const cpDefs = id => [...MO.m.values()].filter(o => o.tipo === 'cpd' && o.dados && o.dados.a === id);
/* modal de ataque: o jogador escolhe a arma da ficha; o mestre ataca com o PNJ selecionado */
/* MP.cpFonte: token que o netrunner controla pela NET (torreta, drone); vale só para o ataque aberto pelo quadro da NET */
/* mestre: o PNJ selecionado; se a seleção foi para o alvo (um jogador), vale o PNJ da vez na iniciativa */
function cpAtqFonte() {
  const M = SES.souMestre,
    s = MP.sel && MP.toks.get(MP.sel),
    ctl = MP.cpFonte && MP.toks.get(MP.cpFonte);
  if (ctl) return ctl;
  if (M && s && !s.membro) return s;
  if (M) {
    const daVez = [...MP.toks.values()].find(t => !t.membro && typeof iniVezTok === 'function' && iniVezTok(t));
    if (daVez) return daVez;
  }
  return aoeMeuTok();
}
/* a janela de ataque e a rolagem do atacante ficam no módulo src/mod/cpr-ataque; a mesa de Cyberpunk já baixa ele ao abrir */
let cpAtaqueMod = null;
function cpAtaqueCarrega() {
  return moduloCpr('cpr-ataque').then(m => (cpAtaqueMod = m));
}
function cpAtqModalHTML(pre) {
  if (cpAtaqueMod) return cpAtaqueMod.cpAtqModalHTML(pre);
  cpAtaqueCarrega()
    .then(m => {
      if (document.querySelector('#cpatqcarrega')) modal(m.cpAtqModalHTML(pre));
    })
    .catch(() => {
      const aviso = $('#cpatqcarrega');
      if (aviso) aviso.textContent = 'Não deu para abrir o ataque. Confira a internet e tente de novo.';
    });
  return '<p id="cpatqcarrega" class="mute" style="padding:24px 0;text-align:center">Abrindo o ataque…</p>';
}
async function cpAtqVai() {
  const m = cpAtaqueMod || (await cpAtaqueCarrega());
  return m.cpAtqVai();
}
/* economia do turno: o primeiro ataque gasta a ação; com CDT 2 sobra um ataque na mesma ação */
function cpGastaAtq(src, cdt) {
  /* netrunner: atirar é Ação Carnal; não cabe no turno em que já usou Ações na NET */
  const meuT = typeof aoeMeuTok === 'function' && aoeMeuTok();
  if (meuT && src && src.id === meuT.id && typeof cpNetPodeCarnal === 'function' && !cpNetPodeCarnal()) return false;
  if (!ecoLig(src)) return true;
  const e = ecoDe(src);
  if ((+e.atq || 0) > 0) {
    ecoSet(src, { atq: +e.atq - 1 });
    return true;
  }
  if (ecoTemAc(e)) {
    ecoSet(src, { ac: (+e.ac || 0) + 1, atq: Math.max(0, cdt - 1) });
    return true;
  }
  if (SES.souMestre || !limOn()) {
    sesAvisoTxt('⚠ ' + mpInfo(src).nome + ' já usou a ação neste turno.');
    return true;
  }
  sesAvisoTxt('⏳ Você já usou a ação deste turno' + (cdt > 1 ? '' : ' (essa arma faz um ataque por ação)') + '.');
  return false;
}
function cpAtqMostra(o) {
  if (!o) return;
  const d = o.dados,
    R_ = d.res;
  show({
    label: 'Ataque em ' + d.an + (d.mira ? ' (' + (CP_MIRA_ROTULO[d.mira] || 'mirado') + ')' : d.cab ? ' (cabeça)' : ''),
    total: d.tot,
    det:
      d.det +
      (R_
        ? `<div class="cpres${R_.hit ? ' hit' : ''}"><span>${esc(R_.dtx)}</span><b>${R_.hit ? 'acertou!' : 'errou'}</b></div>` +
          (R_.hit && d.arma.efe ? `<div class="cpres esp"><span>${esc(d.arma.efe)}</span></div>` : '') +
          (R_.hit && d.cob
            ? `<small class="cpnota cpnl">🧱 Atrás de ${esc(d.cob.n)}: ` +
              (d.arma.dano
                ? 'só leva o dano se a explosão passar de ' + d.cob.hp + ' PV.'
                : 'a cobertura fica inteira; o mestre decide se o efeito passa por ela.') +
              `</small>`
            : '') +
          (R_.hit && d.arma.dano
            ? `<button class="btn sm pri cpresb" data-a="cpDanoMesa" data-v="${esc(o.id)}">💥 Rolar dano (${esc(d.arma.dano)})</button>`
            : '')
        : `<div class="cpres esp"><span>${esc(d.an)} vai ${d.cc ? 'rolar a Evasão' : 'decidir se esquiva'}. Espere a resposta.</span></div>`),
    mudo: true,
    fica: true
  });
}
/* defensor: o jogador escolhe; quem é dono de um PNJ rola na hora */
function cpDefPrompt(o) {
  const d = o.dados,
    t = MP.toks.get(d.alvo),
    D = t && cpDefDe(t);
  if (!D) return;
  if (!d.cc && (D.ref < 8 || D.semEsq)) {
    if (!dFeito().has('cpns-' + o.id)) {
      dFeitoAdd('cpns-' + o.id);
      cpDefGrava(o, false);
      show({
        label: '⚠ ' + d.de + ' atirou em você',
        total: 'DV ' + d.dv,
        det: esc(
          'Tiro de ' +
            d.arma.n +
            ' a ' +
            d.m +
            ' m contra o DV ' +
            d.dv +
            ' da distância. ' +
            (D.semEsq ? 'Sem a perna, você não pode esquivar.' : 'Esquivar de tiros exige REF 8 ou mais (o seu é ' + D.ref + ').')
        ),
        mudo: true,
        fica: true
      });
    }
    return;
  }
  if ($('#modalroot').innerHTML && !$('#cpdefm')) {
    if (!dFeito().has('cpesp-' + o.id)) {
      dFeitoAdd('cpesp-' + o.id);
      show({
        label: '⚠ ' + d.de + ' atacou você',
        total: 'Defender',
        det: 'Feche esta janela para escolher a defesa. Em ' + Math.round(CP_DEF_MS / 1000) + ' s o site rola por você.',
        mudo: true,
        fica: true
      });
    }
    return;
  }
  MP.cpDef = o.id;
  modal(
    `<div id="cpdefm"><h3>⚠ ${esc(d.de)} atacou ${esc(d.an)}</h3>
 <div class="cpdefh"><div class="cpdefa">` +
      (`<small>Ataque</small><b>${d.tot}</b></div><div class="cpdefi"><b>${esc(d.arma.n)}</b><span>${d.cc ? 'Corpo a corpo' : d.m + ' m'}` +
        `${d.cab ? ' · mirando na <b>cabeça</b>' : ''}</span>`) +
      `</div></div>
 ${
   d.cc
     ? `<p class="cpdeft">Corpo a corpo: role <b>${esc(D.txt)}</b> + 1d10. Empate é seu.</p><button class="btn pri cpdefb" data-a="cpDefRola"` +
       ` data-v="${esc(o.id)}" data-e="1" style="width:100%">🎲 Rolar Evasão (${D.base})</button>`
     : `<p class="cpdeft">Com REF 8 ou mais, você pode esquivar: <b>${esc(D.txt)}</b> + 1d10 no lugar do DV ${d.dv} do alcance. Empate é seu.</p>` +
       `<div class="cpdefo"><button class="btn pri cpdefb" data-a="cpDefRola" data-v="${esc(o.id)}" data-e="1">🎲 Esquivar (${D.base})</button>` +
       `<button class="btn cpdefb" data-a="cpDefRola" data-v="${esc(o.id)}" data-e="0">${d.desv ? 'Não esquivar' : 'Ficar com o DV ' + d.dv}</button>` +
       `</div>`
 }
` +
      ` <p class="cpdefz">Sem resposta em ${CP_DEF_MS / 1000} segundos, o site rola por você.</p></div>`
  );
}
async function cpDefGrava(o, esq, auto) {
  const d = o.dados,
    t = MP.toks.get(d.alvo),
    D = t && cpDefDe(t);
  let v, tx;
  /* corpo a corpo não tem DV: o defensor sempre rola; PNJ sem Evasão no painel rola só o d10 */
  if (d.cc || (esq && D && D.base != null) || (d.dv == null && !(auto && !D && t && t.membro))) {
    const sem = !D || D.base == null,
      b = sem ? 0 : D.base,
      r = cpRola(b);
    v = r.total;
    tx =
      (d.cc ? 'Evasão' : 'Esquiva') +
      ': ' +
      cpConta(r, [['base', b]])
        .replace(/<span hidden>[^<]*<\/span>/g, '')
        .replace(/<br>/g, ' · ')
        .replace(/<[^>]+>/g, '') +
      (sem ? (t && t.membro ? ' (ficha privada e sem resposta: só o d10)' : ' (sem Evasão no painel do token: só o d10)') : '');
  } else {
    v = d.dv == null ? 10 : d.dv;
    tx = 'Ficou com o DV ' + v;
  }
  await moSalva({ id: 'cpd-' + o.id + (auto ? '-x' : '-d'), tipo: 'cpd', dados: { a: o.id, v, tx, esq: !!esq, auto: !!auto, ts: Date.now() } });
}
/* o atacante resolve; o mestre também resolve pedidos antigos de quem saiu */
function cpCombProcessa() {
  if (!SES || !sesCpr(SES) || MO.off) return;
  cpNetMesaRepinta();
  cpAgarraVigia();
  const me = SBuser.id,
    M = SES.souMestre,
    fe = dFeito(),
    agora = Date.now();
  if (MP.cpDef && $('#cpdefm')) {
    const o = MO.m.get(MP.cpDef);
    if (!o || o.dados.res || cpDefs(o.id).length) {
      MP.cpDef = null;
      closeModal();
    }
  }
  cpAtqs().forEach(o => {
    const d = o.dados,
      t0 = MP.toks.get(d.alvo);
    /* tiro em quem tem REF abaixo de 8: o livro não deixa esquivar; avisa o jogador em vez de ficar em silêncio */
    if (d.res && !d.pede && !d.cc && t0 && t0.membro === me && !fe.has('cpav-' + o.id) && Date.now() - d.ts < 60000) {
      dFeitoAdd('cpav-' + o.id);
      const D = cpDefDe(t0);
      show({
        label: '⚠ ' + d.de + (d.modo === 'area' ? ' explodiu perto de você' : ' atirou em você'),
        total: d.res.hit ? 'acertou' : 'errou',
        det: esc(
          d.modo === 'area'
            ? d.arma.n +
                ': ' +
                (d.desv ? 'errou o alvo e caiu perto de você.' : d.tot + ' contra o DV ' + d.dv + ' da distância.') +
                (d.arma.efe ? ' ' + d.arma.efe : '') +
                (d.res.hit ? ' Esquivar exige REF 8 ou mais.' : '')
            : 'Tiro de ' +
                d.arma.n +
                ' a ' +
                d.m +
                ' m: ' +
                d.tot +
                ' contra o DV ' +
                d.dv +
                ' da distância. ' +
                (D && D.semEsq
                  ? 'Sem a perna, você não pode esquivar.'
                  : 'Esquivar de tiros exige REF 8 ou mais' + (D ? ' (o seu é ' + D.ref + ')' : '') + '; corpo a corpo você sempre rola Evasão.')
        ),
        mudo: true,
        fica: true
      });
    }
    if (d.res) return;
    const t = t0;
    const meu = t && (t.membro === me || (!t.membro && (M || t.dono === me)));
    const meu2 = meu && (t.membro || !t.dono || t.dono === me);
    if (meu2 && !cpDefs(o.id).length && !fe.has('cpdef-' + o.id)) {
      if (t.membro === me) {
        if (MP.cpDef && !$('#cpdefm')) MP.cpDef = null;
        if (!MP.cpDef) cpDefPrompt(o);
      } else {
        dFeitoAdd('cpdef-' + o.id);
        const D = cpDefDe(t);
        cpDefGrava(o, d.cc || (D && D.base != null && D.base + 5.5 > d.dv));
        return;
      }
    }
    if (d.u !== me && !(M && agora - d.ts > CP_DEF_MS * 3)) return;
    const R = cpDefs(o.id).sort((a, b) => a.dados.auto - b.dados.auto || a.dados.ts - b.dados.ts)[0];
    if (!t && !R) {
      if (!fe.has('cpres-' + o.id)) {
        dFeitoAdd('cpres-' + o.id);
        moSalva({ ...o, dados: { ...d, res: { hit: false, def: 0, dtx: 'o alvo saiu do mapa' } } });
      }
      return;
    }
    if (!R) {
      if (agora - d.ts > CP_DEF_MS && t && !fe.has('cpto-' + o.id)) {
        dFeitoAdd('cpto-' + o.id);
        const D = cpDefDe(t);
        cpDefGrava(o, d.cc || (D && D.base != null && D.base + 5.5 > d.dv), true);
      }
      return;
    }
    const o2 = MO.m.get(o.id);
    if (!o2 || o2.dados.res || dFeito().has('cpres-' + o.id)) return;
    dFeitoAdd('cpres-' + o.id);
    const hit = d.tot > R.dados.v;
    moSalva({ ...o, dados: { ...d, res: { hit, def: R.dados.v, dtx: R.dados.tx + (R.dados.auto ? ' (rolado pelo site)' : '') } } }).then(() => {
      if (d.u !== me) return;
      const o3 = MO.m.get(o.id);
      if (!o3 || o3.dados.dn) return;
      const G = d.g && hit && cpAtqs().find(x => x.dados.g === d.g && x.dados.dn);
      if (G) {
        moSalva({ ...o3, dados: { ...o3.dados, dn: G.dados.dn, dnc: !!G.dados.dnc } });
        cpDanoGrupo(d, G.dados.dn, !!G.dados.dnc);
        sesAvisoTxt('💥 ' + d.an + ' não esquivou: leva o mesmo dano (' + G.dados.dn + ').');
      } else cpAtqMostra(MO.m.get(o.id));
    });
    sesPublica({
      label: 'Defesa · ' + d.an,
      total: R.dados.v,
      det: esc(R.dados.tx) + ' → ' + (hit ? '<b>' + esc(d.de) + ' acertou</b>' : '<b>esquivou</b>'),
      mudo: false
    });
  });
  /* pedidos velhos somem */
  const velhos = cpAtqs()
    .filter(o => agora - o.dados.ts > 15 * 60000 && (o.dono === me || M))
    .map(o => o.id);
  if (velhos.length) moApaga([...velhos, ...[...MO.m.values()].filter(x => x.tipo === 'cpd' && velhos.includes(x.dados.a)).map(x => x.id)]);
}
/* golpes do agarramento (070): Estrangular de mais de 1 PV para menos de 0 deixa com 1 PV e desmaiado; 3 rodadas seguidas
   estrangulando desmaia de qualquer jeito; Derrubar deixa caído e acaba o agarramento */
function cpAgarraNoDano(q, pvAntes, pvDepois) {
  if (!q.direto) return { pv: pvDepois, txt: '' };
  let pv = pvDepois,
    txt = ' · direto nos PV (sem armadura)';
  if (q.estrangula && pvAntes > 1 && pvDepois < 0) {
    pv = 1;
    txt += ' · estrangulado: fica com 1 PV e desmaia';
  } else if (q.desmaia) txt += ' · 3 rodadas estrangulado: desmaia';
  if (q.derruba) txt += ' · derrubado: caído, sem Movimento até levantar (gasta a Ação)';
  return { pv, txt };
}
/* tiro mirado na mão ou na perna (livro p. 169): basta 1 de dano passar da armadura do corpo.
   Mão: o alvo larga o que segura. Perna: Perna Quebrada (com os +5 de toda lesão crítica), se ainda há perna inteira. */
const CP_MIRA_ROTULO = { cabeca: 'cabeça', mao: 'item na mão', perna: 'perna' };
function cpMiraEfeito(q, passou, lesoesJaTem) {
  if (!q.mira || passou < 1) return { lesao: '', txt: '' };
  if (q.mira === 'mao') return { lesao: '', txt: ' · ✋ largou o item da mão (cai no chão à frente)' };
  if (q.mira !== 'perna') return { lesao: '', txt: '' };
  const pernasRuins = lesoesJaTem.filter(n => n === 'Perna Quebrada' || n === 'Perna Desmembrada').length;
  if (pernasRuins >= 2) return { lesao: '', txt: ' · as duas pernas já estão quebradas' };
  return { lesao: 'Perna Quebrada', txt: ' · tiro na perna: Perna Quebrada (+5)' };
}
/* armadura de Cyberpunk: tira o PB (metade contra arma branca), gasta 1 se passou, dobra na cabeça */
function cpPassa(pb, v, q) {
  const ef = q.meio ? Math.ceil(pb / 2) : pb;
  let pass = Math.max(0, v - ef);
  const abl = pass > 0 && pb > 0 && !q.bor ? (q.ap ? 2 : 1) : 0;
  if (q.loc === 'cabeca') pass *= 2;
  return {
    pass,
    abl,
    txt: v + ' contra PB ' + ef + (q.meio ? ' (metade)' : '') + (q.loc === 'cabeca' ? ', cabeça ×2' : '') + (abl ? '; a armadura perde ' + abl : '')
  };
}
function cpCritSorteia(L, tem) {
  const T = CPR.CRIT[L];
  let i,
    n = 0;
  do {
    i = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6);
    n++;
  } while (tem.has(T[i][0]) && n < 50);
  return [i, T[i]];
}
/* dano de ataque numa ficha de Cyberpunk (no app do dono) */
function cpDanoAtqFicha(t, f, v, de, q) {
  /* escudo erguido: leva o ataque inteiro (021) */
  {
    const esc_ = typeof cpEscudoLevaDano === 'function' ? cpEscudoLevaDano(f, v) : '';
    if (esc_) {
      save(f);
      if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
      show({ label: '🛡 Escudo' + (de ? ' · de ' + de : ''), total: '−' + v, det: esc(f.nome + ': ' + esc_ + '.') });
      sesPublica({ label: mpInfo(t).nome + ' bloqueou com o escudo', total: v, det: esc(esc_), mudo: false });
      return;
    }
  }
  const x = f.cp,
    L = q.loc === 'cabeca' ? 'cabeca' : 'corpo',
    a = x.armad[L],
    pb = a && a.k && !q.direto ? +a.pbAt || 0 : 0,
    P = cpPassa(pb, v, q),
    a0 = +f.pv.atual || 0,
    mortal = cpCalc(f).ferido === 'mortal';
  if (P.abl && a && a.k) a.pbAt = Math.max(0, pb - P.abl);
  let tot = P.pass,
    cr = '',
    dfl = '';
  {
    const n = x.papel === 'solo' ? +(x.sol || {}).defl || 0 : 0,
      rd = cpRodada();
    if (n && tot > 0 && (!rd || x.deflR !== rd)) {
      const m = Math.min(n, tot);
      tot -= m;
      dfl = ' · Deflexão de Dano −' + m;
      if (rd) x.deflR = rd;
    }
  }
  if (!q.bor && !q.direto && (q.cr || (mortal && P.pass > 0))) {
    const lesao = z =>
      x.crit.push({ n: z[0], tx: (L === 'cabeca' ? 'Cabeça: ' : 'Corpo: ') + z[1] + ' Reparo rápido: ' + z[2] + '. Tratamento: ' + z[3] + '.' });
    const [i, z] = cpCritSorteia(L, new Set(x.crit.map(y => y.n)));
    lesao(z);
    tot += 5;
    cr = ' · lesão crítica: ' + z[0] + ' (+5)';
    if (q.expm && z[0] === 'Objeto Estranho') {
      const [, z2] = cpCritSorteia(L, new Set(x.crit.map(y => y.n)));
      lesao(z2);
      cr += ' e ' + z2[0] + ' (munição expansiva)';
    }
  }
  {
    const m = cpMiraEfeito(
      q,
      P.pass,
      x.crit.map(y => y.n)
    );
    if (m.lesao) {
      const z = CPR.CRIT.corpo.find(y => y[0] === m.lesao);
      x.crit.push({ n: z[0], tx: 'Corpo: ' + z[1] + ' Reparo rápido: ' + z[2] + '. Tratamento: ' + z[3] + '.' });
      tot += 5;
    }
    cr += m.txt;
  }
  f.pv.atual = q.bor && a0 >= 1 ? Math.max(1, a0 - tot) : a0 - tot;
  {
    const g = cpAgarraNoDano(q, a0, f.pv.atual);
    f.pv.atual = g.pv;
    cr += g.txt;
  }
  if (q.inc && tot > 0 && !(x.efx || []).some(e => e.fogo)) {
    x.efx = [...(x.efx || []), { n: 'Fogo', fogo: true, k: '' }];
    cr += ' · 🔥 pegando fogo: 2 por turno até gastar uma Ação para apagar';
  }
  if (q.bor) cr += ' · munição de borracha: sem lesão e sem gastar armadura';
  save(f);
  const m = sesMembros.find(y => y.user_id === SBuser.id);
  if (m) m.ficha = clone(f);
  if ((view === 'ficha' || FR.ab) && F() && F().id === f.id) renderFicha();
  mpToksRender();
  const tx = '−' + tot,
    c = cpCalc(f);
  mpFloat(t.id, tx, '#ef4444');
  mpSend('fx', { tok: t.id, txt: tx, cor: '#ef4444' });
  rsReg({ tok: t.id, v: tot, cura: false, s: CB.fonte, ko: a0 > 0 && f.pv.atual <= 0, oid: CB.ref || null });
  const fer = c.ferido === 'mortal' ? ' · 💀 Mortalmente ferido' : c.ferido === 'grave' ? ' · Gravemente ferido (−2)' : '';
  show({
    label: 'Dano recebido' + (de ? ' · de ' + de : ''),
    total: tx,
    det: esc(f.nome + ': ' + P.txt + dfl + cr + ' · ' + f.pv.atual + '/' + c.pv + ' PV' + fer)
  });
  sesPublica({ label: mpInfo(t).nome + ' levou dano', total: tot, det: esc(P.txt + dfl + cr + fer), mudo: false });
}
/* dano de ataque num PNJ (no app do mestre ou do dono): o PB fica em dados.ca */
function cpDanoAtqTok(t, v, de, q) {
  if (cpCobEh(t)) return cpCobDano(t, v, de, q);
  const d = t.dados || {},
    cb = q.loc === 'cabeca',
    semCab = cb && (d.cab == null || d.cab === ''),
    kc = cb ? 'cab' : 'ca',
    pb = semCab || q.direto ? 0 : +d[kc] || 0,
    P = cpPassa(pb, v, q),
    hp0 = +d.hp || 0;
  let tot = P.pass,
    cr = '';
  const mortal = +d.max && hp0 < 1;
  let crit = Array.isArray(d.crit) ? d.crit : null;
  if (!q.bor && !q.direto && (q.cr || (mortal && P.pass > 0))) {
    const [i, z] = cpCritSorteia(q.loc === 'cabeca' ? 'cabeca' : 'corpo', new Set((d.crit || []).map(x => x.n)));
    tot += 5;
    cr = ' · lesão crítica: ' + z[0] + ' (+5)';
    crit = [...(d.crit || []), { n: z[0] }];
  }
  if (q.expm && crit && /lesão crítica: Objeto Estranho/.test(cr)) {
    const [, z2] = cpCritSorteia(q.loc === 'cabeca' ? 'cabeca' : 'corpo', new Set(crit.map(x => x.n)));
    crit = [...crit, { n: z2[0] }];
    cr += ' e ' + z2[0] + ' (munição expansiva)';
  }
  {
    const m = cpMiraEfeito(
      q,
      P.pass,
      (crit || d.crit || []).map(x => x.n)
    );
    if (m.lesao) {
      crit = [...(crit || d.crit || []), { n: m.lesao }];
      tot += 5;
    }
    cr += m.txt;
  }
  if (q.bor) cr += ' · munição de borracha: sem lesão e sem gastar armadura';
  if (q.inc && tot > 0) cr += ' · 🔥 pegando fogo: 2 de dano no fim de cada turno até gastar uma Ação para apagar';
  const g = cpAgarraNoDano(q, hp0, q.bor && hp0 >= 1 ? Math.max(1, hp0 - tot) : hp0 - tot);
  cr += g.txt;
  const hp = g.pv,
    cond = [...(d.cond || [])];
  mpDadosSalva(t, { hp, ...(crit ? { crit } : {}), ...(semCab ? {} : { [kc]: P.abl ? Math.max(0, pb - P.abl) : d[kc] }), cond });
  const tx = '−' + tot;
  mpFloat(t.id, tx, '#ef4444');
  mpSend('fx', { tok: t.id, txt: tx, cor: '#ef4444' });
  rsReg({ tok: t.id, v: tot, cura: false, s: CB.fonte, ko: hp0 > 0 && hp <= 0 });
  const st = +d.max ? (hp < 1 ? ' · 💀 Mortalmente ferido' : hp <= Math.ceil(+d.max / 2) ? ' · Gravemente ferido' : '') : '';
  sesAvisoTxt(mpInfo(t).nome + ': ' + tx + ' PV (' + P.txt + cr + ')' + st);
  sesPublica({ label: mpInfo(t).nome + ' levou dano', total: tot, det: esc(P.txt + cr + st), mudo: false });
}
/* rola o dano de um ataque que acertou */
/* lê o dano da arma: 3d6, d6, 3d6+1, 3d6+1d6, 4d6x2 */
function cpDanoLe(tx) {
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
function cpDanoRolaTx(P) {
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
  const o = MO.m.get(id);
  if (!o || !o.dados.res || !o.dados.res.hit || o.dados.dn) return;
  const d = o.dados,
    P = cpDanoLe(d.arma.dano);
  if (!P) {
    sesAvisoTxt('Escreva o dano da arma como 3d6 (ou 3d6+1, 4d6x2).');
    return;
  }
  if (d.arma.amax) P.x = Math.max(1, Math.min(d.arma.amax, d.tot - d.res.def));
  const R_ = cpDanoRolaTx(P),
    cr = R_.cr;
  let v = R_.v;
  {
    const st = MP.toks.get(d.src),
      f = st && st.membro === SBuser.id ? minhaFicha() : null,
      fr = f && ehCpr(f) && f.cp.papel === 'solo' ? +(f.cp.sol || {}).fraco || 0 : 0,
      rd = cpRodada();
    if (fr && (!rd || f.cp.fracoR !== rd)) {
      v += fr;
      R_.tx += ' + Ponto Fraco ' + fr + ' = <b>' + v + '</b>';
      if (rd) {
        f.cp.fracoR = rd;
        save(f);
      }
    }
  }
  /* explosivo e cápsula expansiva: um dano só para todos os atingidos do grupo */
  if (d.g) {
    const G = cpAtqs().filter(x => x.dados.g === d.g && x.dados.res && x.dados.res.hit && !x.dados.dn && x.id !== o.id);
    for (const x of G) {
      moSalva({ ...x, dados: { ...x.dados, dn: v, dnc: cr } });
      cpDanoGrupo(x.dados, v, cr);
    }
    if (G.length) sesAvisoTxt('💥 O mesmo dano (' + v + ') vai em ' + [d.an, ...G.map(x => x.dados.an)].join(', ') + '.');
  }
  moSalva({ ...o, dados: { ...d, dn: v, dnc: cr } });
  show({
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
      cp: { loc: d.cab ? 'cabeca' : 'corpo', meio: !!d.arma.meio, cr, mira: d.mira || '', ...cpMunFlags(d.arma) }
    });
}
/* o que a munição (ou a granada incendiária) muda no dano: anti-blindagem, borracha, fogo, expansiva */
function cpMunFlags(a) {
  a = a || {};
  return { ...(a.ap ? { ap: 1 } : {}), ...(a.bor ? { bor: 1 } : {}), ...(a.inc || a.gk === 'inc' ? { inc: 1 } : {}), ...(a.expm ? { expm: 1 } : {}) };
}
/* dano de explosivo: quem está atrás de cobertura só leva se a explosão destruir a cobertura */
function cpDanoGrupo(d, v, cr) {
  if (d.cob && v < d.cob.hp) {
    sesAvisoTxt('🧱 ' + d.an + ' ficou protegido por ' + d.cob.n + ': a explosão (' + v + ') não destruiu a cobertura (' + d.cob.hp + ' PV).');
    return;
  }
  danoAplica(d.alvo, v, '', d.de, false, true, false, { cp: { loc: 'corpo', meio: false, cr, ...cpMunFlags(d.arma) } });
}
/* Resistência à Morte no começo do turno, com a penalidade que sobe a cada teste */
const cpRodada = () => {
  const I = SES && iniLigada() && iniObj();
  return I && I.dados && I.dados.on ? 'r' + (I.dados.r || 0) : '';
};
/* inimigos prontos do livro (bloco cpr_inimigos.js) */
const cpIniDe = k => (window.CPR_INI || []).find(x => x.k === k);
function cpIniResumo(k) {
  const x = cpIniDe(k);
  if (!x) return '';
  return (
    `<b>${esc(x.n)}</b>: PV ${x.pv} · PB ${x.pb.cab}/${x.pb.corpo} · REF ${x.at.ref} · Evasão ${x.esq}${x.briga ? ` · Briga ${x.briga}` : ''} ·` +
    ` MOV ${x.at.mov}${x.armas.length ? ' · ' + x.armas.map(w => esc(w.n)).join(', ') : ''}${x.nota ? `<br>${esc(x.nota)}` : ''}`
  );
}
function cpIniDados() {
  if (!SES || !sesCpr(SES) || !MP.tkIni) return {};
  const x = cpIniDe(MP.tkIni);
  if (!x) return {};
  return {
    cab: x.pb.cab,
    esq: x.esq,
    mov: x.at.mov,
    ini: x.k,
    ...(x.at.tco != null ? { tco: x.at.tco } : {}),
    ...(x.aut ? { aut: x.aut } : {}),
    armas: x.armas.map(w => ({ ...w }))
  };
}
function cpMorteVez() {
  const f = minhaFicha();
  if (!f || !ehCpr(f) || cpCalc(f).ferido !== 'mortal' || f.cp.morto) return;
  show({
    label: 'Sua vez · Mortalmente ferido',
    total: '💀',
    det: `Role a Resistência à Morte antes de agir.<br><button class="btn sm pri" data-a="cpMorte" style="margin-top:8px">💀 Rolar Resistência à Morte</button>`,
    fica: true
  });
}
/* fontes (livros): o conteúdo do Edgerunners Mission Kit só aparece em fichas que usam essa fonte */
const cpFok = (fontes, k) => {
  const s = (CPR.SRC || {})[k];
  return !s || (fontes || ['core']).includes(s);
};
const cpTemKit = f => !!(f && f.cp && f.cp.fontes.includes('cemk'));
const CP_KIT_TAG = '<span class="cpemk" title="Edgerunners Mission Kit">EMK</span>';
function cpSet(f, path, v) {
  const L = path.split('.');
  let o = f.cp;
  if (L[0] === 'nome') {
    f.nome = cpS(v);
    return;
  }
  if (L[0] === 'pvd') return;
  for (let i = 0; i < L.length - 1; i++) {
    o = o[L[i]];
    if (o == null || typeof o !== 'object') return;
  }
  const k = L[L.length - 1];
  o[k] =
    typeof o[k] === 'number' || /^(at|per)$/.test(L[0]) || /\.(nv|mun|cap|cdt|hum|custo|pbAt)$/.test(path) || ['eb', 'rep', 'pm', 'humOutro'].includes(path)
      ? +v || 0
      : v;
  if (L[0] === 'armad' && k === 'k') {
    const d = cpArmadDe(v);
    o.n = d ? d[1] : '';
    o.pb = d ? d[2] : 0;
    o.pbAt = o.pb;
  }
}
function cpSalva(f) {
  cpNorm(f);
  save(f);
  renderFicha();
}
document.addEventListener('change', e => {
  const ca = e.target.closest && e.target.closest(':is(#v-ficha,#fichaRapB) select[data-cyadd]');
  if (ca && !RO) {
    const f = F(),
      s = CP_SLOTS.find(z => z[0] === ca.dataset.cyadd),
      c = ca.value === '@' ? null : cpCyberDe(ca.value);
    if (!s || !ca.value) return;
    f.cp.cyber.push(c ? { ...cpCyberItem(c), parte: s[2], lado: s[3] } : { n: '', parte: s[2], lado: s[3], hum: 0, custo: 0, nt: '' });
    CPY.add = '';
    CPY.ab = c ? -1 : f.cp.cyber.length - 1;
    cpSalva(f);
    return;
  }
  const nr = e.target.closest && e.target.closest('#v-nova input[data-a=cwNeuro]');
  if (nr && cw) {
    cw.neuro = nr.checked;
    cpWzRender();
    return;
  }
  const dg = e.target.closest && e.target.closest(':is(#v-ficha,#fichaRapB) input[data-a=cpDroga]');
  if (dg) {
    act.cpDroga(dg);
    return;
  }
  const el = e.target.closest && e.target.closest(':is(#v-ficha,#fichaRapB) [data-cp]');
  if (!el || RO) return;
  const f = F();
  if (!ehCpr(f)) return;
  if (el.dataset.cp === 'pvd') return;
  const y = scrollY;
  cpSet(f, el.dataset.cp, el.value);
  cpNorm(f);
  save(f);
  cpRedesenhaDepois(y);
});
/* depois de mudar um campo da ficha: grava na hora e redesenha só quando o clique que tirou o foco termina (senão o botão tocado
   some no meio do clique e é preciso tocar de novo); o foco volta para o campo em que a pessoa estiver (Tab segue funcionando) */
let cpApertadoDesde = 0,
  cpRedesenhoT = 0;
addEventListener('pointerdown', () => (cpApertadoDesde = Date.now()), true);
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => setTimeout(() => (cpApertadoDesde = 0), 0), true));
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
function cpRedesenhaDepois(y) {
  clearTimeout(cpRedesenhoT);
  const vai = () => {
    if (cpApertadoDesde && Date.now() - cpApertadoDesde < 1500) {
      cpRedesenhoT = setTimeout(vai, 80);
      return;
    }
    cpRedesenhoT = setTimeout(() => {
      const foco = document.activeElement,
        k = foco && foco.dataset && foco.dataset.cp;
      renderFicha();
      scrollTo(0, y);
      if (k) {
        const n = document.querySelector(`:is(#v-ficha,#fichaRapB) [data-cp="${CSS.escape(k)}"]`);
        if (n) n.focus();
      }
    }, 0);
  };
  vai();
}
Object.assign(act, {
  cpVolta() {
    go('inicio');
  },
  cpFonte(b) {
    if (RO) return;
    const f = F(),
      k = b.dataset.v;
    if (k === 'core' || !CPR.FONTES[k]) return;
    const s = new Set(f.cp.fontes);
    s.has(k) ? s.delete(k) : s.add(k);
    f.cp.fontes = [...s];
    cpSalva(f);
  },
  cpQh(b) {
    const f = F(),
      c = cpCalc(f),
      q = CPR.QUICKHACKS[+b.dataset.i];
    if (!q) return;
    const iv = f.cp.papel === 'netrunner' ? f.cp.hab : 0;
    cpMostra(q[0] + ' (DV' + q[1] + ')', iv, c.mod, [['Interface', iv]]);
  },
  cpHumAj(b) {
    if (RO) return;
    const f = F(),
      v = Math.round(Math.abs(+($('#cpHumV') || {}).value || 0)),
      m = (($('#cpHumM') || {}).value || '').trim(),
      ganho = b.dataset.g === '1';
    if (!v) {
      show({ label: 'Humanidade', total: '✋', det: 'Escreva quantos pontos antes de confirmar.' });
      return;
    }
    const antes = cpCalc(f).hum;
    f.cp.humOutro = (+f.cp.humOutro || 0) + (ganho ? -v : v);
    cpSalva(f);
    show({
      label: (ganho ? 'Ganho' : 'Perda') + ' de Humanidade',
      total: (ganho ? '+' : '−') + v,
      det: esc((m ? m + ' · ' : '') + 'Humanidade ' + antes + ' → ' + cpCalc(F()).hum)
    });
  },
  cpCyAbre(b) {
    const i = +b.dataset.i;
    CPY.ab = CPY.ab === i ? -1 : i;
    CPY.add = '';
    renderFicha();
  },
  cpCyNovo(b) {
    const k = b.dataset.slot;
    CPY.add = CPY.add === k ? '' : k;
    CPY.ab = -1;
    renderFicha();
    const s = $(':is(#v-ficha,#fichaRapB) select[data-cyadd]');
    if (s) s.focus();
  },
  cpCyBase(b) {
    if (RO) return;
    const f = F(),
      s = CP_SLOTS.find(z => z[0] === b.dataset.slot);
    if (!s || !s[4]) return;
    const i = f.cp.cyber.findIndex(y => cpSlotDe(y) === s[0] && cpEhBase(s, y));
    if (i >= 0) f.cp.cyber.splice(i, 1);
    else {
      const c = cpCyberDe(s[4]);
      if (c) f.cp.cyber.unshift({ ...cpCyberItem(c), parte: s[2], lado: s[3] });
    }
    CPY.ab = -1;
    cpSalva(f);
  },
  cpatq() {
    MP.cpFonte = null;
    if (SES && cbPode(() => act.cpatq())) modal(cpAtqModalHTML());
  },
  cpAtqVai(b) {
    if (b) b.disabled = true;
    Promise.resolve(cpAtqVai()).then(ok => {
      if (!ok && b) b.disabled = false;
    });
  },
  cpDanoMesa(b) {
    cpDanoMesa(b.dataset.v);
  },
  cpDefRola(b) {
    const o = MO.m.get(b.dataset.v);
    MP.cpDef = null;
    closeModal();
    if (o && !cpDefs(o.id).length) cpDefGrava(o, b.dataset.e === '1');
  },
  cpHumZera() {
    if (RO) return;
    const f = F();
    f.cp.humOutro = 0;
    cpSalva(f);
  },
  cpHumInc(b) {
    if (RO) return;
    const f = F(),
      dado = b.dataset.d,
      ganho = b.dataset.g === '1',
      n = +dado[0];
    let t = 0;
    for (let i = 0; i < n; i++) t += 1 + Math.floor(Math.random() * 6);
    f.cp.humOutro = (+f.cp.humOutro || 0) + (ganho ? -t : t);
    cpSalva(f);
    show({
      label: (ganho ? 'Ganho' : 'Perda') + ' de Humanidade',
      total: (ganho ? '+' : '−') + t,
      det: esc(dado + ' rolou ' + t + ' · Humanidade agora ' + cpCalc(F()).hum)
    });
  },
  cpPmTira() {
    if (RO) return;
    const f = F(),
      v = Math.abs(Math.round(+($('#cpPmV') || {}).value || 0)),
      m = (($('#cpPmM') || {}).value || '').trim();
    if (!v) return;
    const t = Math.min(v, f.cp.pm);
    if (!t) {
      sesAvisoTxt('Não há PM para tirar.');
      return;
    }
    f.cp.pm -= t;
    f.cp.pmLog.push({ d: cpHoje(), v: -t, m: m || 'PM tirados' });
    cpSalva(f);
  },
  cpPmGanha() {
    if (RO) return;
    const f = F(),
      v = Math.abs(Math.round(+($('#cpPmV') || {}).value || 0)),
      m = (($('#cpPmM') || {}).value || '').trim();
    if (!v) return;
    f.cp.pm = Math.max(0, f.cp.pm + v);
    f.cp.pmLog.push({ d: cpHoje(), v, m: m || 'PM ganhos' });
    cpSalva(f);
  },
  cpDesc() {
    CPB.desc = !CPB.desc;
    renderFicha();
  },
  cpSol(b) {
    if (RO) return;
    const f = F(),
      s = f.cp.sol,
      k = b.dataset.k;
    if (k === '@zero') {
      CP_SOL.forEach(o => (s[o[0]] = 0));
      cpSalva(f);
      return;
    }
    const o = CP_SOL.find(z => z[0] === k);
    if (!o) return;
    const v = (s[k] || 0) + +b.dataset.v;
    if (v < 0 || v > o[3]) return;
    if (+b.dataset.v > 0 && cpSolGasto(s) + o[2] > f.cp.hab) {
      show({ label: 'Consciência de Combate', total: '✋', det: 'Sem pontos livres: você tem ' + f.cp.hab + '.' });
      return;
    }
    s[k] = v;
    cpSalva(f);
  },
  cpEsp(b) {
    if (RO) return;
    const f = F(),
      e = f.cp.esp,
      k = b.dataset.k,
      d = +b.dataset.v,
      v = (e[k] || 0) + d,
      t = CP_ESP.reduce((s, o) => s + (e[o[0]] || 0), 0);
    if (v < 0 || v > f.cp.hab || (d > 0 && t >= f.cp.hab * 2)) return;
    e[k] = v;
    cpSalva(f);
  },
  cpMed(b) {
    if (RO) return;
    const f = F(),
      m = f.cp.med,
      k = b.dataset.k,
      d = +b.dataset.v,
      v = m[k] + d,
      mx = k === 'cir' ? 5 : 5;
    if (v < 0 || v > mx || (d > 0 && m.cir + m.farm + m.crio >= f.cp.hab)) return;
    m[k] = v;
    if (k === 'farm') m.drogas = m.drogas.slice(0, v);
    cpSalva(f);
  },
  cpDroga(b) {
    if (RO) return;
    const f = F(),
      m = f.cp.med,
      k = b.dataset.k,
      i = m.drogas.indexOf(k);
    if (i >= 0) m.drogas.splice(i, 1);
    else if (m.drogas.length < m.farm) m.drogas.push(k);
    cpSalva(f);
  },
  cpRolaX(b) {
    const f = F(),
      c = cpCalc(f),
      v = +b.dataset.v || 0,
      sem = b.dataset.semat;
    cpMostra(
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
    const f = F(),
      c = cpCalc(f),
      d = 1 + Math.floor(Math.random() * 10),
      b = cpIniBonus(f),
      s = f.cp.papel === 'solo' ? f.cp.sol.ini || 0 : 0,
      T = [['REF', c.at.ref], ...(b ? [['Kerenzikov', b]] : []), ...(s ? [['Reação de Iniciativa', s]] : [])];
    show({
      label: 'Iniciativa',
      total: c.at.ref + b + s + d,
      det: cpConta({ d: [d], total: c.at.ref + b + s + d }, T) + '<br><small class="cpnota">Na iniciativa o d10 não explode nem implode.</small>'
    });
  },
  cpDanoBriga() {
    const f = F();
    cpDanoRola({ n: 'Briga', dano: cpBrigaDano(f) });
  },
  cpRecebe() {
    if (RO) return;
    const valor = Math.max(0, +($('#cpDanoV') || {}).value || 0);
    if (!valor) return;
    cpAplicaDano(F(), valor, ($('#cpDanoL') || {}).value || 'corpo', !!($('#cpDanoB') || {}).checked);
  },
  cpCura() {
    if (RO) return;
    const f = F(),
      v = Math.max(0, +($('#cpDanoV') || {}).value || 0);
    if (!v) return;
    f.pv.atual = Math.min(cpCalc(f).pv, (+f.pv.atual || 0) + v);
    cpSalva(f);
  },
  cpCritRola(b) {
    if (RO) return;
    const f = F(),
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
    cpSalva(f);
    show({ label: 'Lesão crítica: ' + z[0], total: i + 2, det: esc('2d6 · ' + z[1] + ' · +5 de dano direto nos PV') });
  },
  cpEditaAt() {
    cpEditandoAtributos = !cpEditandoAtributos;
    renderFicha();
  },
  cpAba(b) {
    if (CP_ABAS.some(a => a[0] === b.dataset.v)) {
      cpTab = b.dataset.v;
      renderFicha();
    }
  },
  cpRola(b) {
    if (b.dataset.atq && SES && sesCpr(SES) && MP.alvos && MP.alvos.size && minhaFicha() && minhaFicha().id === F().id) {
      modal(cpAtqModalHTML({ i: b.dataset.i }));
      return;
    }
    const f = F(),
      c = cpCalc(f),
      k = b.dataset.k;
    if (k === '@hab') {
      const P = CPR.PAPEIS[f.cp.papel];
      cpMostra(P.hab, f.cp.hab, c.mod, [[P.hab, f.cp.hab]]);
      return;
    }
    if (k[0] === '@') {
      const a = k.slice(1),
        A = CPR.AT.find(x => x[0] === a);
      cpMostra(A[2], c.at[a], c.mod, [[A[1], c.at[a]]]);
      return;
    }
    if (k[0] === '#') {
      const e = f.cp.perE[+k.slice(1)],
        p = cpPerDe(e.k);
      cpMostra(p[1] + (e.d ? ' (' + e.d + ')' : ''), c.at[p[3]] + e.nv, c.mod, [
        [p[3].toUpperCase(), c.at[p[3]]],
        ['nível', e.nv]
      ]);
      return;
    }
    const p = cpPerDe(k);
    if (!p) return;
    const nv = +f.cp.per[k] || 0,
      so = f.cp.papel === 'solo' ? f.cp.sol : {},
      ex = [];
    if (k === 'percepcao' && so.amea) ex.push(['Detecção de Ameaça', so.amea]);
    if (b.dataset.atq && so.prec) ex.push(['Ataque de Precisão', so.prec]);
    if (typeof cpPericiaExtras === 'function') ex.push(...cpPericiaExtras(f, k));
    cpMostra(b.dataset.atq ? 'Ataque: ' + (b.dataset.nome || p[1]) : p[1], c.at[p[3]] + nv + ex.reduce((s, e) => s + e[1], 0), c.mod, [
      [p[3].toUpperCase(), c.at[p[3]]],
      ['nível', nv],
      ...ex
    ]);
  },
  cpDano(b) {
    const a = F().cp.armas[+b.dataset.i];
    if (!a) return;
    cpDanoRola(a);
  },
  cpTiro(b) {
    const f = F(),
      a = f.cp.armas[+b.dataset.i];
    if (!a || a.mun <= 0) return;
    a.mun--;
    cpSalva(f);
  },
  cpRecarga(b) {
    const f = F(),
      a = f.cp.armas[+b.dataset.i];
    if (!a) return;
    a.mun = a.cap;
    cpSalva(f);
  },
  cpAbl(b) {
    const f = F(),
      a = f.cp.armad[b.dataset.k];
    if (!a || a.pbAt <= 0) return;
    a.pbAt--;
    cpSalva(f);
  },
  cpConserta(b) {
    const f = F(),
      a = f.cp.armad[b.dataset.k];
    if (!a) return;
    a.pbAt = a.pb;
    cpSalva(f);
  },
  cpPv(b) {
    const f = F(),
      c = cpCalc(f);
    let v = b.dataset.v;
    if (v === 'estab') {
      f.pv.atual = Math.max(1, +f.pv.atual || 0);
      cpSalva(f);
      return;
    }
    if (v === 'campo') {
      const i = document.querySelector('[data-cp=pvd]');
      v = i ? +i.value || 0 : 0;
    }
    f.pv.atual = Math.max(-99, Math.min(c.pv, (+f.pv.atual || 0) + (+v || 0)));
    cpSalva(f);
  },
  cpMorte() {
    if (RO && view === 'ficha') return;
    const f = (view !== 'ficha' && SES && minhaFicha()) || F();
    if (!f || !ehCpr(f)) return;
    if (f.cp.morto) {
      show({ label: 'Resistência à Morte', total: '💀', det: 'O personagem já morreu.' });
      return;
    }
    const I = SES && iniLigada() && iniObj(),
      vz = I && I.dados && I.dados.on ? (I.dados.r || 0) + '|' + (I.dados.vez || '') : '';
    if (vz && f.cp.morteVez === vz) {
      show({ label: 'Resistência à Morte', total: '⏳', det: 'Você já rolou neste turno. O próximo teste é no começo do seu próximo turno.' });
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
    save(f);
    if (SES) {
      const m = sesMembros.find(y => y.user_id === SBuser.id);
      if (m && m.ficha_id === f.id) m.ficha = clone(f);
      mpToksRender();
    }
    if (view === 'ficha') renderFicha();
    show({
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
    const f = F();
    f.cp.sorUsada = b.dataset.v === '0' ? 0 : Math.min(f.cp.at.sor, f.cp.sorUsada + 1);
    cpSalva(f);
  },
  cpPM(b) {
    const f = F(),
      x = f.cp,
      k = b.dataset.k;
    if (k === '@hab') {
      const cu = cpCustoHab(x.hab + 1);
      if (x.pm < cu || x.hab >= 10) return;
      x.pm -= cu;
      x.hab++;
      x.pmLog.push({ d: cpHoje(), v: -cu, m: (CPR.PAPEIS[x.papel] || { hab: 'Habilidade' }).hab + ' → ' + x.hab });
      cpSalva(f);
      return;
    }
    const p = cpPerDe(k);
    if (!p) return;
    const nv = +x.per[k] || 0,
      cu = cpCustoPer(nv + 1, p[4]);
    if (x.pm < cu || nv >= 10) return;
    x.pm -= cu;
    x.per[k] = nv + 1;
    x.pmLog.push({ d: cpHoje(), v: -cu, m: p[1] + ' → ' + (nv + 1) });
    cpSalva(f);
  },
  cpAdd(b) {
    const f = F(),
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
      CPY.ab = c ? -1 : x.cyber.length - 1;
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
    cpSalva(f);
  },
  cpDel(b) {
    const f = F(),
      L = f.cp[b.dataset.t];
    if (Array.isArray(L)) L.splice(+b.dataset.i, 1);
    cpSalva(f);
  }
});
