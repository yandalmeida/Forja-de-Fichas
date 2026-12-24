function usosRestantes(f, c, id) {
  const R_ = recursosDaFicha(f, c).find(x => x.id === id);
  return R_ ? { R_, resta: R_.max - (+(f.res || {})[id] || 0) } : { R_: null, resta: 0 };
}
function gastaUsos(id, q) {
  mudaFicha(g => {
    g.res = g.res || {};
    g.res[id] = (+g.res[id] || 0) + q;
  });
}

/* o alvo de uma cura: o token marcado (aliado) ou o próprio, se nada estiver marcado */
function alvoDaCura(tk) {
  const marcados = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(Boolean);
  if (marcados.length > 1) return { erro: 'Marque só uma criatura para curar.' };
  return { alvo: marcados[0] || tk };
}

/* Toque do Médico: a Mão da Cura tira uma destas condições (a primeira que o alvo tiver) */
const CONDICOES_DO_MEDICO = ['atordoado', 'cego', 'envenenado', 'paralisado', 'surdo'];
function tiraCondicaoDoMedico(t) {
  const conds = ((t.dados || {}).cond || []).slice(),
    tira = CONDICOES_DO_MEDICO.find(k => conds.includes(k));
  if (!tira) return '';
  if (podeMexerNoToken(t)) salvaDadosDoToken(t, { cond: conds.filter(k => k !== tira) });
  else avisaNaMesa('Toque do Médico: ' + infoDoToken(t).nome + ' perde a condição ' + nomeDaCondicao(tira) + ' (quem controla o token tira).');
  return tira;
}

/* cura aplicada no token (mesa) ou na própria ficha (fora da mesa) */
function curaNoAlvo(f, c, alvo, v) {
  if (alvo) danoAplica(alvo.id, v, '', f.nome, true);
  else
    mudaFicha(g => {
      g.pv.atual = Math.min(c.pv, (+g.pv.atual || 0) + v);
    });
}

/* reservas de dados de cura: até quantos dados por uso e se dá para curar outra pessoa */
function reservaDeCuraHTML(f, c, id) {
  const cfg = RESERVAS_DE_CURA[id],
    { R_, resta } = usosRestantes(f, c, id);
  if (!cfg || !R_) return '';
  const maximo = Math.min(resta, cfg.maxPorUso(f, c)),
    botoes = Array.from({ length: maximo }, (_, i) => i + 1)
      .map(n => `<button class="btn sm${n === maximo ? ' pri' : ''}" data-a="dadoscurafaz" data-r="${id}" data-v="${n}">${n}d${cfg.lado}</button>`)
      .join('');
  return (
    `<h3>${esc(R_.n)}</h3><p class="mute" style="margin:0 0 10px">${esc(cfg.nota)} Restam ${resta} dado(s)` +
    ((cfg.maxPorUso(f, c) < 99 ? '; até ' + cfg.maxPorUso(f, c) + ' por vez' : '') +
      `.` +
      (cfg.outros && SESSAO ? ' Marque quem vai receber (sem marcar, é você).' : '') +
      `</p>`) +
    `<div class="row" style="gap:6px;flex-wrap:wrap">${botoes || '<span class="mute">Sem dados até o descanso longo.</span>'}</div>` +
    `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}

/* botões extras nas linhas de recurso (030-recursos-classe) */
function protecaoArcanaAoConjurar(f, c, def, circulo) {
  if (!def || def.esc !== 'Abjuração' || !(circulo >= 1)) return;
  const R_ = recursosDaFicha(f, c).find(x => x.id === 'protecao');
  if (!R_) return;
  f.res = f.res || {};
  if (!f.protArc) {
    f.protArc = true;
    f.res.protecao = 0;
    avisaNaMesa('🛡 Proteção Arcana criada: ' + R_.max + ' PV. Ela recebe o dano no seu lugar até o próximo descanso longo.');
    return;
  }
  const antes = R_.max - (+f.res.protecao || 0);
  f.res.protecao = Math.max(0, (+f.res.protecao || 0) - 2 * circulo);
  const depois = R_.max - f.res.protecao;
  if (depois > antes) avisaNaMesa('🛡 Proteção Arcana: +' + (depois - antes) + ' PV (' + depois + '/' + R_.max + ').');
}
/* devolve o dano que sobra para a pessoa depois de a proteção absorver o que puder */
const dadoDaEstrela = f => (nivelNaClasse(f, 'druida') >= 10 ? '2d8' : '1d8');
function constelacaoHTML(f, trocando) {
  const botoes = Object.entries(CONSTELACOES)
    .map(
      ([k, x]) =>
        `<button class="btn" style="text-align:left;width:100%" data-a="estrelaliga" data-v="${k}"><b>${x.n}</b><br>` +
        `<small class="mute">${esc(x.t)}</small></button>`
    )
    .join('');
  return (
    `<h3>✨ Forma Estrelada</h3><p class="mute" style="margin:0 0 10px">` +
    (trocando ? 'Troque a constelação (sem gastar Forma Selvagem).' : 'Ação bônus, gasta uma Forma Selvagem. Dura 10 minutos.') +
    `</p>` +
    `<div style="display:grid;gap:8px">${botoes}</div>` +
    `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
/* põe (ou tira) a arma do Arqueiro e guarda a constelação na ficha; chamar dentro de upd */
function poeConstelacao(g, k) {
  g.armas = (g.armas || []).filter(w => !w.estrela);
  g.estrela = k || '';
  if (k === 'arqueiro')
    g.armas.push({
      nome: 'Arqueiro Estrelado',
      dado: dadoDaEstrela(g),
      tipo: 'radiante',
      flag: 'r',
      props: [],
      prof: true,
      bonus: 0,
      attr: 'sab',
      kg: 0,
      obs: 'Forma Estrelada · ação bônus · ataque mágico a até 18 m',
      ativa: true,
      estrela: 1
    });
}
/* Cálice: cura extra ao curar com magia que gasta espaço (conjuraMagia) */
function calice(f, c) {
  if (f.estrela !== 'calice') return;
  const r = rolaExpressao(dadoDaEstrela(f) + comSinal(c.m.sab)),
    v = Math.max(0, r.total);
  setTimeout(() => {
    const g = fichaAberta();
    if (!g) return;
    curaNoAlvo(g, calcula(g), SESSAO ? tokenDaFichaAberta() : null, v);
    mostraRolagem({ label: '✨ Cálice (Forma Estrelada)', total: '+' + v, det: esc(r.det || '') + ' · em você', mudo: true });
  }, 600);
}

/* ---------- bárbaros ao entrar em fúria ---------- */
const bonusDeFuria = f => (nivelNaClasse(f, 'barbaro') >= 16 ? 4 : nivelNaClasse(f, 'barbaro') >= 9 ? 3 : 2);
function forcaVital(f) {
  const tk = SESSAO ? tokenDaFichaAberta() : null;
  const marcados = tk ? [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(t => t && t.id !== tk.id) : [];
  if (tk && marcados.length !== 1) return avisaNaMesa('Marque a criatura (a até 3 m) que recebe os PV temporários.');
  const alvo = marcados[0];
  if (alvo && metrosEntre(tk, alvo) > 3.01) return avisaNaMesa('Força Vital: precisa estar a até 3 m.');
  const r = rolaExpressao(bonusDeFuria(f) + 'd6'),
    v = Math.max(0, r.total);
  if (alvo) danoAplica(alvo.id, v, 'temp', 'Força Vital', true, true);
  mostraRolagem({ label: '🌿 Força Vital' + (alvo ? ' · ' + infoDoToken(alvo).nome : ''), total: '+' + v + ' temp.', det: esc(r.det || ''), mudo: true });
}

/* ---------- magias com ação bônus repetida enquanto durarem ----------
   Passo Distante: a cada turno, ação bônus para se teletransportar de novo até 18 m (o token se move à mão).
   Aljava Veloz: entra como ataque bônus de 2 ataques em ataquesPorAcao (20-mesa/050). */
function passoDistante() {
  const tk = SESSAO ? tokenDaFichaAberta() : null;
  const aviso = () => avisaNaMesa('🌀 Passo Distante: teletransporte-se até 18 m para um espaço desocupado que você vê (arraste o seu token).');
  if (!tk) return aviso();
  pedeAcao('bo', g => {
    gastaAcao(g, tk);
    aviso();
  });
}

/* ---------- Galhos da Árvore (bárbaro da Árvore do Mundo de 2024, 6º) ----------
   Reação em fúria, quando alguém que você vê começa o turno a até 9 m: FOR (CD 8 + FOR + proficiência) ou é puxado para perto de você
   (o token se move à mão) e fica com deslocamento 0 até o fim do turno dele. */
function galhosDaArvore(f) {
  const tk = SESSAO ? tokenDaFichaAberta() : null;
  if (!tk) return avisaNaMesa('Use na mesa, com o seu token no mapa.');
  const marcados = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(t => t && t.id !== tk.id);
  if (marcados.length !== 1) return avisaNaMesa('Marque a criatura que começou o turno a até 9 m.');
  const alvo = marcados[0];
  if (metrosEntre(tk, alvo) > 9.01) return avisaNaMesa('Galhos da Árvore: a criatura precisa estar a até 9 m.');
  const c = calcula(f),
    cd = 8 + c.m.for + c.pb;
  pedeAcao('re', g => {
    gastaAcao(g, tk);
    pedeSalvaguarda({
      alvos: [alvo.id],
      at: 'for',
      cd,
      nome: 'Galhos da Árvore',
      src: tk.id,
      cond: [],
      ef: { src: tk.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo' }
    });
    avisaNaMesa('🌿 Galhos da Árvore: FOR CD ' + cd + '. Se falhar, puxe o token dele para até 1,5 m de você; o deslocamento dele vira 0 neste turno.');
  });
}
