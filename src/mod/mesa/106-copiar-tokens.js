/* ================= COPIAR, COLAR E DUPLICAR TOKENS =================
   Ctrl+C, Ctrl+V e Ctrl+D, ou os botões do cartão da seleção e do cartão do token. O que foi copiado fica na memória da página: dá para
   colar em outra cena, outro andar ou outra mesa do mesmo sistema.
   A cópia nasce nova: PV cheios, sem condições, efeitos nem gastos do turno, e sem os laços do original (de quem é a invocação, em quem monta).
   Token de personagem não é copiado: cada um tem um só. */
let copiados = null; // { mundo, tokens }
const MAXIMO_DE_COPIAS = 60;
const ESTADO_DO_ORIGINAL = [
  ...['temp', 'cond', 'efs', 'eco', 'exa', 'mu', 'zt', 'alt', 'fora', 'reagiu', 'concMag', 'piscar', 'piscarEt', 'forma', 'trava', 'and'],
  ...['mont', 'agarra', 'engD', 'auraAutoOff', 'aup', 'corUso', 'tamo', 'vis', 'crit', 'net', 'scan'] // o resto dos laços termina em De ou Src
];
const podeCopiar = token => podeMexerNoToken(token) && !token.membro;
const semAsMarcasDoTurno = dados => {
  const novos = clone(dados || {});
  Object.keys(novos).forEach(k => (ESTADO_DO_ORIGINAL.includes(k) || /(De|Src)$/.test(k)) && delete novos[k]);
  if (+novos.max) novos.hp = +novos.max;
  if (novos.pb0) Object.assign(novos, novos.pb0); // Cyberpunk: blindagem sem o desgaste
  if (Array.isArray(novos.armas)) novos.armas = novos.armas.map(arma => (arma.cap ? { ...arma, mun: arma.cap } : arma));
  return { ...novos, cond: [] };
};
const moldeDoToken = token => ({
  ...{ nome: token.nome || null, cor: token.cor || null, dono: token.dono || null, tam: +token.tam || 1, oculto: !!token.oculto, x: token.x, y: token.y },
  img: imagemSegura(MAPA.imgs[token.id]) || null,
  img2: imagemSegura(MAPA.imgs2[token.id]) || null,
  dados: semAsMarcasDoTurno(token.dados)
});
/* botao: o do cartão do token vale só para aquele token */
const escolhidosNoMapa = botao =>
  MAPA.msel.size && !(botao && botao.closest && botao.closest('#mapaSel')) ? selecaoItens().T : [MAPA.toks.get(MAPA.sel)].filter(Boolean);

/* "Goblin" vira "Goblin 2", "Goblin 3"... sem repetir quem já está na mesa. Nome livre fica como está */
function nomeDaCopia(nome, usados) {
  if (!nome || !usados.has(nome)) return nome;
  const base = nome.replace(/\s+#?\d+$/, '');
  let numero = 2;
  while (usados.has(`${base} ${numero}`)) numero++;
  return `${base} ${numero}`;
}
const caixaDosMoldes = moldes => {
  const meio = molde => (molde.tam * tamanhoDaCelula()) / 2;
  return {
    x0: Math.min(...moldes.map(m => m.x - meio(m))),
    x1: Math.max(...moldes.map(m => m.x + meio(m))),
    y0: Math.min(...moldes.map(m => m.y - meio(m))),
    y1: Math.max(...moldes.map(m => m.y + meio(m)))
  };
};
/* o grupo inteiro anda junto: não sai do mapa nem cai em cima de quem já está ali (tenta até 20 quadrados para o lado) */
function lugarLivre(moldes, dx, dy) {
  const caixa = caixaDosMoldes(moldes);
  const celula = tamanhoDaCelula();
  const naMedida = (d, inicio, fim, limite) => Math.max(-inicio, Math.min(limite - fim, d));
  const y = naMedida(dy, caixa.y0, caixa.y1, alturaDoMapa());
  const x = naMedida(dx, caixa.x0, caixa.x1, larguraDoMapa());
  const vizinhos = [...MAPA.toks.values()].filter(noAndarDaVista);
  const ocupado = passo =>
    moldes.some(m => {
      const q = { x: m.x + x + passo, y: m.y + y, tam: m.tam };
      encaixaNaGrade(q);
      return vizinhos.some(t => Math.hypot(t.x - q.x, t.y - q.y) < celula * 0.4);
    });
  const passos = [...Array(21).keys()].flatMap(i => (i ? [i * celula, -i * celula] : [0]));
  const cabe = passo => caixa.x0 + x + passo > -1 && caixa.x1 + x + passo < larguraDoMapa() + 1;
  const passo = passos.find(p => cabe(p) && !ocupado(p)) || 0;
  return { dx: x + passo, dy: y };
}
const noAndarDaVista = token => andarDe(token) === (MAPA.and || '');

async function poeCopias(moldes, dx, dy, verbo) {
  const usados = new Set([...MAPA.toks.values()].map(t => t.nome));
  const lugar = lugarLivre(moldes, dx, dy);
  const daMesa = dono => membrosDaMesa.some(m => m.user_id === dono);
  const linhas = moldes.map(({ dados, img2, ...molde }) => {
    const nome = nomeDaCopia(molde.nome, usados);
    usados.add(nome);
    const linha = { ...molde, id: uid(), sessao: SESSAO.id, membro: null, nome, x: molde.x + lugar.dx, y: molde.y + lugar.dy };
    linha.dono = SESSAO.souMestre && daMesa(molde.dono) ? molde.dono : usuarioLogado.id;
    linha.oculto = molde.oculto && SESSAO.souMestre;
    if (MAPA.v2 !== false) Object.assign(linha, { dados: { ...dados, ...(MAPA.and ? { and: MAPA.and } : {}) }, ...(img2 ? { img2 } : {}) });
    encaixaNaGrade(linha);
    return linha;
  });
  const { error } = await insereTokensComFotos(linhas, semFoto => insereInsistindo('sessao_tokens', semFoto)); // a foto vai para sessao_fotos (108)
  if (error) {
    avisaNaMesa('Não foi possível colar: ' + error.message);
    return;
  }
  linhas.forEach(({ img, img2, ...token }) => {
    MAPA.imgs[token.id] = img || '';
    if (img2) MAPA.imgs2[token.id] = img2;
    MAPA.toks.set(token.id, token);
  });
  const ids = linhas.map(l => l.id);
  MAPA.sel = MAPA.selO = null;
  MAPA.msel = new Set(ids.map(id => 'tk:' + id)); // já escolhidos: é só arrastar um deles para levar todos
  desenhaMapaTokens();
  desenhaPainelDoToken();
  desenhaSelecao();
  desenhaBarraDaMesa();
  MAPA.ultimaCopia = { t: Date.now(), sessao: SESSAO.id, ids };
  desfaz(ids.length > 1 ? `${ids.length} tokens ${verbo}s.` : `“${esc(infoDoToken(linhas[0]).nome)}” ${verbo}.`, desfazCopia);
}
/* Ctrl+Z logo depois de colar tira as cópias (horizonteUltimo, 040-armazenamento) */
const copiaParaDesfazer = () => {
  const copia = MAPA.ultimaCopia;
  return copia && SESSAO && copia.sessao === SESSAO.id && copia.ids.some(id => MAPA.toks.has(id)) ? copia : null;
};
function desfazCopia() {
  const copia = copiaParaDesfazer();
  MAPA.ultimaCopia = null;
  if (copia) return tokenApagar(copia.ids);
}

/* devolve os moldes do que está escolhido, ou null (e diz por quê) */
function moldesDaSelecao(botao) {
  const escolhidos = escolhidosNoMapa(botao);
  const servem = escolhidos.filter(podeCopiar);
  if (!escolhidos.length) avisaNaMesa('Selecione um token antes.');
  else if (!servem.length)
    avisaNaMesa(escolhidos.some(t => t.membro) ? 'Personagem não é copiado: cada um tem um token só.' : 'Só dá para copiar os seus tokens.');
  else if (servem.length > MAXIMO_DE_COPIAS) avisaNaMesa(`Copie até ${MAXIMO_DE_COPIAS} tokens por vez.`);
  else return servem.map(moldeDoToken);
  return null;
}
function copiaTokens(botao) {
  const tokens = moldesDaSelecao(botao);
  if (!tokens) return;
  copiados = { mundo: mundoDaMesa(SESSAO), tokens };
  avisaNaMesa(`${tokens.length > 1 ? tokens.length + ' tokens copiados' : 'Token copiado'}. Cole com Ctrl+V ou em Tokens → Colar.`);
  desenhaBarraDaMesa();
}
const quantosParaColar = () => (copiados && SESSAO && copiados.mundo === mundoDaMesa(SESSAO) ? copiados.tokens.length : 0);
/* no ponteiro do mouse, quando ele está sobre o mapa; senão, no meio da tela */
function colaTokens(ponto) {
  if (!quantosParaColar()) {
    avisaNaMesa(copiados ? 'O que você copiou é de outro sistema.' : 'Nada copiado ainda: selecione um token e use Ctrl+C.');
    return;
  }
  const caixa = caixaDosMoldes(copiados.tokens);
  const alvo = ponto || centroDaTela();
  return poeCopias(clone(copiados.tokens), alvo.x - (caixa.x0 + caixa.x1) / 2, alvo.y - (caixa.y0 + caixa.y1) / 2, 'colado');
}
function duplicaTokens(botao) {
  const moldes = moldesDaSelecao(botao);
  if (!moldes) return;
  const caixa = caixaDosMoldes(moldes);
  const largura = caixa.x1 - caixa.x0;
  const cabeDoLado = caixa.x1 + largura <= larguraDoMapa() + 1;
  return poeCopias(moldes, cabeDoLado ? largura : -largura, 0, 'duplicado');
}

/* ---- teclado ---- */
let mouseNoMapa = null;
document.addEventListener(
  'pointermove',
  evento => {
    if (evento.pointerType !== 'mouse') return;
    mouseNoMapa = evento.target.closest && evento.target.closest('#mapa') ? { x: evento.clientX, y: evento.clientY } : null;
  },
  { passive: true }
);
const digitandoOuEmJanela = evento =>
  !!$('#modalroot').innerHTML || !!(evento.target && evento.target.closest && evento.target.closest('input,textarea,select,[contenteditable]'));
document.addEventListener('keydown', evento => {
  if (!(evento.ctrlKey || evento.metaKey) || evento.shiftKey || evento.altKey || evento.repeat) return;
  if (!SESSAO || view !== 'sessao' || abaDaSessao !== 'mapa' || digitandoOuEmJanela(evento)) return;
  const tecla = String(evento.key).toLowerCase();
  if (tecla === 'c' && (String(getSelection()) || !escolhidosNoMapa().length)) return; // texto marcado: é a cópia comum do navegador
  if (tecla === 'v' && !copiados) return;
  const faz = { c: () => copiaTokens(), d: () => duplicaTokens(), v: () => colaTokens(mouseNoMapa && pontoNoMapa(mouseNoMapa.x, mouseNoMapa.y)) }[tecla];
  if (!faz) return;
  evento.preventDefault();
  faz();
});
