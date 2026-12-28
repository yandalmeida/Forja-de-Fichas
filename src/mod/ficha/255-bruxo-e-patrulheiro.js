/* ================= BRUXO E PATRULHEIRO: o que os botões de 40-ficha/255 fazem, e as magias e invocações da luta ================= */

/* ---- Lança Mística e Lança Sobrenatural: o alcance da Rajada Mística (ataqueDaMagia e menu de conjurar) ---- */
const ehRajadaMistica = magia => /^(rajada mistica|eldritch blast)$/.test(tiraAcentos((magia || {}).nome || '').toLowerCase());
function alcanceDaRajada(ficha, magia, alcance) {
  if (!alcance || !alcance.r || !ehRajadaMistica(magia)) return alcance;
  const normal = alcance.r[0];
  const metros =
    ficha.sis === '2014' ? (temInvocacao(ficha, ['lanca']) ? 90 : normal) : normal + (temInvocacao(ficha, ['lanca24']) ? 9 * nivelNaClasse(ficha, 'bruxo') : 0);
  return metros === normal ? alcance : { ...alcance, r: [metros, metros] };
}

/* ---- Lâmina Sedenta e Lâmina Devoradora: os ataques a mais são só com a arma do pacto (ataquesPorAcao, mod/mesa/050) ---- */
const foraDoPacto = (ficha, arma) => !!ficha.armaPacto && temPactoDaLamina(ficha) && !ehArmaDoPacto(ficha, arma);
function ataqueSoDoPacto(ficha, arma) {
  const token = tokenDaFichaAberta();
  if (!token || !foraDoPacto(ficha, arma) || !economiaLigada(token) || !ehAVezDoToken(token) || !limiteDeAcoesLigado()) return false;
  const { atq: restam, bo: usouBonus } = economiaDe(token);
  if (!(+restam > 0) || usouBonus || +restam > ataquesPorAcao(ficha).soDoPacto) return false;
  avisaNaMesa('⏳ O outro ataque da ação é da Lâmina Sedenta: só com ' + esc(ficha.armaPacto) + '.');
  return true;
}

/* ---- Garra de Hadar (puxa 3 m) e Lança da Letargia (−3 m): 1×/turno, num raio que acerte (extra.noAcerto, 10-nucleo/092) ---- */
function raioQueAcerta(ficha, magia, eu) {
  if (!SESSAO || !eu || ficha.sis !== '2014' || !ehRajadaMistica(magia)) return null;
  const efeitos = [
    ['hadar', 'Garra de Hadar', { emp: 1, mt: -3 }],
    ['letargia', 'Lança da Letargia', { vel: -3, n: 1, q: 'fim', anc: 'src' }]
  ].filter(([chave]) => temInvocacao(ficha, [chave]));
  if (!efeitos.length) return null;
  return atingidos =>
    efeitos.forEach(([chave, nome, efeito]) => {
      if (situacaoUsou(eu, chave)) return;
      situacaoMarca(eu, chave);
      pedeCondicoes([atingidos[0]], [], nome, { src: eu.id, ...efeito });
    });
}

/* ---- Passos sem Rastro: sem ninguém marcado, vale para você e os aliados a até 9 m (efeitoNosAliados, 161) ---- */
const aliadosEmVolta = (eu, metros) =>
  [...MAPA.toks.values()].filter(token => ladoDe(token) === ladoDe(eu) && metrosEntre(eu, token) <= metros + 0.01).map(({ id }) => id);

/* ---- Flecha Relâmpago: quem está a até 3 m do alvo faz DES ou sofre 2d8 (+1d8 por círculo acima do 3º) ---- */
function flechaRelampagoEspalha(conj) {
  if (!SESSAO) return;
  const alvo = [...MAPA.alvos].map(id => MAPA.toks.get(id)).find(Boolean);
  if (!alvo) return;
  const perto = [...MAPA.toks.values()].filter(token => token.id !== alvo.id && estaDePe(token) && metrosEntre(token, alvo) <= 3.01);
  if (!perto.length) return;
  const dados = 2 + Math.max(0, (+conj.lv || 3) - 3);
  pedeSalvaguarda({
    mg: 1,
    ...(conj.token ? { src: conj.token.id } : {}),
    at: 'des',
    cd: conj.st.dc,
    nome: conj.magia.nome + ' (em volta)',
    alvos: idsDos(perto),
    dano: { expr: dados + 'd8', tipo: 'elétrico', metade: true, mg: 1 }
  });
}

/* ---- Defesa contra Ataques Múltiplos (Caçador 7º): depois de um acerto, os outros ataques daquela criatura no turno têm
   desvantagem (2024) ou enfrentam +4 na CA (2014). Chamada por efeitosDoAcerto (10-nucleo/092) ---- */
function defendeDeMultiplos(agressor, atingidos) {
  if (!iniciativaLigada() || !ehAVezDoToken(agressor)) return;
  atingidos.forEach(id => {
    const { f: ficha } = infoDoToken(MAPA.toks.get(id));
    if (!ficha || ehCpr(ficha) || nivelNaClasse(ficha, 'patrulheiro') < 7 || !temTatica(ficha, 'multi')) return;
    pedeCondicoes([id], [], 'Defesa contra Ataques Múltiplos', { ...ateOFimDesteTurno(agressor), ...(ficha.sis === '2014' ? { dcs: 4 } : { desvDe: 1 }) });
  });
}

/* ---- as táticas que o Caçador de 2014 e o caçador do SW5e têm em comum: quem revida, joga o golpe em outro ou resiste
   (mod/mesa/223, 130 e mod/ficha/223) pergunta pelo nome ---- */
const TATICAS_DE_2014 = { 'Matador de Gigantes': 'gigantes', 'Vontade de Aço': 'aco', Evasão: 'evasao', 'Resistir à Maré': 'mare' };
const usaTatica = (ficha, nome) => temEscolhaSw(ficha, 'hab:' + nome) || (!ehCpr(ficha) && ficha.sis === '2014' && temTatica(ficha, TATICAS_DE_2014[nome]));

/* o alvo da minha Bruxaria (ou de outra maldição minha) no mapa */
function meuAmaldicoado(eu) {
  const { bruxAlvo } = fichaAberta() || {};
  const amaldicoei = token => efeitosDoToken(token).some(efeito => efeito.src === eu.id && EH_MALDICAO.test(efeito.n || ''));
  return [...MAPA.toks.values()].find(token => amaldicoei(token) && !semVida(token)) || (MAPA.toks.has(bruxAlvo) && MAPA.toks.get(bruxAlvo)) || null;
}
const amaldicoadoPerto = ({ eu }) => {
  const alvo = meuAmaldicoado(eu);
  return alvo && metrosEntre(eu, alvo) <= 9.01 ? '' : 'precisa de um alvo da sua Bruxaria a até 9 m.';
};
/* o outro ataque do Destruidor de Hordas: em criatura diferente, a até 1,5 m da que foi atacada neste turno */
function foraDaHorda(eu) {
  const { turno, eu: quem, alvo: primeiro } = COMBATE.atacou || {};
  const atacado = quem === eu.id && turno === situacaoTurno() && MAPA.toks.get(primeiro);
  if (!atacado) return 'ataque alguém com uma arma primeiro.';
  const outro = umInimigoPerto(eu, 180);
  return outro.id !== atacado.id && metrosEntre(outro, atacado) <= 1.51 ? '' : 'marque outra criatura, a até 1,5 m de ' + nomeVisto(atacado) + '.';
}
const armaCorpoACorpo = arma => arma.flag !== 'r';
Object.assign(PASSOS_DOS_LIVROS, {
  armapacto: {
    impede: ({ ficha }) => (nomesDasArmas(ficha, armaCorpoACorpo).length ? '' : 'a ficha não tem arma corpo a corpo. Adicione uma em Ataques.'),
    escolhas: ({ ficha }) => nomesDasArmas(ficha, armaCorpoACorpo).map(nome => [nome, nome]),
    faz: ({ escolha }) => ligaNoCampo('armaPacto', escolha)
  },
  tipopacto: {
    escolhas: () => [['', 'O normal da arma'], ...['necrótico', 'psíquico', 'radiante'].map(tipo => [tipo, tipo[0].toUpperCase() + tipo.slice(1)])],
    faz: ({ escolha }) => ligaNoCampo('tipoPacto', escolha)
  },
  enlouquece: {
    eco: 'bo',
    mesa: true,
    impede: amaldicoadoPerto,
    faz({ eu, contas }) {
      const alvo = meuAmaldicoado(eu);
      const dano = Math.max(1, contas.m.car);
      const atingidos = [...MAPA.toks.values()].filter(token => token === alvo || (opostos(token, eu) && estaDePe(token) && metrosEntre(token, alvo) <= 1.51));
      atingidos.forEach(token => aplicaDanoDe(eu.id, token.id, dano, 'psíquico', 'Malefício Enlouquecedor'));
      avisaNaMesa('🌀 Malefício Enlouquecedor: ' + dano + ' psíquico em ' + esc(nomesDosTokens(atingidos)) + '.');
    }
  },
  persegue: {
    eco: 'bo',
    mesa: true,
    impede: amaldicoadoPerto,
    faz: ({ eu }) => comecaTeleporte(eu, 9, 'Malefício Implacável')
  },
  // Ataque Múltiplo do 11º, em 2014: os mesmos passos do caçador do SW5e (225)
  girocacador: PASSOS_DOS_LIVROS.giratorio,
  rajadacacador: PASSOS_DOS_LIVROS.saraivada,
  horda: {
    ...golpeExtra('', 'Destruidor de Hordas', {
      metros: 180,
      distancia: true,
      impede: ({ eu }) => (situacaoUsou(eu, 'horda') ? 'já usado neste turno.' : foraDaHorda(eu))
    }),
    faz(situacao) {
      situacaoMarca(situacao.eu, 'horda');
      golpeComArma(situacao, 'Destruidor de Hordas', { comOportunidades: true });
    }
  }
});
/* exported alcanceDaRajada, raioQueAcerta, aliadosEmVolta, flechaRelampagoEspalha, defendeDeMultiplos */

/* tipo de dano escolhido para esta arma: Pacto da Lâmina, Formas do Círculo Aprimoradas (243) e Golpes Fortalecidos (256), todos de 2024 */
function tipoDeDanoDaArma(ficha, arma) {
  if (ficha.sis === '2014') return arma.tipo;
  if (ficha.tipoPacto && ehArmaDoPacto(ficha, arma)) return ficha.tipoPacto;
  if (arma.fera !== undefined && (ficha.dmgX || {}).luzlua) return 'radiante';
  if (ficha.golpeForca && !ehSw(ficha) && nivelNaClasse(ficha, 'monge') >= 6 && ehDesarmado(arma)) return 'energia';
  return arma.tipo;
}
