/* ---------- Características de classe e itens mágicos que ainda eram só texto (frente automacao-dnd) ----------
   Botões e contas aqui; o que cada botão faz está em mod/ficha/214, pelo mesmo id (ACOES_DOS_LIVROS, 40-ficha/208).
   Itens com habilidade própria (pw) no catálogo usam ef: 'mesa' (efeito em você) ou ef: 'sv' (salvaguarda nos marcados). */

const daClasse =
  (classe, nivel2014, nivel2024 = nivel2014) =>
  ficha =>
    nivelNaClasse(ficha, classe) >= (ficha.sis === '2014' ? nivel2014 : nivel2024);

/* arma do catálogo (arma.mk) pela chave sem m_ */
const ehArmaDoCatalogo = (arma, chave) => !!arma && semPrefixo(arma.mk) === chave && itemFunciona(arma);
const temArmaDoCatalogo = (ficha, chave) => (ficha.armas || []).some(arma => arma.ativa !== false && ehArmaDoCatalogo(arma, chave));
/* o item que guarda as cargas de uma arma mágica: ganhaArmaMagica (mod/ficha/180) põe os dois, com a mesma chave */
const cargasDaArma = (ficha, chave) => (ficha.itens || []).find(item => semPrefixo(item.k) === chave && +item.cg > 0) || null;

function danosDeItens({ ficha }, add) {
  if (temArmaDoCatalogo(ficha, 'arco_jura'))
    add({
      id: 'arcojura',
      n: 'Inimigo juramentado',
      e: '3d6',
      tp: 'perfurante',
      adv: true,
      w: W => ehArmaDoCatalogo(W.arma, 'arco_jura'),
      q: 'Arco Juramentado, contra o inimigo que você jurou · vantagem · perfurante'
    });
  if (itemVestido(ficha, 't_tatuagem_sangue'))
    add({ id: 'tatsangue', n: 'Tatuagem de Fúria Sangrenta', e: '4d6', tp: 'necrótico', q: 'ao acertar com arma, como a tatuagem pede · necrótico' });
}

/* Tatuagem de Barreira: sem armadura, CA 12 + DES (caNaConta, 10-nucleo/055) */
const caDaTatuagem = (ficha, des) => (itemVestido(ficha, 't_tatuagem_barreira') ? 12 + des : 0);

/* Escudo Apanha-Flechas: ataques à distância contra quem o segura têm −2 (o +2 na CA), sem gastar nada (vantagemNoAtaque, mod/mesa/060) */
function escudoApanhaFlechas(alvo, alcance) {
  const ficha = alvo && alcance && alcance.t === 'dist' && infoDoToken(alvo).f;
  return !!ficha && itemVestido(ficha, 'escudo_flechas');
}

/* Escudo de Repulsão: acertado de perto por alguém Grande ou menor, gasta 1 carga e joga o atacante para longe. O dano entra do mesmo jeito */
const REPULSAO = { metros: 4.5, alcance: 1.51, tamanhoMaximo: 2 };
const podeSerRepelido = (eu, atacante) => !!eu && !!atacante && (+atacante.tam || 1) <= REPULSAO.tamanhoMaximo && metrosEntre(eu, atacante) <= REPULSAO.alcance;
function cargasDaRepulsao(ficha) {
  const achado = poderesDosItens(ficha).find(({ p: poder, on }) => on && poder.ef === 'repele');
  if (!achado) return null;
  const recurso = 'ip_' + achado.p.id;
  return { recurso, nome: achado.nome, restam: achado.p.max - (+(ficha.res || {})[recurso] || 0) };
}
function reacaoDoEscudoDeRepulsao(ficha, ataque) {
  const cargas = cargasDaRepulsao(ficha);
  const eu = SESSAO && meuTokenNaCena(),
    atacante = ataque.s && MAPA.toks.get(ataque.s);
  if (!cargas || cargas.restam < 1 || !podeSerRepelido(eu, atacante)) return [];
  return [
    {
      n: cargas.nome,
      d: `sofre o dano e joga ${nomeVisto(atacante)} a até ${textoEmMetros(REPULSAO.metros)} · gasta 1 carga (${cargas.restam})`,
      fx: dano => dano,
      res: cargas.recurso,
      apos: () => empurra(MAPA.toks.get(atacante.id), eu.id, REPULSAO.metros)
    }
  ];
}

/* reações dadas por item (reacaoFicha, 20-mesa/080) */
function reacoesDeItens(ficha, contas, ataque) {
  if (!ataque) return [];
  if (ataque.c !== false) return reacaoDoEscudoDeRepulsao(ficha, ataque);
  if (!itemVestido(ficha, 'luvas_projeteis')) return [];
  const expressao = '1d10' + comSinal(contas.m.des);
  return [{ n: 'Luvas Apanha-Projéteis', d: 'reduz ' + expressao + ' do projétil', fx: reduzDano(expressao) }];
}
/* Anel da Evasão: depois de falhar em DES, gasta uma carga e passa (salvaguardaOpcoes, 20-mesa/130) */
function anelDaEvasao(ficha, atributo) {
  const anel = atributo === 'des' && itemVestido(ficha, 'anel_evasao') && cargasDaArma(ficha, 'anel_evasao');
  return anel ? { anel: 1, passa: 1, texto: 'passa na salvaguarda · gasta 1 carga (' + anel.cg + ')' } : null;
}

ACOES_DOS_LIVROS.push(
  {
    id: 'fonteinsp',
    n: 'Recuperar com espaço',
    dica: 'Fonte de Inspiração: gasta um espaço de magia, sem ação, e recupera uma Inspiração',
    quando: ficha => ficha.sis !== '2014' && daClasse('bardo', 5)(ficha) && +(ficha.res || {}).insp > 0
  },
  {
    id: 'ressurgeforma',
    n: 'Recuperar Forma Selvagem',
    dica: 'Ressurgimento Selvagem, 1×/turno: sem usos, gasta um espaço de magia e recupera uma Forma Selvagem',
    quando: ficha => ficha.sis !== '2014' && daClasse('druida', 5)(ficha) && semFormaSobrando(ficha)
  },
  {
    id: 'mentetatica',
    n: 'Mente Tática',
    dica: 'Depois de falhar num teste de atributo: soma 1d10. Se mesmo assim falhar, o uso não é gasto',
    quando: ficha => ficha.sis !== '2014' && daClasse('guerreiro', 2)(ficha),
    recurso: 'folego'
  },
  {
    id: 'quedalenta',
    n: 'Queda Lenta',
    dica: 'Reação: reduz o dano de queda em 5 × nível de monge',
    quando: daClasse('monge', 4)
  },
  {
    id: 'autorrestaura',
    n: 'Autorrestauração',
    dica: 'No fim do seu turno: tira enfeitiçado, amedrontado ou envenenado de você',
    quando: ficha => ficha.sis !== '2014' && daClasse('monge', 10)(ficha)
  },
  {
    id: 'cajadogolpe',
    n: 'Cajado do Golpe',
    dica: 'Depois de acertar com o cajado: até 3 cargas, +1d6 de energia por carga',
    rotulo: ficha => 'Cajado do Golpe (' + cargasDaArma(ficha, 'cajado_golpe').cg + ' cargas)',
    quando: ficha => temArmaDoCatalogo(ficha, 'cajado_golpe') && !!cargasDaArma(ficha, 'cajado_golpe')
  },
  {
    id: 'paralisa',
    n: 'Varinha da Paralisia',
    dica: 'Ação, 1 carga: uma criatura a até 18 m faz CON CD 15 ou fica paralisada por 1 minuto, repetindo no fim de cada turno',
    rotulo: ficha => 'Varinha da Paralisia (' + cargasDaArma(ficha, 'varinha_paralisia').cg + ' cargas)',
    quando: ficha => itemVestido(ficha, 'varinha_paralisia') && !!cargasDaArma(ficha, 'varinha_paralisia')
  }
);
const semFormaSobrando = ficha => {
  const forma = recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'forma');
  return !!forma && usosQueSobram(ficha, forma) < 1;
};

/* exported danosDeItens, caDaTatuagem, escudoApanhaFlechas, reacoesDeItens, anelDaEvasao */
