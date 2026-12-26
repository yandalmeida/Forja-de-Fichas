/* ================= CRIATURAS OCULTAS PELO MESTRE E OS SENTIDOS DOS JOGADORES =================
   "Ocultar dos jogadores" não é regra do jogo: o banco nem entrega a criatura ao aparelho deles. Mas, pela regra, o Sentido Divino acha
   quem está ali, visto ou não. Então quem confere é o aparelho do mestre: se um personagem sentiria uma criatura oculta, aparece um
   cartão só para o mestre, que escolhe:
   - Deixar sentir: a criatura deixa de ser oculta e passa a ser escondida (condição Invisível). Quem não tem o sentido continua sem ver
     nada, e quem tem ganha a marca, ou a vê, se enxerga o invisível;
   - Não contar: fica como está, e o aviso não volta para esse uso do sentido (dados.calado). */
/* em 2014, quem está escondido não é achado por quem enxerga o invisível (veInvisivel); quem seria visto fica só invisível */
const nomeDoEfeito = ve => (ve ? 'Fora de vista' : 'Escondido');
const doJogador = token => !!token.membro || (!!token.dono && token.dono !== usuarioLogado.id);
/* { n: sentido, chave, ve } ou null. ve: não só sente, enxerga (percepção às cegas; ou vê o invisível, se a criatura está invisível) */
function sentidoQueAcha(personagem, oculta) {
  if (planoDe(personagem) !== planoDe(oculta) || condicoesDe(personagem).includes('inconsciente')) return null;
  const semParede = cobertura(personagem, oculta) !== 9;
  const invisivel = condicoesDe(oculta).includes('invisivel');
  if (invisivel && semParede && veInvisivel(personagem, oculta)) return { n: 'enxerga o invisível', chave: personagem.id + '|ve', ve: true };
  if (semParede && !estaEscondido(oculta) && metrosEntre(personagem, oculta) <= visaoEspecie(personagem))
    return { n: 'percepção às cegas', chave: personagem.id + '|ve', ve: true };
  const presenca = presencaSentida(personagem, oculta);
  return presenca && { n: presenca.n, chave: personagem.id + '|' + (presenca.ef || presenca.n), ve: false };
}
/* [{ personagem, n, ve, ocultas: [token] }], um por personagem e sentido */
function ocultosSentidos() {
  if (!SESSAO || !SESSAO.souMestre || mesaEhCyberpunk(SESSAO)) return [];
  const todos = [...MAPA.toks.values()];
  const ocultas = todos.filter(token => token.oculto && !semVida(token));
  if (!ocultas.length) return [];
  const achados = new Map();
  todos
    .filter(token => doJogador(token) && !token.oculto)
    .forEach(personagem =>
      ocultas.forEach(oculta => {
        const sentido = sentidoQueAcha(personagem, oculta);
        if (!sentido || ((oculta.dados || {}).calado || []).includes(sentido.chave)) return;
        const achado = achados.get(sentido.chave) || { personagem, ...sentido, ocultas: [] };
        achado.ocultas.push(oculta);
        achados.set(sentido.chave, achado);
      })
    );
  return [...achados.values()];
}
function avisoDeOcultosHTML() {
  return ocultosSentidos()
    .slice(0, 4)
    .map(({ personagem, n, ve, chave, ocultas }) => {
      const quem = esc(infoDoToken(personagem).nome);
      const nomes = esc(ocultas.map(token => infoDoToken(token).nome).join(', '));
      const regra = ve ? `veria <b>${nomes}</b> (${esc(n)})` : `sente o lugar de <b>${nomes}</b> (${esc(n)}), mesmo sem ver`;
      const ids = `data-v="${esc(ocultas.map(token => token.id).join(','))}" data-k="${esc(chave)}"`;
      return (
        `<div class="card" style="margin:0 0 8px"><b>👁 Só para você: criatura oculta</b>` +
        `<p style="margin:0 0 8px;font-size:14px">Pela regra, <b>${quem}</b> ${regra}. Os outros jogadores continuam sem ver nada.</p>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm pri" data-a="ocultosente" ${ids}>${ve ? 'Deixar ver' : 'Deixar sentir'}</button>` +
        `<button class="btn sm ghost" data-a="ocultocala" ${ids}>Não contar</button></div></div>`
      );
    })
    .join('');
}
/* a cada desenho do mapa do mestre: alguém andou, ligou um sentido ou foi ocultado */
let avisoDeOcultosAntes = '';
function confereOcultos() {
  if (!SESSAO || !SESSAO.souMestre) return;
  const agora = avisoDeOcultosHTML();
  if (agora === avisoDeOcultosAntes) return;
  avisoDeOcultosAntes = agora;
  desenhaSalvaguardas();
}
const ocultosDoBotao = botao =>
  botao.dataset.v
    .split(',')
    .map(id => MAPA.toks.get(id))
    .filter(Boolean);
Object.assign(act, {
  async ocultosente(botao) {
    for (const token of ocultosDoBotao(botao)) {
      if (!condicoesDe(token).includes('invisivel'))
        poeEfeito(token, ['invisivel'], nomeDoEfeito(/\|ve$/.test(botao.dataset.k)), { src: token.id, atk: 2, livre: 1 });
      await salvaDadosDoToken(token, { enc: undefined, calado: undefined });
      const resposta = await gravaColunasDoToken(token.id, { oculto: false });
      if (resposta && resposta.error) return avisaNaMesa('Não foi possível: ' + resposta.error.message);
      token.oculto = false;
    }
    desenhaMapaTokens();
  },
  ocultocala(botao) {
    ocultosDoBotao(botao).forEach(token =>
      salvaDadosDoToken(token, { calado: [...new Set([...((token.dados || {}).calado || []), botao.dataset.k])].slice(-30) })
    );
    desenhaMapaTokens();
  }
});
