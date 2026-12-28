async function efeitosNoTurno(ent, q, volta) {
  await efeitosNoTurnoSemZonas(ent, q, volta);
  await zonaTurno(ent, q, volta);
  await aurasNoTurno(ent, q); // mod/mesa/162
  await engolidosNoTurno(ent, q);
}
async function efeitosNoTurnoSemZonas(ent, momento, volta) {
  if (!SESSAO || !SESSAO.souMestre || !regraLigada('efx') || MAPA.v2 === false) return;
  const ids = new Set(tokensDaEntrada(ent).map(t => t.id)),
    out = [],
    svL = [];
  for (const token of [...MAPA.toks.values()]) {
    const efeitos = efeitosDoToken(token);
    if (ids.has(token.id)) {
      voltaDaUmbra(token, momento); // mod/ficha/237
      mutacaoRecupera(token, momento); // mod/ficha/235
      giraOManto(token, momento); // mod/ficha/240
      tracosNoTurno(token, momento); // mod/ficha/242
      voltaDoPassoEtereo(token, momento); // mod/ficha/246
    }
    if (!efeitos.length) continue;
    if (ids.has(token.id)) auraDeFogoQueima(token, momento);
    if (ids.has(token.id)) auraDaConquistaFere(token, momento); // mod/ficha/221
    const meu = ids.has(token.id),
      sai = [],
      nm = infoDoToken(token).nome,
      diz = x => {
        if (!token.oculto) out.push(nm + ': ' + x);
      };
    let mud = false;
    const dn = [];
    const efeitosNovos = efeitos.map(e => {
      e = { ...e };
      if (meu && e.per && e.per.q === momento) dn.push(e);
      if (e.rest != null && ((e.q === momento && ids.has(e.anc)) || (volta && momento === 'ini' && !entradaDoToken(MAPA.toks.get(e.anc))))) {
        e.rest--;
        mud = true;
      }
      if (e.rest != null && e.rest <= 0) sai.push(e);
      else if (meu && e.rep && (e.rep.q || 'fim') === momento && podeRepetirAgora(token, e)) svL.push({ t: token, e });
      return e;
    });
    const fim = sai.map(e => e.n + ' acabou');
    if (mud || sai.length) {
      token.dados = { ...token.dados, efs: efeitosNovos };
      const p = sai.length
        ? tiraPatamarDoEfeito(
            token,
            sai.map(e => e.id)
          )
        : { efs: efeitosNovos };
      salvaDadosDoToken(token, p);
    }
    for (const e of dn) {
      let rolagem;
      try {
        rolagem = rolaExpressao(e.per.e);
      } catch (x) {
        continue;
      }
      diz(e.n + ' ' + (e.per.cura ? '+' : '−') + rolagem.total + (e.per.tp === 'temp' ? ' PV temporários' : e.per.tp ? ' ' + e.per.tp : ''));
      await aplicaDanoDe(e.src, token.id, rolagem.total, e.per.tp || '', e.n, !!e.per.cura, true);
    }
    fim.forEach(diz);
  }
  for (const { t, e } of svL) {
    if (!efeitosDoToken(MAPA.toks.get(t.id)).some(x => x.id === e.id)) continue;
    await gravaObjeto({
      id: 'sv' + uid(),
      tipo: 'sv',
      oculto: !!t.oculto,
      dados: {
        at: e.rep.at,
        cd: e.rep.cd,
        nome: e.n + ' (repetir)',
        alvos: [t.id],
        efx: e.id,
        ...(e.rep.des ? { des: [t.id], desN: e.n } : {}),
        de: meuApelido(),
        ts: Date.now()
      }
    });
  }
  if (out.length) {
    const tx = (momento === 'ini' ? 'Começo' : 'Fim') + ' do turno';
    avisaNaMesa('⏱ ' + out.join(' · '));
    publicaNaMesa({ label: '⏱ ' + tx + (ent && !ent.oculto ? ' de ' + ent.dados.n : ''), total: '⏱', det: esc(out.join(' · ')) });
  }
}
/* resultado das salvaguardas repetidas */
function efeitoSalvaguardaResolve() {
  if (!SESSAO || !SESSAO.souMestre || OBJETOS_DA_MESA.off) return;
  OBJETOS_DA_MESA.efsv = OBJETOS_DA_MESA.efsv || new Set();
  salvaguardasPedidas()
    .filter(s => s.dados.efx)
    .forEach(sv => {
      const resposta = respostasDaSalvaguarda(sv.id)[0];
      if (!resposta || OBJETOS_DA_MESA.efsv.has(sv.id)) return;
      OBJETOS_DA_MESA.efsv.add(sv.id);
      const token = MAPA.toks.get(resposta.dados.tok),
        efeito = efeitosDoToken(token).find(x => x.id === sv.dados.efx);
      setTimeout(() => {
        if (efeito) {
          const nome = infoDoToken(token).nome;
          if (resposta.dados.ok) {
            tiraEfeito(token.id, efeito.id);
            avisaNaMesa('✅ ' + nome + ' passou (' + resposta.dados.t + ') e se livrou de ' + efeito.n + '.');
          } else if (efeito.rep.falha) {
            const k = efeito.rep.falha;
            salvaDadosDoToken(token, {
              cond: [...new Set([...((token.dados || {}).cond || []).filter(z => !(efeito.cond || []).includes(z)), k])],
              efs: efeitosDoToken(token).map(x => (x.id === efeito.id ? segundaFalha(x, k, token) : x))
            });
            avisaNaMesa('❌ ' + nome + ' falhou (' + resposta.dados.t + ') e ficou ' + nomeDaCondicao(k) + '.');
          } else {
            avisaNaMesa('❌ ' + nome + ' falhou (' + resposta.dados.t + ') e continua com ' + efeito.n + '.');
            danoNaFalhaRepetida(token, efeito); // Assassino Fantasmagórico, Imolação... (20-mesa/061)
          }
          if (!token.oculto)
            publicaNaMesa({
              label: nome + ' · ' + efeito.n + ' (repetir salvaguarda)',
              total: resposta.dados.t,
              det: resposta.dados.ok ? 'passou: o efeito acabou' : 'falhou',
              nat: resposta.dados.n
            });
        }
        apagaObjetos([sv.id, resposta.id]);
      }, 900);
    });
}
/* concentração perdida encerra os efeitos ligados a ela */
const concentracoesVistas = new Set();
/* o app de quem conjurou sabe na hora que a concentração mudou */
const avisosDeQueda = new Set();
const concentracoesSoltas = new Map(); /* efeito que já mandei tirar; tenta de novo depois de 5 s se ainda estiver lá */
function cuidaDaMinhaConcentracao() {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
  if (!SESSAO || !MAPA.toks || !regraLigada('efx')) return;
  const token = meuTokenNaCena(),
    ficha = token && minhaFicha();
  if (!ficha) return;
  encerraFormaDeQuemCaiu(token, ficha); // Forma Selvagem (mod/ficha/256)
  if (ficha.conc && incapacitadoPor(token)) {
    const n = ficha.conc;
    ficha.conc = '';
    salvaFicha(ficha);
    const m = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
    if (m) m.ficha = clone(ficha);
    if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
    desenhaMapaTokens();
    avisaNaMesa('🎯 Você está ' + nomeDaCondicao(incapacitadoPor(token)).toLowerCase() + ': a concentração em ' + esc(n) + ' acabou.');
  }
  for (const outro of MAPA.toks.values()) {
    const lista = efeitosDoToken(outro).filter(
      e =>
        e.conc &&
        e.mag &&
        e.src === token.id &&
        e.mag !== ficha.conc &&
        !(Date.now() - (concentracoesSoltas.get(e.id) || 0) < 5000) &&
        Date.now() - (+e.ts || 0) > 1500
    );
    if (lista.length) {
      lista.forEach(e => concentracoesSoltas.set(e.id, Date.now()));
      tiraEfeito(
        outro.id,
        lista.map(e => e.id)
      );
    }
  }
  invocacaoVigia(token, ficha);
  cuidaDosRelogios(token, ficha); // o que dura um tempo na ficha (mod/ficha/218)
}
/* chamada a cada gravação da ficha: se a concentração mudou, confere os efeitos na hora em vez de esperar o próximo ciclo */
function concentracaoVigia() {
  cuidaDaMinhaConcentracao();
  zonaVigia();
  vigiaCriaturasChamadas(); // mod/mesa/167
  if (!SESSAO || !SESSAO.souMestre || !MAPA.toks || !MAPA.toks.size || !regraLigada('efx')) return;
  for (const token of MAPA.toks.values()) {
    if (!token.membro && ((token.dados || {}).cond || []).includes('concentrando') && incapacitadoPor(token)) {
      salvaDadosDoToken(token, { cond: token.dados.cond.filter(k => k !== 'concentrando') });
      avisaNaMesa('🎯 ' + esc(infoDoToken(token).nome) + ' está ' + nomeDaCondicao(incapacitadoPor(token)).toLowerCase() + ' e perdeu a concentração.');
    }
    if (alturaDe(token) > 0 && !montariaDe(token) && incapacitadoPor(token)) {
      if (!avisosDeQueda.has(token.id)) {
        avisosDeQueda.add(token.id);
        avisaNaMesa(
          '⬇ ' +
            esc(infoDoToken(token).nome) +
            ' está a ' +
            textoEmMetros(alturaDe(token)) +
            ' do chão e ' +
            nomeDaCondicao(incapacitadoPor(token)).toLowerCase() +
            '. Se não flutua, use Cair no card do token.'
        );
      }
    } else avisosDeQueda.delete(token.id);
    const solta = efeitosDoToken(token).filter(e => {
      if (e.n !== 'Agarrar') return false;
      const s = MAPA.toks.get(e.src);
      return !s || !!incapacitadoPor(s) || !!(infoDoToken(s).pv && infoDoToken(s).pv[0] <= 0);
    });
    if (solta.length)
      tiraEfeito(
        token.id,
        solta.map(e => e.id)
      );
    const fora = efeitosDoToken(token).filter(e => {
      if (!e.conc || !e.src) return false;
      const s = MAPA.toks.get(e.src),
        i = s && infoDoToken(s),
        viva = !!i && (i.f ? !e.mag || i.f.conc === e.mag : i.cond.includes('concentrando'));
      if (viva) {
        concentracoesVistas.add(e.id);
        return false;
      }
      return concentracoesVistas.has(e.id) || Date.now() - (+e.ts || 0) > 90000;
    });
    if (fora.length) {
      tiraEfeito(
        token.id,
        fora.map(e => e.id)
      );
      avisaNaMesa('🎯 Concentração encerrada: ' + fora.map(e => e.n).join(', ') + ' acabou em ' + infoDoToken(token).nome + '.');
    }
  }
}
/* fim do combate: some o que durava até 1 minuto e limpa a economia */
function efeitoFimCombate() {
  if (!SESSAO || !SESSAO.souMestre || MAPA.v2 === false) return;
  let quantos = 0;
  {
    const Z = zonas().filter(o => o.dados.z.rest != null && o.dados.z.rest <= 10);
    quantos += Z.length;
    if (Z.length) apagaObjetos(Z.map(o => o.id));
  }
  for (const token of MAPA.toks.values()) {
    const c = efeitosDoToken(token).filter(e => e.rest != null && e.rest <= 10),
      eco = (token.dados || {}).eco;
    if (!c.length && !eco) continue;
    quantos += c.length;
    salvaDadosDoToken(token, {
      ...(c.length
        ? tiraPatamarDoEfeito(
            token,
            c.map(e => e.id)
          )
        : {}),
      eco: undefined,
      ...(usosDoToken(token).le || usosDoToken(token).leu ? { mu: { ...usosDoToken(token), le: undefined, leu: undefined } } : {})
    });
  }
  return quantos;
}

/* ---- efeitos no card do token ---- */
function efeitoCardHTML(token, pode) {
  if (MAPA.v2 === false) return '';
  const efeitos = efeitosDoToken(token);
  if (!efeitos.length && !pode) return '';
  return (
    efeitos
      .map(
        e =>
          `<div class="efl"><span><b>⏱ ${esc(e.n)}</b> <span class="mute">` +
          esc([efeitoDetalhe(e), efeitoResta(e)].filter(Boolean).join(' · ')) +
          `</span></span>` +
          (pode ? `<button class="x" data-a="eftira" data-id="${esc(token.id)}" data-v="${esc(e.id)}" aria-label="Encerrar ${esc(e.n)}">×</button>` : '') +
          `</div>`
      )
      .join('') +
    (pode && regraLigada('efx')
      ? `<button class="btn sm ghost" data-a="efnovo" data-v="${esc(token.id)}" style="margin-top:6px"` +
        ` title="Condição, dano ou bônus que acaba sozinho">⏱ Efeito com duração</button>`
      : '')
  );
}
function efeitoJanelaHTML(token) {
  const al = [...MAPA.alvos].filter(id => MAPA.toks.has(id) && id !== token.id),
    os = [...MAPA.toks.values()].filter(x => SESSAO.souMestre || (!x.oculto && tokenVisivel(x)));
  const vz = os.find(x => iniciativaLigada() && ehAVezDoToken(x)),
    pad = (SESSAO.souMestre ? vz : meuTokenNaCena()) || token;
  const vd = (id, lb) =>
    `<div><label for="${id}">${lb}</label><select id="${id}"><option value="">Normal</option>` +
    `<option value="1">Vantagem</option><option value="-1">Desvantagem</option></select></div>`;
  return (
    `<h3>⏱ Efeito com duração</h3>` +
    `<p class="mute" style="margin:0 0 8px">Em ` +
    `<b>${esc(infoDoToken(token).nome)}</b>. Acaba sozinho durante o combate.</p>\n ` +
    (al.length
      ? `<label class="row" style="gap:8px;cursor:pointer;margin:0 0 8px">` +
        `<input type="checkbox" id="efx-al"` +
        ` style="width:20px;min-height:20px"> Aplicar também aos ${al.length} alvo(s) marcados</label>`
      : '') +
    `\n <div><label for="efx-n">Nome</label><input id="efx-n" maxlength="60" placeholder="Ex.: Veneno da aranha"></div>\n ` +
    `<label style="margin-top:8px">Condições</label><div class="chips" id="efx-c">` +
    condicoesDoSistema()
      .filter(c => !['morto', 'concentrando'].includes(c[0]))
      .map(c => `<button type="button" class="chip" data-a="efxc" data-v="${c[0]}" aria-pressed="false">${c[1]} ${c[2].split(' (')[0]}</button>`)
      .join('') +
    `</div>\n <div class="mini" style="margin-top:8px"><div style="grid-column:1/-1"><label for="efx-d">Duração</label>` +
    `<select id="efx-d"><option value="1|ini|src">Até o começo do próximo turno de quem causou</option>` +
    `<option value="1|fim|src">Até o fim do próximo turno de quem causou</option>` +
    `<option value="1|fim|alvo">Até o fim do próximo turno do alvo</option>` +
    `<option value="10|ini|src" selected>1 minuto (10 rodadas)</option><option value="rod">Número de rodadas…</option>` +
    `<option value="">Até alguém tirar</option></select></div><div><label for="efx-r">Rodadas</label>` +
    `<input id="efx-r" type="number" min="1" max="600" inputmode="numeric" value="3"></div>` +
    `<div><label for="efx-s">Quem causou</label><select id="efx-s">` +
    os.map(x => `<option value="${esc(x.id)}"${x.id === pad.id ? ' selected' : ''}>${esc(infoDoToken(x).nome)}</option>`).join('') +
    `</select></div></div>\n <div class="mini" style="margin-top:8px">` +
    `<div><label for="efx-pe">Dano ou cura por turno</label><input id="efx-pe" placeholder="Ex.: 1d6"></div>` +
    `<div><label for="efx-pt">Tipo</label><select id="efx-pt"><option value="">—</option>` +
    `<option value="cura">Cura</option>${TIPOS_DE_DANO.map(x => `<option>${x}</option>`).join('')}</select></div>` +
    `<div><label for="efx-pq">Quando</label><select id="efx-pq"><option value="ini">No começo do turno</option>` +
    `<option value="fim">No fim do turno</option></select></div></div>\n <div class="mini" style="margin-top:8px">` +
    `<div><label for="efx-sa">Salvaguarda encerra</label><select id="efx-sa"><option value="">Não</option>` +
    ATRIBUTOS.map(a => `<option value="${a}">${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
    `</select></div><div><label for="efx-sc">CD</label>` +
    `<input id="efx-sc" type="number" min="1" max="40" inputmode="numeric" value="13"></div>` +
    `<div><label for="efx-sq">Quando</label><select id="efx-sq"><option value="fim">No fim do turno</option>` +
    `<option value="ini">No começo do turno</option></select></div></div>\n ` +
    `<div class="mini" style="margin-top:8px">${vd('efx-ac', 'Ataques contra ele')}${vd('efx-aa', 'Ataques dele')}${vd('efx-sm', 'Salvaguardas dele')}` +
    `</div>\n <div class="mini" style="margin-top:8px"><div><label for="efx-ca">Bônus na CA</label>` +
    `<input id="efx-ca" type="number" min="-10" max="10" placeholder="Ex.: 2"></div>` +
    `<div><label for="efx-da">Dado extra</label><input id="efx-da" placeholder="1d4 ou -1d4"></div>` +
    `<div><label for="efx-dx">Dado vale em</label><select id="efx-dx"><option value="as">Ataques e salvaguardas</option>` +
    `<option value="a">Ataques</option><option value="s">Salvaguardas</option></select></div></div>\n ` +
    `<div class="mini" style="margin-top:8px"><div><label for="efx-df">Defesa contra dano</label><select id="efx-df">` +
    `<option value="">Nenhuma</option>` +
    Object.entries(NOME_DA_DEFESA)
      .map(([k, n]) => `<option value="${k}">${n}</option>`)
      .join('') +
    `</select></div><div><label for="efx-dt">Contra</label>` +
    `<select id="efx-dt">${TIPOS_DE_DANO.map(n => `<option>${n}</option>`).join('')}` +
    `<option value="físico">dano físico</option><option value="todos">todo dano</option></select></div></div>\n ` +
    `<label class="row" style="gap:8px;cursor:pointer;margin:10px 0 0">` +
    `<input type="checkbox" id="efx-k"` +
    ` style="width:20px;min-height:20px"> Depende da concentração de quem causou</label>\n ` +
    `<p class="mute" id="efx-st" style="font-size:13px;margin:8px 0 0"></p>\n ` +
    `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px">` +
    `<button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="efcria" data-v="${esc(token.id)}">Aplicar</button></div>`
  );
}

/* ---- lados, alcance e ataque de oportunidade ---- */
/* pelo traço do monstro ou por um efeito ativo (Passo Cinético, Golpe do Zéfiro, Sopro das Eras, Voo Onírico) */
const NAO_PROVOCA = /não provoca(m)? ataques? de oportunidade/i;
const semOport = t => {
  const m = infoDoToken(t).mon;
  return efeitosDoToken(t).some(efeito => NAO_PROVOCA.test(efeito.nt || '')) || !!(m && (m.tr || []).some(x => NAO_PROVOCA.test(x.t || '')));
};
function quemTemOportunidade(token, x0, y0, x1, y1, alturaAntes) {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return [];
  const alturaAgora = alturaDe(token);
  if (alturaAntes == null) alturaAntes = alturaAgora;
  if (!regraLigada('opo') || !economiaLigada(token) || semOport(token)) return [];
  const des = economiaDe(token).des;
  const c = tamanhoDaCelula(),
    metros = +gradeDoMapa().m || 1.5,
    passos = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0) / c, Math.abs(y1 - y0) / c, Math.abs(alturaAgora - alturaAntes) / metros) * 2)),
    fe = economiaDe(token).fe || [];
  return [...MAPA.toks.values()].filter(inimigo => {
    if (
      inimigo.id === token.id ||
      !opostos(inimigo, token) ||
      (des && !temTalento(infoDoToken(inimigo).f, ['sentinela', 'sentinela14']) && !maestriaDeSentinela(inimigo)) ||
      fe.includes(inimigo.id) ||
      !economiaLigada(inimigo) ||
      (economiaDe(inimigo).re && !economiaDe(inimigo).opx) ||
      semReacoes(inimigo) ||
      condicoesDe(inimigo).includes('cego') ||
      planoDe(inimigo) !== planoDe(token) ||
      (condicoesDe(token).includes('invisivel') && !veInvisivel(inimigo, token)) ||
      motivoDeNaoVer(inimigo, token) ||
      efeitosDoToken(inimigo).some(e => e.n === 'Agarrar' && e.src === token.id)
    )
      return false;
    const i = infoDoToken(inimigo);
    if (i.pv && i.pv[0] <= 0) return false;
    const R_ = Math.round(temArmaDeAlcance(inimigo) / metros);
    let dentro = false;
    for (let k = 0; k <= passos; k++) {
      const q = quadradosEntre(inimigo, {
        x: x0 + ((x1 - x0) * k) / passos,
        y: y0 + ((y1 - y0) * k) / passos,
        tam: token.tam,
        alt: alturaAntes + ((alturaAgora - alturaAntes) * k) / passos
      });
      if (q <= R_) dentro = true;
      else if (dentro) return true;
    }
    return false;
  });
}
MAPA.oa = [];
/* paga a reação? A Postura defensiva (opx, SW5e) paga só o ataque de oportunidade comum; mot.gratis não gasta nada (Resistir à Maré) */
const pagaComAPostura = (o, token) => !o.mot && +economiaDe(token).opx > 0;
const oportunidadePaga = (o, token) => (o.mot && o.mot.gratis) || !economiaDe(token).re || pagaComAPostura(o, token);
const oportunidadeVivas = () =>
  MAPA.oa.filter(o => Date.now() - o.ts < 180000 && MAPA.toks.has(o.e) && MAPA.toks.has(o.a) && oportunidadePaga(o, MAPA.toks.get(o.e)));
/* ---- gatilhos: movimento, ataque e conjuração ---- */
const alcanceArmaM = w => ((w.props || []).includes('alcance') || ARMADURA_ALCANCE.test(w.base || w.nome || '') ? 3 : 1.5);
const podeVer = (E, t) =>
  planoDe(E) === planoDe(t) && !(condicoesDe(t).includes('invisivel') && !veInvisivel(E, t)) && !condicoesDe(E).includes('cego') && !motivoDeNaoVer(E, t);
/* quem está em combate, é inimigo de t e ainda tem a reação */
const quemReage = token =>
  [...MAPA.toks.values()].filter(
    E =>
      E.id !== token.id &&
      opostos(E, token) &&
      economiaLigada(E) &&
      temReacaoLivre(E) &&
      !condicoesDe(E).includes('morto') &&
      !(infoDoToken(E).pv && infoDoToken(E).pv[0] <= 0) &&
      podeVer(E, token)
  );
const acaoPreparadaDe = E => {
  const p = economiaLigada(E) && economiaDe(E).prep;
  return p && p.r ? p : null;
};
const preparadaMiraEm = (p, t) => !p.alv || p.alv === t.id;
const avisaPreparada = (E, t, tx) => avisaOportunidade(t, [E], { n: 'Ação preparada', prep: 1, tx });
function movimentoReage(token, x0, y0, x1, y1) {
  try {
    if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
    if (!SESSAO || !iniciativaLigada() || !regraLigada('eco') || (x0 === x1 && y0 === y1)) return;
    const m = +gradeDoMapa().m || 1.5,
      c = tamanhoDaCelula(),
      n = Math.max(1, Math.ceil((Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / c) * 2));
    quemReage(token).forEach(inimigo => {
      const q0 = quadradosEntre(inimigo, { x: x0, y: y0, tam: token.tam, alt: alturaDe(token) });
      let mn = q0;
      for (let k = 1; k <= n; k++)
        mn = Math.min(mn, quadradosEntre(inimigo, { x: x0 + ((x1 - x0) * k) / n, y: y0 + ((y1 - y0) * k) / n, tam: token.tam, alt: alturaDe(token) }));
      const entra = d => {
          const r = Math.round(d / m);
          return q0 > r && mn <= r;
        },
        f = infoDoToken(inimigo).f,
        preparada = acaoPreparadaDe(inimigo);
      if (f && regraLigada('opo') && temTalento(f, ['haste', 'haste14'])) {
        const W = (f.armas || []).filter(w => armaHaste(w, f));
        if (W.length && entra(Math.max(...W.map(alcanceArmaM))))
          avisaOportunidade(token, [inimigo], {
            n: 'Ataque Reativo',
            tx: 'entrou no alcance de',
            d: 'Mestre de Armas de Haste: gasta a reação para um ataque corpo a corpo.',
            haste: 1,
            ...(temTalento(f, ['guerra14']) ? { mag: 1 } : {})
          });
      }
      if (f && ehSw(f) && regraLigada('opo')) tiroRapidoSw(inimigo, f, token, entra(9)); // 223
      if (preparada && preparadaMiraEm(preparada, token) && ((preparada.g === 'perto' && entra(+preparada.m || 1.5)) || preparada.g === 'mexe'))
        avisaPreparada(inimigo, token, preparada.g === 'perto' ? 'chegou perto de' : 'se moveu. Reage');
    });
  } catch (e) {}
}
/* src atacou: Sentinela de quem está colado e ações preparadas */
function reacoesAoAtaque(src, alvos, acertos) {
  try {
    if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
    if (!SESSAO || !iniciativaLigada() || !regraLigada('eco')) return;
    quemReage(src).forEach(token => {
      const f = infoDoToken(token).f,
        preparada = acaoPreparadaDe(token);
      if (
        f &&
        regraLigada('opo') &&
        !alvos.includes(token.id) &&
        metrosEntre(token, src) <= 1.51 &&
        ((acertos.length && temTalento(f, ['sentinela'])) ||
          (temTalento(f, ['sentinela14']) &&
            !alvos.every(id => {
              const a = MAPA.toks.get(id),
                g = a && infoDoToken(a).f;
              return g && temTalento(g, ['sentinela14']);
            })))
      )
        avisaOportunidade(src, [token], {
          n: 'Sentinela',
          sent: 1,
          tx: acertos.length ? 'acertou um aliado ao lado de' : 'atacou um aliado ao lado de',
          d: 'Gasta a reação para um ataque corpo a corpo.'
        });
      if (f && ehSw(f) && regraLigada('opo')) defendeFormacaoSw(token, f, src, alvos, acertos); // 223
      if (preparada && preparada.g === 'ataca' && preparadaMiraEm(preparada, src)) avisaPreparada(token, src, 'atacou. Reage');
    });
  } catch (e) {}
}
const reacoesAoDesengajar = token => {
  if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
  try {
    if (regraLigada('opo'))
      avisaOportunidade(
        token,
        quemReage(token).filter(E => {
          const f = infoDoToken(E).f;
          return f && temTalento(f, ['sentinela']) && metrosEntre(E, token) <= 1.51;
        }),
        { n: 'Sentinela', sent: 1, tx: 'usou Desengajar ao lado de', d: 'Gasta a reação para um ataque corpo a corpo.' }
      );
  } catch (e) {}
};
function conjuracaoReage(token) {
  try {
    if (SESSAO && mesaEhCyberpunk(SESSAO)) return;
    if (!SESSAO || !token || !iniciativaLigada() || !regraLigada('eco')) return;
    quemReage(token).forEach(E => {
      const f = infoDoToken(E).f,
        p = acaoPreparadaDe(E);
      if (f && regraLigada('opo') && temTalento(f, ['matamagos14']) && metrosEntre(E, token) <= 1.51)
        avisaOportunidade(token, [E], { n: 'Matador de Magos', tx: 'conjurou ao lado de', d: 'Gasta a reação para um ataque corpo a corpo.' });
      if (f && ehSw(f) && regraLigada('opo')) interrompePoderSw(E, f, token); // 223
      if (p && p.g === 'conjura' && preparadaMiraEm(p, token)) avisaPreparada(E, token, 'conjurou. Reage');
    });
  } catch (e) {}
}

/* ---- Conjurador de Guerra: magia no lugar do ataque de oportunidade ---- */
const magiaUmAlvo = (f, sp) => {
  const d = magiaDoCatalogo(f, sp.nome);
  return d && sp.prep !== false && tipoDeAcaoDaMagia(d) === 'ac' && (d.kind === 'ATQ' || ATRIBUTO_DA_SIGLA[d.kind]) && !areaDaMagia(f, d, sp) && !zonaDe(d, sp)
    ? d
    : null;
};
function magiaPronta(ficha, contas, i) {
  const magia = ficha.magias[i];
  if (!magia) return null;
  if (!+magia.nv) return { i, modo: 'free', lv: 0, tx: 'truque' };
  return magiaMaisBarata(
    ficha,
    contas,
    String(magia.nome || '')
      .trim()
      .toLowerCase()
  );
}
function magiasDoConjuradorDeGuerra(ficha) {
  if (!ficha || !temTalento(ficha, ['guerra', 'guerra14'])) return [];
  const contas = calcula(ficha);
  return (ficha.magias || [])
    .map((sp, i) => ({ i, sp }))
    .filter(x => magiaUmAlvo(ficha, x.sp))
    .sort((a, b) => +a.sp.nv - +b.sp.nv)
    .map(x => {
      const M = magiaPronta(ficha, contas, x.i);
      return M && { i: x.i, n: x.sp.nome, tx: M.tx };
    })
    .filter(Boolean)
    .slice(0, 5);
}
/* conjura na hora, já pago: usa o alvo que disparou a reação */
function magiaSolta(ficha, i, modo, nivel, a) {
  if (a) marcaAlvos([a]);
  const c0 = idDaFichaAberta;
  idDaFichaAberta = ficha.id;
  COMBATE.mag = null;
  COMBATE.tpE = null;
  try {
    conjuraMagia(i, modo, nivel);
  } finally {
    if (view !== 'sessao') idDaFichaAberta = c0;
  }
}
function oportunidadeMagia(token, alvo, i) {
  const ficha = minhaFicha();
  if (!ficha || token.membro !== usuarioLogado.id) return;
  const magiaPreparada = magiaPronta(ficha, calcula(ficha), i),
    magia = ficha.magias[i];
  if (!magiaPreparada || !magia) {
    avisaNaMesa('Sem espaço de magia para isso.');
    return;
  }
  gravaEconomia(token, { re: 1 });
  COMBATE.reac = true;
  desenhaIniciativa();
  const perde = dev => {
    if (!dev) gastaMagia(ficha, magiaPreparada);
    salvaFicha(ficha);
    desenhaIniciativa();
  };
  esperaContramagica(
    token,
    magia.nome,
    magiaPreparada.lv,
    () => {
      if (pagaSemEspaco(magiaPreparada)) {
        gastaMagia(ficha, magiaPreparada);
        salvaFicha(ficha);
      }
      magiaSolta(ficha, i, pagaSemEspaco(magiaPreparada) ? 'free' : magiaPreparada.modo, magiaPreparada.lv, alvo);
    },
    perde
  );
}

/* ---- ação Preparar ----
   Fica em eco.prep e some sozinha no começo do próximo turno, como na regra. Magia preparada gasta o espaço e a concentração na hora. */
const GATILHOS_DA_PREPARADA = [
  ['perto', 'Um inimigo chegar perto'],
  ['mexe', 'Um inimigo se mover'],
  ['ataca', 'Um inimigo atacar'],
  ['conjura', 'Um inimigo conjurar'],
  ['mao', 'Outro gatilho: eu solto na hora']
];
const ETIQUETA_DE_PREPARADA = ' (preparada)';
const preparadaTexto = p => {
  const a = p.alv && MAPA.toks.get(p.alv),
    q = a ? nomeVisto(a) : 'um inimigo';
  return (
    (p.r.n || '') +
    ' quando ' +
    ({ perto: q + ' chegar a ' + String(p.m).replace('.', ',') + ' m', mexe: q + ' se mover', ataca: q + ' atacar', conjura: q + ' conjurar' }[p.g] ||
      p.tx ||
      'você soltar')
  );
};
/* magia preparada depende da concentração continuar */
function preparadaVale(token) {
  const p = acaoPreparadaDe(token);
  if (!p) return null;
  if (p.r.t === 'mag' && token.membro === usuarioLogado.id) {
    const f = minhaFicha();
    if (f && f.conc !== p.r.n + ETIQUETA_DE_PREPARADA) {
      gravaEconomia(token, { prep: undefined });
      avisaNaMesa('✦ Você perdeu a concentração em ' + p.r.n + ': a magia preparada se foi.');
      return null;
    }
  }
  return p;
}
function preparadaOpcoes(token) {
  const info = infoDoToken(token),
    f = info.f,
    opcoes = [];
  if (f) {
    (f.armas || []).forEach((w, k) => {
      if (w.ativa !== false && armaServeNaForma(f, w)) opcoes.push(['Ataque', { t: 'arma', k, n: w.nome }]);
    });
    if (token.membro === usuarioLogado.id) {
      const contas = calcula(f);
      (f.magias || []).forEach((magia, k) => {
        const d = magiaDoCatalogo(f, magia.nome);
        if (!d || magia.prep === false || tipoDeAcaoDaMagia(d) !== 'ac') return;
        const M = magiaPronta(f, contas, k);
        if (M) opcoes.push(['Magia', { t: 'mag', i: k, modo: M.modo, lv: M.lv, n: magia.nome }, M.tx]);
      });
    }
  } else if (info.mon)
    (info.mon.ac || []).forEach((x, k) => {
      if (x.n && x.atk !== '' && x.atk != null) opcoes.push(['Ataque', { t: 'arma', k, n: x.n }]);
    });
  return opcoes;
}
function preparadaHTML(token) {
  const opcoes = preparadaOpcoes(token),
    g = n => opcoes.map((x, k) => (x[0] === n ? `<option value="${k}">${esc(x[1].n)}${x[2] ? ' · ' + esc(x[2]) : ''}</option>` : '')).join(''),
    ataques = g('Ataque'),
    magias = g('Magia'),
    lista = [...MAPA.toks.values()].filter(x => opostos(x, token) && !x.oculto && tokenVisivel(x) && planoVisivel(x) && !condicoesDe(x).includes('morto'));
  COMBATE.prep = { t: token.id, O: opcoes };
  return (
    `<h3>⏳ Preparar uma ação</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 12px">Gasta a ação agora e a reação na hora. Vale até o começo do` +
    ` próximo turno de ${esc(infoDoToken(token).nome)}.</p>\n <div class="prepf"><div><label for="pp-g">Quando</label>` +
    `<select id="pp-g">` +
    GATILHOS_DA_PREPARADA.map(([k, n]) => `<option value="${k}">${n}</option>`).join('') +
    `</select></div><div id="pp-mb"><label for="pp-m">Distância</label><select id="pp-m">` +
    [1.5, 3, 6, 9, 18, 36].map(x => `<option value="${x}">a até ${String(x).replace('.', ',')} m</option>`).join('') +
    `</select></div><div id="pp-ab"><label for="pp-a">Quem</label><select id="pp-a">` +
    `<option value="">Qualquer inimigo</option>` +
    lista.map(x => `<option value="${esc(x.id)}">${esc(nomeVisto(x))}</option>`).join('') +
    `</select></div><div id="pp-tb" hidden><label for="pp-t">Qual é o gatilho</label>` +
    `<input id="pp-t" maxlength="80" placeholder="Ex.: alguém abrir a porta"></div>\n ` +
    `<div><label for="pp-r">O que fazer</label>` +
    `<select id="pp-r">${ataques ? `<optgroup label="Um ataque">${ataques}</optgroup>` : ''}${magias ? `<optgroup label="Uma magia">${magias}</optgroup>` : ''}` +
    `<option value="x">Outra coisa</option></select></div><div id="pp-xb"${opcoes.length ? ' hidden' : ''}>` +
    `<label for="pp-x">Descreva</label>` +
    `<input id="pp-x" maxlength="80" placeholder="Ex.: puxar a alavanca, correr para a porta"></div></div>\n ` +
    `<p class="mute" id="pp-av"` +
    ` style="font-size:13px;margin:10px 0 0" hidden>A magia gasta o espaço e a sua concentração agora. Se a concentração` +
    ` cair ou o gatilho não vier, ela se perde.</p>` +
    `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:14px">` +
    `<button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="prepok">Preparar</button></div>`
  );
}
document.addEventListener('change', e => {
  if (!/^pp-[gr]$/.test(e.target.id || '')) return;
  const valor = $('#pp-g').value,
    r = $('#pp-r').value,
    o = ((COMBATE.prep || {}).O || [])[+r];
  $('#pp-mb').hidden = valor !== 'perto';
  $('#pp-ab').hidden = valor === 'mao';
  $('#pp-tb').hidden = valor !== 'mao';
  $('#pp-xb').hidden = r !== 'x';
  $('#pp-av').hidden = !(r !== 'x' && o && o[1].t === 'mag');
});
function fazPreparada(token, preparada) {
  const nome = infoDoToken(token).nome,
    ok = () => {
      gravaEconomia(token, { prep: preparada });
      desenhaIniciativa();
      mostraRolagem({ label: nome + ' · Preparar', total: '⏳', det: esc(preparadaTexto(preparada)) });
      publicaNaMesa({ label: nome + ' · Preparar', total: '⏳', det: 'Preparou uma ação.' });
    };
  pedeAcao(
    'ac',
    gasto => {
      if (preparada.r.t !== 'mag') {
        gastaAcao(gasto, token);
        ok();
        return;
      }
      const ficha = minhaFicha();
      if (!ficha) return;
      const M = { i: preparada.r.i, modo: preparada.r.modo, lv: preparada.r.lv, res: preparada.r.res },
        paga = () => {
          gastaAcao(gasto, token);
          if (M.modo === 'slot' || M.modo === 'pact') gravaEconomia(token, { mgs: 1 });
          if (M.modo !== 'free') gastaMagia(ficha, M);
        };
      esperaContramagica(
        token,
        preparada.r.n,
        +preparada.r.lv || 0,
        () => {
          conjuracaoReage(token);
          paga();
          ficha.conc = preparada.r.n + ETIQUETA_DE_PREPARADA;
          salvaFicha(ficha);
          if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
          ok();
        },
        dev => {
          if (dev) gastaAcao(gasto, token);
          else paga();
          salvaFicha(ficha);
          desenhaIniciativa();
        }
      );
    },
    { src: token }
  );
}
function preparadaCard(o, token, A_, so) {
  const p = acaoPreparadaDe(token);
  if (!p) return '';
  const h =
    `<p style="margin:0 0 10px"><b>${esc(nomeVisto(A_))}</b> ${esc(o.mot.tx || '')} ` +
    `<b>${esc(infoDoToken(token).nome)}</b>.</p><div class="reaos"><div class="reao">` +
    `<button class="btn pri" data-a="oaatk" data-v="${esc(o.id)}" data-k="0"><span>⚡ ${esc(p.r.n)}</span>` +
    `<small>Solta a ação preparada e gasta a reação</small></button></div></div>` +
    `<button class="btn ghost reanao" data-a="oanao" data-v="${esc(o.id)}">Esperar outro gatilho</button>`;
  return so ? h : `<div class="card" style="margin:0 0 8px"><b>⏳ Ação preparada</b>${h}</div>`;
}
/* solta magia ou outra coisa; ataque com arma segue pelo caminho da oportunidade */
function soltaPreparada(token, alvo) {
  const preparada = preparadaVale(token);
  if (!preparada) return;
  gravaEconomia(token, { re: 1, prep: undefined });
  if (token.membro === usuarioLogado.id) COMBATE.reac = true;
  desenhaIniciativa();
  const nome = infoDoToken(token).nome;
  if (preparada.r.t === 'mag') {
    const ficha = minhaFicha();
    if (!ficha) return;
    ficha.conc = '';
    salvaFicha(ficha);
    COMBATE.semConj = 1;
    try {
      magiaSolta(ficha, preparada.r.i, 'free', preparada.r.lv, alvo);
    } finally {
      COMBATE.semConj = 0;
    }
    return;
  }
  mostraRolagem({ label: nome + ' · ação preparada', total: '⚡', det: esc(preparada.r.n) });
  publicaNaMesa({ label: nome + ' · ⚡ ação preparada', total: '⚡', det: esc(preparada.r.n) });
}
/* o turno voltou sem gatilho: a energia da magia se dissipa */
function limpaPreparada() {
  try {
    const ficha = SESSAO && minhaFicha(),
      t = SESSAO && meuTokenNaCena();
    if (!ficha || !t || !String(ficha.conc || '').endsWith(ETIQUETA_DE_PREPARADA) || (iniciativaLigada() && acaoPreparadaDe(t))) return;
    const n = ficha.conc.slice(0, -ETIQUETA_DE_PREPARADA.length);
    ficha.conc = '';
    salvaFicha(ficha);
    if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
    avisaNaMesa('✦ ' + n + ' não foi solta a tempo: a magia preparada se dissipou.');
  } catch (e) {}
}

/* avisa quem controla cada inimigo */
function avisaOportunidade(token, L, mot) {
  L.forEach(E => {
    const o = { id: 'cn' + uid(), e: E.id, a: token.id, ts: Date.now(), ...(mot ? { mot } : {}) };
    if (E.membro ? E.membro === usuarioLogado.id : podeMexerNoToken(E)) recebeOportunidade(o);
    else {
      gravaObjeto({
        id: o.id,
        tipo: 'cnd',
        dados: { tok: E.id, mb: E.membro || null, add: [], oa: { a: token.id, ...(mot ? { mot } : {}) }, de: meuApelido(), ts: o.ts }
      });
      if (SESSAO.souMestre) recebeOportunidade(o);
    }
  });
}
const motivoDaOportunidade = o => (o.mot && o.mot.n) || '';
/* mostra a próxima que for minha, se não houver outra caixa aberta */
function oportunidadeProx() {
  if (!SESSAO || reacaoAberta()) return;
  const o = oportunidadeVivas().find(x => {
    const E = MAPA.toks.get(x.e);
    return E && E.membro === usuarioLogado.id && !x.vi;
  });
  if (o) oportunidadeCaixa(o);
}
function oportunidadeCaixa(o) {
  o.vi = 1;
  desenhaCaixaDaReacao(
    `<div id="oam"><h3>` +
      (o.mot && o.mot.prep ? '⏳ O gatilho aconteceu' : '⚡ ' + esc(motivoDaOportunidade(o) || 'Ataque de oportunidade')) +
      `</h3>${oportunidadeCard(o, true)}</div>`
  );
  desenhaSalvaguardas();
}
function recebeOportunidade(oportunidade) {
  if (MAPA.oa.some(x => x.id === oportunidade.id)) return;
  {
    const E = MAPA.toks.get(oportunidade.e);
    if (E && E.membro === usuarioLogado.id && oportunidade.mot && modoDaReacao(minhaFicha(), oportunidade.mot.n) === 'n') return;
    if (E && oportunidade.mot && oportunidade.mot.prep && !preparadaVale(E)) return;
  }
  MAPA.oa = [
    ...oportunidadeVivas().filter(x => !(x.e === oportunidade.e && x.a === oportunidade.a && motivoDaOportunidade(x) === motivoDaOportunidade(oportunidade))),
    oportunidade
  ];
  desenhaSalvaguardas();
  const token = MAPA.toks.get(oportunidade.e),
    A_ = MAPA.toks.get(oportunidade.a);
  if (!token || !A_) return;
  if (navigator.vibrate)
    try {
      navigator.vibrate(60);
    } catch (e) {}
  if (token.membro === usuarioLogado.id && !reacaoAberta()) oportunidadeCaixa(oportunidade);
  else avisaNaMesa('⚡ ' + nomeVisto(A_) + (oportunidade.mot ? ' ' + oportunidade.mot.tx + ' ' : ' saiu do alcance de ') + infoDoToken(token).nome + '.');
}
function oportunidadeCard(oportunidade, so) {
  const token = MAPA.toks.get(oportunidade.e),
    alvo = MAPA.toks.get(oportunidade.a),
    info = infoDoToken(token),
    L = info.f
      ? (info.f.armas || []).map((w, k) => [
          k,
          w.nome,
          (oportunidade.mot && oportunidade.mot.mare) || !armaServeNaForma(info.f, w) || !armaServeNoRevide(oportunidade.mot, w)
        ])
      : ((info.mon && info.mon.ac) || []).map((x, k) => [k, x.n, x.atk === '' || x.atk == null || !/alcance/i.test(x.al || '')]);
  if (oportunidade.mot && oportunidade.mot.prep) return preparadaCard(oportunidade, token, alvo, so);
  const ataques =
    (oportunidade.mot && oportunidade.mot.mare ? botoesDaMareHTML(oportunidade) : '') + // Resistir à Maré (223)
    L.filter(x => !x[2] && !(oportunidade.mot && oportunidade.mot.haste && info.f && !armaHaste(info.f.armas[x[0]], info.f)))
      .slice(0, 6)
      .map(([k, n]) => `<button class="btn sm pri" data-a="oaatk" data-v="${esc(oportunidade.id)}" data-k="${k}">⚔ ${esc(n)}</button>`)
      .join('') +
    (token.membro === usuarioLogado.id && (!oportunidade.mot || oportunidade.mot.mag)
      ? magiasDoConjuradorDeGuerra(info.f)
          .map(
            x =>
              `<button class="btn sm" data-a="oaatk" data-v="${esc(oportunidade.id)}" data-k="m${x.i}"` +
              ` title="Conjurador de Guerra: ${esc(x.tx)}">✦ ${esc(x.n)}</button>`
          )
          .join('')
      : '');
  const h =
    `<p style="margin:0 0 8px;font-size:14px"><b>${esc(nomeVisto(alvo))}</b> ${oportunidade.mot ? esc(oportunidade.mot.tx) : 'saiu do alcance de'} ` +
    `<b>${esc(info.nome)}</b>. ${oportunidade.mot ? esc(oportunidade.mot.d) : pagaComAPostura(oportunidade, token) ? 'Sai da Postura defensiva, sem gastar a reação.' : 'Gasta a reação.'}` +
    (token.membro && token.membro !== usuarioLogado.id ? ' <span class="mute">O jogador também recebeu o aviso; use aqui se ele não puder.</span>' : '') +
    `</p><div class="row" style="gap:6px;flex-wrap:wrap">` +
    (ataques || `<button class="btn sm pri" data-a="oaatk" data-v="${esc(oportunidade.id)}" data-k="-1">⚡ Marcar reação</button>`) +
    `<button class="btn sm ghost" data-a="oanao" data-v="${esc(oportunidade.id)}">Deixar passar</button></div>`;
  return so ? h : `<div class="card" style="margin:0 0 8px"><b>⚡ ${oportunidade.mot ? esc(oportunidade.mot.n) : 'Ataque de oportunidade'}</b>${h}</div>`;
}

/* ---- recarga, usos por dia e ações lendárias dos monstros ---- */
/* dados.mu = {rec:{'ac.2':1}, dia:{'ac.3':1}, le:usadas, leu:[índices sem repetir], rl:usadas} */
function usoDisponivel(token, g, i) {
  const m = infoDoToken(token).mon,
    x = m && (m[g] || [])[i],
    usos = usosDoMonstro(x),
    chave = g + '.' + i,
    M = usosDoToken(token);
  if (!x) return { ok: true };
  if (g === 'le' && iniciativaLigada() && entradaDoToken(token)) {
    const n = (+m.leN || 3) - (+M.le || 0);
    if (n < 1) return { ok: false, txt: 'As ações lendárias desta rodada acabaram. Elas voltam no começo do turno de ' + infoDoToken(token).nome + '.' };
    if ((M.leu || []).includes(i)) return { ok: false, txt: 'Esta ação lendária só pode ser usada de novo depois do próximo turno da criatura.' };
  }
  if (usos.rec && (M.rec || {})[chave])
    return {
      ok: false,
      txt: 'Ainda não recarregou. No começo de cada turno da criatura o app rola 1d6 e ela volta com ' + (usos.rec < 6 ? usos.rec + ' ou mais' : '6') + '.'
    };
  if (usos.dia && (+(M.dia || {})[chave] || 0) >= usos.dia) return { ok: false, txt: 'Os usos do dia acabaram (' + usos.dia + '/' + usos.dia + ').' };
  return { ok: true };
}
function marcaUsoDoMonstro(token, grupo, i) {
  const m = infoDoToken(token).mon,
    acao = m && (m[grupo] || [])[i];
  if (!acao || !podeMexerNoToken(token)) return;
  const usos = usosDoMonstro(acao),
    k = grupo + '.' + i,
    M = { ...usosDoToken(token) };
  let mud = false;
  if (usos.rec) {
    M.rec = { ...(M.rec || {}), [k]: 1 };
    mud = true;
  }
  if (usos.dia) {
    M.dia = { ...(M.dia || {}), [k]: (+(M.dia || {})[k] || 0) + 1 };
    mud = true;
  }
  if (grupo === 'le' && iniciativaLigada() && entradaDoToken(token)) {
    M.le = (+M.le || 0) + 1;
    if (/não pode usar esta ação de novo/i.test(acao.t || '')) M.leu = [...(M.leu || []), i];
    MAPA.leX = MAPA.leX || {};
    MAPA.leX[token.id] = vezAtual();
    mud = true;
  }
  if (mud) salvaDadosDoToken(token, { mu: M });
}
/* antes de usar uma habilidade de monstro do mapa: confere usos e ação, marca e segue */
function antesDoAtaqueDoMonstro(botao, atk, go) {
  const token = tokenDoMonstro(botao.dataset.id),
    grupo = botao.dataset.g,
    i = +botao.dataset.i;
  if (!token || !podeMexerNoToken(token)) {
    go();
    return;
  }
  if (!podeAgir(() => antesDoAtaqueDoMonstro(botao, atk, go))) return;
  if (atk) {
    const q = (monstrosMostrados[botao.dataset.id] || {})[grupo],
      z = q && q[i];
    if (z && !confirmaAtaque(alcanceDoMonstro(z), token, () => antesDoAtaqueDoMonstro(botao, atk, go))) return;
  }
  const pas = !SESSAO.souMestre;
  const vai = () => {
    const tp = { ac: atk ? 'atk' : 'ac', bo: 'bo', re: 're' }[grupo] || null;
    pedeAcao(
      tp,
      G => {
        COMBATE.volta = { t: token.id, eco: idDoTurnoAtual(token) ? economiaDe(token) : undefined, mu: usosDoToken(token) };
        gastaAcao(G, token);
        marcaUsoDoMonstro(token, grupo, i);
        if (pas) COMBATE.passe = true;
        try {
          go();
        } finally {
          COMBATE.passe = false;
        }
      },
      { src: token }
    );
  };
  const L = usoDisponivel(token, grupo, i);
  if (L.ok) {
    vai();
    return;
  }
  COMBATE.mon = vai;
  abreJanela(
    `<h3>⏳ Indisponível</h3><p>${esc(L.txt)}</p><div class="row" style="justify-content:flex-end;gap:8px">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button>` +
      (SESSAO.souMestre ? '<button class="btn pri" data-a="monlib">🔓 Usar mesmo assim</button>' : '') +
      `</div>`
  );
}
function devolveUsoDoMonstro(v) {
  const t = v && MAPA.toks.get(v.t);
  if (t) salvaDadosDoToken(t, { mu: Object.keys(v.mu || {}).length ? v.mu : undefined, ...(v.eco ? { eco: v.eco } : {}) });
}
/* selo de uso ao lado do nome, na ficha do monstro aberta pelo mapa */
function monstroInicio(ent) {
  if (!SESSAO || !SESSAO.souMestre || MAPA.v2 === false) return;
  esqueceAlvoDoPainel(); // mod/mesa/170
  const out = [];
  tokensDaEntrada(ent).forEach(token => {
    const monstro = infoDoToken(token).mon,
      M = usosDoToken(token);
    if (!monstro) return;
    const usosNovos = { ...M };
    let mud = false;
    if (usosNovos.le || usosNovos.leu) {
      delete usosNovos.le;
      delete usosNovos.leu;
      mud = true;
    }
    const P = Object.keys(usosNovos.rec || {});
    if (P.length) {
      usosNovos.rec = { ...usosNovos.rec };
      P.forEach(k => {
        const [g, i] = k.split('.'),
          x = (monstro[g] || [])[+i],
          u = usosDoMonstro(x),
          d = sorteiaFace(6);
        if (!x || d >= u.rec) {
          delete usosNovos.rec[k];
          out.push('✅ ' + (x ? x.n.replace(/\s*\(.*/, '') : '') + ' recarregou (' + d + ')');
        } else out.push('⏳ ' + x.n.replace(/\s*\(.*/, '') + ' não recarregou (' + d + ')');
      });
      if (!Object.keys(usosNovos.rec).length) delete usosNovos.rec;
      mud = true;
    }
    if (mud) salvaDadosDoToken(token, { mu: Object.keys(usosNovos).length ? usosNovos : undefined });
  });
  MAPA.recMsg = out.length ? { e: ent.id, txt: out.join(' · ') } : null;
  if (out.length) setTimeout(() => avisaNaMesa('🎲 ' + ent.dados.n + ': ' + out.join(' · ')), 1300);
  desenhaIniciativa();
}
/* especiais do monstro da vez, no painel do mestre */
function monstroEspecieHTML(token) {
  const m = infoDoToken(token).mon;
  if (!m) return '';
  const lista = ['ac', 'bo', 're'].flatMap(g => (m[g] || []).map((x, i) => [g, i, x, usosDoMonstro(x)])).filter(z => z[3].rec || z[3].dia);
  const msg =
    MAPA.recMsg && objetoDaIniciativa() && MAPA.recMsg.e === objetoDaIniciativa().dados.vez
      ? `<div style="font-size:12.5px;margin-top:5px">🎲 ${esc(MAPA.recMsg.txt)}</div>`
      : '';
  if (!lista.length) return msg;
  return (
    `${msg}<div class="chips" style="margin-top:6px">` +
    lista
      .map(([g, i, x, u]) => {
        const ok = usoDisponivel(token, g, i).ok;
        return (
          `<button class="chip${ok ? ' on' : ''}" data-a="monrec" data-id="${esc(token.id)}" data-v="${g}.${i}"` +
          ` title="Toque para mudar" style="font-size:12px">${ok ? '✓' : '⏳'} ${esc(x.n.replace(/\s*\(.*/, ''))}</button>`
        );
      })
      .join('') +
    `</div>`
  );
}
const vezAtual = () => {
  const I = objetoDaIniciativa();
  return I ? I.dados.vez + '|' + I.dados.r : '';
};
const leAtaque = (m, x) => {
  const k = String(x.t || '').match(/faz (?:um|dois|três) ataques? de ([^.,;]+)/i);
  if (!k) return -1;
  const n = tiraAcentos(k[1].trim());
  return (m.ac || []).findIndex(a => a.atk !== '' && a.atk != null && tiraAcentos(a.n.replace(/\s*\(.*/, '')) === n);
};
/* depois do turno de outra criatura, oferece as ações lendárias */
function leHTML() {
  if (!SESSAO || !SESSAO.souMestre || !iniciativaLigada() || !regraLigada('len')) return '';
  const I = objetoDaIniciativa();
  if (!Object.keys(I.dados.tf || {}).length) return '';
  const vz = vezAtual();
  return [...MAPA.toks.values()]
    .filter(token => {
      const m = infoDoToken(token).mon;
      return (
        m &&
        (m.le || []).some(x => x.n) &&
        entradaDoToken(token) &&
        !ehAVezDoToken(token) &&
        !incapacitadoPor(token) &&
        !(+(token.dados || {}).max > 0 && +(token.dados || {}).hp === 0) &&
        (MAPA.leX || {})[token.id] !== vz &&
        (+m.leN || 3) - (+usosDoToken(token).le || 0) > 0
      );
    })
    .map(token => {
      const m = infoDoToken(token).mon,
        n = (+m.leN || 3) - (+usosDoToken(token).le || 0);
      return (
        `<div class="card" style="margin:0 0 8px">` +
        `<div class="row" style="gap:8px"><b style="flex:1">👑 ${esc(infoDoToken(token).nome)}: ação lendária</b>` +
        `<span class="mute" style="font-size:13px">${n} de ${+m.leN || 3}</span></div>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">` +
        m.le
          .map((x, i) =>
            x.n
              ? `<button class="btn sm" data-a="leusa" data-id="${esc(token.id)}" data-i="${i}"` +
                ` title="${esc(x.t || '')}"${usoDisponivel(token, 'le', i).ok ? '' : ' disabled'}>${esc(x.n)}</button>`
              : ''
          )
          .join('') +
        `<button class="btn sm ghost" data-a="lepassa" data-id="${esc(token.id)}">Agora não</button></div></div>`
      );
    })
    .join('');
}
const resistenciasLendarias = token => {
  const m = infoDoToken(token).mon,
    x = m && (m.tr || []).find(z => /resist[êe]ncia lend[áa]ria/i.test(z.n || ''));
  return x ? Math.max(0, usosDoMonstro(x).dia - (+usosDoToken(token).rl || 0)) : 0;
};
const combateExtraHTML = () =>
  avisoDeOcultosHTML() + // quem os jogadores sentiriam (226)
  (SESSAO && iniciativaLigada()
    ? oportunidadeVivas()
        .filter(o => !$(`#oam [data-v="${CSS.escape(o.id)}"]`))
        .map(o => oportunidadeCard(o))
        .join('') + leHTML()
    : '');

/* falhou de novo na salvaguarda repetida: a condição piora. rep.falhaRep: continua podendo repetir · rep.falhaDur: rodadas que dura */
function segundaFalha(efeito, condicao, token) {
  const { at, cd, falhaRep, falhaDur } = efeito.rep;
  return {
    ...efeito,
    cond: [condicao],
    rep: falhaRep ? { at, cd, q: 'fim' } : undefined,
    ...(falhaDur ? { rest: falhaDur, q: 'ini', anc: token.id } : falhaRep ? {} : { livre: 1 })
  };
}
/* Maestria de Sentinela (SW5e): ataca de oportunidade mesmo quem usou Desengajar */
function maestriaDeSentinela(token) {
  const { f: ficha } = infoDoToken(token);
  return !!ficha && temEscolhaSw(ficha, 'sentinel_mastery');
}
