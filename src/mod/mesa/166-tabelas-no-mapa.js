/* ---------- Tabelas que põem criaturas no mapa ----------
   Um resultado de tabela pode levar criaturas entre colchetes, escritas pelo botão "+ Criatura" do editor:
     Lobos famintos cercam a trilha [2d4 Lobo, 1 Lobo Atroz]
     Emboscada! [encontro 2]          ← sorteia um encontro pronto (165) dessa dificuldade: 1 fácil, 2 média, 3 difícil
   Ao rolar a tabela na mesa, o app do mestre rola as quantidades e põe tudo no mapa, escondido. Os jogadores só leem a frase, sem os colchetes.
   leResultadoDaTabela(texto) = { frase, criaturas: [{ k, nome, dados }], sorteio, erros } */
const ONDE_HA_CRIATURAS = /\s*\[([^\]]*)\]/g;
const criaturaPeloNome = nome => {
  const procurado = tiraAcentos(nome).trim();
  return encontroTodos().find(([, criatura]) => tiraAcentos(criatura.nome) === procurado || (criatura.en && tiraAcentos(criatura.en) === procurado)) || null;
};
function leResultadoDaTabela(texto) {
  const lido = { frase: String(texto).replace(ONDE_HA_CRIATURAS, '').trim(), criaturas: [], sorteio: 0, erros: [] };
  for (const [, dentro] of String(texto).matchAll(ONDE_HA_CRIATURAS)) {
    for (const pedaco of dentro
      .split(',')
      .map(p => p.trim())
      .filter(Boolean)) {
      const sorteio = /^encontro\s*([1-3])$/i.exec(pedaco);
      const quantas = /^(\d{1,2}(?:d\d{1,2}(?:\s*[+-]\s*\d{1,2})?)?)\s+(.+)$/i.exec(pedaco) || ['', '1', pedaco];
      const achada = !sorteio && criaturaPeloNome(quantas[2]);
      if (sorteio) lido.sorteio = +sorteio[1];
      else if (achada) lido.criaturas.push({ k: achada[0], nome: achada[1].nome, dados: quantas[1].replace(/\s/g, '') });
      else lido.erros.push(quantas[2]);
    }
  }
  return lido;
}
/* as linhas do encontro que saiu, com as quantidades já roladas */
function linhasDoResultado({ criaturas, sorteio }) {
  const linhas = criaturas.map(({ k, dados }) => ({ k, q: Math.max(1, Math.min(20, rolaExpressao(dados).total)) }));
  if (!sorteio) return linhas;
  if (!ENCONTRO.sis) encontroHTML(); // escolhe a edição e lê os níveis do grupo
  const jeito = escolheUm(Object.keys(JEITOS_DE_ENCONTRO));
  atualizaGrupoDoEncontro(); // 176
  const pedido = { sis: ENCONTRO.sis, pcs: ENCONTRO.pcs, dificuldade: sorteio - 1, familia: '' };
  return [...linhas, ...(sorteiaEncontro({ ...pedido, jeito }) || sorteiaEncontro({ ...pedido, jeito: 'bando' }) || [])];
}
/* rolou na mesa: só o mestre põe criaturas, e só com o mapa aberto */
async function criaturasDaTabelaNoMapa(lido, resultado) {
  if (!SESSAO || !SESSAO.souMestre || !(lido.criaturas.length || lido.sorteio) || mesaEhCyberpunk(SESSAO)) return;
  const antes = new Set(MAPA.toks.keys());
  const postas = await poeEncontroNoMapa(linhasDoResultado(lido));
  if (!postas.length) return;
  COMBATE.postasPelaTabela = [...MAPA.toks.keys()].filter(id => !antes.has(id));
  const quais = postas.map(([quantas, nome]) => quantas + ' ' + nome).join(', ');
  mostraRolagem({
    ...resultado,
    mudo: true,
    det: `${resultado.det}<br>👥 No mapa, escondidas: ${esc(quais)}<br>${botaoDeComecarHTML()} <button class="btn sm" data-a="tabtira" style="margin-top:8px">Tirar do mapa</button>`
  });
}
Object.assign(act, {
  async tabtira(botao) {
    botao.disabled = true;
    const ids = COMBATE.postasPelaTabela || [];
    COMBATE.postasPelaTabela = null;
    await tokenApagar(ids);
    avisaNaMesa('Criaturas da tabela tiradas do mapa.');
  }
});
