/* ================= PERIGO DO ENCONTRO =================
   A conta de XP (encontroCalcula, 164) não sabe que o grupo está ferido nem que um golpe derruba alguém. Esta leitura junta as duas coisas e diz o porquê
   em frases curtas. Aparece ao montar o encontro (164) e no painel de combate antes de começar (168).
   As faixas e os avisos são escolhas do site, uma estimativa para o mestre; não vêm de livro. */
const LEITURAS_DO_PERIGO = ['Luta tranquila', 'Luta equilibrada', 'Luta dura', 'Luta perigosa'];
const GRUPO_FERIDO = 0.5;
const personagensDaMesa = () =>
  membrosDaMesa
    .filter(m => m.user_id !== SESSAO.mestre)
    .map(m => ({ id: m.user_id, ...fichaDoMembro(m.user_id) }))
    .filter(({ f, c }) => f && c && !ehCpr(f) && nivelDaFicha(f))
    .map(({ id, f, c }) => ({
      id,
      forca: forcaDoPersonagem(f, c),
      nome: f.nome || 'Personagem',
      nivel: nivelDaFicha(f),
      pv: Math.max(0, +f.pv.atual || 0) + (+f.pv.temp || 0),
      max: +c.pv || 1
    }));

/* "2d6+3" → 10 */
function mediaDosDados(expr) {
  return (
    String(expr)
      .replace(/\s+/g, '')
      .match(/[+-]?[^+-]+/g) || []
  ).reduce((soma, parte) => {
    const sinal = parte.startsWith('-') ? -1 : 1;
    const [, quantos, faces] = parte.match(/(\d*)d(\d+)/i) || [];
    return soma + sinal * (faces ? ((+quantos || 1) * (+faces + 1)) / 2 : Math.abs(parseFloat(parte)) || 0);
  }, 0);
}
/* a ação que mais machuca de uma vez: { nome, media } */
function golpeMaisForte(criatura) {
  const monstro = { ...monstroVazio(), ...criatura, at: { ...monstroVazio().at, ...(criatura.at || {}) } };
  return (monstro.ac || []).reduce(
    (maior, acao) => {
      if (ataqueDoMonstro(monstro, acao) == null && !(acao.cd && acao.sv)) return maior;
      if (!danoDoMonstro(monstro, acao)) return maior;
      const media = Math.floor(monstroPartes(monstro, acao).reduce((soma, [expr]) => soma + Math.max(0, mediaDosDados(expr)), 0));
      return media > maior.media ? { nome: acao.n.replace(/\s*\(.*/, ''), media } : maior;
    },
    { nome: '', media: 0 }
  );
}
const emLista = nomes => (nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0] || '');

/* criaturas = [{ criatura, q }]; conta = encontroCalcula; niveis = os do grupo; personagens pode vir vazio (sem fichas à vista) */
function perigoDoEncontro(conta, criaturas, niveis, personagens) {
  const motivos = [];
  let nivel = Math.max(0, Math.min(3, conta.d));
  const mediaDoGrupo = niveis.reduce((soma, n) => soma + n, 0) / (niveis.length || 1);
  const dePe = personagens.filter(({ pv }) => pv > 0);
  const [pior] = criaturas.map(({ criatura }) => ({ criatura, golpe: golpeMaisForte(criatura) })).sort((a, b) => b.golpe.media - a.golpe.media);
  const caem = pior ? dePe.filter(({ pv }) => pv <= pior.golpe.media) : [];
  if (caem.length) {
    motivos.push(
      `${pior.golpe.nome} de ${pior.criatura.nome} causa uns ${pior.golpe.media} de dano: pode derrubar ${emLista(caem.map(({ nome }) => nome))} de uma vez.`
    );
    if (caem.length * 2 >= dePe.length) nivel++;
  }
  const vida = personagens.reduce((soma, { pv }) => soma + pv, 0) / (personagens.reduce((soma, { max }) => soma + max, 0) || 1);
  if (personagens.length && vida < GRUPO_FERIDO) {
    motivos.push(`O grupo está com ${Math.round(vida * 100)}% da vida.`);
    nivel++;
  }
  const forte = criaturas.map(({ criatura }) => criatura).find(({ nd }) => desafioEmNumero(nd) > desafioMaximo(mediaDoGrupo));
  if (forte) motivos.push(`${forte.nome} (ND ${forte.nd}) está bem acima do nível do grupo.`);
  if (conta.n >= niveis.length * 2 && conta.n > 3) motivos.push(`São ${conta.n} criaturas contra ${niveis.length}: elas agem muito mais vezes por rodada.`);
  else if (conta.n === 1 && niveis.length >= 4 && criaturas[0] && !jaEhChefe(criaturas[0].criatura) && !criaturas[0].chefe)
    motivos.push(`Uma criatura só contra ${niveis.length} costuma cair rápido. Capangas ou a coroa de chefe equilibram.`);
  return { nivel: Math.min(3, nivel), nome: LEITURAS_DO_PERIGO[Math.min(3, nivel)], motivos: motivos.slice(0, 3) };
}
const CORES_DO_PERIGO = ['light-dark(#22734d,#5ec492)', 'light-dark(#22734d,#5ec492)', 'var(--gold)', 'var(--acc)'];
const perigoHTML = ({ nivel, nome, motivos }, antes = '') =>
  `<div role="status" class="perigo"><b style="font-size:16px">${antes}<span style="color:${CORES_DO_PERIGO[nivel]}">${nome}</span></b>` +
  (motivos.length ? `<ul style="margin:6px 0 0;padding-left:18px;font-size:13px">${motivos.map(m => `<li>${esc(m)}</li>`).join('')}</ul>` : '') +
  `</div>`;

/* ao montar (164): se o mestre escreveu os níveis à mão, o encontro é para outro grupo e a vida de agora não conta */
function perigoAoMontarHTML(conta) {
  if (!conta.n || !ENCONTRO.pcs.length) return '';
  const criaturas = ENCONTRO.L.map(({ k, q, chefe }) => ({ criatura: monstroDoEncontro(k), q, chefe })).filter(({ criatura }) => criatura);
  const mesmoGrupo = grupoVemDaMesa(); // 176
  const perigo = perigoDoEncontro(conta, criaturas, ENCONTRO.pcs, mesmoGrupo ? personagensQueLutam() : []);
  // sem nada a acrescentar, a barra de XP logo acima já diz tudo
  return perigo.motivos.length ? `<div class="encr">${perigoHTML(perigo, mesmoGrupo ? 'Para o grupo agora: ' : 'Para esse grupo: ')}</div>` : '';
}
/* antes de começar (168): lê os inimigos que já estão neste andar do mapa, à vista ou do encontro escondido */
function perigoNoMapaHTML() {
  if (!SESSAO.souMestre || iniciativaLigada() || mesaEhCyberpunk(SESSAO)) return '';
  const personagens = personagensDaMesa();
  const inimigos = [...MAPA.toks.values()].filter(
    t =>
      !t.membro &&
      (t.dados || {}).mon &&
      (!t.oculto || t.dados.enc) &&
      andarDe(t) === (MAPA.and || '') &&
      ladoDe(t) !== 'ali' &&
      ladoDe(t) !== 'neu' &&
      !semVida(t)
  );
  if (!inimigos.length || !personagens.length) return '';
  const criaturas = inimigos.map(t => ({ criatura: { ...t.dados.mon, nome: nomeDoGrupo(t) }, q: 1 }));
  const fichasDaMesa = membrosDaMesa.map(m => fichaDoMembro(m.user_id).f).filter(Boolean);
  const niveis = personagens.map(({ forca }) => forca.nivel);
  const conta = encontroCalcula(
    fichasDaMesa.every(f => f.sis === '2014') ? '2014' : '2024',
    niveis,
    criaturas.map(({ criatura }) => ({ nd: criatura.nd, q: 1 }))
  );
  return perigoHTML(perigoDoEncontro(conta, criaturas, niveis, personagens));
}
