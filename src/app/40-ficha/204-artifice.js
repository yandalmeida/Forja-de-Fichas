/* ---------- Artífice na mesa (bloco G da automação de D&D) ----------
   Artilheiro: Canhão Místico (token, disparo, detonar, cobertura) e Arma de Fogo Arcana.
   Ferreiro de Batalha: Defensor de Aço (token, comandar, Reparo, Desviar Ataque), Descarga Arcana e INT com arma mágica.
   Alquimista: Elixir Experimental, Sábio Alquímico e as magias sem espaço (Reagentes e Maestria Química).
   Armeiro: armas da armadura, Campo Defensivo, Puxão do Guardião e o que o Infiltrador ganha.
   As regras são as do catálogo (src/catalogos/artifice.js). Cada função diz onde é chamada. */

const nivelDeArtifice = ficha => nivelNaClasse(ficha, 'artifice');
const ehArtifice = (ficha, subclasse, nivel) => temSubclasse(ficha, 'artifice', subclasse, nivel, nivel);
/* subclasse do livro novo (Forja do Artífice): os números mudam, os botões são os mesmos */
const artificeNovo = ficha => /^ef24_/.test(subclasseDe(ficha, 'artifice') || '');
const recursoDoArtifice = (ficha, nome) => recursosDaFicha(ficha, calcula(ficha)).find(r => r.n.startsWith(nome)) || null;

/* ---------- criaturas do artífice: canhão e defensor ----------
   São tokens com ficha de monstro (dados.mon), como o Companheiro Primitivo. artDe = ficha do artífice; artT = 'canhao' ou 'defensor'. */
const criaturasDoArtifice = (ficha, tipo) =>
  SESSAO && MAPA.toks ? [...MAPA.toks.values()].filter(t => t.dados && t.dados.artDe === ficha.id && t.dados.artT === tipo && podeMexerNoToken(t)) : [];
const pvDaCriatura = token => +(token.dados || {}).hp || 0;
const defensorDe = ficha => criaturasDoArtifice(ficha, 'defensor')[0] || null;
const defensorDePe = ficha => {
  const defensor = defensorDe(ficha);
  return defensor && pvDaCriatura(defensor) > 0 ? defensor : null;
};

/* a reação do defensor é uma por rodada, esteja ele na iniciativa ou não ('' = fora de combate, sem limite) */
function rodadaDoCombate() {
  const { dados } = objetoDaIniciativa() || {};
  return dados && dados.on ? (dados.cid || 'x') + '|' + (dados.r || 1) : '';
}

/* Desviar Ataque: entra nas reações que protegem alguém (20-mesa/091). Quem reage é o defensor, então a reação do artífice volta. */
REGRAS_DE_AJUDA.push({
  nome: /^Defensor de Aço$/i,
  vale: s => {
    const defensor = cabeDesvantagem(s) && s.atacante && defensorDePe(s.f);
    return (
      !!defensor &&
      defensor.id !== s.alvo.id &&
      opostos(defensor, s.atacante) &&
      metrosEntre(defensor, s.atacante) <= 1.51 &&
      !(rodadaDoCombate() && defensor.dados.reagiu === rodadaDoCombate())
    );
  },
  ajuda(s) {
    const defensor = defensorDePe(s.f);
    const rola = atacanteRolaDeNovo(s);
    const revide = nivelDeArtifice(s.f) >= 15 ? '1d4+' + Math.max(0, s.contas.m.int) : '';
    const desvia = v => {
      const resultado = rola(v);
      setTimeout(() => {
        gravaEconomia(s.token, { re: undefined });
        if (rodadaDoCombate()) salvaDadosDoToken(defensor, { reagiu: rodadaDoCombate() });
      }, 0);
      if (!revide) return resultado;
      const dano = rolaExpressao(revide).total;
      aplicaDanoDe(defensor.id, s.atacante.id, dano, 'energia', 'Desviar Ataque', false, true);
      return { ...resultado, tx: resultado.tx + ' · o atacante sofre ' + dano + ' de energia' };
    };
    s.oferece(Infinity, NOVA_ROLAGEM + ' · reação do defensor' + (revide ? ' · ' + revide + ' de energia nele' : ''), desvia, {
      nome: 'Desviar Ataque (Defensor de Aço)'
    });
  }
});

/* ---------- Descarga Arcana (Ferreiro, 9º) e +1d6 do Lançador de Raios (Armeiro Infiltrador) ---------- */
const dadosDaDescarga = ficha => (nivelDeArtifice(ficha) >= 15 ? '4d6' : '2d6');
/* arma com bônus, do catálogo de itens mágicos ou com a magia Arma Mágica */
const ehArmaMagica = (ficha, arma) => !!arma && (+arma.bonus > 0 || !!arma.mk || armaMagicaBonus(ficha, arma) > 0);
function danosDoArtifice({ ficha }, add) {
  const descarga = ehArtifice(ficha, 'ferreiro', 9) && recursoDoArtifice(ficha, 'Descarga Arcana');
  if (descarga)
    add({
      id: 'descarga',
      n: 'Descarga Arcana',
      e: dadosDaDescarga(ficha),
      gasta: descarga.id,
      w: W => ehArmaMagica(ficha, W.arma),
      q: '1×/turno, com arma mágica · energia · gasta 1 uso'
    });
  if (modeloDaArmadura(ficha) === 'infiltrador')
    add({ id: 'raio_arm', n: 'Lançador de Raios', e: '1d6', w: W => !!(W.arma || {}).arm, q: '1×/turno, com o lançador · elétrico' });
}
FONTES_DE_DANO_EXTRA.push(danosDoArtifice);
Object.assign(OPORTUNIDADES_DE_DANO, { descarga: { t: 1 }, raio_arm: { t: 1 } });

/* Pronto para a Batalha (Ferreiro, 3º): INT com arma mágica. Armas da Armadura Arcana: INT sempre que for melhor.
   Chamada por contaDoAtaque (10-nucleo/080) quando o atributo da arma está no automático. */
function atributoDoArtifice(ficha, arma, contas, automatico) {
  const naCancao = !!(ficha.dmgX || {}).cancao && cantanteDe2024(ficha, 3); // Canção da Lâmina de 2024
  const usaInt = arma.arm || naCancao || (ehArtifice(ficha, 'ferreiro', 3) && ehArmaMagica(ficha, arma));
  return usaInt && contas.m.int > contas.m[automatico] ? 'int' : '';
}
/* os elixires duram até o próximo descanso longo */
embrulhaAcao('longo', original => {
  const ficha = fichaAberta();
  if (ficha && ficha.elixires) delete ficha.elixires;
  return original();
});

/* ---------- Armeiro ---------- */
const modeloDaArmadura = ficha => (ehArtifice(ficha, 'armeiro', 3) ? escolhaDe(ficha, artificeNovo(ficha) ? 'modeloArm24' : 'modeloArm') : '');
ALCANCE_D['Lançador de Raios'] = [27, 90];
/* as armas do modelo em 2024: arm guarda a versão, para trocar sozinha quando o nível ou o tamanho muda */
function armasDaArmadura24(ficha, comum) {
  const nivel = nivelDeArtifice(ficha),
    perfeita = nivel >= 15,
    mais = nivel >= 9 ? 1 : 0; // Armeiro Aprimorado
  const [arma] = {
    encouracado: [{ nome: 'Demolidor de Força', dado: perfeita ? '2d6' : '1d10', tipo: 'energia', flag: '', props: ['alcance'] }],
    guardiao: [{ nome: 'Pulso Trovejante', dado: perfeita ? '1d10' : '1d8', tipo: 'trovão', flag: '' }],
    infiltrador: [{ nome: 'Lançador de Raios', base: 'Lançador de Raios', dado: perfeita ? '2d6' : '1d6', tipo: 'elétrico', flag: 'r' }]
  }[modeloDaArmadura(ficha)] || [null];
  if (!arma) return [];
  const alcMais = arma.props && ficha.artGigante ? (perfeita ? 3 : 1.5) : 0;
  return [{ ...comum, ...arma, bonus: mais, bdano: mais, ...(alcMais ? { alcMais } : {}), arm: [arma.nome, arma.dado, mais, alcMais].join('|') }];
}
function armasDaArmadura(ficha) {
  const comum = { attr: 'auto', prof: true, bonus: 0, props: [], ativa: true, arm: 1 };
  if (artificeNovo(ficha)) return armasDaArmadura24(ficha, comum);
  const modelo = modeloDaArmadura(ficha);
  if (modelo === 'guardiao') return [{ ...comum, nome: 'Manoplas Trovejantes', dado: '1d8', tipo: 'trovão', flag: '' }];
  if (modelo === 'infiltrador') return [{ ...comum, nome: 'Lançador de Raios', base: 'Lançador de Raios', dado: '1d6', tipo: 'elétrico', flag: 'r' }];
  return [];
}
/* põe (ou troca) a arma do modelo escolhido em ficha.armas; chamada por desenhaFicha. Editada à mão, fica como a pessoa deixou */
function sincronizaArmasDaArmadura(ficha) {
  const devia = armasDaArmadura(ficha);
  const tem = (ficha.armas || []).filter(arma => arma.arm);
  if (devia.length === tem.length && devia.every((arma, i) => (tem[i].flag || '') === arma.flag && tem[i].arm === arma.arm)) return;
  ficha.armas = [...(ficha.armas || []).filter(arma => !arma.arm), ...devia];
  salvaFicha(ficha);
}
/* o que o modelo Infiltrador soma nas contas (fontesFx, 10-nucleo/050) */
function fontesDoArtifice(ficha) {
  return modeloDaArmadura(ficha) === 'infiltrador' ? [['Armadura do Infiltrador', { desl: 1.5, skv: { furt: 1 } }]] : [];
}
/* depois de acertar com a arma da armadura; chamada por resolveAtaque (mod/nucleo/092) */
function armaduraAcertou(ficha, src, acertados, arma) {
  if (!SESSAO || !src || !arma || !arma.arm || !acertados.length) return;
  const ateMeuTurno = { src: src.id, n: 1, q: 'ini', anc: 'src' };
  if (modeloDaArmadura(ficha) === 'encouracado') return ofereceEmpurrao(src, acertados); // mod/ficha/231
  if (modeloDaArmadura(ficha) === 'guardiao')
    pedeCondicoes(acertados.slice(), [], artificeNovo(ficha) ? 'Pulso Trovejante' : 'Manoplas Trovejantes', { ...ateMeuTurno, due: 1 });
  else if (nivelDeArtifice(ficha) >= 15) {
    pedeCondicoes(acertados.slice(), [], 'Brilho do Infiltrador', { ...ateMeuTurno, dsrc: 1 });
    if (artificeNovo(ficha)) return; // em 2024 o próximo ataque não ganha nada
    pedeCondicoes(acertados.slice(), [], 'Brilho: +1d6 elétrico se acertar', { ...ateMeuTurno, ac: 1, uma: 1 });
  }
}

/* ---------- botões nos recursos da ficha (chamada por botoesDaSubclasseNoRecurso, 40-ficha/198) ---------- */
function botoesDoArtifice(ficha, recurso, desligado) {
  if (!nivelDeArtifice(ficha)) return '';
  const botao = (acao, texto, dica, sempre) =>
    `<button class="btn sm" data-a="${acao}" data-r="${recurso.id}" title="${dica}"${sempre ? '' : desligado}>${texto}</button>`;
  const por = {
    'Canhão Místico': () => botao('artcanhoes', 'Canhão', 'Criar, disparar e detonar', true),
    'Defensor: Dilacerar': () => botao('artdefensores', 'Defensor', 'Pôr no mapa, atacar e reparar', true),
    'Descarga Arcana': () =>
      botao('artdescura', 'Curar', 'No lugar do dano: cura quem estiver marcado') +
      botao('artdesdano', 'Dano (defensor)', 'Quando o defensor acerta: energia no alvo marcado'),
    'Elixir Experimental': () => botao('artelixires', 'Elixires', 'Preparar e beber', true),
    'Campo Defensivo': () => botao('artcampo', 'Usar', 'Ação bônus: PV temporários iguais ao nível de artífice'),
    'Puxão do Guardião': () => botao('artpuxao', 'Puxar', 'Reação: o alvo marcado faz FOR'),
    'Restauração Menor (reagentes)': () => botao('artmagia', 'Conjurar', 'Ação, sem gastar espaço'),
    'Restauração Maior (maestria)': () => botao('artmagia', 'Conjurar', 'Ação, sem gastar espaço'),
    'Cura (maestria)': () => botao('artmagia', 'Conjurar', 'Ação, sem gastar espaço: 70 PV')
  }[recurso.n];
  return por ? por() : '';
}

/* exported atributoDoArtifice, sincronizaArmasDaArmadura, fontesDoArtifice, armaduraAcertou, botoesDoArtifice */
