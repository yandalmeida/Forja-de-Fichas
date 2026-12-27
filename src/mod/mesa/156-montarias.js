/* ================= MONTARIAS NO MAPA =================
   O botão "♞ No mapa" do cartão de montarias (40-ficha/194) põe a montaria ao lado do seu token, com a ficha pronta
   (personalização, barda e ferraduras: fichaDaMontariaPronta, mod/ficha/197) e os PV que estão na ficha. O token guarda de onde veio
   (dados.montDe = { f: id da ficha, m: id da montaria }); o dano que ele sofre no mapa volta para o cartão (montariaDevolvePv).
   O corcel continua saindo de corcelCria (mod/mesa/050), que também lê a ficha pronta. */

/* "18 m, Voo 18 m, Natação 9 m" → { desl: 18, voo: 18, nado: 9 } (os números que o token usa para andar) */
function deslocamentosDaMontaria(texto) {
  const numero = re => {
    const achado = String(texto || '').match(re);
    return achado ? +achado[1].replace(',', '.') : undefined;
  };
  const resultado = { desl: numero(/^\s*(\d+(?:[.,]\d+)?)\s*m/) };
  const voo = numero(/voo\s*(\d+(?:[.,]\d+)?)/i),
    nado = numero(/nata[çc][ãa]o\s*(\d+(?:[.,]\d+)?)/i);
  if (voo) resultado.voo = voo;
  if (nado) resultado.nado = nado;
  if (resultado.desl === undefined) delete resultado.desl;
  return resultado;
}
const tokenDaMontaria = (ficha, id) =>
  [...MAPA.toks.values()].find(
    token =>
      token.dados &&
      ((token.dados.montDe && token.dados.montDe.f === ficha.id && token.dados.montDe.m === id) || (id === 'corcel' && token.dados.corcelDe === ficha.id)) &&
      podeMexerNoToken(token)
  );
/* a imagem do token: a escolhida na ficha da montaria (40-ficha/194), ou a arte da criatura */
function imagemDoTokenDaMontaria(ficha, id, monstro) {
  const montaria = montariasDaFicha(ficha).find(m => m.id === id);
  return imagemSegura(montaria ? imagemDaMontaria(ficha, montaria) : '') || (monstro ? imagemSegura(monstro.img) || arteDoMonstro(monstro) : '');
}
function trocaImagemSePrecisar(token, endereco) {
  if (endereco && (MAPA.imgs[token.id] || '') !== endereco) trocaImagemDoToken(token, endereco);
}
async function montariaNoMapa(ficha, id) {
  if (!SESSAO || MAPA.v2 === false || !$('#mapa')) return mostraAviso('Abra o mapa da mesa para pôr a montaria nele.');
  const eu = meuTokenNaCena();
  if (!eu) return mostraAviso('Ponha o seu token no mapa primeiro: a montaria aparece ao lado dele.');
  if (id === 'corcel' && !((ficha.estabulo || {}).corcel || {}).mon && !tokenDaMontaria(ficha, id))
    return corcelCria(ficha, Math.max(2, +ficha.corcelLv || 2), ficha.corcelTipo); // o corcel de sempre, com a ação bônus do tipo
  const monstro = await fichaDaMontaria(ficha, id); // mod/ficha/197
  if (!monstro) return;
  const montaria = montariasDaFicha(ficha).find(m => m.id === id) || {},
    max = montaria.max || pvDoMonstro(monstro),
    hp = Math.max(0, max - (+((ficha.montarias || {})[id] || {}).dano || 0)),
    celula = tamanhoDaCelula(),
    tam = TAMANHO_EM_QUADRADOS[monstro.tam] || 2,
    posicao = { x: Math.max(0, Math.min(larguraDoMapa(), eu.x + ((tam + (+corpoDe(eu).tam || 1)) / 2) * celula)), y: eu.y, tam },
    dados = { mon: monstro, hp, max, ca: +monstro.ca || 10, pub: true, montDe: { f: ficha.id, m: id }, ...deslocamentosDaMontaria(monstro.desl) };
  encaixaNaGrade(posicao);
  const velho = tokenDaMontaria(ficha, id);
  if (velho) {
    velho.x = posicao.x;
    velho.y = posicao.y;
    gravaMovimento(velho);
    await salvaDadosDoToken(velho, dados);
    trocaImagemSePrecisar(velho, imagemDoTokenDaMontaria(ficha, id, monstro));
  } else if (
    !(await novoToken({
      dono: usuarioLogado.id,
      nome: monstro.nome,
      cor: '#a8683a',
      img: imagemDoTokenDaMontaria(ficha, id, monstro),
      tam,
      x: posicao.x,
      y: posicao.y,
      dados: { ...dados, temp: 0, cond: [], and: andarDe(eu) || undefined }
    }))
  )
    return;
  avisaNaMesa(
    `♞ ${monstro.nome} ${velho ? 'voltou' : 'chegou'} ao seu lado: CA ${dados.ca}, ${hp}/${max} PV, ${monstro.desl}. Toque no seu token para montar.`
  );
}
/* PV dos tokens de montaria da última vez que olhei: só uma mudança no mapa volta para a ficha (e o cartão não briga com o token) */
const PV_VISTO_DAS_MONTARIAS = {};
const montariaDoToken = token => token.dados && (token.dados.montDe || (token.dados.corcelDe && { f: token.dados.corcelDe, m: 'corcel' }));
/* o dano que a montaria sofre no mapa volta para o cartão da ficha (só na tela de quem tem a ficha) */
function montariaDevolvePv() {
  if (!SESSAO || typeof fichas === 'undefined') return;
  MAPA.toks.forEach(token => {
    const de = montariaDoToken(token);
    if (!de || token.dono !== usuarioLogado.id) return;
    const hp = Math.max(0, +token.dados.hp || 0),
      visto = PV_VISTO_DAS_MONTARIAS[token.id];
    PV_VISTO_DAS_MONTARIAS[token.id] = hp;
    if (visto === undefined || visto === hp) return;
    const ficha = fichas[de.f],
      max = +token.dados.max || 0;
    if (!ficha || !max || typeof montariaExiste !== 'function' || !montariaExiste(ficha, de.m)) return;
    ((ficha.montarias = ficha.montarias || {})[de.m] = ficha.montarias[de.m] || {}).dano = Math.max(0, max - hp);
    salvaFicha(ficha);
    if (typeof fichaAberta === 'function' && fichaAberta() && fichaAberta().id === ficha.id && typeof desenhaFicha === 'function') desenhaFicha();
  });
}
/* o contrário: dano ou cura pelo cartão da ficha chega ao token que está no mapa, e a imagem acompanha a barda */
function montariaMandaPvAoToken(ficha, id) {
  if (!SESSAO || MAPA.v2 === false) return;
  const token = tokenDaMontaria(ficha, id);
  if (!token) return;
  trocaImagemSePrecisar(token, imagemDoTokenDaMontaria(ficha, id)); // com barda, a imagem com armadura
  const max = +token.dados.max || 0,
    hp = Math.max(0, max - (+((ficha.montarias || {})[id] || {}).dano || 0));
  if (!max || hp === +token.dados.hp) return;
  PV_VISTO_DAS_MONTARIAS[token.id] = hp;
  salvaDadosDoToken(token, { hp });
}
