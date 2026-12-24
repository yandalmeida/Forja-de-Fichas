const podeNL = p => !!(p && !p.cura && p.atq && (p.alvos || []).length && p.alvos.every(id => (p.atq[id] || {}).c === true));
/* cura comum não traz ninguém de volta; magias de ressurreição e o mestre, sim */
function reducaoDeDano(f, c) {
  const r = f && f.redD;
  if (!r || !r.on) return 0;
  c = c || calcula(f);
  if (r.m === 'pb') return +c.pb || 0;
  if (r.m === 'fixo') return Math.max(0, +r.v || 0);
  if (c.m && r.m in c.m) return Math.max(0, c.m[r.m]);
  return 0;
}
function redNome(f) {
  return (f.redD && f.redD.n) || 'Redução de dano';
}
/* ao cair a 0 sem morrer na hora: Resistência Implacável e Fúria Implacável */
function salvaguardaOpcoes(f, c, at, r, ja) {
  const O = [],
    v14 = f.sis === '2014',
    R_ = recursosDaFicha(f, c),
    L = opcoesDeFeitico(f),
    tem = x => L.find(z => x.test(z.n)),
    rx = f.rx || {},
    res = x => {
      const z = R_.find(y => x.test(y.n) && +y.max > 0);
      return z && z.max - (+(f.res || {})[z.id] || 0) > 0 ? z : null;
    },
    de = (n, d, o) => {
      if (!ja.has(n) && modoDaReacao(f, n) !== 'n') O.push({ n, d, ...o });
    };
  let z;
  if ((z = res(/^Indomável/i))) {
    const b = v14 ? 0 : nivelNaClasse(f, 'guerreiro');
    de('Indomável', 'rola de novo' + (b ? ' e soma ' + b : '') + ' · vale o novo resultado · ' + (z.max - (+(f.res || {})[z.id] || 0)) + ' uso(s)', {
      res: z.id,
      de_novo: 1,
      b
    });
  }
  if ((v14 ? tem(/^Alma de Diamante$/i) : tem(/^Sobrevivente Disciplinado$/i)) && (z = res(/^Pontos de (Ki|Foco)/i)))
    de(v14 ? 'Alma de Diamante' : 'Sobrevivente Disciplinado', 'rola de novo · gasta 1 ponto · vale o novo resultado', { res: z.id, de_novo: 1 });
  if ((f.dmgX || {}).furia && tem(/^Foco Fanático$/i) && rx.fanat !== (+(f.res || {}).furia || 0))
    de(
      'Foco Fanático',
      'rola de novo' + (v14 ? '' : ' e soma ' + (nivelNaClasse(f, 'barbaro') >= 16 ? 4 : nivelNaClasse(f, 'barbaro') >= 9 ? 3 : 2)) + ' · 1× por fúria',
      {
        rx: ['fanat', +(f.res || {}).furia || 0],
        de_novo: 1,
        b: v14 ? 0 : nivelNaClasse(f, 'barbaro') >= 16 ? 4 : nivelNaClasse(f, 'barbaro') >= 9 ? 3 : 2
      }
    );
  if (tem(/^Sorte do (Sombrio|Próprio Obscuro)$/i) && (+rx.sombrio || 0) < (v14 ? 1 : Math.max(1, c.m.car)) && r.tot + 10 >= r.cd)
    de('Sorte do Sombrio', 'soma 1d10 ao total ' + r.tot, { rx: ['sombrio', (+rx.sombrio || 0) + 1], soma: '1d10' });
  // Sortudo: em 2014 rola mais um d20 depois de ver; em 2024 dá vantagem (na prática, o mesmo: mais um d20, vale o maior)
  if (temTalento(f, v14 ? ['sortudo14'] : ['sortudo']) && (z = res(/^Pontos de Sorte/i)))
    de('Sortudo', 'rola mais um d20 · vale o maior · gasta 1 ponto de sorte', { res: z.id, de_novo: 1, maior: 1 });
  // Presságio (Adivinhação): troca o d20 por um valor guardado no descanso longo
  for (const v of [...new Set(pressagioLivres(f))]) if (v > r.n) de(nomeDoPressagio(f) + ' (' + v + ')', 'o d20 vira ' + v, { pressagio: v });
  // Matador de Magos (2024), Mente Protegida: transforma uma falha de Inteligência, Sabedoria ou Carisma em sucesso
  if (!v14 && ['int', 'sab', 'car'].includes(at) && temTalento(f, ['matamagos']) && (z = res(/^Mente Protegida/i)))
    de('Mente Protegida', 'passa na salvaguarda · 1× por descanso', { res: z.id, passa: 1 });
  if (!v14 && f.insp) de('Inspiração Heroica', 'rola o d20 de novo · vale o novo resultado', { insp: 1, de_novo: 1 });
  if (!v14 && tem(/^Golpe de Sorte$/i) && !rx.golpe && 20 + r.b >= r.cd) de('Golpe de Sorte', 'o d20 vira 20', { rx: ['golpe', 1], vinte: 1 });
  return O;
}
/* aliados: Lampejo de Genialidade e Contraencanto */
