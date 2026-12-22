/* ================= SUBCLASSES NA MESA (fila da auditoria de 21/12, docs/frentes/automacao-dnd.md) =================
   Botões que ficam nos recursos da ficha e fazem a conta inteira: gastam o uso, rolam e aplicam no token.
   - Guerreiro da Misericórdia (monge, 3º): Mão da Cura (1 Foco, cura dado de Artes Marciais + SAB) e, no 6º, Toque do Médico
     (a cura também tira uma condição). A Mão do Dano entra nas oportunidades de dano (DMGX, 10-nucleo/080).
   - Luz Curativa (bruxo celestial) e Guerreiro dos Deuses (bárbaro fanático): reserva de dados; a pessoa escolhe quantos gastar.
   - Proteção Arcana (mago abjurador): nasce ao conjurar uma abjuração com espaço (f.protArc), recupera 2 × círculo a cada abjuração
     seguinte e absorve o dano antes dos PV temporários (danoNaFicha, 20-mesa/130). O recurso 'protecao' guarda os PV gastos.
   Ações em 40-ficha/900-acoes.js (maocura, dadoscura, dadoscurafaz). */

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
  if (r.id === pontoDoMonge(f) && ehMonjeMisericordia(f))
    h += `<button class="btn sm" data-a="maocura" data-r="${r.id}"${des} title="Ação: cura o dado de Artes Marciais + SAB">Mão da Cura</button>`;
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
