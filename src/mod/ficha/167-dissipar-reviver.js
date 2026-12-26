/* ---------- Dissipar Magia e Revivificar na mesa ----------
   Chamadas por conjuraMagia (160-magias) ao conjurar, com os alvos marcados no mapa. */

/* Dissipar Magia: tira dos alvos marcados os efeitos de magia (efeitos com o nome de uma magia do catálogo).
   Magia de círculo até o do espaço usado sai sozinha; acima disso, teste de atributo de conjuração contra CD 10 + círculo. */
/* modificadorPronto: quando quem conjura é um monstro, que não tem ficha (mod/mesa/163) */
function dissiparMagia(ficha, contas, magia, nivel, modificadorPronto) {
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
  if (!alvos.length) return avisaNaMesa('Dissipar Magia: marque a criatura (🎯) antes de conjurar.');
  const modificador = modificadorPronto ?? contaDaMagia(ficha, contas, magia).md;
  const linhas = [];
  for (const alvo of alvos) {
    const sai = [];
    for (const efeito of efeitosDoToken(alvo)) {
      const magia = MAGIAS_DND.porNome[String(efeito.mag || efeito.n || '').toLowerCase()];
      if (!magia) continue;
      const circulo = +magia.nv || 0;
      if (circulo <= nivel) {
        sai.push(efeito.id);
        linhas.push(magia.n + ' em ' + nomeVisto(alvo));
        continue;
      }
      const d20 = sorteiaFace(20);
      const total = d20 + modificador;
      const cd = 10 + circulo;
      if (total >= cd) sai.push(efeito.id);
      linhas.push(`${magia.n} em ${nomeVisto(alvo)}: d20[${d20}] ${comSinal(modificador)} = ${total} contra CD ${cd} · ${total >= cd ? 'acabou' : 'resistiu'}`);
    }
    if (sai.length) tiraEfeito(alvo.id, sai);
  }
  avisaNaMesa('✨ Dissipar Magia: ' + (linhas.length ? linhas.map(esc).join(' · ') : 'nenhuma magia ativa nos alvos.'));
}

/* magias que trazem de volta: Revivificar e Reviver os Mortos voltam com 1 PV; Ressurreição e Ressurreição Verdadeira com todos os PV.
   A cura com o nome da magia passa pela trava de mortos (curaMorto, mod/mesa/130). Chamada por magiasResolvidasNaMesa. */
const MAGIAS_DE_REVIVER = [
  { re: /^revivificar$|^revivify$/, pv: 1, prazo: 'há até 1 minuto' },
  {
    re: /^reviver os mortos$|^raise dead$/,
    pv: 1,
    prazo: 'há até 10 dias',
    nota: ' Fica com −4 em ataques, testes e salvaguardas, que diminui 1 a cada descanso longo.'
  },
  { re: /^ressurrei[çc][ãa]o$|^resurrection$/, pv: 9999, prazo: 'há até um século' },
  { re: /^ressurrei[çc][ãa]o verdadeira$|^true resurrection$/, pv: 9999, prazo: 'há até 200 anos' }
];
const magiaDeReviver = nome =>
  MAGIAS_DE_REVIVER.find(m =>
    m.re.test(
      String(nome || '')
        .toLowerCase()
        .trim()
    )
  ) || null;
function revivificar(magia) {
  const regra = magiaDeReviver(magia.nome) || MAGIAS_DE_REVIVER[0];
  const eu = tokenDaFichaAberta();
  const alvos = [...MAPA.alvos].filter(id => MAPA.toks.has(id));
  if (alvos.length !== 1) return avisaNaMesa(magia.nome + ': marque (🎯) quem morreu ' + regra.prazo + '.');
  aplicaDanoDe(eu ? eu.id : null, alvos[0], regra.pv, '', magia.nome, true);
  if (regra.nota) avisaNaMesa('✨ ' + magia.nome + ': ' + esc(nomeVisto(MAPA.toks.get(alvos[0]))) + ' volta.' + regra.nota);
}

/* Restauração Menor tira cego, surdo, paralisado ou envenenado; Restauração Maior tira enfeitiçado, petrificado ou um nível de
   exaustão (maldição e redução de atributo ficam com o mestre). Alvo: o marcado (🎯) ou você. Com mais de uma condição, pergunta qual. */
const CONDICOES_DA_RESTAURACAO = {
  menor: ['cego', 'surdo', 'paralisado', 'envenenado'],
  maior: ['enfeiticado', 'petrificado', 'exausto']
};
const qualRestauracao = nome =>
  /^restaura[çc][ãa]o menor$|^lesser restoration$/.test(nome) ? 'menor' : /^restaura[çc][ãa]o maior$|^greater restoration$/.test(nome) ? 'maior' : '';
function restauracao(magia, quemConjura = tokenDaFichaAberta()) {
  const tipo = qualRestauracao(
    String(magia.nome || '')
      .toLowerCase()
      .trim()
  );
  if (!tipo) return;
  const marcados = [...MAPA.alvos].filter(id => MAPA.toks.has(id));
  const alvo = marcados.length === 1 ? MAPA.toks.get(marcados[0]) : quemConjura;
  if (!alvo) return avisaNaMesa(magia.nome + ': marque (🎯) quem você toca.');
  const tem = condicoesDe(alvo);
  const opcoes = CONDICOES_DA_RESTAURACAO[tipo].filter(c => tem.includes(c));
  if (!opcoes.length) return avisaNaMesa('✨ ' + magia.nome + ': ' + esc(nomeVisto(alvo)) + ' não tem condição que esta magia tire.');
  if (opcoes.length === 1) return restauraCondicao(alvo.id, opcoes[0], magia.nome);
  abreJanela(
    '<h3>✨ ' +
      esc(magia.nome) +
      '</h3><p>O que tirar de ' +
      esc(nomeVisto(alvo)) +
      '?</p><div class="row">' +
      opcoes
        .map(
          c =>
            '<button class="btn" data-a="restaura" data-t="' +
            alvo.id +
            '" data-c="' +
            c +
            '" data-m="' +
            esc(magia.nome) +
            '">' +
            nomeDaCondicao(c) +
            '</button>'
        )
        .join('') +
      '</div>'
  );
}
/* tira uma condição do token (exausto: um nível); quem não controla o token manda o pedido (objeto cnd com rmc) */
function restauraCondicao(tid, condicao, de) {
  const token = MAPA.toks.get(tid);
  if (!token) return;
  if (podeMexerNoToken(token)) salvaDadosDoToken(token, semCondicao(token, condicao));
  else
    gravaObjeto({
      id: 'cn' + uid(),
      tipo: 'cnd',
      dados: { tok: tid, mb: token.membro || null, add: [], rmc: [condicao], de: String(de).slice(0, 60), ts: Date.now() }
    });
  const texto = condicao === 'exausto' ? 'um nível de exaustão' : 'a condição ' + nomeDaCondicao(condicao);
  avisaNaMesa('✨ ' + esc(de) + ': ' + esc(nomeVisto(token)) + ' perde ' + texto + '.');
}
/* o que muda nos dados do token ao tirar a condição */
function semCondicao(token, condicao) {
  const dados = token.dados || {};
  const lista = (dados.cond || []).filter(c => c !== condicao);
  if (condicao !== 'exausto') return { cond: lista };
  const nivel = Math.max(0, (+dados.exa || 1) - 1);
  return nivel ? { exa: nivel } : { cond: lista, exa: undefined };
}
/* exported dissiparMagia, revivificar, magiaDeReviver, restauracao, restauraCondicao, semCondicao */
