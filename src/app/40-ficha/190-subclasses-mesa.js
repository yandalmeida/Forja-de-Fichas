/* ================= SUBCLASSES NA MESA (fila da auditoria de 21/12, docs/frentes/automacao-dnd.md) =================
   Botões que ficam nos recursos da ficha e fazem a conta inteira: gastam o uso, rolam e aplicam no token.
   - Guerreiro da Misericórdia (monge, 3º): Mão da Cura (1 Foco, cura dado de Artes Marciais + SAB) e, no 6º, Toque do Médico
     (a cura também tira uma condição). A Mão do Dano entra nas oportunidades de dano (DMGX, 10-nucleo/080).
   - Luz Curativa (bruxo celestial) e Guerreiro dos Deuses (bárbaro fanático): reserva de dados; a pessoa escolhe quantos gastar.
   - Proteção Arcana (mago abjurador): nasce ao conjurar uma abjuração com espaço (f.protArc), recupera 2 × círculo a cada abjuração
     seguinte e absorve o dano antes dos PV temporários (danoNaFicha, 20-mesa/130). O recurso 'protecao' guarda os PV gastos.
   - Forma Estrelada (druida do Círculo das Estrelas): gasta uma Forma Selvagem e escolhe a constelação (f.estrela). Arqueiro vira uma arma
     temporária da ficha (ataque mágico com SAB, radiante, 18 m); Cálice soma a cura extra nas magias de cura com espaço (doCast);
     Dragão põe o d20 mínimo 10 em testes de INT/SAB e na concentração (minimoDoDragao). No 10º o dado dobra e dá para trocar a constelação sem gastar.
   - Bárbaros de 2024 ao entrar em fúria (aoEntrarEmFuria, chamado em dxtog): Árvore do Mundo ganha PV temporários = nível de bárbaro e, a
     cada turno, dá d6 (quantos o bônus de dano de fúria) a quem estiver marcado (botão Força Vital); Coração Selvagem escolhe Águia, Lobo ou
     Urso (f.feraFuria; o Urso entra nas resistências em defFicha, 20-mesa/120).
   Ações em 40-ficha/900-acoes.js (maocura, dadoscura, dadoscurafaz, estrela, estrelaliga, estreladesliga). */

/* dado de Artes Marciais pelo nível de monge (2014: d4 a d10; 2024: d6 a d12) */
function dadoArtesMarciais(f) {
  const n = nvCl(f, 'monge'),
    degrau = n >= 17 ? 3 : n >= 11 ? 2 : n >= 5 ? 1 : 0;
  return (f.sis === '2014' ? ['1d4', '1d6', '1d8', '1d10'] : ['1d6', '1d8', '1d10', '1d12'])[degrau];
}
const ehMonjeMisericordia = f => nvCl(f, 'monge') >= 3 && /misericordia$/.test(skDe(f, 'monge'));
const pontoDoMonge = f => (f.sis === '2014' ? 'ki' : 'foco');

/* usos que ainda restam num recurso da ficha */
function usosRestantes(f, c, id) {
  const R_ = allRes(f, c).find(x => x.id === id);
  return R_ ? { R_, resta: R_.max - (+(f.res || {})[id] || 0) } : { R_: null, resta: 0 };
}
function gastaUsos(id, q) {
  upd(g => {
    g.res = g.res || {};
    g.res[id] = (+g.res[id] || 0) + q;
  });
}

/* o alvo de uma cura: o token marcado (aliado) ou o próprio, se nada estiver marcado */
function alvoDaCura(tk) {
  const marcados = [...MP.alvos].map(i => MP.toks.get(i)).filter(Boolean);
  if (marcados.length > 1) return { erro: 'Marque só uma criatura para curar.' };
  return { alvo: marcados[0] || tk };
}

/* Toque do Médico: a Mão da Cura tira uma destas condições (a primeira que o alvo tiver) */
const CONDICOES_DO_MEDICO = ['atordoado', 'cego', 'envenenado', 'paralisado', 'surdo'];
function tiraCondicaoDoMedico(t) {
  const conds = ((t.dados || {}).cond || []).slice(),
    tira = CONDICOES_DO_MEDICO.find(k => conds.includes(k));
  if (!tira) return '';
  if (mpPode(t)) mpDadosSalva(t, { cond: conds.filter(k => k !== tira) });
  else sesAvisoTxt('Toque do Médico: ' + mpInfo(t).nome + ' perde a condição ' + condNm(tira) + ' (quem controla o token tira).');
  return tira;
}

/* cura aplicada no token (mesa) ou na própria ficha (fora da mesa) */
function curaNoAlvo(f, c, alvo, v) {
  if (alvo) danoAplica(alvo.id, v, '', f.nome, true);
  else
    upd(g => {
      g.pv.atual = Math.min(c.pv, (+g.pv.atual || 0) + v);
    });
}

/* reservas de dados de cura: até quantos dados por uso e se dá para curar outra pessoa */
const RESERVAS_DE_CURA = {
  luzcura: { lado: 6, outros: true, maxPorUso: (f, c) => Math.max(1, c.m.car), nota: 'Ação bônus, criatura a até 18 m que você veja.' },
  deuses: { lado: 12, outros: false, maxPorUso: () => 99, nota: 'Ação bônus, só em você.' }
};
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
    `${cfg.maxPorUso(f, c) < 99 ? '; até ' + cfg.maxPorUso(f, c) + ' por vez' : ''}.${cfg.outros && SES ? ' Marque quem vai receber (sem marcar, é você).' : ''}</p>` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">${botoes || '<span class="mute">Sem dados até o descanso longo.</span>'}</div>` +
    `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}

/* botões extras nas linhas de recurso (030-recursos-classe) */
function botoesDeSubclasseHTML(f, r, resta) {
  if (RO) return '';
  const des = resta > 0 ? '' : ' disabled';
  let h = '';
  // Rajada de Cura e Dano (11º): a Mão da Cura sem gastar Foco, pagando com um uso da Rajada
  if (r.id === 'sb_raj' && ehMonjeMisericordia(f))
    h += `<button class="btn sm" data-a="maocura" data-r="sb_raj"${des} title="Na Rajada de Golpes, troca um golpe pela Mão da Cura sem Foco">Mão da Cura</button>`;
  if (r.id === pontoDoMonge(f) && ehMonjeMisericordia(f))
    h += `<button class="btn sm" data-a="maocura" data-r="${r.id}"${des} title="Ação: cura o dado de Artes Marciais + SAB">Mão da Cura</button>`;
  if (r.id === 'forma' && ehDruidaEstrelas(f))
    h += f.estrela
      ? `<button class="btn sm" data-a="estrela">${esc(CONSTELACOES[f.estrela].n)}${nvCl(f, 'druida') >= 10 ? ' · trocar' : ''}</button>` +
        `<button class="btn sm" data-a="estreladesliga">Sair da forma</button>`
      : `<button class="btn sm" data-a="estrela"${des}>Forma Estrelada</button>`;
  if (r.id === 'furia' && (f.dmgX || {}).furia && nvCl(f, 'barbaro') >= 3 && f.sis !== '2014' && skDe(f, 'barbaro') === 'arvore') {
    h += `<button class="btn sm" data-a="forcavital" title="Começo do turno: alguém a até 3 m ganha PV temporários">Força Vital</button>`;
    if (nvCl(f, 'barbaro') >= 6) h += `<button class="btn sm" data-a="galhos" title="Reação: puxa quem começou o turno a até 9 m">Galhos da Árvore</button>`;
  }
  if (r.id === 'marca' && f.sis !== '2014' && nvCl(f, 'patrulheiro') >= 3 && skDe(f, 'patrulheiro') === 'feras')
    h +=
      `<button class="btn sm" data-a="companheiro" title="Põe a sua fera no mapa">Companheiro</button>` +
      `<button class="btn sm" data-a="compcomanda" title="Ação bônus: a fera ataca">Comandar</button>`;
  if (RESERVAS_DE_CURA[r.id]) h += `<button class="btn sm" data-a="dadoscura" data-r="${r.id}"${des}>Curar</button>`;
  return h;
}

/* ---------- Proteção Arcana ---------- */
function protecaoArcanaAoConjurar(f, c, def, circulo) {
  if (!def || def.esc !== 'Abjuração' || !(circulo >= 1)) return;
  const R_ = allRes(f, c).find(x => x.id === 'protecao');
  if (!R_) return;
  f.res = f.res || {};
  if (!f.protArc) {
    f.protArc = true;
    f.res.protecao = 0;
    sesAvisoTxt('🛡 Proteção Arcana criada: ' + R_.max + ' PV. Ela recebe o dano no seu lugar até o próximo descanso longo.');
    return;
  }
  const antes = R_.max - (+f.res.protecao || 0);
  f.res.protecao = Math.max(0, (+f.res.protecao || 0) - 2 * circulo);
  const depois = R_.max - f.res.protecao;
  if (depois > antes) sesAvisoTxt('🛡 Proteção Arcana: +' + (depois - antes) + ' PV (' + depois + '/' + R_.max + ').');
}
/* devolve o dano que sobra para a pessoa depois de a proteção absorver o que puder */
function protecaoArcanaAbsorve(f, c, R_) {
  if (!f.protArc || !(R_.v > 0)) return R_;
  const P = allRes(f, c).find(x => x.id === 'protecao');
  if (!P) return R_;
  const resta = P.max - (+(f.res || {}).protecao || 0),
    absorve = Math.min(resta, R_.v);
  if (absorve <= 0) return R_;
  f.res = f.res || {};
  f.res.protecao = (+f.res.protecao || 0) + absorve;
  const nota = 'Proteção Arcana absorveu ' + absorve + ' (sobram ' + (resta - absorve) + ')';
  return { ...R_, v: R_.v - absorve, txt: (R_.txt ? R_.txt + ' · ' : '') + nota };
}

/* ---------- Forma Estrelada ---------- */
const ehDruidaEstrelas = f => nvCl(f, 'druida') >= 2 && /estrelas$/.test(skDe(f, 'druida'));
const CONSTELACOES = {
  arqueiro: { n: 'Arqueiro', t: 'Ação bônus: ataque mágico a até 18 m, 1d8 + SAB radiante (2d8 no 10º). Entra como arma em Combate.' },
  calice: { n: 'Cálice', t: 'Ao curar com magia que gasta espaço, você recupera também 1d8 + SAB (2d8 no 10º).' },
  dragao: { n: 'Dragão', t: 'Em testes de INT e SAB e em salvaguardas de concentração, um d20 de 9 ou menos vale 10. No 10º, voo de 6 m.' }
};
/* Dragão: em testes de INT e SAB e nas salvaguardas de concentração ('conc'), o d20 vale no mínimo 10 */
const minimoDoDragao = (f, atributo) => (f && f.estrela === 'dragao' && ['int', 'sab', 'conc'].includes(atributo) ? { min: 10 } : {});
const dadoDaEstrela = f => (nvCl(f, 'druida') >= 10 ? '2d8' : '1d8');
function constelacaoHTML(f, trocando) {
  const botoes = Object.entries(CONSTELACOES)
    .map(
      ([k, x]) =>
        `<button class="btn" style="text-align:left;width:100%" data-a="estrelaliga" data-v="${k}"><b>${x.n}</b><br>` +
        `<small class="mute">${esc(x.t)}</small></button>`
    )
    .join('');
  return (
    `<h3>✨ Forma Estrelada</h3><p class="mute" style="margin:0 0 10px">${trocando ? 'Troque a constelação (sem gastar Forma Selvagem).' : 'Ação bônus, gasta uma Forma Selvagem. Dura 10 minutos.'}</p>` +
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
/* Cálice: cura extra ao curar com magia que gasta espaço (doCast) */
function calice(f, c) {
  if (f.estrela !== 'calice') return;
  const r = rollExpr(dadoDaEstrela(f) + sg(c.m.sab)),
    v = Math.max(0, r.total);
  setTimeout(() => {
    const g = F();
    if (!g) return;
    curaNoAlvo(g, calc(g), SES ? tokDaFicha() : null, v);
    show({ label: '✨ Cálice (Forma Estrelada)', total: '+' + v, det: esc(r.det || '') + ' · em você', mudo: true });
  }, 600);
}

/* ---------- bárbaros ao entrar em fúria ---------- */
const bonusDeFuria = f => (nvCl(f, 'barbaro') >= 16 ? 4 : nvCl(f, 'barbaro') >= 9 ? 3 : 2);
const FERAS_DA_FURIA = {
  aguia: { n: 'Águia', t: 'Desengajar e Disparada na mesma ação bônus, e de novo como ação bônus enquanto a fúria durar.' },
  lobo: { n: 'Lobo', t: 'Seus aliados têm vantagem nos ataques contra inimigos a até 1,5 m de você.' },
  urso: { n: 'Urso', t: 'Resistência a todo dano, menos energia, necrótico, psíquico e radiante (já entra nas suas defesas).' }
};
function aoEntrarEmFuria() {
  const f = F();
  if (!f || f.sis === '2014' || nvCl(f, 'barbaro') < 3) return;
  const sub = skDe(f, 'barbaro');
  if (sub === 'arvore') {
    const v = nvCl(f, 'barbaro');
    upd(g => tempGanha(g, v, 'Vitalidade da Árvore'));
    sesAvisoTxt('🌿 Vitalidade da Árvore: +' + v + ' PV temporários. No começo de cada turno em fúria, use Força Vital em alguém a até 3 m.');
  }
  if (sub === 'coracao') {
    const botoes = Object.entries(FERAS_DA_FURIA)
      .map(
        ([k, x]) =>
          `<button class="btn" style="text-align:left;width:100%" data-a="ferafuria" data-v="${k}"><b>${x.n}</b><br><small class="mute">${esc(x.t)}</small></button>`
      )
      .join('');
    modal(
      `<h3>Fúria do Selvagem</h3><p class="mute" style="margin:0 0 10px">Escolha o espírito desta fúria.</p><div style="display:grid;gap:8px">${botoes}</div>`
    );
  }
}
/* Força Vital: d6 de PV temporários (tantos quanto o bônus de dano de fúria) para outra criatura a até 3 m */
function forcaVital(f) {
  const tk = SES ? tokDaFicha() : null;
  const marcados = tk ? [...MP.alvos].map(i => MP.toks.get(i)).filter(t => t && t.id !== tk.id) : [];
  if (tk && marcados.length !== 1) return sesAvisoTxt('Marque a criatura (a até 3 m) que recebe os PV temporários.');
  const alvo = marcados[0];
  if (alvo && tokMetros(tk, alvo) > 3.01) return sesAvisoTxt('Força Vital: precisa estar a até 3 m.');
  const r = rollExpr(bonusDeFuria(f) + 'd6'),
    v = Math.max(0, r.total);
  if (alvo) danoAplica(alvo.id, v, 'temp', 'Força Vital', true, true);
  show({ label: '🌿 Força Vital' + (alvo ? ' · ' + mpInfo(alvo).nome : ''), total: '+' + v + ' temp.', det: esc(r.det || ''), mudo: true });
}

/* ---------- magias com ação bônus repetida enquanto durarem ----------
   Passo Distante: a cada turno, ação bônus para se teletransportar de novo até 18 m (o token se move à mão).
   Aljava Veloz: entra como ataque bônus de 2 ataques em atkInfo (20-mesa/050). */
function botaoDaMagiaAtivaHTML(f) {
  const deNovo = botaoMagiaDeNovoHTML(f); // Arma Espiritual, Raio de Bruxa... (166-magia-de-novo)
  if (deNovo) return deNovo;
  if (!RO && /^animar objetos$/i.test(f.conc || ''))
    return `<button class="btn sm" data-a="objcomanda" title="Ação bônus: os objetos atacam neste turno">Comandar objetos</button>`;
  if (RO || !/^passo distante$/i.test(f.conc || '')) return '';
  return `<button class="btn sm" data-a="passodistante" title="Ação bônus: teletransporte de até 18 m">Teletransportar de novo</button>`;
}
function passoDistante() {
  const tk = SES ? tokDaFicha() : null;
  const aviso = () => sesAvisoTxt('🌀 Passo Distante: teletransporte-se até 18 m para um espaço desocupado que você vê (arraste o seu token).');
  if (!tk) return aviso();
  ecoPede('bo', g => {
    ecoGasta(g, tk);
    aviso();
  });
}

/* ---------- Galhos da Árvore (bárbaro da Árvore do Mundo de 2024, 6º) ----------
   Reação em fúria, quando alguém que você vê começa o turno a até 9 m: FOR (CD 8 + FOR + proficiência) ou é puxado para perto de você
   (o token se move à mão) e fica com deslocamento 0 até o fim do turno dele. */
function galhosDaArvore(f) {
  const tk = SES ? tokDaFicha() : null;
  if (!tk) return sesAvisoTxt('Use na mesa, com o seu token no mapa.');
  const marcados = [...MP.alvos].map(i => MP.toks.get(i)).filter(t => t && t.id !== tk.id);
  if (marcados.length !== 1) return sesAvisoTxt('Marque a criatura que começou o turno a até 9 m.');
  const alvo = marcados[0];
  if (tokMetros(tk, alvo) > 9.01) return sesAvisoTxt('Galhos da Árvore: a criatura precisa estar a até 9 m.');
  const c = calc(f),
    cd = 8 + c.m.for + c.pb;
  ecoPede('re', g => {
    ecoGasta(g, tk);
    svPedir({
      alvos: [alvo.id],
      at: 'for',
      cd,
      nome: 'Galhos da Árvore',
      src: tk.id,
      cond: [],
      ef: { src: tk.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo' }
    });
    sesAvisoTxt('🌿 Galhos da Árvore: FOR CD ' + cd + '. Se falhar, puxe o token dele para até 1,5 m de você; o deslocamento dele vira 0 neste turno.');
  });
}
