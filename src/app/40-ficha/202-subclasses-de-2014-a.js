/* ---------- Subclasses de 2014 (PHB, Xanathar e Tasha), bloco A: bárbaro, bardo, bruxo, clérigo, druida e feiticeiro ----------
   Frente automacao-dnd (levantamento, seção 2). Cada função diz de onde é chamada. temSubclasse e recursoPorNome vêm de 40-ficha/192.
   As subclasses do Xanathar e do Tasha também existem em 2024: lá, o que vinha antes do 3º nível passa para o 3º (nivelEm2024).
   Nenhuma chave daqui se repete dentro da mesma classe (guardiao, arauto, besta, magiaselvagem, eloquencia, laminamaldita, insondavel,
   forja, sepultura, ordem, paz, fogoselvagem, esporos, almafavorecida, sombras, tempestade do feiticeiro). */

const nivelEm2024 = nivel => Math.max(3, nivel);
const temSub14a = (ficha, classe, chave, nivel) => !!ficha && temSubclasse(ficha, classe, chave, nivel, nivelEm2024(nivel));
const estaEmFuria = ficha => !!(ficha && (ficha.dmgX || {}).furia);
const cdDoAtributo = (contas, atributo) => 8 + contas.pb + (contas.m[atributo] || 0);

/* recurso da ficha pelo nome, com quantos usos restam (null se a ficha não tem) */
function recursoComSobra(ficha, nomes) {
  const recurso = recursoPorNome(ficha, nomes);
  if (!recurso) return null;
  return { ...recurso, resta: recurso.max - (+(ficha.res || {})[recurso.id] || 0) };
}

/* criaturas marcadas (🎯) no mapa, fora o próprio token */
const marcadosNoMapa14a = eu => [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(t => t && (!eu || t.id !== eu.id));

/* ================= BÁRBARO ================= */

/* Protetor Ancestral (Guardião Ancestral, 3º): em fúria, a primeira criatura que ele acerta no turno fica marcada até o começo do
   próximo turno dele: desvantagem para atacar outros (efeito due) e quem ela acertar, fora o bárbaro, resiste ao dano
   (protetorAncestralReduz, chamada por danoAplica em mod/mesa/130). */
function protetorAncestralMarca(ficha, atacante, acertos) {
  if (!estaEmFuria(ficha) || !temSub14a(ficha, 'barbaro', 'guardiao', 3) || !acertos.length || situacaoUsou(atacante, 'protanc')) return;
  situacaoMarca(atacante, 'protanc');
  const marcado = MAPA.toks.get(acertos[0]);
  const nota = 'quem ele acertar, fora ' + nomeVisto(atacante) + ', resiste ao dano';
  pedeCondicoes([acertos[0]], [], 'Protetor Ancestral', { src: atacante.id, due: 1, n: 1, q: 'ini', anc: 'src', nt: nota });
  if (marcado) avisaNaMesa('👻 Protetor Ancestral: ' + esc(nomeVisto(marcado)) + ' tem desvantagem para atacar outros, e quem ele acertar resiste ao dano.');
}

/* Aura da Tempestade (Arauto da Tempestade, 3º): ao entrar em fúria e, depois, com ação bônus. O ambiente vem da escolha 'arauto'. */
const AMBIENTES_DA_TEMPESTADE = {
  deserto: { n: 'Deserto', t: 'As outras criaturas na aura sofrem dano de fogo. Alma: resistência a fogo.' },
  mar: { n: 'Mar', t: 'Uma criatura na aura faz DES ou sofre dano elétrico (metade se passar). Alma: resistência a elétrico.' },
  tundra: { n: 'Tundra', t: 'Você e os aliados na aura ganham PV temporários. Alma: resistência a frio.' }
};
if (window.ESC && window.ESC.G && !window.ESC.G.some(g => g.id === 'arauto'))
  window.ESC.G.push({
    id: 'arauto',
    n: 'Ambiente da Tempestade',
    cls: 'barbaro',
    sub: /(^|_)arauto$/,
    v: '*',
    qtd: [[3, 1]],
    dica: 'Define o efeito da Aura da Tempestade e da Alma da Tempestade. Dá para trocar ao subir de nível.',
    o: Object.entries(AMBIENTES_DA_TEMPESTADE).map(([k, a]) => [k, a.n, 3, a.t])
  });

/* Forma da Besta (Caminho da Besta, 3º): em fúria, as armas naturais aparecem na lista (bst: 1) e somem quando a fúria acaba.
   Chamada por desenhaFicha (40-ficha/020), junto com as Lâminas Psíquicas. */
function armasDaBesta(ficha) {
  if (!estaEmFuria(ficha) || !temSub14a(ficha, 'barbaro', 'besta', 3)) return [];
  const magica = nivelNaClasse(ficha, 'barbaro') >= 6 ? ' · mágica (Alma Bestial)' : '';
  const arma = (nome, dado, tipo, props, obs) => ({
    nome,
    dado,
    tipo,
    flag: '',
    attr: 'for',
    prof: true,
    bonus: 0,
    props,
    ativa: true,
    kg: 0,
    obs: obs + magica,
    bst: 1
  });
  return [
    arma('Mordida', '1d8', 'perfurante', [], 'Forma da Besta · 1×/turno, com menos da metade dos PV, recupera PV iguais à proficiência ao acertar'),
    arma('Garras', '1d6', 'cortante', ['leve'], 'Forma da Besta · 1×/turno, na ação Atacar, mais um ataque com garra'),
    arma('Cauda', '1d8', 'perfurante', ['alcance'], 'Forma da Besta · reação: +1d8 na CA quando alguém a até 3 m acerta você')
  ];
}
function sincronizaArmasDaBesta(ficha) {
  const devia = armasDaBesta(ficha);
  const tem = (ficha.armas || []).filter(arma => arma.bst);
  if (devia.length === tem.length && devia.every((arma, i) => tem[i].obs === arma.obs)) return;
  ficha.armas = [...(ficha.armas || []).filter(arma => !arma.bst), ...devia];
  salvaFicha(ficha);
}
/* Mordida: 1×/turno, ao acertar com menos da metade dos PV, cura a proficiência */
function mordidaDaBesta(ficha, atacante, arma) {
  if (!arma || !arma.bst || arma.nome !== 'Mordida' || situacaoUsou(atacante, 'mordida')) return;
  const contas = calcula(ficha);
  if ((+(ficha.pv || {}).atual || 0) >= contas.pv / 2) return;
  situacaoMarca(atacante, 'mordida');
  aplicaDanoDe(atacante.id, atacante.id, contas.pb, '', 'Mordida (Forma da Besta)', true);
}
/* Cauda: reação quando alguém a até 3 m acerta, soma 1d8 à CA contra esse ataque (reacoesDasSubclasses14A) */
function caudaDaBestaOpcao(ficha, contas, token, ataque) {
  const atacante = ataque && ataque.s && MAPA.toks.get(ataque.s);
  if (!estaEmFuria(ficha) || !temSub14a(ficha, 'barbaro', 'besta', 3) || !atacante || !token || ataque.t == null || ataque.n === 20) return null;
  if (metrosEntre(token, atacante) > 3.01) return null;
  const ca = ataque.ca ?? contas.ca;
  return {
    n: 'Cauda (Forma da Besta)',
    d: `rola 1d8 e soma à CA ${ca} contra ${ataque.t}`,
    fx: v => {
      const dado = sorteiaFace(8);
      return ataque.t < ca + dado ? { v: 0, tx: `CA ${ca + dado}: o ataque errou` } : { v, tx: `somou ${dado} à CA, mas não bastou` };
    },
    ac: 1
  };
}

/* Surto Selvagem (Caminho da Magia Selvagem, Tasha, 3º): ao entrar em fúria, rola 1d8. No 14º (Surto Controlado) rola dois e escolhe;
   dados iguais deixam escolher qualquer um. O efeito fica em f.surtoB; os de número 2, 3 e 8 se repetem com ação bônus. */
const SURTO_DO_BARBARO = [
  'Criaturas escolhidas a até 9 m fazem CON ou sofrem 1d12 necrótico; você ganha 1d12 PV temporários.',
  'Você se teletransporta até 9 m; de novo com ação bônus em cada turno, até a fúria acabar.',
  'Um espírito surge a 1,5 m de alguém a até 9 m e explode no fim do turno: quem estiver a 1,5 m dele faz DES ou sofre 1d6 de energia. Outro com ação bônus.',
  'A arma na sua mão causa dano de energia, fica leve e de arremesso (6/18 m) e volta à mão no fim do turno.',
  'Quem acertar você com um ataque sofre 1d6 de energia, até a fúria acabar.',
  'Você e os aliados a até 3 m ganham +1 na CA, até a fúria acabar.',
  'O chão a até 4,5 m de você vira terreno difícil para os inimigos, até a fúria acabar.',
  'Alguém a até 9 m faz CON ou sofre 1d6 radiante e fica cego até o começo do seu próximo turno. De novo com ação bônus.'
];
const SURTOS_QUE_REPETEM = [2, 3, 8];
function surtoDoBarbaro() {
  const ficha = fichaAberta();
  if (!temSub14a(ficha, 'barbaro', 'magiaselvagem', 3)) return;
  const primeiro = sorteiaFace(8);
  if (nivelNaClasse(ficha, 'barbaro') < 14) return aplicaSurtoDoBarbaro(primeiro);
  const segundo = sorteiaFace(8);
  const opcoes = primeiro === segundo ? [1, 2, 3, 4, 5, 6, 7, 8] : [primeiro, segundo];
  const botoes = opcoes.map(
    n =>
      `<button class="btn" style="text-align:left;width:100%" data-a="surtob" data-v="${n}"><b>${n}</b> · <small>${esc(SURTO_DO_BARBARO[n - 1])}</small></button>`
  );
  abreJanela(
    `<h3>🎲 Surto Controlado</h3><p class="mute">Dados: ${primeiro} e ${segundo}` +
      (primeiro === segundo ? ' (iguais: escolha qualquer efeito)' : '') +
      `.</p><div style="display:grid;gap:8px">${botoes.join('')}</div>`
  );
}
function aplicaSurtoDoBarbaro(numero) {
  fechaJanela();
  mudaFicha(f => (f.surtoB = numero));
  const ficha = fichaAberta();
  avisaNaMesa('🎲 Surto Selvagem (' + numero + '): ' + esc(SURTO_DO_BARBARO[numero - 1]));
  const eu = SESSAO && tokenDaFichaAberta();
  if (eu) efeitoDoSurtoDoBarbaro(numero, ficha, eu);
  else if (numero === 1) mudaFicha(f => ganhaPvTemporario(f, rolaExpressao('1d12').total, 'Surto Selvagem'));
}
function efeitoDoSurtoDoBarbaro(numero, ficha, eu) {
  const cd = cdDoAtributo(calcula(ficha), 'con');
  const alvos = marcadosNoMapa14a(eu).map(t => t.id);
  const salvaguarda = (at, expr, tipo, extra = {}) =>
    alvos.length
      ? pedeSalvaguarda({ alvos, at, cd, nome: 'Surto Selvagem', dano: { expr, tipo, metade: false }, src: eu.id, ...extra })
      : avisaNaMesa('🎲 Surto Selvagem: marque (🎯) os alvos e use "De novo" para pedir a salvaguarda.');
  if (numero === 1) {
    salvaguarda('con', '1d12', 'necrótico');
    aplicaDanoDe(eu.id, eu.id, rolaExpressao('1d12').total, 'temp', 'Surto Selvagem', true);
  }
  if (numero === 2) comecaTeleporte(eu, 9, 'Surto Selvagem');
  if (numero === 3) salvaguarda('des', '1d6', 'energia');
  if (numero === 5) pedeCondicoes([eu.id], [], 'Surto Selvagem (energia)', { src: eu.id, ret: '1d6', rtp: 'energia', nt: 'até a fúria acabar' });
  if (numero === 6)
    pedeCondicoes(
      aliadosPerto(3).map(t => t.id),
      [],
      'Surto Selvagem (+1 CA)',
      { src: eu.id, ca: 1, nt: 'até a fúria acabar' }
    );
  if (numero === 8) salvaguarda('con', '1d6', 'radiante', { cond: ['cego'], ef: { src: eu.id, n: 1, q: 'ini', anc: 'src' } });
}

/* ================= BRUXO ================= */

/* Armadura de Maldições (Lâmina Maldita, 10º): reação quando o amaldiçoado acerta; 1d6, com 4 ou mais o ataque erra.
   Vale com a Maldição da Lâmina ligada nos danos extras (o alvo é quem você amaldiçoou). */
function armaduraDeMaldicoesOpcao(ficha, ataque) {
  if (!ataque || ataque.t == null || !temSub14a(ficha, 'bruxo', 'laminamaldita', 10) || !(ficha.dmgX || {}).hexblade) return null;
  return {
    n: 'Armadura de Maldições',
    d: 'se quem atacou é o alvo da sua maldição: 1d6, com 4 ou mais o ataque erra',
    fx: v => {
      const dado = sorteiaFace(6);
      return dado >= 4 ? { v: 0, tx: 'd6 = ' + dado + ': o ataque errou' } : { v, tx: 'd6 = ' + dado + ': ainda acerta' };
    },
    ac: 1
  };
}

/* ================= FEITICEIRO ================= */

/* Favorecido pelos Deuses (Alma Favorecida, Xanathar, 1º): soma 2d4 a uma salvaguarda que falhou (salvaguardaOpcoes, 20-mesa/130)
   ou a um ataque que errou (dano extra 'favorecido' com hitD, oferecido no "errou por pouco") */
function favorecidoNaSalvaguarda(ficha, teste, ja) {
  const recurso = temSub14a(ficha, 'feiticeiro', 'almafavorecida', 1) && recursoComSobra(ficha, ['Favorecido pelos Deuses']);
  if (!recurso || recurso.resta < 1 || ja.has('Favorecido pelos Deuses') || teste.tot + 8 < teste.cd) return [];
  return [{ n: 'Favorecido pelos Deuses', d: 'soma 2d4 ao total ' + teste.tot + ' · 1×/descanso', res: recurso.id, soma: '2d4' }];
}

/* ================= LIGAÇÕES COM O RESTO DO SITE ================= */

/* depois de um ataque com arma que acertou (092-rolar-d20): Protetor Ancestral, Mordida da Besta, Tentáculo */
function acertoComArma14A(ficha, atacante, acertos, extra) {
  if (!ficha || !atacante || !acertos.length) return;
  protetorAncestralMarca(ficha, atacante, acertos);
  const arma = extra && extra.sitW;
  mordidaDaBesta(ficha, atacante, arma);
  if (arma && arma.tent) pedeCondicoes(acertos, [], 'Tentáculo das Profundezas', { src: atacante.id, vp: -3, n: 1, q: 'ini', anc: 'src' });
}

/* danos extras destas subclasses (entram em danosExtras, 10-nucleo/081) */
function danosDasSubclasses14A({ ficha }, add) {
  if (temSub14a(ficha, 'druida', 'esporos', 2))
    add({ id: 'simbiose', n: 'Simbiose', e: '1d6', w: W => W.corpo, q: 'enquanto a Simbiose durar · corpo a corpo · necrótico' });
  const favorecido = temSub14a(ficha, 'feiticeiro', 'almafavorecida', 1) && recursoPorNome(ficha, ['Favorecido pelos Deuses']);
  if (favorecido)
    add({
      id: 'favorecido',
      n: 'Favorecido pelos Deuses',
      e: '',
      hitD: '2d4',
      gastaAtk: favorecido.id,
      q: '+2d4 num ataque que errou · gasta ao rolar e desliga sozinho'
    });
}
if (typeof FONTES_DE_DANO_EXTRA !== 'undefined' && !FONTES_DE_DANO_EXTRA.includes(danosDasSubclasses14A))
  FONTES_DE_DANO_EXTRA.splice(Math.max(0, FONTES_DE_DANO_EXTRA.indexOf(danosCriados)), 0, danosDasSubclasses14A);
if (typeof SITUACAO_ERRO !== 'undefined') SITUACAO_ERRO.favorecido = 1; // "errou por pouco" oferece o 2d4

/* reações ao sofrer dano (reacaoFicha, 20-mesa/080) */
function reacoesDasSubclasses14A(ficha, contas, token, dano, tipo, ataque) {
  const opcoes = [];
  const cauda = caudaDaBestaOpcao(ficha, contas, token, ataque);
  if (cauda) opcoes.push(cauda);
  const armadura = armaduraDeMaldicoesOpcao(ficha, ataque);
  if (armadura) opcoes.push(armadura);
  const atacante = ataque && ataque.s && MAPA.toks.get(ataque.s);
  // Retaliação Instável (Magia Selvagem, 10º): em fúria, depois de sofrer dano, rola o Surto de novo
  if (estaEmFuria(ficha) && temSub14a(ficha, 'barbaro', 'magiaselvagem', 10))
    opcoes.push({ n: 'Retaliação Instável', d: 'sofre o dano e rola o Surto Selvagem de novo', fx: y => y, apos: () => surtoDoBarbaro() });
  // Tempestade Furiosa do Deserto (Arauto, 14º): quem acertou, na aura, faz DES ou sofre metade do nível de bárbaro em fogo
  const nivelBarbaro = nivelNaClasse(ficha, 'barbaro');
  const deserto = estaEmFuria(ficha) && temSub14a(ficha, 'barbaro', 'arauto', 14) && escolhaDe(ficha, 'arauto') === 'deserto';
  if (deserto && atacante && token && metrosEntre(token, atacante) <= 3.01) {
    const cd = cdDoAtributo(contas, 'con');
    const fogo = { expr: String(Math.floor(nivelBarbaro / 2)), tipo: 'fogo', metade: false };
    opcoes.push({
      n: 'Tempestade Furiosa',
      d: 'sofre o dano · ' + nomeVisto(atacante) + ' faz DES ou sofre ' + fogo.expr + ' de fogo',
      fx: y => y,
      apos: () => pedeSalvaguarda({ alvos: [atacante.id], at: 'des', cd, nome: 'Tempestade Furiosa', dano: fogo, src: token.id })
    });
  }
  // Fúria da Tempestade (feiticeiro da Tempestade, 14º): acertado corpo a corpo, o atacante sofre o nível em elétrico e faz FOR ou é empurrado
  const corpoACorpo = ataque && ataque.c !== false && atacante && token && metrosEntre(token, atacante) <= 3.01;
  if (corpoACorpo && temSub14a(ficha, 'feiticeiro', 'tempestade', 14)) {
    const nivel = nivelNaClasse(ficha, 'feiticeiro');
    const cd = cdDoAtributo(contas, 'car');
    opcoes.push({
      n: 'Fúria da Tempestade',
      d: 'sofre o dano · ' + nomeVisto(atacante) + ' sofre ' + nivel + ' elétrico e faz FOR ou é empurrado 6 m',
      fx: y => y,
      apos: () => {
        aplicaDanoDe(token.id, atacante.id, nivel, 'elétrico', 'Fúria da Tempestade');
        pedeSalvaguarda({ alvos: [atacante.id], at: 'for', cd, nome: 'Fúria da Tempestade (empurrão de 6 m)', cond: [], src: token.id });
      }
    });
  }
  return opcoes;
}

/* botões nos recursos (botoesExtrasDoRecurso, 40-ficha/192) */
function botoesDasSubclasses14A(ficha, recurso, desligado) {
  const botao = (acao, texto, titulo, extra = '') => `<button class="btn sm" data-a="${acao}"${extra} title="${titulo}">${texto}</button>`;
  const furia = recurso.id === 'furia' && estaEmFuria(ficha);
  if (furia && temSub14a(ficha, 'barbaro', 'arauto', 3)) return botao('auratemp', 'Aura da Tempestade', 'Ação bônus: ativa a aura de 3 m de novo');
  if (furia && temSub14a(ficha, 'barbaro', 'magiaselvagem', 3) && SURTOS_QUE_REPETEM.includes(+ficha.surtoB))
    return botao('surtobnovo', 'Surto: de novo', 'Ação bônus: repete o efeito do Surto Selvagem');
  if (recurso.n === 'Fúria Infecciosa') return botao('furiainfec', 'Usar', 'Depois de acertar com a arma natural: SAB ou 2d12 psíquico', desligado);
  if (recurso.n === 'Chamado da Caçada') return botao('chamadocaca', 'Usar', 'Ao entrar em fúria: aliados somam 1d6 ao dano', desligado);
  if (recurso.id === 'insp' && temSub14a(ficha, 'bardo', 'eloquencia', 3))
    return botao('palavrasperturb', 'Palavras Perturbadoras', 'Ação bônus: o alvo subtrai o dado da próxima salvaguarda', desligado);
  if (recurso.n === 'Espectro Amaldiçoado') return botao('espectro14', 'Erguer', 'Depois de matar um humanoide: o espectro obedece você', desligado);
  if (recurso.n === 'Tentáculo das Profundezas')
    return (
      botao('tentaculo', 'Invocar', 'Ação bônus: tentáculo e ataque de frio', desligado) +
      ((ficha.armas || []).some(arma => arma.tent) ? botao('tentaculo', 'Dispensar', 'Tira o tentáculo da lista de ataques', ' data-v="1"') : '')
    );
  if (recurso.n === 'Bênção da Forja') return botao('bencaoforja', 'Abençoar', '+1 na CA ou numa arma até o descanso longo', desligado);
  if (recurso.id === 'canal_c' && temSub14a(ficha, 'clerigo', 'sepultura', 2))
    return botao('caminhosepul', 'Caminho da Sepultura', 'O próximo ataque que acertar o alvo causa dano dobrado', desligado);
  if (recurso.n === 'Vínculo Encorajador') return botao('vinculoenc', 'Vincular', 'Ação: 1d4 em ataques, testes e salvaguardas por 10 minutos', desligado);
  if (recurso.id === 'forma' && temSub14a(ficha, 'druida', 'fogoselvagem', 2))
    return botao('fogoselv', 'Espírito do Fogo', 'Ação: invoca o espírito do fogo selvagem', desligado);
  if (recurso.id === 'forma' && temSub14a(ficha, 'druida', 'esporos', 2))
    return botao('simbiose', 'Simbiose', 'Ação: PV temporários e esporos mais fortes', desligado);
  if (recurso.n === 'Halo de Esporos') return botao('haloesporos', 'Halo', 'Reação: CON ou dano necrótico em quem chegou a até 3 m');
  if (recurso.id === 'pontos' && temSub14a(ficha, 'feiticeiro', 'sombras', 6))
    return botao('caomal', 'Cão do Mal Presságio', '3 pontos: o cão caça o alvo marcado');
  return '';
}

/* exported sincronizaArmasDaBesta, acertoComArma14A, reacoesDasSubclasses14A, botoesDasSubclasses14A, favorecidoNaSalvaguarda */
