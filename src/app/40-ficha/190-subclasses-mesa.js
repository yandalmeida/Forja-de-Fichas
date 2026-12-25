/* ================= SUBCLASSES NA MESA (fila da auditoria de 21/12, docs/frentes/automacao-dnd.md) =================
   Botões que ficam nos recursos da ficha e fazem a conta inteira: gastam o uso, rolam e aplicam no token.
   - Guerreiro da Misericórdia (monge, 3º): Mão da Cura (1 Foco, cura dado de Artes Marciais + SAB) e, no 6º, Toque do Médico
     (a cura também tira uma condição). A Mão do Dano entra nas oportunidades de dano (danosExtras, 10-nucleo/080).
   - Luz Curativa (bruxo celestial) e Guerreiro dos Deuses (bárbaro fanático): reserva de dados; a pessoa escolhe quantos gastar.
   - Proteção Arcana (mago abjurador): nasce ao conjurar uma abjuração com espaço (f.protArc), recupera 2 × círculo a cada abjuração
     seguinte e absorve o dano antes dos PV temporários (danoNaFicha, 20-mesa/130). O recurso 'protecao' guarda os PV gastos.
   - Forma Estrelada (druida do Círculo das Estrelas): gasta uma Forma Selvagem e escolhe a constelação (f.estrela). Arqueiro vira uma arma
     temporária da ficha (ataque mágico com SAB, radiante, 18 m); Cálice soma a cura extra nas magias de cura com espaço (conjuraMagia);
     Dragão põe o d20 mínimo 10 em testes de INT/SAB e na concentração (minimoDoDragao). No 10º o dado dobra e dá para trocar a constelação sem gastar.
   - Bárbaros de 2024 ao entrar em fúria (aoEntrarEmFuria, chamado em dxtog): Árvore do Mundo ganha PV temporários = nível de bárbaro e, a
     cada turno, dá d6 (quantos o bônus de dano de fúria) a quem estiver marcado (botão Força Vital); Coração Selvagem escolhe Águia, Lobo ou
     Urso (f.feraFuria; o Urso entra nas resistências em defesasDaFicha, 20-mesa/120).
   Ações em 40-ficha/900-acoes.js (maocura, dadoscura, dadoscurafaz, estrela, estrelaliga, estreladesliga). */

/* dado de Artes Marciais pelo nível de monge (2014: d4 a d10; 2024: d6 a d12) */
function dadoArtesMarciais(ficha) {
  const n = nivelNaClasse(ficha, 'monge'),
    degrau = n >= 17 ? 3 : n >= 11 ? 2 : n >= 5 ? 1 : 0;
  return (ficha.sis === '2014' ? ['1d4', '1d6', '1d8', '1d10'] : ['1d6', '1d8', '1d10', '1d12'])[degrau];
}
const ehMonjeMisericordia = f => nivelNaClasse(f, 'monge') >= 3 && /misericordia$/.test(subclasseDe(f, 'monge'));
const pontoDoMonge = f => (f.sis === '2014' ? 'ki' : 'foco');

/* usos que ainda restam num recurso da ficha */
const RESERVAS_DE_CURA = {
  luzcura: { lado: 6, outros: true, maxPorUso: (f, c) => Math.max(1, c.m.car), nota: 'Ação bônus, criatura a até 18 m que você veja.' },
  deuses: { lado: 12, outros: false, maxPorUso: () => 99, nota: 'Ação bônus, só em você.' }
};
function botoesDeSubclasseHTML(ficha, recurso, resta) {
  if (soLeitura) return '';
  const des = resta > 0 ? '' : ' disabled';
  let html = '';
  // Rajada de Cura e Dano (11º): a Mão da Cura sem gastar Foco, pagando com um uso da Rajada
  if (recurso.id === 'sb_raj' && ehMonjeMisericordia(ficha))
    html +=
      `<button class="btn sm" data-a="maocura" data-r="sb_raj"${des}` +
      ` title="Na Rajada de Golpes, troca um golpe pela Mão da Cura sem Foco">Mão da Cura</button>`;
  if (recurso.id === pontoDoMonge(ficha) && ehMonjeMisericordia(ficha))
    html += `<button class="btn sm" data-a="maocura" data-r="${recurso.id}"${des} title="Ação: cura o dado de Artes Marciais + SAB">Mão da Cura</button>`;
  if (recurso.id === 'forma' && ehDruidaEstrelas(ficha))
    html += ficha.estrela
      ? `<button class="btn sm" data-a="estrela">${esc(CONSTELACOES[ficha.estrela].n)}${nivelNaClasse(ficha, 'druida') >= 10 ? ' · trocar' : ''}` +
        `</button><button class="btn sm" data-a="estreladesliga">Sair da forma</button>`
      : `<button class="btn sm" data-a="estrela"${des}>Forma Estrelada</button>`;
  if (
    recurso.id === 'furia' &&
    (ficha.dmgX || {}).furia &&
    nivelNaClasse(ficha, 'barbaro') >= 3 &&
    ficha.sis !== '2014' &&
    subclasseDe(ficha, 'barbaro') === 'arvore'
  ) {
    html += `<button class="btn sm" data-a="forcavital" title="Começo do turno: alguém a até 3 m ganha PV temporários">Força Vital</button>`;
    if (nivelNaClasse(ficha, 'barbaro') >= 6)
      html += `<button class="btn sm" data-a="galhos" title="Reação: puxa quem começou o turno a até 9 m">Galhos da Árvore</button>`;
  }
  if (recurso.id === 'marca' && ficha.sis !== '2014' && nivelNaClasse(ficha, 'patrulheiro') >= 3 && subclasseDe(ficha, 'patrulheiro') === 'feras')
    html +=
      `<button class="btn sm" data-a="companheiro" title="Põe a sua fera no mapa">Companheiro</button>` +
      `<button class="btn sm" data-a="compcomanda" title="Ação bônus: a fera ataca">Comandar</button>`;
  if (RESERVAS_DE_CURA[recurso.id]) html += `<button class="btn sm" data-a="dadoscura" data-r="${recurso.id}"${des}>Curar</button>`;
  return html;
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

/* ---------- Forma Estrelada ---------- */
const ehDruidaEstrelas = f => nivelNaClasse(f, 'druida') >= 2 && /estrelas$/.test(subclasseDe(f, 'druida'));
const CONSTELACOES = {
  arqueiro: { n: 'Arqueiro', t: 'Ação bônus: ataque mágico a até 18 m, 1d8 + SAB radiante (2d8 no 10º). Entra como arma em Combate.' },
  calice: { n: 'Cálice', t: 'Ao curar com magia que gasta espaço, você recupera também 1d8 + SAB (2d8 no 10º).' },
  dragao: { n: 'Dragão', t: 'Em testes de INT e SAB e em salvaguardas de concentração, um d20 de 9 ou menos vale 10. No 10º, voo de 6 m.' }
};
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
/* Força Vital: d6 de PV temporários (tantos quanto o bônus de dano de fúria) para outra criatura a até 3 m */
function botaoDaMagiaAtivaHTML(ficha) {
  const deNovo = botaoMagiaDeNovoHTML(ficha); // Arma Espiritual, Raio de Bruxa... (166-magia-de-novo)
  if (deNovo) return deNovo;
  if (!soLeitura && /^animar objetos$/i.test(ficha.conc || ''))
    return `<button class="btn sm" data-a="objcomanda" title="Ação bônus: os objetos atacam neste turno">Comandar objetos</button>`;
  if (soLeitura || !/^passo distante$/i.test(ficha.conc || '')) return '';
  return `<button class="btn sm" data-a="passodistante" title="Ação bônus: teletransporte de até 18 m">Teletransportar de novo</button>`;
}
