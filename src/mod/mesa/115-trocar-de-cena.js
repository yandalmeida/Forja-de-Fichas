/* ================= TROCAR DE CENA =================
   Ao carregar uma cena (110-notas-mapa.js, cenaCarrega), o mestre escolhe quem vai e onde aparece.
   - Criatura que não vai é apagada do mapa, como sempre foi (salvar a cena antes guarda todas).
   - Personagem que não vai não é apagado, para não perder condições e imagem: fica "fora de cena" (dados.fora). Ele sai de MAPA.toks e
     mora em MAPA.foraDeCena, então o resto da mesa (alvos, auras, iniciativa) nem o vê. Volta numa troca de cena ou por "Trazer". */

const foraDeCena = () => (MAPA.foraDeCena = MAPA.foraDeCena || new Map());
/* chamada por tokenRecebe: guarda no lugar certo o token que chegou do banco */
function separaForaDeCena(token) {
  if (token.dados && token.dados.fora) {
    foraDeCena().set(token.id, token);
    MAPA.toks.delete(token.id);
    MAPA.alvos.delete(token.id);
    if (MAPA.sel === token.id) MAPA.sel = null;
  } else foraDeCena().delete(token.id);
}

/* ---- a escolha ---- */
/* viagem = { cena, quem: 'personagens' | 'todos' | 'escolher' | 'nenhum', escolhidos: Set, onde: 'guardado' | 'toque' | 'centro' } */
const candidatosDaViagem = () => [...MAPA.toks.values(), ...foraDeCena().values()].sort((a, b) => !!b.membro - !!a.membro);
function novaViagem(cena) {
  const personagens = candidatosDaViagem().filter(t => t.membro);
  const guardados = new Set((cena.dados.memb || []).map(m => m.membro));
  return {
    cena: cena.id,
    quem: 'personagens',
    escolhidos: new Set(personagens.map(t => t.id)),
    onde: personagens.some(t => guardados.has(t.membro)) ? 'guardado' : 'toque'
  };
}
function quemViaja(viagem) {
  const quem = {
    personagens: t => !!t.membro,
    todos: () => true,
    escolher: t => viagem.escolhidos.has(t.id),
    nenhum: () => false
  }[viagem.quem];
  return candidatosDaViagem().filter(quem);
}
function opcaoDaViagemHTML(grupo, valor, atual, nome, detalhe) {
  return (
    `<label class="viaop"><input type="radio" name="via-${grupo}" data-via="${grupo}" value="${valor}"${valor === atual ? ' checked' : ''}>` +
    `<span><b>${nome}</b>${detalhe ? `<small>${detalhe}</small>` : ''}</span></label>`
  );
}
function escolhaDosTokensHTML(viagem) {
  const linha = token => {
    const info = infoDoToken(token);
    const tipo = foraDeCena().has(token.id) ? 'fora de cena' : token.membro ? 'personagem' : token.oculto ? 'oculto' : '';
    return (
      `<label class="viaop"><input type="checkbox" data-via="token" value="${esc(token.id)}"${viagem.escolhidos.has(token.id) ? ' checked' : ''}>` +
      `<span><b>${esc(info.nome)}</b>${tipo ? `<small>${tipo}</small>` : ''}</span></label>`
    );
  };
  return `<div class="vialista">${candidatosDaViagem().map(linha).join('')}</div>`;
}
function viagemHTML() {
  const viagem = MAPA.viagem;
  const cena = OBJETOS_DA_MESA.m.get(viagem.cena);
  const todos = candidatosDaViagem();
  const quem = (valor, nome, detalhe) => opcaoDaViagemHTML('quem', valor, viagem.quem, nome, detalhe);
  const onde = (valor, nome, detalhe) => opcaoDaViagemHTML('onde', valor, viagem.onde, nome, detalhe);
  const temLugar = (cena.dados.memb || []).length > 0;
  return (
    `<h3>🎬 Ir para ${esc(cena.dados.nome || 'a cena')}</h3>` +
    `<fieldset class="viagrupo"><legend>Quem vai junto</legend>` +
    quem('personagens', `Só os personagens dos jogadores (${todos.filter(t => t.membro).length})`) +
    quem('todos', `Todos os tokens do mapa (${todos.length})`) +
    quem('escolher', 'Escolher quais') +
    (viagem.quem === 'escolher' ? escolhaDosTokensHTML(viagem) : '') +
    quem('nenhum', 'Nenhum') +
    `</fieldset>` +
    (viagem.quem === 'nenhum'
      ? ''
      : `<fieldset class="viagrupo"><legend>Onde aparecem</legend>` +
        (temLugar ? onde('guardado', 'No lugar guardado na cena', 'Quem não tem lugar guardado aparece no centro') : '') +
        onde('toque', 'Onde eu tocar no mapa', 'A cena abre e você toca no ponto de chegada') +
        onde('centro', 'No centro do mapa') +
        `</fieldset>`) +
    `<p class="mute" style="font-size:13px;margin:0">Os tokens salvos na cena aparecem de qualquer jeito. As criaturas que ficam para trás saem do mapa:` +
    ` salve a cena atual antes, se quiser guardá-las. Personagem que fica continua guardado, em Cenas.</p>` +
    `<p class="mute" id="cn-st" role="status" style="font-size:13px;margin:0"></p>` +
    `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn" data-a="mpcenas">Voltar</button>` +
    `<button class="btn pri" data-a="viaja">Trocar de cena</button></div>`
  );
}
document.addEventListener('change', evento => {
  const campo = evento.target;
  const viagem = MAPA.viagem;
  if (!viagem || !campo.dataset || !campo.dataset.via) return;
  if (campo.dataset.via === 'token') {
    campo.checked ? viagem.escolhidos.add(campo.value) : viagem.escolhidos.delete(campo.value);
    return;
  }
  viagem[campo.dataset.via] = campo.value;
  const caixa = $('#viagem');
  caixa.innerHTML = viagemHTML();
  const marcado = caixa.querySelector(`[data-via="${campo.dataset.via}"]:checked`);
  if (marcado) marcado.focus();
});

/* ---- a mudança ---- */
/* antes de montar a cena: tira do mapa quem não vai */
async function deixaParaTras(viajantes) {
  const vao = new Set(viajantes.map(t => t.id));
  const ficam = [...MAPA.toks.values()].filter(t => !vao.has(t.id));
  // sem a coluna "dados" no banco (v2) não há como marcar "fora de cena": o personagem segue no mapa, como antes
  const personagens = ficam.filter(t => t.membro && MAPA.v2 !== false);
  const criaturas = ficam.filter(t => !t.membro).map(t => t.id);
  if (criaturas.length) await SUPABASE.from('sessao_tokens').delete().in('id', criaturas);
  criaturas.forEach(id => MAPA.toks.delete(id));
  for (const token of personagens) {
    await salvaDadosDoToken(token, { fora: 1 });
    separaForaDeCena(token);
  }
}
async function voltaParaOMapa(token, andar = '') {
  await salvaDadosDoToken(token, { fora: undefined, and: andar || undefined });
  foraDeCena().delete(token.id);
  MAPA.toks.set(token.id, token);
}
/* casas em volta de um ponto, da mais perto para a mais longe */
function casasEmVolta(ponto, passo, voltas = 8) {
  const casas = [];
  for (let i = -voltas; i <= voltas; i++)
    for (let j = -voltas; j <= voltas; j++) casas.push({ x: ponto.x + i * passo, y: ponto.y + j * passo, d: Math.hypot(i, j) });
  return casas.sort((a, b) => a.d - b.d);
}
function cabeAqui(token, casa, ponto, ocupantes) {
  const celula = tamanhoDaCelula();
  const raio = ((+token.tam || 1) * celula) / 2;
  if (casa.x < raio || casa.y < raio || casa.x > larguraDoMapa() - raio || casa.y > alturaDoMapa() - raio) return false;
  const livre = ocupantes.every(outro => {
    const junto = raio + ((+outro.tam || 1) * celula) / 2 - 1;
    return Math.abs(outro.x - casa.x) >= junto || Math.abs(outro.y - casa.y) >= junto;
  });
  if (!livre) return false;
  const [x, y] = paredeCorta(token, ponto.x, ponto.y, casa.x, casa.y); // não aparecer do outro lado de uma parede
  return Math.hypot(x - casa.x, y - casa.y) < 1;
}
/* põe os tokens lado a lado em volta do ponto, em casas livres do mesmo andar */
async function poeEmGrupo(tokens, ponto) {
  const grupo = new Set(tokens.map(t => t.id));
  const andar = tokens.length ? andarDe(tokens[0]) : '';
  const ocupantes = [...MAPA.toks.values()].filter(t => !grupo.has(t.id) && andarDe(t) === andar);
  for (const token of tokens) {
    const centro = { ...token, x: ponto.x, y: ponto.y };
    encaixaNaGrade(centro);
    const casa = casasEmVolta(centro, tamanhoDaCelula()).find(c => cabeAqui(token, c, centro, ocupantes)) || centro;
    token.x = casa.x;
    token.y = casa.y;
    ocupantes.push(token);
    await gravaMovimento(token);
  }
}
/* depois de montar a cena: quem veio ganha o seu lugar */
async function chegaNaCena(viajantes, viagem, dados, traduzAndar) {
  const guardados = new Map((dados.memb || []).map(m => [m.membro, m]));
  const semLugar = [];
  for (const token of viajantes) {
    const lugar = viagem.onde === 'guardado' && token.membro && guardados.get(token.membro);
    const andar = lugar ? traduzAndar({ and: lugar.and || '' }).and || '' : '';
    if (foraDeCena().has(token.id)) await voltaParaOMapa(token, andar);
    else if (andar !== andarDe(token)) await salvaDadosDoToken(token, { and: andar || undefined });
    if (!lugar) {
      semLugar.push(token);
      continue;
    }
    Object.assign(token, { x: lugar.x, y: lugar.y, tam: lugar.tam });
    await gravaColunasDoToken(token.id, { x: lugar.x, y: lugar.y, tam: lugar.tam });
  }
  // enquanto o mestre não toca no mapa, o grupo já está num lugar válido
  await poeEmGrupo(semLugar, { x: larguraDoMapa() / 2, y: alturaDoMapa() / 2 });
  MAPA.chegada = viagem.onde === 'toque' && semLugar.length ? semLugar.map(t => t.id) : null;
}

/* ---- o toque que diz onde eles aparecem ---- */
function desenhaChegada() {
  const palco = $('.mpstage');
  if (!palco) return;
  const velha = palco.querySelector('.chegada');
  if (velha) velha.remove();
  const quantos = (MAPA.chegada || []).filter(id => MAPA.toks.has(id)).length;
  if (!quantos) return;
  const faixa = document.createElement('div');
  faixa.className = 'chegada';
  faixa.setAttribute('role', 'status');
  faixa.innerHTML =
    `<b>Toque no mapa onde ${quantos > 1 ? `os ${quantos} tokens aparecem` : 'o token aparece'}</b>` +
    `<button class="btn sm" data-a="chegafim">Deixar no centro</button>`;
  palco.append(faixa);
}
function encerraChegada() {
  MAPA.chegada = null;
  desenhaChegada();
}
/* true se o toque foi a escolha do ponto de chegada */
function chegadaNoToque(ponto) {
  if (!MAPA.chegada) return false;
  const tokens = MAPA.chegada.map(id => MAPA.toks.get(id)).filter(Boolean);
  encerraChegada();
  if (MAPA.and) tokens.forEach(token => salvaDadosDoToken(token, { and: MAPA.and })); // o mestre abriu outro andar antes de tocar
  poeEmGrupo(tokens, ponto).then(desenhaMapaTokens);
  return true;
}

/* ---- personagens fora de cena, na janela das cenas ---- */
function foraDeCenaHTML() {
  const fora = [...foraDeCena().values()];
  if (!fora.length) return '';
  return (
    `<div class="card" style="margin:12px 0 0;padding:10px"><b>Fora de cena</b>` +
    fora
      .map(
        token =>
          `<div class="row" style="justify-content:space-between;margin-top:6px"><span>${esc(infoDoToken(token).nome)}</span>` +
          `<button class="btn sm" data-a="trazdefora" data-v="${esc(token.id)}">Trazer para o mapa</button></div>`
      )
      .join('') +
    `</div>`
  );
}
async function trazDeFora(id) {
  const token = foraDeCena().get(id);
  if (!token) return;
  await voltaParaOMapa(token, MAPA.and || '');
  await poeEmGrupo([token], centroDaTela());
  desenhaMapaTokens();
}
