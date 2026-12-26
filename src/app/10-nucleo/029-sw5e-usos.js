/* ================= SW5e: CONTADORES DE USO =================
   "Uma vez por descanso curto", "3 usos por descanso longo (+1 no 9º)", "usos iguais ao bônus de proficiência"... O contador sai do próprio
   texto da habilidade (classe, arquétipo, opção escolhida, talento e espécie), então conteúdo novo já nasce com o seu.
   O nome do contador é o nome da habilidade: é por ele que as reações da mesa (20-mesa/080, 091 e 130) acham e gastam o uso.
   Entra em recursosDaFicha por swRecursosDeCombate (026-sw5e-opcoes.js). */
const SW_NUMERO_POR_EXTENSO = { um: 1, uma: 1, dois: 2, duas: 2, três: 3, quatro: 4, cinco: 5 };
const swNumero = texto => SW_NUMERO_POR_EXTENSO[texto.toLowerCase()] || +texto;
/* o pedaço entre a quantidade e o descanso não pode passar para outra frase nem falar de turno ou de outra contagem */
const SW_ATE_O_DESCANSO = '(?:(?!turno|rodada|\\busos?\\b|\\bvez|;|\\. [A-ZÀ-Ú])[^\\n]){0,110}?descansos? (curto ou longo|longo|curto)';
const SW_USOS_CONTADOS = new RegExp('(\\d+|uma?|dois|duas|três|quatro|cinco) (?:usos?|vez(?:es)?)\\b' + SW_ATE_O_DESCANSO, 'i');
const SW_USOS_IGUAIS = new RegExp(
  '(?:usos (?:somados )?(?:são )?iguais ao?|vezes igual ao|tantos pontos quanto o) (metade do )?(1 \\+ )?(bônus de proficiência|mod(?:ificador|\\.) de [A-Z]{3}(?: ou [A-Z]{3})?)' +
    SW_ATE_O_DESCANSO,
  'i'
);
/* { max, rest } do texto, ou null. quem: { nivel, pb, m (modificadores) } */
function swUsosDoTexto(texto, { nivel, pb, m }) {
  const iguais = SW_USOS_IGUAIS.exec(texto);
  if (iguais) {
    const [, metade, maisUm, base, descanso] = iguais;
    const atributos = base.match(/[A-Z]{3}/g);
    const valor = atributos ? Math.max(...atributos.map(a => m[a.toLowerCase()] || 0)) : pb;
    return { max: Math.max(1, (metade ? Math.ceil(valor / 2) : valor) + (maisUm ? 1 : 0)), rest: /curto/.test(descanso) ? 'curto' : 'longo' };
  }
  const contados = SW_USOS_CONTADOS.exec(texto);
  if (!contados) return null;
  // o que sobe com o nível vem na mesma frase: "+1 no 5º, 9º e 13º" ou "(5 no 13º nível, 6 no 17º)"
  const frase = texto.slice(contados.index).split(/\. [A-ZÀ-Ú]/)[0];
  if (/tabela|coluna/.test(frase)) return null;
  let max = swNumero(contados[1]);
  const sobe = /(?:\+1|mais um)[a-zí ]*((?:\d+º?(?:, | e )?)+)/.exec(frase);
  if (sobe) max += sobe[1].match(/\d+/g).filter(n => nivel >= +n).length;
  else
    for (const [, quantos, aPartirDe] of frase.matchAll(/(\d+|duas|dois|três) (?:vezes |usos )?(?:no|a partir do) (\d+)º/g))
      if (nivel >= +aPartirDe) max = swNumero(quantos);
  return { max, rest: /curto/.test(contados[2]) ? 'curto' : 'longo' };
}

/* o que tem contador próprio em outro lugar, conta por criatura ou por efeito, ou é só o limite de um círculo de poder */
const SW_SEM_CONTADOR =
  /^(Nível Máximo de Poder|Conjuração|Fúria$|Superioridade|Dados de Superioridade|Análise Crítica|Criação de Totens|Infusão Experimental|Presença Sutil|Mau-Olhado)/;
const SW_OPCAO_SEM_CONTADOR = new Set(['vow_of_the_devoted', 'technologist_s_exploit', 'tech_amateur']);
const SW_TALENTO_SEM_CONTADOR = /(force_sensitive|tech_dabbler|_improvement_fighter|^medic|^overwhelming_presence|_improvement_scholar|^lucky)$/;
/* as que o motor do D&D já sabe usar levam o id de lá: rolar o Fôlego cura, o Surto libera a ação, a Aptidão vira o dado do aliado */
const SW_CONTADORES_FEITOS = {
  'Retomar o Fôlego': nivel => ({ id: 'folego', max: 1, rest: 'curto', roll: '1d10+' + nivel, info: 'cura 1d10+' + nivel }),
  'Surto de Ação': nivel => ({ id: 'surto', max: nivel >= 17 ? 2 : 1, rest: 'curto' }),
  'Aptidão Potente': nivel => ({ id: 'insp', max: swQuantasVezes(nivel), rest: 'curto', info: swDadoPorNivel(nivel) }),
  'Ideais do Sentinela': nivel => ({ id: 'sw_ideais', n: 'Manifestar Ideais', max: porNivel([[2, 2], [9, 3], [17, 4]])(nivel), rest: 'longo' }), // prettier-ignore
  'Conselho Sábio': nivel => ({ id: 'swu_conselho_sabio', max: 1, rest: nivel >= 13 ? 'curto' : 'longo' })
};
/* 2 usos, +1 no 5º, 9º, 13º e 17º */
const swQuantasVezes = nivel => 2 + [5, 9, 13, 17].filter(n => nivel >= n).length;
/* dado que cresce nesses mesmos níveis: Aptidão Potente, Combate Cinético, Superioridade do estilo */
const swDadoPorNivel = nivel => 'd' + (4 + 2 * [5, 9, 13, 17].filter(n => nivel >= n).length);

function swContadoresDeUso(ficha, contas) {
  const nivelTotal = nivelDaFicha(ficha) || 1;
  const pb = Math.min(6, Math.ceil(nivelTotal / 4) + 1);
  const m = (contas && contas.m) || Object.fromEntries(Object.entries(ficha.attr || {}).map(([k, v]) => [k, modDoValor(+v || 10)]));
  const porNome = new Map();
  const le = (nomeDoTexto, texto, nivel) => {
    const n = nomeDoTexto.replace(/ \(\d+ usos\)$/, '');
    if (SW_SEM_CONTADOR.test(n) || /^Ganha um uso extra/.test(texto)) return; // o número novo já está no texto do nível em que a habilidade começa
    const feito = SW_CONTADORES_FEITOS[n];
    const lido = feito ? feito(nivel) : swUsosDoTexto(texto, { nivel, pb, m });
    // a mesma habilidade volta em níveis altos com o número novo: vale a última
    if (lido)
      porNome.set(n, {
        id:
          'swu_' +
          tiraAcentos(n)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_'),
        n,
        ...lido
      });
  };
  for (const classe of ficha.classes || []) {
    const doCatalogo = SW5E.CLASSES[classe.c];
    if (!doCatalogo) continue;
    const nivel = +classe.n || 0;
    const arquetipo = (doCatalogo.sub || {})[swChaveDoArquetipo(classe.sk)];
    [...doCatalogo.f, ...((arquetipo && arquetipo.f) || [])]
      .filter(([aPartirDe, nome]) => aPartirDe <= nivel && !swAlternativaNaoEscolhida(ficha, nome))
      .sort((a, b) => a[0] - b[0])
      .forEach(([, nome, texto]) => le(nome, texto, nivel));
  }
  for (const [grupo, escolhidas] of Object.entries(ficha.esc || {}))
    if (grupo.startsWith('sw_cl_') && Array.isArray(escolhidas) && swGrupoVale(ficha, grupo))
      escolhidas.forEach(k => {
        const opcao = SW5E.OPCOES.classe[k];
        if (opcao && !SW_OPCAO_SEM_CONTADOR.has(k)) le(opcao.n, opcao.r, nivelNaClasse(ficha, opcao.cls));
      });
  for (const { k } of ficha.tl || []) {
    const chave = String(k).replace('sw5e_', '');
    const talento = SW5E.TALENTOS[chave];
    if (chave === 'lucky') porNome.set('Pontos de Sorte', { id: 'sw_sorte', n: 'Pontos de Sorte', max: 3, rest: 'longo' });
    else if (talento && !SW_TALENTO_SEM_CONTADOR.test(chave)) le(talento.n, talento.r, nivelTotal);
  }
  // a linhagem escolhida entra com o nome e o texto dela, no lugar do traço que lista todas
  const linhagens = SW_LINHAGENS[ficha.especie];
  const [nomeDaLinhagem, , { tx } = {}] = (linhagens && linhagens.op[ficha.espEsc]) || [];
  const trocado = linhagens && Object.values(linhagens.op)[0][2].tr;
  if (tx) le(nomeDaLinhagem.replace(/ \(.*/, ''), tx, nivelTotal);
  ((SW5E.RACAS[ficha.especie] || {}).tr || []).forEach(([nome, texto, aPartirDe]) => {
    if (nome !== trocado && !(aPartirDe > nivelTotal) && !/conjura/.test(texto)) le(nome, texto, nivelTotal);
  });
  return [...porNome.values()];
}
/* "escolhe uma das cinco melhorias": as que não foram escolhidas não contam (026-sw5e-opcoes-dentro.js, opcaoHabilidade) */
function swAlternativaNaoEscolhida(ficha, nome) {
  const chave = 'hab:' + nome;
  return ESC.G.some(g => g.sw && g.o.some(o => o[0] === chave)) && !swVezesEscolhida(ficha, chave);
}
