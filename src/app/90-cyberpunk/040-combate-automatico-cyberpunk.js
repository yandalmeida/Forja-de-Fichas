const CP_DV_POR_ALCANCE = {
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
const CP_CORPO_A_CORPO = { branca: ['Arma branca (metade do PB)', 1], briga: ['Briga ou soco', 0], marcial: ['Artes marciais (metade do PB)', 1] };
const CP_TEMPO_PARA_DEFENDER = 25000;
const cpMetros = (a, b) => Math.round(quadradosEntre(a, b) * (+gradeDoMapa().m || 2) * 10) / 10;
/* quem defende: dados para rolar a Evasão (ficha do jogador ou o PNJ) */
function cpDefesaDe(token) {
  if (cpEhCobertura(token)) return { ref: 0, semEsq: true, base: null, cob: true, txt: 'Cobertura (não esquiva)' };
  if (token.membro) {
    const dadosDoMembro = fichaDoMembro(token.membro);
    if (!dadosDoMembro.f || !ehCpr(dadosDoMembro.f)) return null;
    const c = dadosDoMembro.c,
      ev = +dadosDoMembro.f.cp.per.evasao || 0;
    const escudo = typeof cpEscudoAtivo === 'function' && cpEscudoAtivo(dadosDoMembro.f);
    if (escudo) return { ref: c.at.ref, semEsq: true, base: null, txt: 'Escudo erguido (não esquiva)' };
    return {
      ref: c.at.ref,
      semEsq: !!c.lz.semEsq,
      base: c.at.des + ev + c.mod,
      txt: 'DES ' + c.at.des + ' + Evasão ' + ev + (c.mod ? ' − ferimento e lesões ' + -c.mod : '')
    };
  }
  const dados = token.dados || {},
    pm = cpPnjMod(dados);
  return {
    ref: +dados.ref || 0,
    semEsq: !!cpCriticoModificadores({ crit: dados.crit || [] }).semEsq,
    base: dados.esq != null && dados.esq !== '' ? +dados.esq + pm : null,
    txt: 'Evasão do PNJ' + (pm ? ' − ferimento ' + -pm : '')
  };
}
/* PNJ gravemente ferido (metade dos PV) −2; mortalmente ferido −4 */
const cpPnjMod = dados => {
  const hp = +dados.hp,
    maximo = +dados.max,
    lz = cpCriticoModificadores({ crit: dados.crit || [] }).todas;
  if (!maximo || !Number.isFinite(hp)) return lz;
  return (hp < 1 ? -4 : hp <= Math.ceil(maximo / 2) ? -2 : 0) + lz;
}; /* + lesões críticas guardadas no token (dados.crit) */
const cpAtaquesNaMesa = () => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'cpa' && o.dados);
const cpDefesasDoAtaque = id => [...OBJETOS_DA_MESA.m.values()].filter(o => o.tipo === 'cpd' && o.dados && o.dados.a === id);
/* a janela de ataque e a rolagem do atacante ficam no módulo src/mod/cpr-ataque; a mesa de Cyberpunk já baixa ele ao abrir */
let cpAtaqueMod = null;
function cpAtaqueCarrega() {
  return moduloCpr('cpr-ataque').then(m => (cpAtaqueMod = m));
}
function cpJanelaDeAtaqueHTML(pre) {
  if (cpAtaqueMod) return cpAtaqueMod.cpJanelaDeAtaqueHTML(pre);
  cpAtaqueCarrega()
    .then(m => {
      if (document.querySelector('#cpatqcarrega')) abreJanela(m.cpJanelaDeAtaqueHTML(pre));
    })
    .catch(() => {
      const aviso = $('#cpatqcarrega');
      if (aviso) aviso.textContent = 'Não deu para abrir o ataque. Confira a internet e tente de novo.';
    });
  return '<p id="cpatqcarrega" class="mute" style="padding:24px 0;text-align:center">Abrindo o ataque…</p>';
}
function cpAtaqueMostra(objeto) {
  if (!objeto) return;
  const dados = objeto.dados,
    resultado = dados.res;
  mostraRolagem({
    label: 'Ataque em ' + dados.an + (dados.mira ? ' (' + (CP_MIRA_ROTULO[dados.mira] || 'mirado') + ')' : dados.cab ? ' (cabeça)' : ''),
    total: dados.tot,
    det:
      dados.det +
      (resultado
        ? `<div class="cpres${resultado.hit ? ' hit' : ''}"><span>${esc(resultado.dtx)}</span><b>${resultado.hit ? 'acertou!' : 'errou'}</b></div>` +
          (resultado.hit && dados.arma.efe ? `<div class="cpres esp"><span>${esc(dados.arma.efe)}</span></div>` : '') +
          (resultado.hit && dados.cob
            ? `<small class="cpnota cpnl">🧱 Atrás de ${esc(dados.cob.n)}: ` +
              (dados.arma.dano
                ? 'só leva o dano se a explosão passar de ' + dados.cob.hp + ' PV.'
                : 'a cobertura fica inteira; o mestre decide se o efeito passa por ela.') +
              `</small>`
            : '') +
          (resultado.hit && dados.arma.dano
            ? `<button class="btn sm pri cpresb" data-a="cpDanoMesa" data-v="${esc(objeto.id)}">💥 Rolar dano (${esc(dados.arma.dano)})</button>`
            : '')
        : `<div class="cpres esp"><span>${esc(dados.an)} vai ${dados.cc ? 'rolar a Evasão' : 'decidir se esquiva'}. Espere a resposta.</span></div>`),
    mudo: true,
    fica: true
  });
}
/* defensor: o jogador escolhe; quem é dono de um PNJ rola na hora */
function cpPedeDefesa(objeto) {
  const dados = objeto.dados,
    t = MAPA.toks.get(dados.alvo),
    defesa = t && cpDefesaDe(t);
  if (!defesa) return;
  if (!dados.cc && (defesa.ref < 8 || defesa.semEsq)) {
    if (!jaResolvidos().has('cpns-' + objeto.id)) {
      marcaResolvido('cpns-' + objeto.id);
      cpGravaDefesa(objeto, false);
      mostraRolagem({
        label: '⚠ ' + dados.de + ' atirou em você',
        total: 'DV ' + dados.dv,
        det: esc(
          'Tiro de ' +
            dados.arma.n +
            ' a ' +
            dados.m +
            ' m contra o DV ' +
            dados.dv +
            ' da distância. ' +
            (defesa.semEsq ? 'Sem a perna, você não pode esquivar.' : 'Esquivar de tiros exige REF 8 ou mais (o seu é ' + defesa.ref + ').')
        ),
        mudo: true,
        fica: true
      });
    }
    return;
  }
  if ($('#modalroot').innerHTML && !$('#cpdefm')) {
    if (!jaResolvidos().has('cpesp-' + objeto.id)) {
      marcaResolvido('cpesp-' + objeto.id);
      mostraRolagem({
        label: '⚠ ' + dados.de + ' atacou você',
        total: 'Defender',
        det: 'Feche esta janela para escolher a defesa. Em ' + Math.round(CP_TEMPO_PARA_DEFENDER / 1000) + ' s o site rola por você.',
        mudo: true,
        fica: true
      });
    }
    return;
  }
  MAPA.cpDef = objeto.id;
  abreJanela(
    `<div id="cpdefm"><h3>⚠ ${esc(dados.de)} atacou ${esc(dados.an)}</h3>\n <div class="cpdefh">` +
      `<div class="cpdefa"><small>Ataque</small><b>${dados.tot}</b></div>` +
      `<div class="cpdefi"><b>${esc(dados.arma.n)}</b>` +
      `<span>${dados.cc ? 'Corpo a corpo' : dados.m + ' m'}${dados.cab ? ' · mirando na <b>cabeça</b>' : ''}</span></div>` +
      `</div>\n ` +
      (dados.cc
        ? `<p class="cpdeft">Corpo a corpo: role <b>${esc(defesa.txt)}</b> + 1d10. Empate é seu.</p>` +
          `<button class="btn pri cpdefb" data-a="cpDefRola" data-v="${esc(objeto.id)}" data-e="1"` +
          ` style="width:100%">🎲 Rolar Evasão (${defesa.base})</button>`
        : `<p class="cpdeft">Com REF 8 ou mais, você pode esquivar: ` +
          `<b>${esc(defesa.txt)}</b> + 1d10 no lugar do DV ${dados.dv} do alcance. Empate é seu.</p><div class="cpdefo">` +
          `<button class="btn pri cpdefb" data-a="cpDefRola" data-v="${esc(objeto.id)}"` +
          ` data-e="1">🎲 Esquivar (${defesa.base})</button>` +
          `<button class="btn cpdefb" data-a="cpDefRola" data-v="${esc(objeto.id)}"` +
          ` data-e="0">${dados.desv ? 'Não esquivar' : 'Ficar com o DV ' + dados.dv}</button></div>`) +
      `\n <p class="cpdefz">Sem resposta em ${CP_TEMPO_PARA_DEFENDER / 1000} segundos, o site rola por você.</p></div>`
  );
}
async function cpGravaDefesa(objeto, esq, auto) {
  const dados = objeto.dados,
    token = MAPA.toks.get(dados.alvo),
    D = token && cpDefesaDe(token);
  let valor, texto;
  /* corpo a corpo não tem DV: o defensor sempre rola; PNJ sem Evasão no painel rola só o d10 */
  if (dados.cc || (esq && D && D.base != null) || (dados.dv == null && !(auto && !D && token && token.membro))) {
    const sem = !D || D.base == null,
      b = sem ? 0 : D.base,
      rolagem = cpRolaDado(b);
    valor = rolagem.total;
    texto =
      (dados.cc ? 'Evasão' : 'Esquiva') +
      ': ' +
      cpConta(rolagem, [['base', b]])
        .replace(/<span hidden>[^<]*<\/span>/g, '')
        .replace(/<br>/g, ' · ')
        .replace(/<[^>]+>/g, '') +
      (sem ? (token && token.membro ? ' (ficha privada e sem resposta: só o d10)' : ' (sem Evasão no painel do token: só o d10)') : '');
  } else {
    valor = dados.dv == null ? 10 : dados.dv;
    texto = 'Ficou com o DV ' + valor;
  }
  await gravaObjeto({
    id: 'cpd-' + objeto.id + (auto ? '-x' : '-d'),
    tipo: 'cpd',
    dados: { a: objeto.id, v: valor, tx: texto, esq: !!esq, auto: !!auto, ts: Date.now() }
  });
}
/* tiro em quem tem REF abaixo de 8: o livro não deixa esquivar; avisa o jogador em vez de ficar em silêncio */
function cpAvisaTiroRecebido(objeto, dados, token) {
  marcaResolvido('cpav-' + objeto.id);
  const defesa = cpDefesaDe(token);
  mostraRolagem({
    label: '⚠ ' + dados.de + (dados.modo === 'area' ? ' explodiu perto de você' : ' atirou em você'),
    total: dados.res.hit ? 'acertou' : 'errou',
    det: esc(
      dados.modo === 'area'
        ? dados.arma.n +
            ': ' +
            (dados.desv ? 'errou o alvo e caiu perto de você.' : dados.tot + ' contra o DV ' + dados.dv + ' da distância.') +
            (dados.arma.efe ? ' ' + dados.arma.efe : '') +
            (dados.res.hit ? ' Esquivar exige REF 8 ou mais.' : '')
        : 'Tiro de ' +
            dados.arma.n +
            ' a ' +
            dados.m +
            ' m: ' +
            dados.tot +
            ' contra o DV ' +
            dados.dv +
            ' da distância. ' +
            (defesa && defesa.semEsq
              ? 'Sem a perna, você não pode esquivar.'
              : 'Esquivar de tiros exige REF 8 ou mais' + (defesa ? ' (o seu é ' + defesa.ref + ')' : '') + '; corpo a corpo você sempre rola Evasão.')
    ),
    mudo: true,
    fica: true
  });
}
/* o atacante resolve; o mestre também resolve pedidos antigos de quem saiu */
/* ---------- defesas do Cyberpunk na mesa: roda a cada mudança nos objetos ---------- */

/* a janela de defesa fecha sozinha quando o ataque já foi resolvido em outro lugar */
function cpFechaDefesaResolvida() {
  if (!MAPA.cpDef || !$('#cpdefm')) return;
  const ataque = OBJETOS_DA_MESA.m.get(MAPA.cpDef);
  if (ataque && !ataque.dados.res && !cpDefesasDoAtaque(ataque.id).length) return;
  MAPA.cpDef = null;
  fechaJanela();
}

/* o site decide pelo alvo: esquiva se a média do dado dele passa do DV */
function cpDefendeSozinho(ataque, alvo, demorou) {
  const defesa = cpDefesaDe(alvo);
  const { cc, dv } = ataque.dados;
  cpGravaDefesa(ataque, cc || (defesa && defesa.base != null && defesa.base + 5.5 > dv), demorou);
}

/* o alvo é meu: abre a janela de defesa ou, se for um PNJ, defende sozinho. true = o site já respondeu */
function cpRespondeAtaque(ataque, alvo) {
  const eu = usuarioLogado.id;
  const respondo = alvo && (alvo.membro ? alvo.membro === eu : alvo.dono ? alvo.dono === eu : SESSAO.souMestre);
  if (!respondo || cpDefesasDoAtaque(ataque.id).length || jaResolvidos().has('cpdef-' + ataque.id)) return false;
  if (alvo.membro === eu) {
    if (MAPA.cpDef && !$('#cpdefm')) MAPA.cpDef = null;
    if (!MAPA.cpDef) cpPedeDefesa(ataque);
    return false;
  }
  marcaResolvido('cpdef-' + ataque.id);
  cpDefendeSozinho(ataque, alvo);
  return true;
}

/* explosão: quem não esquivou leva o mesmo dano já rolado para o grupo */
function cpDepoisDaDefesa(id, dados, acertou) {
  if (dados.u !== usuarioLogado.id) return;
  const ataque = OBJETOS_DA_MESA.m.get(id);
  if (!ataque || ataque.dados.dn) return;
  const jaRolado = dados.g && acertou && cpAtaquesNaMesa().find(x => x.dados.g === dados.g && x.dados.dn);
  if (!jaRolado) {
    cpAtaqueMostra(ataque);
    return;
  }
  const { dn, dnc } = jaRolado.dados;
  gravaObjeto({ ...ataque, dados: { ...ataque.dados, dn, dnc: !!dnc } });
  cpDanoGrupo(dados, dn, !!dnc);
  avisaNaMesa('💥 ' + dados.an + ' não esquivou: leva o mesmo dano (' + dn + ').');
}

/* compara o ataque com a defesa e grava o resultado (uma vez só) */
function cpJulgaDefesa(ataque, defesa) {
  const dados = ataque.dados;
  const atual = OBJETOS_DA_MESA.m.get(ataque.id);
  if (!atual || atual.dados.res || jaResolvidos().has('cpres-' + ataque.id)) return;
  marcaResolvido('cpres-' + ataque.id);
  const { v: valor, tx: texto, auto } = defesa.dados;
  const acertou = dados.tot > valor;
  const res = { hit: acertou, def: valor, dtx: texto + (auto ? ' (rolado pelo site)' : '') };
  gravaObjeto({ ...ataque, dados: { ...dados, res } }).then(() => cpDepoisDaDefesa(ataque.id, dados, acertou));
  publicaNaMesa({
    label: 'Defesa · ' + dados.an,
    total: valor,
    det: esc(texto) + ' → ' + (acertou ? `<b>${esc(dados.de)} acertou</b>` : '<b>esquivou</b>'),
    mudo: false
  });
}

function cpResolveAtaque(ataque, agora) {
  const dados = ataque.dados;
  const eu = usuarioLogado.id;
  const resolvidos = jaResolvidos();
  const alvo = MAPA.toks.get(dados.alvo);
  const idade = agora - dados.ts;
  const levouTiro = dados.res && !dados.pede && !dados.cc && alvo && alvo.membro === eu;
  if (levouTiro && !resolvidos.has('cpav-' + ataque.id) && idade < 60000) cpAvisaTiroRecebido(ataque, dados, alvo);
  if (dados.res || cpRespondeAtaque(ataque, alvo)) return;
  /* quem julga é quem atacou; se ele sumiu, o mestre */
  if (dados.u !== eu && !(SESSAO.souMestre && idade > CP_TEMPO_PARA_DEFENDER * 3)) return;
  const defesa = cpDefesasDoAtaque(ataque.id).sort((a, b) => a.dados.auto - b.dados.auto || a.dados.ts - b.dados.ts)[0];
  if (defesa) {
    cpJulgaDefesa(ataque, defesa);
    return;
  }
  if (!alvo) {
    if (resolvidos.has('cpres-' + ataque.id)) return;
    marcaResolvido('cpres-' + ataque.id);
    gravaObjeto({ ...ataque, dados: { ...dados, res: { hit: false, def: 0, dtx: 'o alvo saiu do mapa' } } });
  } else if (idade > CP_TEMPO_PARA_DEFENDER && !resolvidos.has('cpto-' + ataque.id)) {
    marcaResolvido('cpto-' + ataque.id);
    cpDefendeSozinho(ataque, alvo, true);
  }
}

/* ataques com mais de 15 minutos somem, com as defesas deles */
function cpApagaAtaquesVelhos(agora) {
  const velhos = cpAtaquesNaMesa()
    .filter(o => agora - o.dados.ts > 15 * 60000 && (o.dono === usuarioLogado.id || SESSAO.souMestre))
    .map(o => o.id);
  if (!velhos.length) return;
  const defesas = [...OBJETOS_DA_MESA.m.values()].filter(x => x.tipo === 'cpd' && velhos.includes(x.dados.a)).map(x => x.id);
  apagaObjetos([...velhos, ...defesas]);
}

function cpCombateResolve() {
  if (!SESSAO || !mesaEhCyberpunk(SESSAO) || OBJETOS_DA_MESA.off) return;
  cpNetMesaRepinta();
  cpAgarraVigia();
  cpFechaDefesaResolvida();
  const agora = Date.now();
  cpAtaquesNaMesa().forEach(ataque => cpResolveAtaque(ataque, agora));
  cpApagaAtaquesVelhos(agora);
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
function cpCriticoSorteia(L, tem) {
  const T = CPR.CRIT[L];
  let i,
    n = 0;
  do {
    i = Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6);
    n++;
  } while (tem.has(T[i][0]) && n < 50);
  return [i, T[i]];
}
function redesenhaSeAberta(ficha) {
  const aberta = (view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta();
  if (aberta && aberta.id === ficha.id) desenhaFicha();
}
/* escudo erguido: leva o ataque inteiro (021) */
function escudoSeguraOAtaque(token, ficha, v, de) {
  const texto = typeof cpEscudoLevaDano === 'function' ? cpEscudoLevaDano(ficha, v) : '';
  if (!texto) return false;
  salvaFicha(ficha);
  redesenhaSeAberta(ficha);
  mostraRolagem({ label: '🛡 Escudo' + (de ? ' · de ' + de : ''), total: '−' + v, det: esc(ficha.nome + ': ' + texto + '.') });
  publicaNaMesa({ label: infoDoToken(token).nome + ' bloqueou com o escudo', total: v, det: esc(texto), mudo: false });
  return true;
}
/* Solo, Deflexão de Dano: uma vez por rodada tira do primeiro dano que passa da armadura */
function deflexaoDoSolo(cp, passou) {
  const pontos = cp.papel === 'solo' ? +(cp.sol || {}).defl || 0 : 0;
  const rodada = cpRodada();
  if (!pontos || passou <= 0 || (rodada && cp.deflR === rodada)) return { menos: 0, txt: '' };
  if (rodada) cp.deflR = rodada;
  const menos = Math.min(pontos, passou);
  return { menos, txt: ' · Deflexão de Dano −' + menos };
}
/* lesão do catálogo: [nome, efeito, reparo rápido, tratamento] */
function anotaLesao(cp, local, [nome, efeito, reparo, tratamento]) {
  const onde = local === 'cabeca' ? 'Cabeça: ' : 'Corpo: ';
  cp.crit.push({ n: nome, tx: onde + efeito + ' Reparo rápido: ' + reparo + '. Tratamento: ' + tratamento + '.' });
}
/* sorteia a lesão crítica, sem repetir as que já tem; munição expansiva com Objeto Estranho causa outra */
function lesaoCriticaNaFicha(cp, local, q) {
  const sorteia = () => {
    const [, lesao] = cpCriticoSorteia(local, new Set(cp.crit.map(y => y.n)));
    anotaLesao(cp, local, lesao);
    return lesao[0];
  };
  const primeira = sorteia();
  const texto = ' · lesão crítica: ' + primeira + ' (+5)';
  return q.expm && primeira === 'Objeto Estranho' ? texto + ' e ' + sorteia() + ' (munição expansiva)' : texto;
}
/* dano de ataque numa ficha de Cyberpunk (no app do dono) */
function cpDanoAtaqueFicha(token, ficha, v, de, ataque) {
  if (escudoSeguraOAtaque(token, ficha, v, de)) return;
  const cp = ficha.cp,
    local = ataque.loc === 'cabeca' ? 'cabeca' : 'corpo',
    a = cp.armad[local],
    pb = a && a.k && !ataque.direto ? +a.pbAt || 0 : 0,
    passou = cpPassa(pb, v, ataque),
    pvAntes = +ficha.pv.atual || 0,
    mortal = cpCalcula(ficha).ferido === 'mortal';
  if (passou.abl && a && a.k) a.pbAt = Math.max(0, pb - passou.abl);
  const deflexao = deflexaoDoSolo(cp, passou.pass);
  const dfl = deflexao.txt;
  let tot = passou.pass - deflexao.menos,
    cr = '';
  if (!ataque.bor && !ataque.direto && (ataque.cr || (mortal && passou.pass > 0))) {
    tot += 5;
    cr = lesaoCriticaNaFicha(cp, local, ataque);
  }
  const mira = cpMiraEfeito(
    ataque,
    passou.pass,
    cp.crit.map(y => y.n)
  );
  if (mira.lesao) {
    anotaLesao(
      cp,
      'corpo',
      CPR.CRIT.corpo.find(y => y[0] === mira.lesao)
    );
    tot += 5;
  }
  cr += mira.txt;
  ficha.pv.atual = ataque.bor && pvAntes >= 1 ? Math.max(1, pvAntes - tot) : pvAntes - tot;
  const agarrao = cpAgarraNoDano(ataque, pvAntes, ficha.pv.atual);
  ficha.pv.atual = agarrao.pv;
  cr += agarrao.txt;
  if (ataque.inc && tot > 0 && !(cp.efx || []).some(e => e.fogo)) {
    cp.efx = [...(cp.efx || []), { n: 'Fogo', fogo: true, k: '' }];
    cr += ' · 🔥 pegando fogo: 2 por turno até gastar uma Ação para apagar';
  }
  if (ataque.bor) cr += ' · munição de borracha: sem lesão e sem gastar armadura';
  salvaFicha(ficha);
  const m = membrosDaMesa.find(y => y.user_id === usuarioLogado.id);
  if (m) m.ficha = clone(ficha);
  redesenhaSeAberta(ficha);
  desenhaMapaTokens();
  const texto = '−' + tot,
    contas = cpCalcula(ficha);
  numeroFlutuante(token.id, texto, '#ef4444');
  mandaParaMesa('fx', { tok: token.id, txt: texto, cor: '#ef4444' });
  registraNoResumo({ tok: token.id, v: tot, cura: false, s: COMBATE.fonte, ko: pvAntes > 0 && ficha.pv.atual <= 0, oid: COMBATE.ref || null });
  const fer = contas.ferido === 'mortal' ? ' · 💀 Mortalmente ferido' : contas.ferido === 'grave' ? ' · Gravemente ferido (−2)' : '';
  mostraRolagem({
    label: 'Dano recebido' + (de ? ' · de ' + de : ''),
    total: texto,
    det: esc(ficha.nome + ': ' + passou.txt + dfl + cr + ' · ' + ficha.pv.atual + '/' + contas.pv + ' PV' + fer)
  });
  publicaNaMesa({ label: infoDoToken(token).nome + ' levou dano', total: tot, det: esc(passou.txt + dfl + cr + fer), mudo: false });
}
/* dano de ataque num PNJ (no app do mestre ou do dono): o PB fica em dados.ca */
function cpDanoAtaqueToken(token, v, de, ataque) {
  if (cpEhCobertura(token)) return cpCoberturaDano(token, v, de, ataque);
  const dados = token.dados || {},
    cb = ataque.loc === 'cabeca',
    semCab = cb && (dados.cab == null || dados.cab === ''),
    kc = cb ? 'cab' : 'ca',
    pb = semCab || ataque.direto ? 0 : +dados[kc] || 0,
    passou = cpPassa(pb, v, ataque),
    hp0 = +dados.hp || 0;
  let tot = passou.pass,
    cr = '';
  const mortal = +dados.max && hp0 < 1;
  let crit = Array.isArray(dados.crit) ? dados.crit : null;
  if (!ataque.bor && !ataque.direto && (ataque.cr || (mortal && passou.pass > 0))) {
    const [, z] = cpCriticoSorteia(ataque.loc === 'cabeca' ? 'cabeca' : 'corpo', new Set((dados.crit || []).map(x => x.n)));
    tot += 5;
    cr = ' · lesão crítica: ' + z[0] + ' (+5)';
    crit = [...(dados.crit || []), { n: z[0] }];
  }
  if (ataque.expm && crit && /lesão crítica: Objeto Estranho/.test(cr)) {
    const [, z2] = cpCriticoSorteia(ataque.loc === 'cabeca' ? 'cabeca' : 'corpo', new Set(crit.map(x => x.n)));
    crit = [...crit, { n: z2[0] }];
    cr += ' e ' + z2[0] + ' (munição expansiva)';
  }
  {
    const m = cpMiraEfeito(
      ataque,
      passou.pass,
      (crit || dados.crit || []).map(x => x.n)
    );
    if (m.lesao) {
      crit = [...(crit || dados.crit || []), { n: m.lesao }];
      tot += 5;
    }
    cr += m.txt;
  }
  if (ataque.bor) cr += ' · munição de borracha: sem lesão e sem gastar armadura';
  if (ataque.inc && tot > 0) cr += ' · 🔥 pegando fogo: 2 de dano no fim de cada turno até gastar uma Ação para apagar';
  const g = cpAgarraNoDano(ataque, hp0, ataque.bor && hp0 >= 1 ? Math.max(1, hp0 - tot) : hp0 - tot);
  cr += g.txt;
  const hp = g.pv,
    cond = [...(dados.cond || [])];
  salvaDadosDoToken(token, { hp, ...(crit ? { crit } : {}), ...(semCab ? {} : { [kc]: passou.abl ? Math.max(0, pb - passou.abl) : dados[kc] }), cond });
  const texto = '−' + tot;
  numeroFlutuante(token.id, texto, '#ef4444');
  mandaParaMesa('fx', { tok: token.id, txt: texto, cor: '#ef4444' });
  registraNoResumo({ tok: token.id, v: tot, cura: false, s: COMBATE.fonte, ko: hp0 > 0 && hp <= 0 });
  const st = +dados.max ? (hp < 1 ? ' · 💀 Mortalmente ferido' : hp <= Math.ceil(+dados.max / 2) ? ' · Gravemente ferido' : '') : '';
  avisaNaMesa(infoDoToken(token).nome + ': ' + texto + ' PV (' + passou.txt + cr + ')' + st);
  publicaNaMesa({ label: infoDoToken(token).nome + ' levou dano', total: tot, det: esc(passou.txt + cr + st), mudo: false });
}
/* o que a munição (ou a granada incendiária) muda no dano: anti-blindagem, borracha, fogo, expansiva */
function cpMarcasDaMunicao(a) {
  a = a || {};
  return { ...(a.ap ? { ap: 1 } : {}), ...(a.bor ? { bor: 1 } : {}), ...(a.inc || a.gk === 'inc' ? { inc: 1 } : {}), ...(a.expm ? { expm: 1 } : {}) };
}
/* dano de explosivo: quem está atrás de cobertura só leva se a explosão destruir a cobertura */
function cpDanoGrupo(dados, v, cr) {
  if (dados.cob && v < dados.cob.hp) {
    avisaNaMesa('🧱 ' + dados.an + ' ficou protegido por ' + dados.cob.n + ': a explosão (' + v + ') não destruiu a cobertura (' + dados.cob.hp + ' PV).');
    return;
  }
  danoAplica(dados.alvo, v, '', dados.de, false, true, false, { cp: { loc: 'corpo', meio: false, cr, ...cpMarcasDaMunicao(dados.arma) } });
}
/* Resistência à Morte no começo do turno, com a penalidade que sobe a cada teste */
const cpRodada = () => {
  const I = SESSAO && iniciativaLigada() && objetoDaIniciativa();
  return I && I.dados && I.dados.on ? 'r' + (I.dados.r || 0) : '';
};
/* inimigos prontos do livro (bloco cpr_inimigos.js) */
const cpIniciativaDe = k => (window.CPR_INI || []).find(x => x.k === k);
function cpIniciativaResumo(k) {
  const x = cpIniciativaDe(k);
  if (!x) return '';
  return (
    `<b>${esc(x.n)}</b>: PV ${x.pv} · PB ${x.pb.cab}/${x.pb.corpo} · REF ${x.at.ref} · Evasão` +
    ` ${x.esq}${x.briga ? ` · Briga ${x.briga}` : ''} · MOV ${x.at.mov}` +
    (x.armas.length ? ' · ' + x.armas.map(w => esc(w.n)).join(', ') : '') +
    `${x.nota ? `<br>${esc(x.nota)}` : ''}`
  );
}
function cpIniciativaDados() {
  if (!SESSAO || !mesaEhCyberpunk(SESSAO) || !MAPA.tkIni) return {};
  const x = cpIniciativaDe(MAPA.tkIni);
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
  if (!f || !ehCpr(f) || cpCalcula(f).ferido !== 'mortal' || f.cp.morto) return;
  mostraRolagem({
    label: 'Sua vez · Mortalmente ferido',
    total: '💀',
    det:
      `Role a Resistência à Morte antes de agir.<br>` +
      `<button class="btn sm pri" data-a="cpMorte" style="margin-top:8px">💀 Rolar Resistência à Morte</button>`,
    fica: true
  });
}
const CP_KIT_TAG = '<span class="cpemk" title="Edgerunners Mission Kit">EMK</span>';
function cpSet(ficha, path, valor) {
  const partes = path.split('.');
  let alvo = ficha.cp;
  if (partes[0] === 'nome') {
    ficha.nome = cpTextoCurto(valor);
    return;
  }
  if (partes[0] === 'pvd') return;
  for (let i = 0; i < partes.length - 1; i++) {
    alvo = alvo[partes[i]];
    if (alvo == null || typeof alvo !== 'object') return;
  }
  const k = partes[partes.length - 1];
  alvo[k] =
    typeof alvo[k] === 'number' ||
    /^(at|per)$/.test(partes[0]) ||
    /\.(nv|mun|cap|cdt|hum|custo|pbAt)$/.test(path) ||
    ['eb', 'rep', 'pm', 'humOutro'].includes(path)
      ? +valor || 0
      : valor;
  if (partes[0] === 'armad' && k === 'k') {
    const d = cpArmaduraDe(valor);
    alvo.n = d ? d[1] : '';
    alvo.pb = d ? d[2] : 0;
    alvo.pbAt = alvo.pb;
  }
}
function cpSalvaFicha(f) {
  cpArrumaFicha(f);
  salvaFicha(f);
  desenhaFicha();
}
document.addEventListener('change', evento => {
  const ca = evento.target.closest && evento.target.closest(':is(#v-ficha,#fichaRapB) select[data-cyadd]');
  if (ca && !soLeitura) {
    const ficha = fichaAberta(),
      s = CP_CAIXAS_DO_CORPO.find(z => z[0] === ca.dataset.cyadd),
      c = ca.value === '@' ? null : cpCyberDe(ca.value);
    if (!s || !ca.value) return;
    ficha.cp.cyber.push(c ? { ...cpCyberItem(c), parte: s[2], lado: s[3] } : { n: '', parte: s[2], lado: s[3], hum: 0, custo: 0, nt: '' });
    telaDoCyberware.add = '';
    telaDoCyberware.ab = c ? -1 : ficha.cp.cyber.length - 1;
    cpSalvaFicha(ficha);
    return;
  }
  const nr = evento.target.closest && evento.target.closest('#v-nova input[data-a=cwNeuro]');
  if (nr && rascunhoCyberpunk) {
    rascunhoCyberpunk.neuro = nr.checked;
    cpDesenhaCriacao();
    return;
  }
  const dg = evento.target.closest && evento.target.closest(':is(#v-ficha,#fichaRapB) input[data-a=cpDroga]');
  if (dg) {
    act.cpDroga(dg);
    return;
  }
  const el = evento.target.closest && evento.target.closest(':is(#v-ficha,#fichaRapB) [data-cp]');
  if (!el || soLeitura) return;
  const ficha = fichaAberta();
  if (!ehCpr(ficha)) return;
  if (el.dataset.cp === 'pvd') return;
  const y = scrollY;
  cpSet(ficha, el.dataset.cp, el.value);
  cpArrumaFicha(ficha);
  salvaFicha(ficha);
  cpRedesenhaDepois(y);
});
/* depois de mudar um campo da ficha: grava na hora e redesenha só quando o clique que tirou o foco termina (senão o botão tocado
   some no meio do clique e é preciso tocar de novo); o foco volta para o campo em que a pessoa estiver (Tab segue funcionando) */
let cpApertadoDesde = 0,
  cpRedesenhoT = 0;
addEventListener('pointerdown', () => (cpApertadoDesde = Date.now()), true);
['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => setTimeout(() => (cpApertadoDesde = 0), 0), true));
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
      desenhaFicha();
      scrollTo(0, y);
      if (k) {
        const n = document.querySelector(`:is(#v-ficha,#fichaRapB) [data-cp="${CSS.escape(k)}"]`);
        if (n) n.focus();
      }
    }, 0);
  };
  vai();
}
