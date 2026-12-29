/* ================= AURAS DAS CRIATURAS INVOCADAS E O QUE A RECUPERAÇÃO ARCANA TRAZ JUNTO ================= */

/* ---- aura em volta de uma criatura minha, enquanto ela estiver de pé ----
   zona.vivo: a área não age com a criatura caída (zonaPode, mod/mesa/080) e sai do mapa na virada do turno, ou quando o token é removido */
function poeAuraNaCriatura(token, metros, nome, extras = {}) {
  apagaAurasDe([token.id], nome);
  const raio = Math.round((metros / (+gradeDoMapa().m || 1.5)) * tamanhoDaCelula());
  gravaObjeto({
    id: 'ar' + uid(),
    tipo: 'area',
    dono: usuarioLogado.id,
    dados: {
      f: 'circ',
      a: { x: Math.round(token.x), y: Math.round(token.y) },
      b: { x: Math.round(token.x) + raio, y: Math.round(token.y) },
      cor: '#a78bfa',
      n: nome,
      z: { n: nome, src: token.id, anc: token.id, L: raio, m: metros, em: 1, op: 1, vivo: 1, tr: [], ...extras }
    }
  });
}
function apagaAurasDe(ids, nome) {
  const minhas = [...OBJETOS_DA_MESA.m.values()].filter(({ tipo, dados }) => {
    const zona = tipo === 'area' && dados && dados.z;
    return zona && zona.vivo && ids.includes(zona.src) && (!nome || zona.n === nome);
  });
  if (minhas.length) apagaObjetos(minhas.map(({ id }) => id));
}
/* Esquelético (Reanimador): inimigos que começam o turno a até 3 m fazem SAB */
function auraDoEsqueletico(companheiro, contas) {
  apagaAurasDe([companheiro.id]);
  if (!modificacoesDoReanimado(fichaAberta()).includes('esqueletico')) return;
  const ateOTurnoDele = { src: companheiro.id, n: 1, q: 'ini', anc: 'alvo' };
  poeAuraNaCriatura(companheiro, 3, 'Companheiro Esquelético', {
    tr: [{ w: ['ini'], sv: 'sab', cd: cdDaClasse(contas, 'int'), cond: ['amedrontado'], ef: ateOTurnoDele }]
  });
}

/* ---- Recuperação Arcana (recuperaOk, mod/acoes/020) ----
   Necromante de 2024: tira 1 de exaustão. Lâmina Cantante de 2024: devolve um uso da Canção da Lâmina */
function aoRecuperarEspacos(ficha, recurso) {
  if (recurso.id !== 'recup') return;
  const eu = SESSAO && tokenDaFichaAberta();
  if (eu && oficial('mago', 'au24_necromante24', 3)(ficha) && condicoesDe(eu).includes('exausto'))
    restauraCondicao(eu.id, 'exausto', 'Grimório da Necromancia');
  if (oficial('mago', 'fr24_cantante24', 3)(ficha)) mudaFicha(dados => devolveUmUso(dados, () => true, 'Canção da Lâmina'));
}
/* exported apagaAurasDe, aoRecuperarEspacos */
