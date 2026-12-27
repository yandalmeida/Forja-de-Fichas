/* ================= MARCAS DO DRAGÃO E AS EVOLUÇÕES DELAS (Forge of the Artificer) =================
   Cada marca (talento mk_*) tem uma evolução (gm_*); a Marca Potente (gm_potente) serve para qualquer marca. Regras em catalogos/conteudo.js:
   - marca: [...] na mk_*: as magias que a marca põe na lista da classe (o catálogo da ficha as mostra na classe de quem conjura);
   - pede: a marca exigida pelo talento ('marca' = qualquer uma). Sem ela, o talento só aparece na busca, e apagado.
   O que os botões fazem e o que acontece ao conjurar pela marca: mod/ficha/230. */
const ehMarca = chave => (TALENTOS_E_ITENS.T[chave] || {}).cat === 'marca';
const marcaDaFicha = ficha => (ficha.tl || []).find(talento => ehMarca(talento.k)) || null;
const temMarcaMaior = (ficha, qual) => temTalento(ficha, ['gm_' + qual]);
/* a classe e os talentos exigidos: classes e talentos são listas de chaves */
const talentoServe = (talento, classes, talentos) =>
  (!talento.soClasse || classes.includes(talento.soClasse)) &&
  (!talento.pede || talentos.some(chave => (talento.pede === 'marca' ? ehMarca(chave) : chave === talento.pede)));
const nomeDoQueFalta = talento => (talento.pede === 'marca' ? 'uma Marca do Dragão' : (TALENTOS_E_ITENS.T[talento.pede] || {}).n || '');

/* a Marca Aberrante conjura com CON; as outras, com o atributo escolhido no talento */
const atributoDaMarca = (ficha, marca) => (marca.k === 'mk_aberrante' ? 'con' : atributoDoTalento(ficha, marca, TALENTOS_E_ITENS.T[marca.k]));

/* as magias que a marca acrescenta à lista da classe */
function magiasDaListaDaMarca(ficha) {
  const marca = marcaDaFicha(ficha);
  return (marca && TALENTOS_E_ITENS.T[marca.k].marca) || [];
}
/* a marca que esta ficha tem conjura esta magia? Vale para o Espaço da Marca */
function magiaEhDaMarca(ficha, magia) {
  const marca = marcaDaFicha(ficha);
  if (!marca) return false;
  if (String(magia.escolha || '').startsWith('tl.' + marca.k)) return true; // Marca Aberrante: a escolhida
  const daMarca = [...Object.values(TALENTOS_E_ITENS.T[marca.k].mag || {}).flat(), ...magiasDaListaDaMarca(ficha)];
  return daMarca.some(nome => semMaiusculas(nome) === semMaiusculas(magia.nome));
}
const ESPACO_DA_MARCA = 'ft_gm_potente';
const circuloDoEspacoDaMarca = contas => Math.min(5, Math.ceil(contas.lvl / 2));
/* o Espaço da Marca, se servir para esta magia: { res, lv, sobra }, ou null */
function espacoDaMarca(ficha, contas, magia) {
  if (!temMarcaMaior(ficha, 'potente') || !(+magia.nv > 0) || !magiaEhDaMarca(ficha, magia)) return null;
  const lv = circuloDoEspacoDaMarca(contas);
  return lv >= +magia.nv ? { res: ESPACO_DA_MARCA, lv, sobra: usosLivres(ficha, contas, ESPACO_DA_MARCA) } : null;
}

/* contadores da marca que a evolução melhora (recursosSemEdicao, 40-ficha/060) */
function melhoraRecursoDaMarca(ficha, contas, recurso) {
  if (/^Fortitude Aberrante/.test(recurso.n) && temMarcaMaior(ficha, 'aberrante')) return { ...recurso, n: 'Fortitude Aberrante (1d6)', rest: 'curto' };
  if (recurso.n === 'Curar Ferimentos grátis (marca)' && temMarcaMaior(ficha, 'cura')) return { ...recurso, max: contas.pb };
  if (recurso.n === 'Espaço da Marca') return { ...recurso, n: 'Espaço da Marca (' + circuloDoEspacoDaMarca(contas) + 'º círculo)' };
  return recurso;
}
/* o 1d4 da marca nos testes vira 1d6 com a evolução dela (fontesDeDadosNosTestes, 40-ficha/218) */
function dadoDaMarca(ficha, chave, efeito) {
  const evoluiu = ehMarca(chave) && (ficha.tl || []).some(talento => (TALENTOS_E_ITENS.T[talento.k] || {}).pede === chave);
  if (!evoluiu) return efeito;
  const sobe = tabela => tabela && Object.fromEntries(Object.keys(tabela).map(k => [k, '1d6']));
  return { ...efeito, skd: sobe(efeito.skd), fd: sobe(efeito.fd) };
}

/* conjuradas pela marca, sem espaço, estas saem em 3º círculo */
const NO_TERCEIRO_CIRCULO = { gm_criacao: 'arma mágica', gm_sombra: 'invisibilidade' };
const ehUsoDaMarca = recurso => /^ft_mk_/.test(String(recurso || ''));
function circuloPelaMarca(ficha, recurso, magia) {
  const sobe =
    ehUsoDaMarca(recurso) && Object.entries(NO_TERCEIRO_CIRCULO).some(([chave, nome]) => temTalento(ficha, [chave]) && semMaiusculas(magia.nome) === nome);
  return sobe ? 3 : +magia.nv;
}

/* Fortitude Aberrante: falhou em CON, soma o dado e gasta a reação (salvaguardaOpcoes, 20-mesa/130) */
function fortitudeAberrante(ficha, contas, atributo, teste) {
  if (atributo !== 'con' || !temTalento(ficha, ['mk_aberrante']) || !reacaoSobrando()) return null;
  const recurso = recursosDaFicha(ficha, contas).find(r => /^Fortitude Aberrante/.test(r.n));
  const dado = recurso && recurso.n.match(/1d(\d)/);
  if (!dado || !usosLivres(ficha, contas, recurso.id) || teste.tot + +dado[1] < teste.cd) return null;
  return { d: 'soma ' + dado[0] + ' ao total ' + teste.tot + ' · usa a reação', res: recurso.id, soma: dado[0], reacao: 1 };
}

/* ---- botões (ACOES_DOS_LIVROS, 40-ficha/208) ---- */
ACOES_DOS_LIVROS.push(
  {
    id: 'marcainspira',
    n: 'Usar',
    dica: 'Ao conjurar um truque: gasta 1 ou 2 dados de vida; você ganha o total + CON em PV temporários, e a criatura marcada a até 9 m sofre o total em energia',
    quando: ficha => temMarcaMaior(ficha, 'aberrante'),
    recurso: 'Marca da Inspiração'
  },
  {
    id: 'surtoaberrante',
    n: 'Surto Aberrante',
    dica: 'Ao conjurar a magia da marca: gasta 1 dado de vida. Par: PV temporários para você. Ímpar: energia na criatura marcada a até 9 m, ou em você',
    quando: ficha => temTalento(ficha, ['mk_aberrante', 'ebr_aberrante', 'ebr_aberrante_14'])
  },
  {
    id: 'subjugar',
    n: 'Subjugar',
    dica: 'Ação: a fera ou monstruosidade marcada, a até 9 m, faz SAB ou fica amedrontada até o começo do seu próximo turno',
    quando: ficha => temMarcaMaior(ficha, 'trato'),
    recurso: 'Subjugar Animal'
  },
  {
    id: 'hospitalidade',
    n: 'Usar',
    dica: 'Ao conjurar Purificar Alimentos: aliados a até 9 m perdem 1 nível de exaustão e ganham PV temporários',
    quando: ficha => temMarcaMaior(ficha, 'hospitalidade'),
    recurso: 'Hospitalidade Inspirada'
  },
  {
    id: 'escritainsp',
    n: 'Usar',
    dica: 'Ao conjurar Compreender Idiomas: até três aliados a até 9 m também entendem, e vocês conversam por telepatia por 1 hora',
    quando: ficha => temMarcaMaior(ficha, 'escrita'),
    recurso: 'Escrita Inspirada'
  }
);

/* exported marcaDaFicha, atributoDaMarca, talentoServe, nomeDoQueFalta, espacoDaMarca, melhoraRecursoDaMarca, dadoDaMarca, circuloPelaMarca, fortitudeAberrante */
