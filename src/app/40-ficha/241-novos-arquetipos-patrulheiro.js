/* ================= NOVOS ARQUÉTIPOS: PATRULHEIRO =================
   Contas, reações e botões dos seis arquétipos, conferidos no livro. O que cada botão faz está em mod/ficha/241, pelo mesmo id. */
const doPatrulheiro = (chave, nivel) => doNovoArquetipo('patrulheiro', chave, nivel);
const nivelDePatrulheiro = ficha => nivelNaClasse(ficha, 'patrulheiro');

/* o que só vale em certos lugares fica em ficha.dmgX, ligado pelos botões: terrenofav e nacidade */
const emTerrenoFavorito = ficha => !!(ficha.dmgX || {}).terrenofav;
const naCidade = ficha => !!(ficha.dmgX || {}).nacidade && doPatrulheiro('urbano', 3)(ficha);
const noTerritorioDeCaca = ficha => emTerrenoFavorito(ficha) && doPatrulheiro('guardiao', 15)(ficha);

/* ---- Flagelo: ficha.inimFav guarda os tipos; os da classe (2014) e os da subclasse contam juntos ---- */
const INIMIGOS_FAVORITOS = [
  ...['Aberração', 'Besta', 'Celestial', 'Constructo', 'Corruptor', 'Dragão', 'Elemental', 'Fada', 'Gigante', 'Humanoide', 'Limo'],
  ...['Monstruosidade', 'Morto-vivo', 'Planta']
];
const quantosInimigosFavoritos = ficha => {
  const nivel = nivelDePatrulheiro(ficha);
  const daClasse = ficha.sis === '2014' ? 1 + (nivel >= 6 ? 1 : 0) + (nivel >= 14 ? 1 : 0) : 0;
  return daClasse + (doPatrulheiro('flagelo', 3)(ficha) ? 1 + (nivel >= 10 ? 1 : 0) : 0);
};
/* o Flagelo, e qualquer patrulheiro de 2014 no 20º nível (Matador de Inimigos, 40-ficha/244) */
const temInimigoFavorito = ficha => doPatrulheiro('flagelo', 3)(ficha) || (ficha.sis === '2014' && nivelNaClasse(ficha, 'patrulheiro') >= 20);
function ehInimigoFavorito(ficha, alvo) {
  if (!alvo || !temInimigoFavorito(ficha)) return false;
  const imediata = efeitoNoTokenDaFicha(ficha, 'Inimizade Imediata');
  const tipos = [...(ficha.inimFav || []), ...(imediata ? [imediata.nt] : [])];
  const dele = String(tipoDaCriatura(alvo) || '').toLowerCase();
  return tipos.some(tipo => dele.includes(tipo.toLowerCase()));
}

/* ---- Guardião Selvagem: o Grito vale enquanto o efeito estiver no token; fora da mesa, enquanto o botão estiver ligado ---- */
const GRITO_PRIMITIVO = 'Grito Primitivo';
function noGrito(ficha) {
  if (!(ficha.dmgX || {}).grito || !doPatrulheiro('guardiao', 3)(ficha)) return false;
  const aberta = SESSAO && fichaAberta();
  const naMesa = aberta && aberta.id === ficha.id && tokenDaFichaAberta();
  return !naMesa || !!efeitoNoTokenDaFicha(ficha, GRITO_PRIMITIVO);
}
const ARMAS_DO_GRITO = /^(mordida|garras) d[oa]s? grito/i;

/* fontesFx (10-nucleo/050) */
function fontesDosPatrulheiros(ficha) {
  if (!nivelDePatrulheiro(ficha)) return [];
  const fontes = [];
  if (doPatrulheiro('floresta', 3)(ficha)) fontes.push(['Visão Aguçada', { skv: { perc: 1 } }]);
  if (doPatrulheiro('batedor', 11)(ficha)) fontes.push(['Percepção Instintiva', { skv: { perc: 1, inve: 1 }, iniVant: true }]);
  if (doPatrulheiro('guardiao', 7)(ficha)) fontes.push(['Instinto Animal', { skv: { sobr: 1 }, iniVant: true, pas: 5 }]);
  if (noGrito(ficha)) fontes.push([GRITO_PRIMITIVO, { skv: { inti: 1 } }]);
  if (noTerritorioDeCaca(ficha)) fontes.push(['Território de Caça', { ca: 1, skv: { furt: 1 } }]);
  if (naCidade(ficha)) {
    const atento = doPatrulheiro('urbano', 11)(ficha) ? { perc: 1, inve: 1 } : {};
    fontes.push(['Explorador Urbano', { skv: { pers: 1, ...atento } }]);
  }
  return fontes;
}
/* Movimento de Batedor (7º): +3 m sem armadura ou com armadura leve (deslocamentoNaConta, 10-nucleo/055) */
const passoDeBatedor = (ficha, leve) => (leve && doPatrulheiro('batedor', 7)(ficha) ? 3 : 0);

/* armas que entram sozinhas (armasDosLivros, 40-ficha/208): as do Grito e os arcos com flecha obra-prima (ficha.flechasPerf) */
function armasDosPatrulheiros(ficha) {
  const armas = [];
  if (noGrito(ficha))
    armas.push({ nome: 'Mordida do Grito', dado: '1d6', tipo: 'perfurante', flag: 'f' }, { nome: 'Garras do Grito', dado: '1d4', tipo: 'cortante', flag: 'f' });
  if (!(+ficha.flechasPerf > 0) || !doPatrulheiro('floresta', 15)(ficha)) return armas;
  const arcos = (ficha.armas || []).filter(arma => !arma.livro && arma.ativa !== false && ehArco(arma));
  arcos.forEach(({ nome, base, tipo, attr, bonus, props }) => {
    const longo = /longo/i.test(base || nome);
    armas.push({ nome: nome + ' (flecha perfeita)', base: base || nome, dado: longo ? '1d10' : '1d8', tipo, attr, bonus, props, flag: 'r', mcr: 1 });
  });
  return armas;
}

const andouSeisMetros = eu => !!eu && (+economiaDe(eu).mv || 0) >= 6;
FONTES_DE_DANO_EXTRA.push(({ ficha }, add) => {
  if (!nivelDePatrulheiro(ficha)) return;
  const eu = SESSAO && fichaAberta() && fichaAberta().id === ficha.id && tokenDaFichaAberta();
  if (doPatrulheiro('batedor', 3)(ficha) && (!eu || !iniciativaLigada() || andouSeisMetros(eu)))
    add({ id: 'escaramuca', n: 'Escaramuça', e: '2d6', q: 'primeiro ataque do turno, depois de andar 6 m' });
  const presa = eu && tokensMarcados().find(token => ehInimigoFavorito(ficha, token));
  if (doPatrulheiro('flagelo', 7)(ficha) && (presa || !eu))
    add({
      id: 'cacainimigo',
      n: 'Caçador de Inimigos',
      e: (presa && surpresaDe(presa) ? 2 : 1) + 'd8',
      q: 'primeiro ataque do turno contra um inimigo favorito'
    });
  const doGrito = W => ARMAS_DO_GRITO.test((W.arma || {}).nome || '');
  if (efeitoNoTokenDaFicha(ficha, 'Bote Dilacerador'))
    add({ id: 'botedilacera', n: 'Bote Dilacerador', e: '1d8', w: doGrito, sempre: true, q: 'mordida e garras, neste turno' });
  const busca = efeitoNoTokenDaFicha(ficha, 'Buscar e Abater');
  if (busca) add({ id: 'buscaabate', n: 'Buscar e Abater', e: busca.dadosMg, sempre: true, q: 'só neste ataque' });
});
OPORTUNIDADES_DE_DANO.escaramuca = { t: 1 };
OPORTUNIDADES_DE_DANO.cacainimigo = { t: 1 };

/* ---- reações quando atacam o patrulheiro (reacaoFicha, 20-mesa/080) ---- */
function reacoesDosPatrulheiros(ficha, contas, ataque) {
  if (!ataque || !nivelDePatrulheiro(ficha)) return [];
  const eu = SESSAO && MAPA.toks && tokenDaFichaAberta();
  const quem = eu && ataque.s && MAPA.toks.get(ataque.s);
  const situacao = { q: ataque, ca: ataque.ca ?? contas.ca };
  const opcoes = [];
  const pior = n => opcoes.push({ n, d: 'o ataque ganha desvantagem', fx: atacanteRolaDeNovo(situacao) });
  if (cabeDesvantagem(situacao)) {
    if (doPatrulheiro('batedor', 3)(ficha) && andouSeisMetros(eu)) pior('Escaramuça');
    if (ehInimigoFavorito(ficha, quem)) pior('Esquiva Predileta');
  }
  // corpo a corpo na minha vez só pode ser ataque de oportunidade
  if (doPatrulheiro('batedor', 7)(ficha) && ['', 'l'].includes(contas.armT) && ataque.c !== false && eu && ehAVezDoToken(eu))
    opcoes.push({ n: 'Movimento de Batedor', d: 'o ataque de oportunidade erra', fx: () => 0, ac: 1 });
  return opcoes;
}
/* Esquiva Predileta (13º): vantagem, isto é, mais um d20 e vale o maior (salvaguardaOpcoes, 20-mesa/130) */
function esquivaNaSalvaguarda(ficha, atributo, teste) {
  const quem = SESSAO && MAPA.toks && teste.src && MAPA.toks.get(teste.src);
  if (!quem || !['for', 'des', 'sab'].includes(atributo) || !doPatrulheiro('flagelo', 13)(ficha)) return null;
  if (!ehInimigoFavorito(ficha, quem) || !reacaoSobrando()) return null;
  return { d: 'rola mais um d20 · vale o maior · usa a reação', de_novo: 1, maior: 1, reacao: 1 };
}

const ligadoOuNao = (chave, nome) => ficha => nome + ': ' + ((ficha.dmgX || {})[chave] ? 'sim' : 'não');
ACOES_DOS_LIVROS.push(
  {
    id: 'terrenofav',
    n: 'Terreno favorito',
    dica: 'Liga ou desliga: você está num dos seus terrenos favoritos',
    rotulo: ligadoOuNao('terrenofav', 'Terreno favorito'),
    quando: ficha => doPatrulheiro('floresta', 7)(ficha) || doPatrulheiro('guardiao', 15)(ficha)
  },
  {
    id: 'nacidade',
    n: 'Na cidade',
    dica: 'Liga ou desliga: você está numa cidade, ou no 11º, numa masmorra construída. Vantagem nas perícias do arquétipo',
    rotulo: ligadoOuNao('nacidade', 'Na cidade'),
    quando: doPatrulheiro('urbano', 3)
  },
  {
    id: 'entalhaflecha',
    n: 'Entalhar flechas',
    dica: 'Num descanso curto, com galhos da floresta: DES CD 15 com ferramentas de entalhador; se passar, 2d10 flechas',
    quando: doPatrulheiro('floresta', 3)
  },
  {
    id: 'flechaperfeita',
    n: 'Fabricar',
    dica: '8 horas: DES CD 20 com ferramentas de entalhador; se passar, 2d10 flechas obra-prima. Elas viram outra linha do seu arco',
    rotulo: ficha => 'Fabricar' + (+ficha.flechasPerf > 0 ? ' (tem ' + ficha.flechasPerf + ')' : ''),
    quando: doPatrulheiro('floresta', 15),
    recurso: 'Flechas Perfeitas'
  },
  {
    id: 'tiromisericord',
    n: 'Atirar',
    dica: 'Ação: um tiro de arco; se o alvo tem menos da metade dos PV, CON ou mais 10d8 (metade se passar)',
    quando: doPatrulheiro('floresta', 15),
    recurso: 'Tiro de Misericórdia'
  },
  {
    id: 'inimigofav',
    n: 'Inimigos favoritos',
    dica: 'Escolha os tipos de criatura. Além do limite, sai o mais antigo; escolher de novo tira',
    rotulo: ficha => 'Inimigos favoritos: ' + ((ficha.inimFav || []).join(', ') || 'escolher'),
    quando: temInimigoFavorito
  },
  {
    id: 'estudainimigo',
    n: 'Estudar',
    dica: 'Ação: Percepção com CD 5 + ND do inimigo favorito marcado; se passar, veja um dado dele, ou dois se passar por 5',
    quando: doPatrulheiro('flagelo', 11),
    recurso: 'Estudar Inimigo'
  },
  {
    id: 'inimizadeimed',
    n: 'Escolher',
    dica: 'Ação e um espaço de 4º círculo ou maior: outro tipo de criatura vira inimigo favorito por 1 hora (8 com espaço de 5º)',
    quando: doPatrulheiro('flagelo', 15),
    recurso: 'Inimizade Imediata'
  },
  {
    id: 'gritoprim',
    n: 'Gritar',
    dica: 'Ação bônus, 1 minuto: mordida e garras entram nas suas armas, mais ataques por ação, Disparada com a ação bônus',
    quando: ficha => doPatrulheiro('guardiao', 3)(ficha) && !noGrito(ficha),
    recurso: GRITO_PRIMITIVO
  },
  {
    id: 'fimdogrito',
    n: 'Encerrar o Grito',
    dica: 'Volta ao normal: a mordida e as garras saem da lista',
    quando: noGrito
  },
  {
    id: 'botedilacera',
    n: 'Bote Dilacerador',
    dica: 'No Grito, depois da Disparada com a ação bônus e 6 m em linha reta: +1d8 por mordida ou garra, e FOR ou cai',
    quando: ficha => doPatrulheiro('guardiao', 11)(ficha) && noGrito(ficha)
  },
  {
    id: 'chamabesta',
    n: 'Companheiro de Patrulha',
    dica: 'Põe a sua besta no mapa, com a sua proficiência somada. Trocar leva 8 horas',
    quando: doPatrulheiro('feras', 3)
  },
  {
    id: 'mandabesta',
    n: 'Comandar ataque',
    dica: 'Ação bônus: a besta ataca o alvo marcado',
    quando: doPatrulheiro('feras', 3)
  },
  {
    id: 'forcabesta',
    n: 'Fortalecer a besta',
    dica: 'Ação e um espaço de magia: +1d6 por círculo no dano dos ataques dela até o fim do turno',
    quando: doPatrulheiro('feras', 11)
  },
  {
    id: 'buscaabater',
    n: 'Buscar e Abater',
    dica: 'Antes de atacar uma criatura surpresa: um espaço de magia dá +1d10 por círculo; se acertar, soma SAB aos ataques contra ela',
    quando: doPatrulheiro('urbano', 7)
  },
  {
    id: 'lidercacada',
    n: 'Líder de Caçada',
    dica: 'Ação bônus, contra quem está sob Buscar e Abater: vantagem para os aliados, ou um ataque que cansa',
    quando: doPatrulheiro('urbano', 15)
  }
);

/* depois de cada ataque, acertando ou não (efeitosDeTerAtacado, 10-nucleo/092) */
function anotaAtaqueDoPatrulheiro({ extra, src, alvos }, acertos) {
  const { f: ficha } = (src && infoDoToken(src)) || {};
  if (ficha && !ehCpr(ficha) && nivelDePatrulheiro(ficha)) window.ataqueDoPatrulheiro({ ficha, eu: src, extra, alvos }, acertos);
}

/* exported fontesDosPatrulheiros, passoDeBatedor, armasDosPatrulheiros, reacoesDosPatrulheiros, esquivaNaSalvaguarda, anotaAtaqueDoPatrulheiro */
/* exported quantosInimigosFavoritos, noTerritorioDeCaca, INIMIGOS_FAVORITOS */
