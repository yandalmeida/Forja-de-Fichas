/* ================= FOTOS DOS TOKENS NUMA TABELA PRÓPRIA =================
   A imagem do token (até 200 mil letras) ia dentro da linha de sessao_tokens, e cada movimento ou troca de PV mandava a linha inteira,
   com a foto, para todos da mesa. Agora a foto mora em sessao_fotos (banco/2026-12-27_fotos-dos-tokens.sql): a linha do token fica leve.
   - Banco sem a tabela nova: tudo continua em sessao_tokens, como antes (fotosSeparadas devolve false).
   - Linha antiga ainda com imagem (gravada por um app velho): a leitura também olha lá (buscaFotosDosTokens).
   Quem chama: novoToken (140), colar (106), cena (110), desfazer o apagar (60-acoes/030), trocar a imagem e a 2ª forma (040). */
const FOTOS_DA_SESSAO = { sessao: null, separadas: null };
/* o banco tem a tabela sessao_fotos? (pergunta uma vez por mesa) */
async function fotosSeparadas() {
  if (!SESSAO) return false;
  if (FOTOS_DA_SESSAO.sessao === SESSAO.id && FOTOS_DA_SESSAO.separadas !== null) return FOTOS_DA_SESSAO.separadas;
  let resposta;
  try {
    resposta = await SUPABASE.from('sessao_fotos').select('id').eq('sessao', SESSAO.id).limit(1);
  } catch (erro) {
    resposta = { error: erro };
  }
  const faltaATabela =
    resposta.error &&
    /sessao_fotos|relation|does not exist|schema cache|PGRST205|42P01/i.test((resposta.error.code || '') + ' ' + (resposta.error.message || ''));
  // erro de rede não decide nada: pergunta de novo na próxima vez
  if (resposta.error && !faltaATabela) return false;
  FOTOS_DA_SESSAO.sessao = SESSAO.id;
  FOTOS_DA_SESSAO.separadas = !faltaATabela;
  return FOTOS_DA_SESSAO.separadas;
}
/* insere tokens: com a tabela nova, a linha vai sem foto e a foto vai depois para sessao_fotos.
   insere(linhas) é quem grava na sessao_tokens (insereInsistindo ou SUPABASE.insert); as linhas de quem chamou não mudam */
async function insereTokensComFotos(linhas, insere) {
  if (!(await fotosSeparadas())) return insere(linhas);
  const semFoto = linhas.map(({ img, img2, ...linha }) => linha),
    fotos = linhas.filter(l => l.img || l.img2).map(l => ({ id: l.id, sessao: l.sessao, img: l.img || null, img2: l.img2 || null }));
  const resposta = await insere(semFoto);
  if (resposta && resposta.error) return resposta;
  if (fotos.length) {
    const gravou = await insisteNaRede(() => SUPABASE.from('sessao_fotos').upsert(fotos));
    // a foto não entrou na tabela nova: guarda na linha do token, como antes, para não sumir
    if (gravou && gravou.error)
      for (const foto of fotos) await insisteNaRede(() => SUPABASE.from('sessao_tokens').update({ img: foto.img, img2: foto.img2 }).eq('id', foto.id));
  }
  return resposta;
}
/* troca a foto (img) ou a 2ª forma (img2) de um token já criado */
async function gravaFotoDoToken(token, campo, valor) {
  const mudanca = { [campo]: valor || null };
  if (!(await fotosSeparadas())) return insisteNaRede(() => SUPABASE.from('sessao_tokens').update(mudanca).eq('id', token.id));
  const resposta = await insisteNaRede(() =>
    SUPABASE.from('sessao_fotos').upsert({ id: token.id, sessao: token.sessao || SESSAO.id, ...fotoGuardadaDe(token.id), ...mudanca })
  );
  return resposta && resposta.error ? insisteNaRede(() => SUPABASE.from('sessao_tokens').update(mudanca).eq('id', token.id)) : resposta;
}
/* o upsert troca a linha inteira: leva junto a outra imagem que já está na tela */
const fotoGuardadaDe = id => ({ img: MAPA.imgs[id] || null, img2: MAPA.imgs2[id] || null });
/* busca as fotos que faltam na tela: primeiro na tabela nova; o que não estiver lá, na linha do token (app antigo) */
async function buscaFotosDosTokens(ids) {
  const achadas = new Set(),
    guarda = foto => {
      achadas.add(foto.id);
      MAPA.imgs[foto.id] = foto.img || '';
      if ('img2' in foto) MAPA.imgs2[foto.id] = foto.img2 || '';
    };
  if (await fotosSeparadas()) {
    const resposta = await SUPABASE.from('sessao_fotos').select('id,img,img2').in('id', ids);
    (resposta.data || []).forEach(foto => (foto.img || foto.img2 ? guarda(foto) : null));
  }
  const faltam = ids.filter(id => !achadas.has(id));
  if (!faltam.length) return;
  const antigas = await SUPABASE.from('sessao_tokens')
    .select('id,img' + (MAPA.v2 === false ? '' : ',img2'))
    .in('id', faltam);
  (antigas.data || []).forEach(guarda);
}
/* aviso do banco: alguém trocou a foto de um token (o sinal ao vivo 'dd' costuma chegar antes; este cobre quem perdeu o sinal) */
function ouveFotoDoBanco(aviso) {
  const foto = aviso.new || {};
  if (aviso.eventType === 'DELETE' || !foto.id || !MAPA.toks.has(foto.id)) return;
  const mudou = (MAPA.imgs[foto.id] || '') !== (foto.img || '') || (MAPA.imgs2[foto.id] || '') !== (foto.img2 || '');
  if (!mudou) return;
  MAPA.imgs[foto.id] = foto.img || '';
  MAPA.imgs2[foto.id] = foto.img2 || '';
  desenhaMapaTokens();
}

/* foto de token: o token aparece grande no mapa (com zoom e tela de alta densidade), então 160 px ficava borrado.
   Sai com 512 px; o banco aceita até 200 mil letras por imagem, então, se passar, a qualidade cai até caber */
const LIMITE_LETRAS_FOTO_TOKEN = 200000;
const OPCOES_FOTO_TOKEN = [
  [512, 0.9],
  [512, 0.8],
  [400, 0.8],
  [320, 0.75]
];
async function comprimeFotoDoToken(arquivo) {
  let foto = '';
  for (const [lado, qualidade] of OPCOES_FOTO_TOKEN) {
    foto = await comprimeImagem(arquivo, lado, qualidade);
    if (foto.length <= LIMITE_LETRAS_FOTO_TOKEN) break;
  }
  return foto;
}
