const podeNL = p => !!(p && !p.cura && p.atq && (p.alvos || []).length && p.alvos.every(id => (p.atq[id] || {}).c === true));
/* cura comum não traz ninguém de volta; magias de ressurreição e o mestre, sim */
function reducaoDeDano(ficha, c) {
  const r = ficha && ficha.redD;
  if (!r || !r.on) return 0;
  c = c || calcula(ficha);
  if (r.m === 'pb') return +c.pb || 0;
  if (r.m === 'fixo') return Math.max(0, +r.v || 0);
  if (c.m && r.m in c.m) return Math.max(0, c.m[r.m]);
  return 0;
}
function redNome(f) {
  return (f.redD && f.redD.n) || 'Redução de dano';
}
/* ao cair a 0 sem morrer na hora: Resistência Implacável e Fúria Implacável */
function salvaguardaOpcoes(ficha, contas, at, teste, ja) {
  const opcoes = [],
    v14 = ficha.sis === '2014',
    recursos = recursosDaFicha(ficha, contas),
    L = opcoesDeFeitico(ficha),
    tem = x => L.find(z => x.test(z.n)),
    rx = ficha.rx || {},
    res = x => {
      const z = recursos.find(y => x.test(y.n) && +y.max > 0);
      return z && z.max - (+(ficha.res || {})[z.id] || 0) > 0 ? z : null;
    },
    de = (n, d, o) => {
      if (!ja.has(n) && modoDaReacao(ficha, n) !== 'n') opcoes.push({ n, d, ...o });
    };
  let recurso;
  if ((recurso = res(/^Indomável/i))) {
    const b = v14 ? 0 : nivelNaClasse(ficha, 'guerreiro');
    de(
      'Indomável',
      'rola de novo' + (b ? ' e soma ' + b : '') + ' · vale o novo resultado · ' + (recurso.max - (+(ficha.res || {})[recurso.id] || 0)) + ' uso(s)',
      {
        res: recurso.id,
        de_novo: 1,
        b
      }
    );
  }
  if ((v14 ? tem(/^Alma de Diamante$/i) : tem(/^Sobrevivente Disciplinado$/i)) && (recurso = res(/^Pontos de (Ki|Foco)/i)))
    de(v14 ? 'Alma de Diamante' : 'Sobrevivente Disciplinado', 'rola de novo · gasta 1 ponto · vale o novo resultado', { res: recurso.id, de_novo: 1 });
  if ((ficha.dmgX || {}).furia && tem(/^Foco Fanático$/i) && rx.fanat !== (+(ficha.res || {}).furia || 0))
    de(
      'Foco Fanático',
      'rola de novo' + (v14 ? '' : ' e soma ' + (nivelNaClasse(ficha, 'barbaro') >= 16 ? 4 : nivelNaClasse(ficha, 'barbaro') >= 9 ? 3 : 2)) + ' · 1× por fúria',
      {
        rx: ['fanat', +(ficha.res || {}).furia || 0],
        de_novo: 1,
        b: v14 ? 0 : nivelNaClasse(ficha, 'barbaro') >= 16 ? 4 : nivelNaClasse(ficha, 'barbaro') >= 9 ? 3 : 2
      }
    );
  if (tem(/^Sorte do (Sombrio|Próprio Obscuro)$/i) && (+rx.sombrio || 0) < (v14 ? 1 : Math.max(1, contas.m.car)) && teste.tot + 10 >= teste.cd)
    de('Sorte do Sombrio', 'soma 1d10 ao total ' + teste.tot, { rx: ['sombrio', (+rx.sombrio || 0) + 1], soma: '1d10' });
  // Sortudo: em 2014 rola mais um d20 depois de ver; em 2024 dá vantagem (na prática, o mesmo: mais um d20, vale o maior)
  if (temTalento(ficha, v14 ? ['sortudo14', 'sw5e_lucky'] : ['sortudo']) && (recurso = res(/^Pontos de Sorte/i)))
    de('Sortudo', 'rola mais um d20 · vale o maior · gasta 1 ponto de sorte', { res: recurso.id, de_novo: 1, maior: 1 });
  // Presságio (Adivinhação): troca o d20 por um valor guardado no descanso longo
  for (const v of [...new Set(pressagioLivres(ficha))]) if (v > teste.n) de(nomeDoPressagio(ficha) + ' (' + v + ')', 'o d20 vira ' + v, { pressagio: v });
  // Matador de Magos (2024), Mente Protegida: transforma uma falha de Inteligência, Sabedoria ou Carisma em sucesso
  if (!v14 && ['int', 'sab', 'car'].includes(at) && temTalento(ficha, ['matamagos']) && (recurso = res(/^Mente Protegida/i)))
    de('Mente Protegida', 'passa na salvaguarda · 1× por descanso', { res: recurso.id, passa: 1 });
  const fervor = surtoFervoroso(ficha); // Cruzado (40-ficha/251)
  if (fervor) de('Surto Fervoroso', fervor.d, fervor);
  if (podeUsarInspiracao(ficha, teste.modo || 0)) de(nomeDaInspiracao(ficha), textoDaInspiracao(ficha), { insp: 1, de_novo: 1 }); // 10-nucleo/093
  if (!v14 && tem(/^Golpe de Sorte$/i) && !rx.golpe && 20 + teste.b >= teste.cd) de('Golpe de Sorte', 'o d20 vira 20', { rx: ['golpe', 1], vinte: 1 });
  const aparencias = typeof salvarAsAparencias === 'function' && salvarAsAparencias(ficha, contas, teste); // hobgoblin (40-ficha/208)
  if (aparencias) de('Salvar as Aparências', aparencias.texto, { res: aparencias.res, soma: aparencias.soma });
  const anel = typeof anelDaEvasao === 'function' && anelDaEvasao(ficha, at); // 40-ficha/214
  if (anel) de('Anel da Evasão', anel.texto, anel);
  const fortitude = fortitudeAberrante(ficha, contas, at, teste); // 40-ficha/230
  if (fortitude) de('Fortitude Aberrante', fortitude.d, fortitude);
  if (typeof itensQueSalvam === 'function') itensQueSalvam(ficha).forEach(o => de(o.n, o.d, o)); // Lâmina da Sorte, Máscaras do Dragão (40-ficha/214)
  const afiador = typeof afiadorDeMente === 'function' && afiadorDeMente(ficha, teste); // 40-ficha/214
  if (afiador) de(afiador.n, afiador.d, afiador);
  const surto = typeof surtoDefensivo === 'function' && surtoDefensivo(ficha, contas); // 40-ficha/236
  if (surto) de('Surto Defensivo', surto.d, surto);
  resgatesDosTracos(ficha, contas, teste).forEach(o => de(o.n, o.d, o)); // 40-ficha/242
  const esquiva = esquivaNaSalvaguarda(ficha, at, teste); // 40-ficha/241
  if (esquiva) de('Esquiva Predileta', esquiva.d, esquiva);
  const calmo = typeof calmoEControlado === 'function' && calmoEControlado(ficha, contas, teste); // SW5e (40-ficha/223)
  if (calmo) de('Calmo e Controlado', calmo.d, calmo);
  resgatesQueFaltavam(ficha, contas, at, teste).forEach(o => de(o.n, o.d, o)); // talentos, espécies e itens (40-ficha/232)
  if (typeof favorecidoNaSalvaguarda === 'function') favorecidoNaSalvaguarda(ficha, teste, ja).forEach(o => de(o.n, o.d, o)); // Alma Favorecida (40-ficha/202)
  return opcoes;
}
/* aliados: Lampejo de Genialidade e Contraencanto */
