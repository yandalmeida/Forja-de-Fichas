/* ---------- Reações de talento, espécie e item que o site não oferecia na hora certa ----------
   A leitura do texto (reacaoDeCaracteristica, 20-mesa/080) só vê o que vem da classe. O que vem de talento, espécie ou item fica nas tabelas daqui.
   O que acontece depois da reação (salvaguarda no atacante, teleporte, cura...) está em mod/ficha/232. */

/* ================= condições que se repetem ================= */
const deTalento = chave => ficha => temTalento(ficha, [chave]);
const daEspecieComTraco = nome => ficha => tracoDaEspecieVale(ficha, nome);
const comItem = chave => ficha => itemVestido(ficha, chave);
const comCarga = chave => ficha => itemVestido(ficha, chave) && !!cargasDaArma(ficha, chave);
const comArmaDoLivro = chave => ficha => temArmaDoCatalogo(ficha, chave);

/* a habilidade de um item em uso, com o que resta dela; ou null */
function poderPronto(ficha, nome) {
  const achado = poderesDosItens(ficha).find(({ p, on }) => on && p.n === nome);
  if (!achado) return null;
  const id = 'ip_' + achado.p.id;
  return { id, sobra: (+achado.p.max || 0) - (+(ficha.res || {})[id] || 0) };
}
/* o recurso (da ficha ou do item) que a reação gasta: { id, sobra } ou null */
function usoDaReacao(ficha, contas, nome) {
  const recurso = recursosDaFicha(ficha, contas).find(r => r.n.startsWith(nome) && +r.max > 0);
  return recurso ? { id: recurso.id, sobra: recurso.max - (+(ficha.res || {})[recurso.id] || 0) } : poderPronto(ficha, nome);
}
/* o maior dado de vida ainda não gasto: { i (classe), faces } ou null */
function maiorDadoDeVida(ficha) {
  const livres = (ficha.classes || [])
    .map((classe, i) => ({ i, faces: +(CLASSES[classe.c] || {}).d || 8, sobra: dadosDeVidaDaClasse(ficha, i) - (+(ficha.hd || {})[i] || 0) }))
    .filter(dado => dado.sobra > 0);
  return livres.sort((a, b) => b.faces - a.faces)[0] || null;
}
function gastaUmDadoDeVida(ficha) {
  const dado = maiorDadoDeVida(ficha);
  if (dado) ficha.hd = { ...(ficha.hd || {}), [dado.i]: (+(ficha.hd || {})[dado.i] || 0) + 1 };
}
function gastaUmaCarga(chave) {
  return ficha => {
    const item = cargasDaArma(ficha, chave);
    if (item) item.cg = Math.max(0, +item.cg - 1);
  };
}
/* ================= quando a pessoa sofre dano (reacaoFicha, 20-mesa/080) =================
   n nome · uso o recurso gasto · tem(ficha) · vale(s) · d(s) o que o botão diz · fx(s) muda o dano · ca bônus que pode fazer errar
   apos: nome do efeito em DEPOIS_DA_REACAO (mod/ficha/232) · paga: o que mais ela gasta
   s: { ficha, contas, eu, autor, ataque, dano, tipo, busca (tipo sem acentos) } */
const metadeDoDano = () => dano => Math.floor(dano / 2);
const sofreODano = () => dano => dano;
const doTipo =
  (...tipos) =>
  s =>
    tipos.some(tipo => s.busca.includes(tipo));
const autorPerto = metros => s => !!s.autor && !!s.eu && metrosEntre(s.eu, s.autor) <= metros + 0.01;
/* o dano não derruba a pessoa */
const ficaDePe = s => {
  const { atual, temp } = s.ficha.pv;
  return s.dano < (+atual || 0) + (+temp || 0);
};
const TIPOS_FISICOS = ['concuss', 'contund', 'cortan', 'perfur'];
const curaComDadoDeVida = {
  vale: s => ficaDePe(s) && !!maiorDadoDeVida(s.ficha),
  d: s => `sofre o dano e recupera 1d${maiorDadoDeVida(s.ficha).faces}${comSinal(s.contas.m.con)} · gasta 1 dado de vida`,
  fx: sofreODano,
  apos: 'dadoDeVida'
};

const REACOES_AO_DANO = [
  {
    n: 'Desvanecer',
    uso: 'Desvanecer',
    tem: deTalento('x_desvanecer'),
    d: () => 'sofre o dano e fica invisível até o fim do próximo turno, ou até atacar ou conjurar',
    fx: sofreODano,
    apos: 'desvanecer'
  },
  {
    n: 'Resistência Reativa',
    uso: 'Resistência Reativa',
    tem: deTalento('ftd_cromatico'),
    vale: doTipo('acido', 'eletric', 'fogo', 'frio', 'veneno'),
    d: s => `resistência a ${s.tipo}: ${Math.floor(s.dano / 2)}`,
    fx: metadeDoDano
  },
  {
    n: 'Represália Telecinética',
    uso: 'Represália Telecinética',
    tem: deTalento('ftd_gema'),
    vale: autorPerto(3),
    d: s => `sofre o dano, e ${nomeVisto(s.autor)} faz FOR ou sofre 2d8 de energia e é empurrado 3 m`,
    fx: sofreODano,
    apos: 'represaliaTelecinetica'
  },
  {
    n: 'Retaliação Gélida',
    uso: 'Retaliação Gélida',
    tem: deTalento('bgg_furia'),
    vale: s => !!s.ataque && autorPerto(9)(s),
    d: s => `sofre o dano, e ${nomeVisto(s.autor)} faz CON ou sofre 1d8${comSinal(s.contas.pb)} de frio e fica com deslocamento 0`,
    fx: sofreODano,
    apos: 'retaliacaoGelida'
  },
  {
    n: 'Fuga Nebulosa',
    uso: 'Fuga Nebulosa',
    tem: deTalento('bgg_astucia'),
    d: s => `resistência: ${Math.floor(s.dano / 2)} · e teletransporte de até 9 m`,
    fx: metadeDoDano,
    apos: 'teleporte9'
  },
  {
    n: 'Dádiva da Resistência a Energia',
    tem: deTalento('e_energia'),
    vale: s => doTipo('acido', 'eletric', 'frio', 'fogo', 'necrot', 'psiq', 'radiante', 'trovej', 'veneno')(s) && autorPerto(18)(s),
    d: s => `se for um dos seus dois tipos: ${nomeVisto(s.autor)} faz DES ou sofre 2d12${comSinal(s.contas.m.con)} de ${s.tipo}`,
    fx: sofreODano,
    apos: 'devolveEnergia'
  },
  {
    n: 'Guarda de Vitalidade',
    uso: 'Guarda de Vitalidade',
    tem: deTalento('as_cacador'),
    vale: doTipo('necrot'),
    d: s => `reduz ${s.contas.pb}d6`,
    fx: s => reduzDano(s.contas.pb + 'd6')
  },
  { n: 'Grito Sobrenatural', uso: 'Grito Sobrenatural', tem: deTalento('rvg_sussurros'), ca: s => s.contas.pb },
  {
    n: 'Passo da Névoa',
    uso: 'Passo da Névoa',
    tem: deTalento('rvg_nevoa'),
    vale: ficaDePe,
    d: () => 'sofre o dano e se teletransporta até 4,5 m',
    fx: sofreODano,
    apos: 'teleporte4'
  },
  {
    n: 'Carne Endurecida',
    uso: 'Carne Endurecida',
    tem: deTalento('as_dor'),
    vale: s => doTipo(...TIPOS_FISICOS)(s) && ficaDePe(s),
    d: () => 'sofre o dano e ganha resistência a contundente, cortante e perfurante até o seu próximo turno',
    fx: sofreODano,
    apos: 'carneEndurecida'
  },
  {
    n: 'Lutador Esquivo',
    tem: deTalento('wg_esquivo'),
    vale: ficaDePe,
    d: () => 'sofre o dano e passa a Esquivar até o seu próximo turno',
    fx: sofreODano,
    apos: 'esquiva'
  },
  {
    n: 'Guarda de Mythal',
    uso: 'Guarda de Mythal',
    tem: deTalento('fg_mythal'),
    vale: s => !!s.ataque && !!s.ataque.mg,
    d: () => 'rola 1d20: o ataque pode falhar ou ricochetear, a sua CA pode subir...',
    fx: s => dano => mythalNoAtaque(s, dano),
    erra: 1,
    apos: 'mythal'
  },
  // espécies
  {
    n: 'Desviar do Hadozee',
    uso: 'Desviar do Hadozee',
    tem: daEspecieComTraco('Desviar do Hadozee'),
    d: s => `reduz 1d6${comSinal(s.contas.pb)}`,
    fx: s => reduzDano('1d6' + comSinal(s.contas.pb))
  },
  {
    n: 'Nervos Primitivos',
    uso: 'Nervos Primitivos',
    tem: daEspecieComTraco('Nervos Primitivos'),
    d: s => `reduz 1d12${comSinal(s.contas.m.con)}`,
    fx: s => reduzDano('1d12' + comSinal(s.contas.m.con))
  },
  {
    ...curaComDadoDeVida,
    n: 'Trava de Emergência',
    tem: daEspecieComTraco('Trava de Emergência'),
    vale: s => curaComDadoDeVida.vale(s) && (+s.ficha.pv.atual || 0) + (+s.ficha.pv.temp || 0) - s.dano <= s.contas.pv / 2
  },
  { ...curaComDadoDeVida, n: 'Regenerativo', tem: daEspecieComTraco('Regenerativo') },
  { ...curaComDadoDeVida, n: 'Regeneração Rápida', tem: daEspecieComTraco('Regeneração Rápida') },
  // itens
  { n: 'Bordão do Acrobata', tem: comArmaDoLivro('dm_bordao_acrobata'), vale: s => !!s.ataque && s.ataque.c === false, ca: () => 5 },
  { n: 'Escudo do Cavaleiro', tem: comItem('dm_escudo_cavaleiro'), ca: () => 5 },
  { n: 'Medalha da Tartaruga', uso: 'Medalha da Tartaruga', tem: comItem('cn_tartaruga'), ca: () => 5, apos: 'medalhaDaTartaruga' },
  {
    n: 'Marca Sombria',
    uso: 'Marca Sombria',
    tem: comItem('tc_tat_sombra'),
    d: s => `metade do dano: ${Math.floor(s.dano / 2)}`,
    fx: metadeDoDano
  },
  {
    n: 'Escudo da Runa Uven',
    uso: 'Runa Uven',
    tem: comItem('mm_escudo_uven'),
    vale: s => !!s.ataque,
    d: () => 'o dano deste ataque vira 0',
    fx: () => () => ({ v: 0, tx: 'a runa zerou o dano' })
  },
  {
    n: 'Broche dos Elementos',
    tem: comCarga('nf_broche'),
    vale: doTipo('acido', 'frio', 'fogo', 'eletric', 'trovej'),
    d: () => 'reduz 2d10 · gasta 1 carga',
    fx: () => reduzDano('2d10'),
    paga: gastaUmaCarga('nf_broche')
  },
  {
    n: 'Orbe de Proteção',
    tem: comItem('eb_orbe_escudo'),
    vale: doTipo('radiante'),
    d: () => 'reduz 1d4',
    fx: () => reduzDano('1d4')
  },
  {
    n: 'Atlas dos Horizontes Sem Fim',
    tem: comCarga('tc_atlas'),
    vale: s => !!s.ataque,
    d: () => 'o ataque erra, e você se teletransporta até 3 m · gasta 1 carga',
    fx: () => () => 0,
    erra: 1,
    apos: 'teleporte3',
    paga: gastaUmaCarga('tc_atlas')
  },
  {
    n: 'Anel da Perfídia',
    tem: comCarga('ca_anel_traicao'),
    vale: s => !!s.eu,
    d: () => 'o dano vai para uma criatura sorteada a até 18 m, que pode ser aliada · gasta 1 carga',
    fx: () => () => ({ v: 0, tx: 'o anel passou o dano adiante' }),
    apos: 'passaODano',
    paga: gastaUmaCarga('ca_anel_traicao')
  },
  {
    n: 'Broquel de Safira',
    tem: comItem('fz_broquel_safira'),
    vale: autorPerto(1.5),
    d: s => `sofre o dano, e ${nomeVisto(s.autor)} brilha por 1 minuto: não se esconde nem fica invisível`,
    fx: sofreODano,
    apos: 'brilhoDeSafira'
  },
  {
    n: 'Cajado Ofusca-Céu',
    tem: comArmaDoLivro('gr_cajado_cego'),
    vale: s => !!s.ataque && autorPerto(9)(s) && alturaDe(s.autor) > 0,
    d: s => `sofre o dano, e ${nomeVisto(s.autor)}, que está voando, faz SAB (CD 15) ou fica cego`,
    fx: sofreODano,
    apos: 'ofuscaCeu'
  }
];

/* Tocado por Mythal: o que saiu no d20 fica em s.mythal, para o efeito que vem depois (mod/ficha/232) */
const MYTHAL = [
  [2, 'faíscas: você e quem está a até 4,5 m fazem DES'],
  [7, 'você e o conjurador ficam ligados por telepatia por 1 hora'],
  [10, 'a gravidade se inverte em volta de você'],
  [13, 'você e o conjurador fazem CON ou ficam atordoados'],
  [17, '+2 na CA por 1 minuto'],
  [19, 'um objeto inflamável a até 3 m do conjurador pega fogo (1d4)'],
  [20, 'a magia falha']
];
function rolaMythal(s) {
  s.mythal = sorteiaFace(20);
  return `Mythal d20[${s.mythal}]: ${MYTHAL.find(([ate]) => s.mythal <= ate)[1]}`;
}
function mythalNoAtaque(s, dano) {
  const tx = rolaMythal(s);
  const falhou = s.mythal === 20 || (s.mythal >= 14 && s.mythal <= 17 && erraComCa(s, 2));
  return { v: falhou ? 0 : dano, tx: tx + (falhou ? ' · o ataque errou' : '') };
}
/* +bonus na CA vira o acerto em erro? O 20 natural sempre acerta */
const erraComCa = ({ ataque, contas }, bonus) => !!ataque && ataque.n !== 20 && ataque.t < (ataque.ca ?? contas.ca) + bonus;
function opcaoDaReacao(regra, situacao) {
  const { ficha, contas } = situacao;
  if (!regra.tem(ficha) || (regra.vale && !regra.vale(situacao))) return null;
  const bonus = regra.ca && regra.ca(situacao);
  if (bonus && !erraComCa(situacao, bonus)) return null;
  const uso = regra.uso && usoDaReacao(ficha, contas, regra.uso);
  if (regra.uso && !(uso && uso.sobra > 0)) return null;
  const texto = bonus ? `+${bonus} na CA contra ${situacao.ataque.t}: o ataque erra` : regra.d(situacao);
  return {
    n: regra.n,
    d: texto + (uso ? ` · gasta 1 uso (${uso.sobra})` : ''),
    fx: bonus ? () => 0 : regra.fx(situacao),
    ...(uso ? { res: uso.id } : {}),
    ...(bonus || regra.erra ? { ac: 1 } : {}),
    ...(regra.paga ? { paga: regra.paga } : {}),
    ...(regra.apos ? { apos: () => depoisDaReacao(regra.apos, situacao) } : {})
  };
}
function reacoesQueFaltavam(ficha, contas, token, dano, tipo, ataque, autor) {
  const situacao = { ficha, contas, eu: token, autor, ataque, dano, tipo: tipo || '', busca: tiraAcentos(tipo || '') };
  return REACOES_AO_DANO.map(regra => opcaoDaReacao(regra, situacao)).filter(Boolean);
}
/* Defesas Sedutoras (Arquifada de 2024): a metade vem do texto; falta o atacante fazer SAB ou sofrer o mesmo dano */
function completaDefesasSedutoras(opcoes, ficha, contas, token, autor) {
  const defesa = ficha.sis !== '2014' && token && autor && opcoes.find(opcao => opcao.n === 'Defesas Sedutoras');
  if (!defesa) return;
  defesa.d += ` · ${nomeVisto(autor)} faz SAB ou sofre o mesmo em psíquico`;
  defesa.apos = pedido => depoisDaReacao('defesasSedutoras', { ficha, contas, eu: token, autor, dano: Math.floor(pedido.v / 2) });
}

/* ================= reações que também servem para um aliado (REGRAS_DE_AJUDA, 20-mesa/091) ================= */
/* tem: quem ganha a regra. O nome é o que a lista de características recebe */
const AJUDAS_QUE_FALTAVAM = [
  { n: 'Proteção Celestial', tem: deTalento('psc_justo') },
  { n: 'Magia do Manto Branco', tem: deTalento('dlq_branco') },
  { n: 'Asas Protetoras', tem: deTalento('ftd_metalico') },
  { n: 'Segunda Chance', tem: deTalento('x_segunda_chance') },
  { n: 'Lingote da Runa Skold', tem: comItem('sk_lingote_skold') },
  { n: 'Arquivo da Astromancia', tem: comCarga('tc_arquivo_astros') },
  { n: 'Rosto Perturbador', tem: daEspecieComTraco('Rosto Perturbador') }
];
const ajudasQueFaltavam = ficha => AJUDAS_QUE_FALTAVAM.filter(regra => regra.tem(ficha)).map(regra => regra.n);

/* o menor espaço de magia livre: { circulo, texto, paga } ou null */
function menorEspacoLivre(ficha, contas) {
  const livre = espacosLivres(ficha, contas)[0];
  if (livre == null) return null;
  const pacto = String(livre)[0] === 'p';
  const circulo = pacto ? +String(livre).slice(1) : +livre;
  return {
    circulo,
    texto: pacto ? 'espaço de pacto' : 'espaço de ' + circulo + 'º',
    paga(dona) {
      if (pacto) dona.pactUsed = (+dona.pactUsed || 0) + 1;
      else dona.slots = { ...(dona.slots || {}), [circulo]: (+(dona.slots || {})[circulo] || 0) + 1 };
    }
  };
}
const podeErrar = (s, menos) => !!s.q && s.ca != null && s.q.n !== 20 && s.q.t - menos < s.ca;

REGRAS_DE_AJUDA.push(
  {
    nome: /^Proteção Celestial$/,
    vale: () => true,
    ajuda(s) {
      const expressao = '1d10' + comSinal(s.contas.pb);
      s.oferece(9, 'reduz ' + expressao, reduzDano(expressao), { gasta: /^Proteção Celestial/ });
    }
  },
  {
    nome: /^Magia do Manto Branco$/,
    vale: s => !!menorEspacoLivre(s.f, s.contas),
    ajuda(s) {
      const espaco = menorEspacoLivre(s.f, s.contas);
      const conjuracao = Math.max(s.contas.m.int, s.contas.m.sab, s.contas.m.car);
      const expressao = espaco.circulo + 'd6' + comSinal(conjuracao);
      s.oferece(9, `reduz ${expressao} · gasta ${espaco.texto}`, reduzDano(expressao), { mais: { paga: espaco.paga } });
    }
  },
  {
    nome: /^Asas Protetoras$/,
    vale: s => podeErrar(s, s.contas.pb),
    ajuda: s => s.oferece(1.5, `+${s.contas.pb} na CA: o ataque erra`, () => ({ v: 0, tx: 'o ataque errou' }), { gasta: /^Asas Protetoras/, mais: { ac: 1 } })
  },
  {
    nome: /^Segunda Chance$/,
    vale: s => s.eu && !!s.q && s.ca != null,
    ajuda: s => s.oferece(0, 'o atacante rola de novo e vale o novo', atacanteRolaDeNovo(s, false), { gasta: /^Segunda Chance/ })
  },
  {
    nome: /^Rosto Perturbador$/,
    vale: s => s.eu && cabeDesvantagem(s),
    ajuda: s => s.oferece(0, NOVA_ROLAGEM, atacanteRolaDeNovo(s), { gasta: /^Rosto Perturbador/ })
  },
  {
    nome: /^Lingote da Runa Skold$/,
    vale: s => cabeDesvantagem(s) && (poderPronto(s.f, 'Runa Skold') || {}).sobra > 0,
    ajuda: s => s.oferece(9, NOVA_ROLAGEM + ' · gasta o uso do dia', atacanteRolaDeNovo(s), { mais: { res: poderPronto(s.f, 'Runa Skold').id } })
  },
  {
    nome: /^Arquivo da Astromancia$/,
    vale: s => podeErrar(s, 4),
    ajuda(s) {
      const tiraDoAtaque = v => {
        const dado = sorteiaFace(4);
        const errou = s.q.t - dado < s.ca;
        return { v: errou ? 0 : v, tx: `−${dado} (total ${s.q.t - dado}): ${errou ? 'o ataque errou' : 'ainda acerta'}` };
      };
      s.oferece(9, `−1d4 no total ${s.q.t} contra CA ${s.ca} · gasta 1 carga`, tiraDoAtaque, {
        mais: { ac: 1, paga: gastaUmaCarga('tc_arquivo_astros') }
      });
    }
  }
);

/* ================= quando uma salvaguarda falha =================
   As minhas (salvaguardaOpcoes, 20-mesa/130) usam a reação; teste: { tot, cd, n, b, cond, mg, src } */
const CONTRA_MENTE = ['enfeiticado', 'amedrontado'];
const RESGATES_QUE_FALTAVAM = [
  {
    n: 'Passo da Sorte',
    tem: daEspecieComTraco('Passo da Sorte'),
    vale: ({ at, teste }) => at === 'des' && teste.tot + 4 >= teste.cd && !harengonParado(),
    faz: () => ({ d: 'soma 1d4', soma: '1d4' })
  },
  {
    n: 'Reforço em CON',
    uso: 'Reforço em CON',
    tem: deTalento('au_anatomia'),
    vale: ({ at, teste }) => at === 'con' && teste.tot + 4 >= teste.cd,
    faz: () => ({ d: 'soma 1d4', soma: '1d4' })
  },
  {
    n: 'Firmar-se',
    uso: 'Firmar-se',
    tem: deTalento('rv_sobrevivente'),
    vale: ({ teste, contas }) => (teste.cond || []).some(c => CONTRA_MENTE.includes(c)) && teste.tot + contas.pb >= teste.cd,
    faz: ({ contas }) => ({ d: `soma a proficiência (${contas.pb})`, soma: String(contas.pb) })
  },
  {
    n: 'Simbiose Sustentada',
    uso: 'Simbiose Sustentada',
    tem: deTalento('rvg_simbiose'),
    vale: ({ ficha, teste }) => teste.tot + (maiorDadoDeVida(ficha) || { faces: -99 }).faces >= teste.cd,
    faz({ ficha }) {
      const dado = '1d' + maiorDadoDeVida(ficha).faces;
      return { d: `soma ${dado} · gasta 1 dado de vida`, soma: dado, paga: gastaUmDadoDeVida };
    }
  },
  ...['Dois Cérebros', 'Mente Dividida'].map(nome => ({
    n: nome,
    uso: nome,
    tem: daEspecieComTraco(nome),
    vale: ({ at }) => at === 'sab',
    faz: () => ({ d: 'rola mais um d20 e vale o maior', de_novo: 1, maior: 1 })
  })),
  {
    n: 'Armadura Antimagia',
    uso: 'Vantagem contra magia',
    tem: comItem('bm_armadura_antimagia'),
    vale: ({ teste }) => !!teste.mg,
    faz: () => ({ d: 'rola mais um d20 e vale o maior', de_novo: 1, maior: 1 })
  },
  {
    n: 'Guarda de Mythal',
    uso: 'Guarda de Mythal',
    tem: deTalento('fg_mythal'),
    vale: ({ teste }) => !!teste.mg,
    faz: ({ ficha, contas, teste }) => ({ d: 'rola 1d20: no 20 a magia falha', sorteio: () => mythalNaSalvaguarda(ficha, contas, teste) })
  },
  {
    n: 'Escaravelho da Proteção',
    uso: 'Falha vira sucesso',
    tem: comItem('escaravelho'),
    vale: ({ teste }) => !!teste.mg || veioDeMortoVivo(teste),
    faz: ({ teste }) => ({ d: 'passa na salvaguarda' + (veioDeMortoVivo(teste) ? '' : ', se for magia de necromancia'), passa: 1 })
  }
];
function mythalNaSalvaguarda(ficha, contas, teste) {
  const eu = SESSAO && meuTokenNaCena();
  const situacao = { ficha, contas, eu, autor: (teste.src && MAPA.toks.get(teste.src)) || null, ataque: null };
  const tx = rolaMythal(situacao);
  if (eu) setTimeout(() => depoisDaReacao('mythal', situacao), 500);
  return { tx, passa: situacao.mythal === 20 };
}
/* o Passo da Sorte não funciona caído nem sem deslocamento */
function harengonParado() {
  const eu = SESSAO && meuTokenNaCena();
  return !!eu && (condicoesDe(eu).includes('caido') || !(deslocamentoDe(eu).v > 0));
}
function veioDeMortoVivo(teste) {
  const autor = teste.src && MAPA.toks.get(teste.src);
  return !!autor && ehDoTipo(tipoDaCriaturaDoToken(autor), 'Morto-vivo');
}
function resgatesQueFaltavam(ficha, contas, at, teste) {
  if (!reacaoSobrando()) return [];
  return RESGATES_QUE_FALTAVAM.filter(regra => regra.tem(ficha) && regra.vale({ ficha, contas, at, teste })).flatMap(regra => {
    const uso = regra.uso && usoDaReacao(ficha, contas, regra.uso);
    if (regra.uso && !(uso && uso.sobra > 0)) return [];
    const { d, ...efeito } = regra.faz({ ficha, contas, at, teste });
    return [{ n: regra.n, d: d + ' · usa a reação' + (uso ? ` e 1 uso (${uso.sobra})` : ''), reacao: 1, ...(uso ? { res: uso.id } : {}), ...efeito }];
  });
}
/* ================= revides: reações que são um ataque (respostaAoFerimento, mod/mesa/090) ================= */
const REVIDES_QUE_FALTAVAM = [
  {
    n: 'Investida Vingativa',
    uso: 'Investida Vingativa',
    tem: daEspecieComTraco('Investida Vingativa'),
    d: 'Gasta a reação para um ataque com a sua arma.'
  },
  {
    n: 'Cauda Chicoteante',
    soCom: 'Cauda Chicoteante (reação)',
    tem: daEspecieComTraco('Cauda Chicoteante'),
    d: 'Gasta a reação para um ataque com a cauda.'
  },
  {
    n: 'Espada da Resposta',
    arma: 'dm_espada_resposta',
    tem: comArmaDoLivro('dm_espada_resposta'),
    van: 1,
    d: 'Gasta a reação para um ataque com vantagem. O dano ignora resistência e imunidade: se o alvo tiver, some a diferença à mão.'
  },
  {
    n: 'Haste de Osso de Demônio',
    arma: 'ca_haste_demonio',
    tem: comArmaDoLivro('ca_haste_demonio'),
    d: 'Gasta a reação para um ataque corpo a corpo.'
  }
];

/* Fúria Orc: mais um dado da arma, 1×/descanso. Um chip para cada tamanho de dado que a ficha tem em uso */
const DADOS_DE_ARMA = [4, 6, 8, 10, 12];
const facesDaArma = arma => +(String(arma.dado || '').match(/d(\d+)/) || [])[1] || 0;
FONTES_DE_DANO_EXTRA.push(({ ficha, contas }, add) => {
  const uso = temTalento(ficha, ['x_furia_orc']) && recursosDaFicha(ficha, contas).find(r => r.n.startsWith('Fúria Orc'));
  if (!uso) return;
  const emUso = new Set((ficha.armas || []).filter(arma => arma.ativa !== false).map(facesDaArma));
  DADOS_DE_ARMA.filter(faces => emUso.has(faces)).forEach(faces =>
    add({
      id: 'furiaorc' + faces,
      n: 'Fúria Orc',
      e: '1d' + faces,
      gasta: uso.id,
      w: W => facesDaArma(W.arma) === faces,
      q: 'mais um dado da arma · gasta 1 uso'
    })
  );
});
DADOS_DE_ARMA.forEach(faces => (OPORTUNIDADES_DE_DANO['furiaorc' + faces] = {}));

/* tudo o que esta ficha tem, para a lista "Reações no combate automático": [nome, o que falta ou ''] */
function nomesDasReacoesQueFaltavam(ficha, contas) {
  const semUso = regra => regra.uso && !((usoDaReacao(ficha, contas, regra.uso) || {}).sobra > 0);
  const nomes = [...REACOES_AO_DANO, ...RESGATES_QUE_FALTAVAM, ...REVIDES_QUE_FALTAVAM, ...AJUDAS_QUE_FALTAVAM]
    .filter(regra => regra.tem(ficha))
    .map(regra => [regra.n, semUso(regra) ? 'sem uso agora' : '']);
  const comTalento = (chave, nome, uso) => temTalento(ficha, [chave]) && nomes.push([nome, semUso({ uso }) ? 'sem uso agora' : '']);
  comTalento('au_pressagios', 'Premonição Prestativa', 'Premonição Prestativa');
  comTalento('pp_sentinela', 'Alvo Evanescente', 'Alvo Evanescente');
  comTalento('pp_baluarte', 'Surto Vingativo', 'Surto Vingativo');
  comTalento('x_sorte_farta', 'Sorte Farta');
  comTalento('x_furia_orc', 'Fúria Orc', 'Fúria Orc');
  comTalento('de_almas', 'Sugar a Vida', 'Sugar a Vida');
  comTalento('de_terror', 'Fujam, Tolos!', 'Fujam, Tolos!');
  if (temTalento(ficha, ['pp_elisio'])) nomes.push(['Diplomata do Elísio', '']);
  ['Escaramuça', 'Movimento Inspirador', 'Galhos da Árvore', 'Halo de Esporos', 'Puxão do Guardião', 'Tiros Magistrais'].forEach(nome => {
    if (temHabilidade(ficha, nome)) nomes.push([nome, '']);
  });
  REACOES_DE_OUTRA_HORA.forEach(nome => temHabilidade(ficha, nome) && nomes.push([nome, ''])); // 40-ficha/237
  if (ficha.especie === 'worgen') nomes.push(['Voo Sombrio', '']);
  if (/^transmorfo(24)?_passos$/.test(ficha.especie)) nomes.push(['Transformação (Passos Longos)', '']);
  return nomes;
}
/* exported reacoesQueFaltavam, completaDefesasSedutoras, ajudasQueFaltavam, resgatesQueFaltavam, nomesDasReacoesQueFaltavam, REVIDES_QUE_FALTAVAM */
