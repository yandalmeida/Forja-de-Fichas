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
function alvoDaCura(token) {
  const marcados = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(Boolean);
  if (marcados.length > 1) return { erro: 'Marque só uma criatura para curar.' };
  return { alvo: marcados[0] || token };
}

/* Toque do Médico: a Mão da Cura tira uma destas condições (a primeira que o alvo tiver) */
const CONDICOES_DO_MEDICO = ['atordoado', 'cego', 'envenenado', 'paralisado', 'surdo'];
function tiraCondicaoDoMedico(token) {
  const conds = ((token.dados || {}).cond || []).slice(),
    tira = CONDICOES_DO_MEDICO.find(k => conds.includes(k));
  if (!tira) return '';
  if (podeMexerNoToken(token)) salvaDadosDoToken(token, { cond: conds.filter(k => k !== tira) });
  else avisaNaMesa('Toque do Médico: ' + infoDoToken(token).nome + ' perde a condição ' + nomeDaCondicao(tira) + ' (quem controla o token tira).');
  return tira;
}

/* cura aplicada no token (mesa) ou na própria ficha (fora da mesa) */
function curaNoAlvo(f, contas, alvo, v) {
  if (alvo) danoAplica(alvo.id, v, '', f.nome, true);
  else
    mudaFicha(g => {
      g.pv.atual = Math.min(contas.pv, (+g.pv.atual || 0) + v);
    });
}

/* reservas de dados de cura: até quantos dados por uso e se dá para curar outra pessoa */
function reservaDeCuraHTML(ficha, contas, id) {
  const cfg = RESERVAS_DE_CURA[id],
    { R_, resta } = usosRestantes(ficha, contas, id);
  if (!cfg || !R_) return '';
  const maximo = Math.min(resta, cfg.maxPorUso(ficha, contas)),
    botoes = Array.from({ length: maximo }, (_, i) => i + 1)
      .map(n => `<button class="btn sm${n === maximo ? ' pri' : ''}" data-a="dadoscurafaz" data-r="${id}" data-v="${n}">${n}d${cfg.lado}</button>`)
      .join('');
  return (
    `<h3>${esc(R_.n)}</h3><p class="mute" style="margin:0 0 10px">${esc(cfg.nota)} Restam ${resta} dado(s)` +
    (cfg.maxPorUso(ficha, contas) < 99 ? '; até ' + cfg.maxPorUso(ficha, contas) + ' por vez' : '') +
    `.` +
    (cfg.outros && SESSAO ? ' Marque quem vai receber (sem marcar, é você).' : '') +
    `</p><div class="row" style="gap:6px;flex-wrap:wrap">` +
    (botoes || '<span class="mute">Sem dados até o descanso longo.</span>') +
    `</div><div class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}

/* botões extras nas linhas de recurso (030-recursos-classe) */
function protecaoArcanaAoConjurar(ficha, c, def, circulo) {
  if (!def || def.esc !== 'Abjuração' || !(circulo >= 1)) return;
  const recurso = recursosDaFicha(ficha, c).find(x => x.id === 'protecao');
  if (!recurso) return;
  ficha.res = ficha.res || {};
  if (!ficha.protArc) {
    ficha.protArc = true;
    ficha.res.protecao = 0;
    avisaNaMesa('🛡 Proteção Arcana criada: ' + recurso.max + ' PV. Ela recebe o dano no seu lugar até o próximo descanso longo.');
    return;
  }
  const antes = recurso.max - (+ficha.res.protecao || 0);
  ficha.res.protecao = Math.max(0, (+ficha.res.protecao || 0) - 2 * circulo);
  const depois = recurso.max - ficha.res.protecao;
  if (depois > antes) avisaNaMesa('🛡 Proteção Arcana: +' + (depois - antes) + ' PV (' + depois + '/' + recurso.max + ').');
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
    `</p><div style="display:grid;gap:8px">${botoes}</div>` +
    `<div class="row" style="justify-content:flex-end;margin-top:12px">` +
    `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
/* põe (ou tira) a arma do Arqueiro e guarda a constelação na ficha; chamar dentro de upd */
function poeConstelacao(ficha, k) {
  ficha.armas = (ficha.armas || []).filter(w => !w.estrela);
  ficha.estrela = k || '';
  if (k === 'arqueiro')
    ficha.armas.push({
      nome: 'Arqueiro Estrelado',
      dado: dadoDaEstrela(ficha),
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
  const rolagem = rolaExpressao(dadoDaEstrela(f) + comSinal(c.m.sab)),
    v = Math.max(0, rolagem.total);
  setTimeout(() => {
    const g = fichaAberta();
    if (!g) return;
    curaNoAlvo(g, calcula(g), SESSAO ? tokenDaFichaAberta() : null, v);
    mostraRolagem({ label: '✨ Cálice (Forma Estrelada)', total: '+' + v, det: esc(rolagem.det || '') + ' · em você', mudo: true });
  }, 600);
}

/* ---------- bárbaros ao entrar em fúria ---------- */
const bonusDeFuria = f => (nivelNaClasse(f, 'barbaro') >= 16 ? 4 : nivelNaClasse(f, 'barbaro') >= 9 ? 3 : 2);
function forcaVital(ficha) {
  const token = SESSAO ? tokenDaFichaAberta() : null;
  const marcados = token ? [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(t => t && t.id !== token.id) : [];
  if (token && marcados.length !== 1) return avisaNaMesa('Marque a criatura (a até 3 m) que recebe os PV temporários.');
  const alvo = marcados[0];
  if (alvo && metrosEntre(token, alvo) > 3.01) return avisaNaMesa('Força Vital: precisa estar a até 3 m.');
  const rolagem = rolaExpressao(bonusDeFuria(ficha) + 'd6'),
    v = Math.max(0, rolagem.total);
  if (alvo) danoAplica(alvo.id, v, 'temp', 'Força Vital', true, true);
  mostraRolagem({ label: '🌿 Força Vital' + (alvo ? ' · ' + infoDoToken(alvo).nome : ''), total: '+' + v + ' temp.', det: esc(rolagem.det || ''), mudo: true });
}

/* ---------- magias com ação bônus repetida enquanto durarem ----------
   Passo Distante: a cada turno, ação bônus para se teletransportar de novo até 18 m (o token se move à mão).
   Aljava Veloz: entra como ataque bônus de 2 ataques em ataquesPorAcao (20-mesa/050). */
function passoDistante() {
  const token = SESSAO ? tokenDaFichaAberta() : null;
  const aviso = () => avisaNaMesa('🌀 Passo Distante: teletransporte-se até 18 m para um espaço desocupado que você vê (arraste o seu token).');
  if (!token) return aviso();
  pedeAcao('bo', g => {
    gastaAcao(g, token);
    comecaTeleporte(token, 18, 'Passo Distante'); // mod/mesa/155-teleporte
  });
}

/* ---------- Galhos da Árvore (bárbaro da Árvore do Mundo de 2024, 6º) ----------
   Reação em fúria, quando alguém que você vê começa o turno a até 9 m: FOR (CD 8 + FOR + proficiência) ou é puxado para perto de você
   (o token se move à mão) e fica com deslocamento 0 até o fim do turno dele. */
function galhosDaArvore(ficha) {
  const token = SESSAO ? tokenDaFichaAberta() : null;
  if (!token) return avisaNaMesa('Use na mesa, com o seu token no mapa.');
  const marcados = [...MAPA.alvos].map(i => MAPA.toks.get(i)).filter(t => t && t.id !== token.id);
  if (marcados.length !== 1) return avisaNaMesa('Marque a criatura que começou o turno a até 9 m.');
  const alvo = marcados[0];
  if (metrosEntre(token, alvo) > 9.01) return avisaNaMesa('Galhos da Árvore: a criatura precisa estar a até 9 m.');
  const c = calcula(ficha),
    cd = 8 + c.m.for + c.pb;
  pedeAcao('re', g => {
    gastaAcao(g, token);
    pedeSalvaguarda({
      alvos: [alvo.id],
      at: 'for',
      cd,
      nome: 'Galhos da Árvore',
      src: token.id,
      cond: [],
      ef: { src: token.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo', emp: 1, mt: -9 }
    });
    avisaNaMesa('🌿 Galhos da Árvore: FOR CD ' + cd + '. Se falhar, é puxado para perto de você e o deslocamento dele vira 0 neste turno.');
  });
}

/* ---------- Proteção Arcana ---------- */
function protecaoArcanaAbsorve(ficha, c, R_) {
  if (!ficha.protArc || !(R_.v > 0)) return R_;
  const P = recursosDaFicha(ficha, c).find(x => x.id === 'protecao');
  if (!P) return R_;
  const resta = P.max - (+(ficha.res || {}).protecao || 0),
    absorve = Math.min(resta, R_.v);
  if (absorve <= 0) return R_;
  ficha.res = ficha.res || {};
  ficha.res.protecao = (+ficha.res.protecao || 0) + absorve;
  const nota = 'Proteção Arcana absorveu ' + absorve + ' (sobram ' + (resta - absorve) + ')';
  return { ...R_, v: R_.v - absorve, txt: (R_.txt ? R_.txt + ' · ' : '') + nota };
}
/* Dragão: em testes de INT e SAB e nas salvaguardas de concentração ('conc'), o d20 vale no mínimo 10 */
const minimoDoDragao = (f, atributo) => (f && f.estrela === 'dragao' && ['int', 'sab', 'conc'].includes(atributo) ? { min: 10 } : {});
const FERAS_DA_FURIA = {
  aguia: { n: 'Águia', t: 'Desengajar e Disparada na mesma ação bônus, e de novo como ação bônus enquanto a fúria durar.' },
  lobo: { n: 'Lobo', t: 'Seus aliados têm vantagem nos ataques contra inimigos a até 1,5 m de você.' },
  urso: { n: 'Urso', t: 'Resistência a todo dano, menos energia, necrótico, psíquico e radiante (já entra nas suas defesas).' }
};
function aoEntrarEmFuria() {
  if (typeof aoEntrarEmFuria14A === 'function') aoEntrarEmFuria14A(); // subclasses de 2014 (40-ficha/202)
  const ficha = fichaAberta();
  if (ficha) boteInstintivo(ficha); // 214
  if (!ficha || ficha.sis === '2014' || nivelNaClasse(ficha, 'barbaro') < 3) return;
  const sub = subclasseDe(ficha, 'barbaro');
  if (sub === 'arvore') {
    const v = nivelNaClasse(ficha, 'barbaro');
    mudaFicha(g => ganhaPvTemporario(g, v, 'Vitalidade da Árvore'));
    avisaNaMesa('🌿 Vitalidade da Árvore: +' + v + ' PV temporários. No começo de cada turno em fúria, use Força Vital em alguém a até 3 m.');
  }
  if (sub === 'coracao') {
    const botoes = Object.entries(FERAS_DA_FURIA)
      .map(
        ([k, x]) =>
          `<button class="btn" style="text-align:left;width:100%" data-a="ferafuria" data-v="${k}"><b>${x.n}</b><br>` +
          `<small class="mute">${esc(x.t)}</small></button>`
      )
      .join('');
    abreJanela(
      `<h3>Fúria do Selvagem</h3><p class="mute" style="margin:0 0 10px">Escolha o espírito desta fúria.</p>` +
        `<div style="display:grid;gap:8px">${botoes}</div>`
    );
  }
}
