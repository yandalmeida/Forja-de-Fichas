/* ---------- Subclasses mais jogadas (leva 4, A14 e A15) ----------
   Esculpir Magias (Evocação), Presságio (Adivinhação), Preservar a Vida (Vida), Manto de Inspiração (Glamour),
   Surto de Magia Selvagem, Ira da Tempestade (Tempestade). Cada uma diz onde é chamada. */

/* recurso da ficha pelo nome (em 2014 alguns vêm do texto da subclasse, com outro id: "Prodígio" é o Presságio de 2014) */
const recursoPorNome = (f, nomes) => allRes(f, calc(f)).find(r => nomes.includes(r.n)) || null;
const nomeDoPressagio = f => (f.sis === '2014' ? 'Prodígio' : 'Presságio');
const ehSub = (f, classe, chave, nivel2014, nivel2024) =>
  nvCl(f, classe) >= (f.sis === '2014' ? nivel2014 : nivel2024) && new RegExp(chave + '$').test(skDe(f, classe) || '');

/* Esculpir Magias (mago Evocação, 2º em 2014 / 3º em 2024): numa magia de evocação com salvaguarda, até 1 + círculo criaturas
   aliadas na área (você pode estar entre elas) passam sozinhas e não sofrem dano. Chamada por svPedir (mesa): tira essas da lista. */
function esculpirMagias(p, alvos) {
  const fonte = p.src && MP.toks.get(p.src);
  const f = fonte ? mpInfo(fonte).f : null;
  const magia = MG.porNome[String(p.nome || '').toLowerCase()];
  if (!f || !magia || !/^evo/i.test(magia.esc || '') || !ehSub(f, 'mago', 'evocacao', 2, 3)) return alvos;
  const limite = 1 + (+magia.nv || 0);
  const aliados = alvos.filter(id => !opostos(fonte, MP.toks.get(id))).slice(0, limite);
  if (!aliados.length) return alvos;
  const nomes = aliados.map(id => nomeVisto(MP.toks.get(id))).join(', ');
  sesAvisoTxt('✨ Esculpir Magias: ' + esc(nomes) + ' ficam de fora (passam e não sofrem dano).');
  return alvos.filter(id => !aliados.includes(id));
}

/* Presságio (mago Adivinhação, 2º em 2014 / 3º em 2024): no descanso longo, rola dois d20 (três no 14º) e guarda.
   Depois troca uma salvaguarda sua pelo valor guardado (svOpc). O recurso "Presságio" mostra os valores. */
function pressagioRola(f) {
  if (!ehSub(f, 'mago', 'adivinhacao', 2, 3)) return;
  const quantos = nvCl(f, 'mago') >= 14 ? 3 : 2;
  f.pressagio = Array.from({ length: quantos }, () => rnd(20));
  const r = recursoPorNome(f, ['Presságio', 'Prodígio']);
  if (r && f.res) delete f.res[r.id];
  toast2(nomeDoPressagio(f) + ': ' + f.pressagio.join(' e ') + '. Dá para trocar uma rolagem de d20 por um desses valores.');
}
const pressagioLivres = f => (ehSub(f, 'mago', 'adivinhacao', 2, 3) && Array.isArray(f.pressagio) ? f.pressagio : []);
function pressagioGasta(f, valor) {
  const L = pressagioLivres(f).slice();
  const i = L.indexOf(valor);
  if (i >= 0) L.splice(i, 1);
  f.pressagio = L;
  const r = recursoPorNome(f, ['Presságio', 'Prodígio']);
  if (!r) return;
  f.res = f.res || {};
  f.res[r.id] = (+f.res[r.id] || 0) + 1;
}

/* Ira da Tempestade (clérigo Tempestade, 1º em 2014 / 3º em 2024): reação quando alguém a até 1,5 m acerta você:
   ele faz DES ou sofre 2d8 elétrico (metade se passar). Entra nas reações ao dano (reacFicha, 20-mesa/080). */
function iraDaTempestadeOpcao(f, c, q) {
  const fonte = q && q.s && MP.toks.get(q.s);
  const eu = tokDaFicha();
  const ira = recursoPorNome(f, ['Ira da Tempestade']); // 2024: iratemp; 2014: vem do texto da subclasse
  if (!fonte || !eu || !ira || !ehSub(f, 'clerigo', 'tempestade', 1, 3) || (+(f.res || {})[ira.id] || 0) >= ira.max) return null;
  if (tokMetros(eu, fonte) > 1.6) return null;
  const cd = 8 + c.pb + c.m.sab;
  return {
    n: 'Ira da Tempestade',
    d: '2d8 elétrico em ' + nomeVisto(fonte) + ' (DES, metade se passar) · sofre o dano',
    res: ira.id,
    fx: y => y,
    apos: () => svPedir({ alvos: [fonte.id], at: 'des', cd, nome: 'Ira da Tempestade', dano: { expr: '2d8', tipo: 'elétrico', metade: true }, src: eu.id })
  };
}

/* aliados a até `metros` do meu token (eu incluído), do mais perto ao mais longe */
function aliadosPerto(metros) {
  const eu = tokDaFicha();
  if (!eu) return [];
  return [...MP.toks.values()]
    .filter(t => t.id === eu.id || (!opostos(t, eu) && ladoDe(t) !== 'neu' && tokMetros(eu, t) <= metros + 0.01 && tokDePe(t)))
    .sort((a, b) => (a.id === eu.id ? -1 : b.id === eu.id ? 1 : tokMetros(eu, a) - tokMetros(eu, b)));
}

/* Preservar a Vida (clérigo Vida, Canalizar Divindade; 2º em 2014 / 3º em 2024): cura 5 × nível de clérigo, dividida entre
   aliados a até 9 m que estão com menos da metade dos PV, cada um até a metade. Divide do mais ferido para o menos. */
function preservarVida() {
  const f = F();
  if (!f || !ehSub(f, 'clerigo', 'vida', 2, 3)) return;
  const c = calc(f);
  const canal = allRes(f, c).find(r => r.id === 'canal_c');
  if (!canal || (+(f.res || {}).canal_c || 0) >= canal.max) return toast2('Sem usos de Canalizar Divindade.');
  if (!SES || !tokDaFicha()) return toast2('Preservar a Vida: use na mesa, com o seu token no mapa, para escolher quem recebe a cura.');
  let sobra = 5 * nvCl(f, 'clerigo');
  const feridos = aliadosPerto(9)
    .map(t => ({ t, pv: mpInfo(t).pv }))
    .filter(x => x.pv && x.pv[1] > 0 && x.pv[0] < x.pv[1] / 2)
    .sort((a, b) => a.pv[0] / a.pv[1] - b.pv[0] / b.pv[1]);
  if (!feridos.length) return toast2('Preservar a Vida: ninguém a até 9 m está com menos da metade dos PV.');
  const curados = [];
  for (const x of feridos) {
    const cura = Math.min(sobra, Math.floor(x.pv[1] / 2) - x.pv[0]);
    if (cura <= 0) continue;
    danoDe(tokDaFicha().id, x.t.id, cura, '', 'Preservar a Vida', true);
    curados.push(nomeVisto(x.t) + ' +' + cura);
    sobra -= cura;
    if (sobra <= 0) break;
  }
  upd(g => {
    g.res = g.res || {};
    g.res.canal_c = (+g.res.canal_c || 0) + 1;
  });
  sesAvisoTxt('✨ Preservar a Vida: ' + esc(curados.join(', ')) + '.');
}

/* Manto de Inspiração (bardo Glamour, 3º): ação bônus, gasta uma Inspiração de Bardo; até CAR criaturas a até 18 m (você incluído)
   ganham PV temporários (2014: 5/8/11/14 pelo nível; 2024: duas vezes o dado de inspiração) e podem usar a reação para andar. */
function mantoDeInspiracao() {
  const f = F();
  if (!f || !ehSub(f, 'bardo', 'glamour', 3, 3)) return;
  const c = calc(f);
  const insp = allRes(f, c).find(r => r.id === 'insp');
  if (!insp || (+(f.res || {}).insp || 0) >= insp.max) return toast2('Sem Inspiração de Bardo.');
  const nv = nvCl(f, 'bardo');
  const valor = f.sis === '2014' ? (nv >= 15 ? 14 : nv >= 10 ? 11 : nv >= 5 ? 8 : 5) : rollExpr('2' + String(insp.roll).replace(/^1/, '')).total;
  upd(g => {
    g.res = g.res || {};
    g.res.insp = (+g.res.insp || 0) + 1;
  });
  if (!SES || !tokDaFicha()) {
    tempGanha(F(), valor, 'Manto de Inspiração');
    save(F());
    return toast2('Manto de Inspiração: ' + valor + ' PV temporários para até ' + Math.max(1, c.m.car) + ' criaturas a até 18 m.');
  }
  const alvos = aliadosPerto(18).slice(0, Math.max(1, c.m.car));
  alvos.forEach(t => danoDe(tokDaFicha().id, t.id, valor, 'temp', 'Manto de Inspiração', true));
  sesAvisoTxt(
    '✨ Manto de Inspiração: ' + valor + ' PV temporários para ' + esc(alvos.map(t => nomeVisto(t)).join(', ')) + '. Quem ganhou pode usar a reação para andar.'
  );
}

/* Surto de Magia Selvagem (feiticeiro Magia Selvagem, 1º em 2014 / 3º em 2024): depois de conjurar uma magia de 1º círculo ou mais
   com espaço, rola um d20 (2024: o surto vem no 20; 2014: no 1, se o mestre pedir a rolagem). Chamada por doCast. */
function surtoSelvagem(f) {
  if (!ehSub(f, 'feiticeiro', 'selvagem', 1, 3)) return;
  const v14 = f.sis === '2014';
  const d20 = rnd(20);
  const surto = v14 ? d20 === 1 : d20 === 20;
  if (!surto) return toast2('Magia Selvagem: d20 = ' + d20 + ', sem surto.');
  const d100 = rnd(100);
  const tx = 'Surto de Magia Selvagem! d20 = ' + d20 + ' · d100 = ' + d100 + ': veja o efeito na tabela da subclasse.';
  toast2(tx);
  if (SES) sesAvisoTxt('🌀 ' + esc(f.nome || 'Feiticeiro') + ': ' + tx);
}

/* gasta um uso de um recurso (pelo id) na ficha aberta */
function gastaRecurso(id) {
  upd(g => {
    g.res = g.res || {};
    g.res[id] = (+g.res[id] || 0) + 1;
  });
}

/* Espírito Guerreiro (guerreiro Samurai, 3º): ação bônus; vantagem nos ataques com arma até o fim do turno e 5 PV temporários
   (10 no 10º, 15 no 15º). Usa o recurso "Espírito Guerreiro" (vem do catálogo). */
function espiritoGuerreiro() {
  const f = F();
  const r = f && recursoPorNome(f, ['Espírito Guerreiro']);
  if (!r || (+(f.res || {})[r.id] || 0) >= r.max) return toast2('Sem usos de Espírito Guerreiro.');
  const nv = nvCl(f, 'guerreiro');
  const temp = nv >= 15 ? 15 : nv >= 10 ? 10 : 5;
  gastaRecurso(r.id);
  tempGanha(F(), temp, 'Espírito Guerreiro');
  save(F());
  const eu = SES && tokDaFicha();
  if (eu) condPede([eu.id], [], 'Espírito Guerreiro', { src: eu.id, aa: 1, n: 1, q: 'fim', anc: 'src' });
  toast2('Espírito Guerreiro: vantagem nos ataques com arma até o fim do turno e ' + temp + ' PV temporários.');
}

/* Ira do Mar (druida do Mar, 2024, 3º): ação bônus, gasta uma Forma Selvagem; um alvo marcado a até 1,5 m faz CON ou sofre
   SAB d6 de frio (mínimo 1d6) e é empurrado 4,5 m; quem passa não sofre nada. */
function iraDoMar() {
  const f = F();
  if (!f || !ehSub(f, 'druida', 'mar', 99, 3)) return;
  const c = calc(f);
  const forma = allRes(f, c).find(r => r.id === 'forma');
  if (!forma || (+(f.res || {}).forma || 0) >= forma.max) return toast2('Sem usos de Forma Selvagem.');
  const eu = SES && tokDaFicha();
  const alvos = eu ? [...MP.alvos].filter(id => MP.toks.has(id) && tokMetros(eu, MP.toks.get(id)) <= 1.6) : [];
  gastaRecurso('forma');
  if (!eu || !alvos.length) return toast2('Ira do Mar: o borrifo fica a até 1,5 m de você por 10 minutos. Na mesa, marque (🎯) quem está nele antes de usar.');
  svPedir({
    alvos: alvos.slice(0, 1),
    at: 'con',
    cd: 8 + c.pb + c.m.sab,
    nome: 'Ira do Mar',
    dano: { expr: Math.max(1, c.m.sab) + 'd6', tipo: 'frio', metade: false },
    cond: [],
    src: eu.id,
    ef: { src: eu.id, emp: 1, mt: 4.5 }
  });
}

/* Santuário Crepuscular (clérigo Crepúsculo, Canalizar Divindade, 2º): esfera de 9 m por 1 minuto; quem termina o turno nela ganha
   1d6 + nível de clérigo de PV temporários (ou encerra amedrontado/enfeitiçado). Aqui: aplica na hora aos aliados a até 9 m;
   nos turnos seguintes, toque de novo (sem gastar) pelo botão "Usar de novo" do santuário. */
function santuarioCrepuscular(deNovo) {
  const f = F();
  if (!f || !ehSub(f, 'clerigo', 'crepusculo', 2, 3)) return;
  const c = calc(f);
  const canal = allRes(f, c).find(r => r.id === 'canal_c');
  if (!deNovo) {
    if (!canal || (+(f.res || {}).canal_c || 0) >= canal.max) return toast2('Sem usos de Canalizar Divindade.');
    gastaRecurso('canal_c');
  }
  const valor = () => rnd(6) + nvCl(f, 'clerigo');
  if (!SES || !tokDaFicha()) {
    const v = valor();
    tempGanha(F(), v, 'Santuário Crepuscular');
    save(F());
    return toast2('Santuário Crepuscular: ' + v + ' PV temporários (quem termina o turno na esfera de 9 m ganha 1d6 + ' + nvCl(f, 'clerigo') + ').');
  }
  const lista = aliadosPerto(9).map(t => {
    const v = valor();
    danoDe(tokDaFicha().id, t.id, v, 'temp', 'Santuário Crepuscular', true);
    return nomeVisto(t) + ' ' + v;
  });
  sesAvisoTxt('🌙 Santuário Crepuscular: PV temporários para ' + esc(lista.join(', ')) + '.');
}

/* escolha de um grupo de escolhas de classe (escolhas.js), ex.: escolhaDe(f, 'totem') = 'lobo' */
const escolhaDe = (f, grupo) => ((f && f.esc) || {})[grupo]?.[0] || '';
const TIPO_DO_DRAGAO = { acido: 'ácido', eletrico: 'elétrico', fogo: 'fogo', veneno: 'veneno', frio: 'frio' };

/* Afinidade Elemental (feiticeiro Dracônico, 6º): magia com dano do tipo do ancestral dracônico soma o CAR ao dano (uma rolagem) */
function afinidadeElemental(f, c, d, expr) {
  const tipo = TIPO_DO_DRAGAO[escolhaDe(f, 'dragao')];
  if (!expr || !tipo || !d || !ehSub(f, 'feiticeiro', 'draconica', 6, 6)) return expr;
  if (!tiposDe(d.tipo || '').includes(tipo) || !(c.m.car > 0)) return expr;
  return expr + '+' + c.m.car;
}

/* Totem do Lobo (bárbaro Totêmico, 2014): em fúria, os aliados dele têm vantagem nos ataques corpo a corpo contra inimigos a até
   1,5 m dele. Chamada por vanAtk (mesa) com o atacante a e o alvo b. */
function totemDoLoboAjuda(a, b) {
  if (!a || !b || tokMetros(a, b) > 1.51) return false;
  for (const W of MP.toks.values()) {
    if (W.id === a.id || opostos(W, a) || !opostos(W, b) || tokMetros(W, b) > 1.51) continue;
    if (totemEmFuria(mpInfo(W).f, 'lobo')) return true;
  }
  return false;
}

/* bárbaro Totêmico de 2014 em fúria com este animal escolhido */
function totemEmFuria(f, animal) {
  return !!(f && f.sis === '2014' && (f.dmgX || {}).furia && ehSub(f, 'barbaro', 'totemico', 3, 99) && escolhaDe(f, 'totem') === animal);
}

/* Totem da Águia: em fúria, ataques de oportunidade contra o bárbaro têm desvantagem (vanAtk, com oa = ataque de oportunidade) */
function totemDaAguiaProtege(b, oa) {
  return !!(oa && b && totemEmFuria(mpInfo(b).f, 'aguia'));
}

/* botões a mais na linha de um recurso (recursosHTML, 030-recursos-classe) */
function botoesExtrasDoRecurso(f, r, restam) {
  if (RO) return '';
  const desligado = restam > 0 ? '' : ' disabled';
  if (r.id === 'canal_c' && ehSub(f, 'clerigo', 'vida', 2, 3))
    return `<button class="btn sm" data-a="preservarvida"${desligado} title="Cura 5 × nível entre aliados feridos a até 9 m">Preservar a Vida</button>`;
  if (r.id === 'canal_c' && ehSub(f, 'clerigo', 'crepusculo', 2, 3))
    return (
      `<button class="btn sm" data-a="santuario"${desligado} title="PV temporários para aliados a até 9 m">Santuário</button>` +
      `<button class="btn sm" data-a="santuario" data-v="1" title="Mais uma rodada do santuário (sem gastar)">De novo</button>`
    );
  if (r.n === 'Espírito Guerreiro' && /samurai$/.test(skDe(f, 'guerreiro') || ''))
    return `<button class="btn sm" data-a="espguerreiro"${desligado} title="Vantagem nos ataques e PV temporários">Usar</button>`;
  if (r.id === 'forma' && ehSub(f, 'druida', 'mar', 99, 3))
    return `<button class="btn sm" data-a="iramar"${desligado} title="Borrifo do mar: CON ou frio e empurrão">Ira do Mar</button>`;
  if (r.id === 'insp' && ehSub(f, 'bardo', 'glamour', 3, 3))
    return `<button class="btn sm" data-a="mantoinsp"${desligado} title="PV temporários para até CAR criaturas a até 18 m">Manto</button>`;
  return '';
}

Object.assign(act, {
  preservarvida() {
    preservarVida();
  },
  mantoinsp() {
    mantoDeInspiracao();
  },
  espguerreiro() {
    espiritoGuerreiro();
  },
  iramar() {
    iraDoMar();
  },
  santuario(b) {
    santuarioCrepuscular(b.dataset.v === '1');
  }
});
/* exported afinidadeElemental, totemDoLoboAjuda, totemDaAguiaProtege, esculpirMagias, pressagioRola, pressagioLivres, pressagioGasta, nomeDoPressagio, iraDaTempestadeOpcao, surtoSelvagem, botoesExtrasDoRecurso */
