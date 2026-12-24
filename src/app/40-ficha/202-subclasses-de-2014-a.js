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

/* faz a característica gastando a ação do tipo pedido ('ac', 'bo', 're') quando há token na mesa; fazer recebe o token (ou null) */
function comAcaoDaMesa(tipo, fazer) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return fazer(null);
  pedeAcao(tipo, gasto => {
    gastaAcao(gasto, eu);
    fazer(eu);
  });
}

/* põe uma criatura aliada no mapa ao lado do token (Espírito do Fogo Selvagem, Cão do Mal Presságio, Espectro Amaldiçoado).
   marca: nome do campo em dados que diz de quem ela é, para trocar a antiga em vez de criar outra. */
async function criaturaNoMapa(ficha, monstro, marca, cor, extras = {}) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu || !$('#mapa')) return avisaNaMesa('Abra a mesa e ponha o seu token no mapa para a criatura aparecer.');
  const x = eu.x + tamanhoDaCelula();
  const dados = { mon: monstro, hp: monstro.pv, max: monstro.pv, ca: monstro.ca, temp: 0, cond: [], pub: true, [marca]: eu.id, ts: Date.now(), ...extras };
  const velho = [...MAPA.toks.values()].find(t => t.dados && t.dados[marca] === eu.id && podeMexerNoToken(t));
  if (velho) return salvaDadosDoToken(velho, dados);
  const token = { dono: usuarioLogado.id, nome: monstro.nome + ' de ' + (ficha.nome || '?'), cor, img: arteDoMonstro(monstro), tam: 1, x, y: eu.y };
  return novoToken({ ...token, dados: { ...dados, and: andarDe(eu) || undefined } });
}

/* ficha de monstro mínima no formato de srdmon.js; o resto vem de campos */
function monstroSimples(campos) {
  const vazio = { ali: 'Neutro', caN: '', pvD: '', nd: '—', svP: [], skP: [], skE: [], vul: '', res: '', imu: '', imuC: '', bo: [], re: [], le: [], leN: 0 };
  return { ...vazio, tam: 'Médio', sent: '', idi: '', tr: [], ...campos };
}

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
function protetorAncestralReduz(alvo, origem, dano, cura) {
  const atacante = !cura && origem && alvo && MAPA.toks.get(origem);
  const marca = atacante && efeitosDoToken(atacante).find(e => e.n === 'Protetor Ancestral' && e.src && e.src !== alvo.id);
  if (!marca || !(dano > 1)) return dano;
  avisaNaMesa('👻 Protetor Ancestral: ' + esc(nomeVisto(alvo)) + ' resiste ao dano de ' + esc(nomeVisto(atacante)) + '.');
  return Math.floor(dano / 2);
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
const valorDaTempestade = nivel => (nivel >= 20 ? 6 : nivel >= 15 ? 5 : nivel >= 10 ? 4 : nivel >= 5 ? 3 : 2);

function auraDaTempestade(deGraca, ambienteEscolhido) {
  const ficha = fichaAberta();
  if (!temSub14a(ficha, 'barbaro', 'arauto', 3)) return;
  if (ambienteEscolhido) mudaFicha(f => (f.esc = { ...(f.esc || {}), arauto: [ambienteEscolhido] }));
  const ambiente = ambienteEscolhido || escolhaDe(ficha, 'arauto');
  if (!ambiente) return abreJanela(escolhaDoAmbienteHTML(deGraca));
  fechaJanela();
  const valor = valorDaTempestade(nivelNaClasse(ficha, 'barbaro'));
  if (!SESSAO || !tokenDaFichaAberta()) return mostraAviso('Aura da Tempestade (' + AMBIENTES_DA_TEMPESTADE[ambiente].n + '): ' + valor + ' · use na mesa.');
  if (deGraca) return efeitoDaAuraDaTempestade(ficha, tokenDaFichaAberta(), ambiente);
  comAcaoDaMesa('bo', eu => efeitoDaAuraDaTempestade(ficha, eu, ambiente));
}
function escolhaDoAmbienteHTML(deGraca) {
  const botoes = Object.entries(AMBIENTES_DA_TEMPESTADE).map(
    ([k, a]) =>
      `<button class="btn" style="text-align:left;width:100%" data-a="auratemp" data-v="${k}"${deGraca ? ' data-g="1"' : ''}>` +
      `<b>${a.n}</b><br><small class="mute">${esc(a.t)}</small></button>`
  );
  return (
    '<h3>⚡ Aura da Tempestade</h3><p class="mute">Escolha o ambiente (fica guardado na ficha).</p>' +
    `<div style="display:grid;gap:8px">${botoes.join('')}</div>`
  );
}
function efeitoDaAuraDaTempestade(ficha, eu, ambiente) {
  const contas = calcula(ficha);
  const nivel = nivelNaClasse(ficha, 'barbaro');
  const valor = valorDaTempestade(nivel);
  const cd = cdDoAtributo(contas, 'con');
  const naAura = [...MAPA.toks.values()].filter(t => t.id !== eu.id && estaDePe(t) && metrosEntre(eu, t) <= 3.01);
  if (ambiente === 'deserto') {
    naAura.forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'fogo', 'Aura da Tempestade'));
    return avisaNaMesa('🔥 Aura da Tempestade: ' + valor + ' de fogo em ' + (naAura.map(t => esc(nomeVisto(t))).join(', ') || 'ninguém') + '.');
  }
  if (ambiente === 'tundra') {
    const aliados = aliadosPerto(3);
    aliados.forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'temp', 'Aura da Tempestade', true));
    avisaNaMesa('❄ Aura da Tempestade: ' + valor + ' PV temporários para ' + aliados.map(t => esc(nomeVisto(t))).join(', ') + '.');
    const preso = marcadosNoMapa14a(eu).filter(t => opostos(t, eu) && metrosEntre(eu, t) <= 3.01)[0];
    if (nivel >= 14 && preso)
      // Tempestade Furiosa (14º): FOR ou deslocamento 0 até o começo do próximo turno do bárbaro
      pedeSalvaguarda({
        alvos: [preso.id],
        at: 'for',
        cd,
        nome: 'Tempestade Furiosa',
        cond: [],
        ef: { src: eu.id, vel0: 1, n: 1, q: 'ini', anc: 'src' },
        src: eu.id
      });
    return;
  }
  const alvo = marcadosNoMapa14a(eu).filter(t => metrosEntre(eu, t) <= 3.01);
  if (alvo.length !== 1) return avisaNaMesa('⚡ Aura da Tempestade (Mar): marque (🎯) uma criatura a até 3 m e use de novo.');
  const dado = (recursoPorNome(ficha, ['Aura do Mar']) || {}).roll || '1d6';
  pedeSalvaguarda({ alvos: [alvo[0].id], at: 'des', cd, nome: 'Aura da Tempestade', dano: { expr: dado, tipo: 'elétrico', metade: true }, src: eu.id });
}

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
/* Fúria Infecciosa (Besta, 10º): depois de acertar com a arma natural, o alvo marcado faz SAB ou sofre 2d12 psíquico */
function furiaInfecciosa() {
  const ficha = fichaAberta();
  const recurso = recursoComSobra(ficha, ['Fúria Infecciosa']);
  if (!recurso || recurso.resta < 1) return mostraAviso('Fúria Infecciosa: sem usos (voltam no descanso longo).');
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && marcadosNoMapa14a(eu)[0];
  if (!alvo) return mostraAviso('Fúria Infecciosa: marque (🎯) quem você acabou de acertar com a arma natural.');
  gastaRecurso(recurso.id);
  const cd = cdDoAtributo(calcula(ficha), 'con');
  pedeSalvaguarda({ alvos: [alvo.id], at: 'sab', cd, nome: 'Fúria Infecciosa', dano: { expr: '2d12', tipo: 'psíquico', metade: false }, src: eu.id });
  avisaNaMesa('🐺 Fúria Infecciosa: se falhar, em vez do dano o bárbaro pode mandar ' + esc(nomeVisto(alvo)) + ' atacar outra criatura com a reação.');
}
/* Chamado da Caçada (Besta, 14º): ao entrar em fúria, até CON aliados a até 9 m ganham 1d6 no dano de um acerto por turno;
   você ganha 5 PV temporários por aliado */
function chamadoDaCacada() {
  const ficha = fichaAberta();
  const recurso = recursoComSobra(ficha, ['Chamado da Caçada']);
  if (!recurso || recurso.resta < 1) return mostraAviso('Chamado da Caçada: sem usos (voltam no descanso longo).');
  const eu = SESSAO && tokenDaFichaAberta();
  const limite = Math.max(1, calcula(ficha).m.con);
  const aliados = eu
    ? aliadosPerto(9)
        .filter(t => t.id !== eu.id)
        .slice(0, limite)
    : [];
  gastaRecurso(recurso.id);
  const temporarios = 5 * Math.max(1, aliados.length);
  mudaFicha(f => ganhaPvTemporario(f, temporarios, 'Chamado da Caçada'));
  if (aliados.length)
    pedeCondicoes(
      aliados.map(t => t.id),
      [],
      'Chamado da Caçada',
      { src: eu.id, nt: '+1d6 no dano de um acerto por turno, enquanto a fúria durar' }
    );
  avisaNaMesa(
    '🐺 Chamado da Caçada: +' +
      temporarios +
      ' PV temporários; ' +
      (aliados.map(t => esc(nomeVisto(t))).join(', ') || 'nenhum aliado') +
      ' soma 1d6 ao dano 1×/turno.'
  );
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
function surtoDoBarbaroDeNovo() {
  const ficha = fichaAberta();
  if (!ficha || !SURTOS_QUE_REPETEM.includes(+ficha.surtoB)) return;
  if (!SESSAO || !tokenDaFichaAberta()) return mostraAviso('Surto Selvagem: use na mesa, com o seu token no mapa.');
  comAcaoDaMesa('bo', eu => efeitoDoSurtoDoBarbaro(+ficha.surtoB, ficha, eu));
}

/* ao entrar em fúria (aoEntrarEmFuria, 40-ficha/190): Aura da Tempestade, Surto Selvagem e o aviso da Forma da Besta */
function aoEntrarEmFuria14A() {
  const ficha = fichaAberta();
  if (temSub14a(ficha, 'barbaro', 'arauto', 3)) auraDaTempestade(true);
  if (temSub14a(ficha, 'barbaro', 'magiaselvagem', 3)) surtoDoBarbaro();
  if (temSub14a(ficha, 'barbaro', 'besta', 3)) {
    sincronizaArmasDaBesta(ficha);
    mostraAviso('Forma da Besta: Mordida, Garras e Cauda estão na lista de ataques enquanto a fúria durar.');
  }
}

/* ================= BARDO ================= */

/* Palavras Perturbadoras (Colégio da Eloquência, Tasha, 3º): ação bônus e uma Inspiração; o alvo marcado a até 18 m subtrai o dado
   da próxima salvaguarda antes do começo do seu próximo turno (efeito ds no token) */
function palavrasPerturbadoras() {
  const ficha = fichaAberta();
  const inspiracao = ficha && recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'insp');
  if (!inspiracao || (+(ficha.res || {}).insp || 0) >= inspiracao.max) return mostraAviso('Sem Inspiração de Bardo.');
  const dado = '1' + String(inspiracao.roll || '1d6').replace(/^1/, '');
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return mostraAviso('Palavras Perturbadoras: use na mesa, com o alvo marcado (🎯).');
  const alvo = marcadosNoMapa14a(eu)[0];
  if (!alvo || metrosEntre(eu, alvo) > 18.01) return mostraAviso('Palavras Perturbadoras: marque (🎯) alguém a até 18 m.');
  comAcaoDaMesa('bo', () => {
    gastaRecurso('insp');
    pedeCondicoes([alvo.id], [], 'Palavras Perturbadoras', { src: eu.id, ds: '-' + dado, n: 1, q: 'ini', anc: 'src' });
    avisaNaMesa('🗣 Palavras Perturbadoras: ' + esc(nomeVisto(alvo)) + ' subtrai ' + dado + ' da próxima salvaguarda.');
  });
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

/* Espectro Amaldiçoado (Lâmina Maldita, 6º): depois de matar um humanoide, o espectro aparece ao seu lado e obedece até o próximo
   descanso longo; ganha metade do nível de bruxo em PV temporários e soma CAR aos ataques */
function espectroAmaldicoado() {
  const ficha = fichaAberta();
  const recurso = recursoComSobra(ficha, ['Espectro Amaldiçoado']);
  if (!recurso || recurso.resta < 1) return mostraAviso('Espectro Amaldiçoado: já usado (volta no descanso longo).');
  if (!SESSAO || !tokenDaFichaAberta()) return mostraAviso('Espectro Amaldiçoado: use na mesa, com o seu token no mapa.');
  const contas = calcula(ficha);
  const monstro = monstroSimples({
    id: 'espectro14',
    nome: 'Espectro',
    tipoM: 'Morto-vivo',
    ca: 12,
    pv: 22,
    desl: '0 m, Voo 15 m (pairar)',
    at: { for: 1, des: 14, con: 11, int: 10, sab: 10, car: 11 },
    res: 'ácido, frio, fogo, elétrico, trovejante; concussão, cortante e perfurante não mágicos',
    imu: 'necrótico, veneno',
    imuC: 'Enfeitiçado, Exausto, Agarrado, Paralisado, Petrificado, Envenenado, Caído, Impedido, Inconsciente',
    sent: 'Visão no escuro 18 m',
    tr: [
      { n: 'Movimento Incorpóreo', t: 'Atravessa criaturas e objetos como terreno difícil; sofre 1d10 de energia se terminar o turno dentro de um.' },
      { n: 'Obediente', t: 'Obedece a quem o ergueu até o fim do próximo descanso longo dele.' }
    ],
    ac: [
      {
        n: 'Dreno de Vida',
        atk: 4 + Math.max(0, contas.m.car),
        a: 'mag',
        al: 'alcance 1,5 m',
        dano: '3d6',
        td: 'Necrótico',
        t: 'CON CD 10 ou o PV máximo cai no valor do dano.'
      }
    ],
    r: 'Espectro Amaldiçoado de ' + (ficha.nome || 'bruxo')
  });
  gastaRecurso(recurso.id);
  const temporarios = Math.floor(nivelNaClasse(ficha, 'bruxo') / 2);
  criaturaNoMapa(ficha, monstro, 'espDe', '#5b6b8f', { temp: temporarios });
  avisaNaMesa('👻 Espectro Amaldiçoado: o espírito se ergue com ' + temporarios + ' PV temporários e obedece até o próximo descanso longo.');
}

/* Tentáculo das Profundezas (Patrono Insondável, Tasha, 1º): ação bônus; vira uma arma da ficha (tent: 1) por 1 minuto.
   Ao acertar, o alvo perde 3 m de deslocamento até o começo do seu próximo turno (acertoComArma14A). */
const dadoDoTentaculo = ficha => (nivelNaClasse(ficha, 'bruxo') >= 10 ? '2d8' : '1d8');
function tentaculoDasProfundezas(dispensa) {
  const ficha = fichaAberta();
  if (dispensa) return mudaFicha(f => (f.armas = (f.armas || []).filter(arma => !arma.tent)));
  const recurso = recursoComSobra(ficha, ['Tentáculo das Profundezas']);
  if (!recurso || recurso.resta < 1) return mostraAviso('Tentáculo das Profundezas: sem usos (voltam no descanso longo).');
  comAcaoDaMesa('bo', () => {
    gastaRecurso(recurso.id);
    mudaFicha(f => {
      f.armas = (f.armas || []).filter(arma => !arma.tent);
      f.armas.push({
        nome: 'Tentáculo das Profundezas',
        dado: dadoDoTentaculo(f),
        tipo: 'frio',
        flag: 'r',
        props: [],
        prof: true,
        bonus: 0,
        attr: 'car',
        kg: 0,
        obs:
          'ataque mágico contra alguém a até 3 m do tentáculo (a até 18 m de você) · ação bônus para mover 9 m e atacar de novo · ' +
          '1 minuto · o alvo perde 3 m de deslocamento',
        ativa: true,
        tent: 1
      });
    });
    mostraAviso('Tentáculo das Profundezas: entrou na lista de ataques. Ataque agora (faz parte da mesma ação bônus).');
  });
}

/* ================= CLÉRIGO ================= */

/* Bênção da Forja (Domínio da Forja, Xanathar, 1º): +1 na CA (entra em f.caX) ou no ataque e no dano de uma arma (w.bonus),
   até o próximo descanso longo (descansoLongo14A desfaz) */
function bencaoDaForja(escolha) {
  const ficha = fichaAberta();
  const recurso = recursoComSobra(ficha, ['Bênção da Forja']);
  if (!recurso || recurso.resta < 1) return mostraAviso('Bênção da Forja: já usada (volta no descanso longo).');
  if (escolha == null) {
    const armas = (ficha.armas || []).map((arma, i) => [i, arma]).filter(([, arma]) => !arma.bst && !arma.tent && !arma.psi && !arma.estrela);
    const botoes = [`<button class="btn" data-a="bencaoforja" data-v="ca">🛡 Armadura: +1 na CA</button>`].concat(
      armas.map(([i, arma]) => `<button class="btn" data-a="bencaoforja" data-v="${i}">⚔ ${esc(arma.nome)}: +1 no ataque e no dano</button>`)
    );
    return abreJanela(
      '<h3>Bênção da Forja</h3><p class="mute">Até o próximo descanso longo. Para o item de outra pessoa, ela anota na ficha dela.</p>' +
        `<div style="display:grid;gap:8px">${botoes.join('')}</div>`
    );
  }
  fechaJanela();
  gastaRecurso(recurso.id);
  mudaFicha(f => {
    if (escolha === 'ca') f.caX = [...(f.caX || []), { n: 'Bênção da Forja', v: 1, on: true, bforja: 1 }];
    const arma = escolha !== 'ca' && (f.armas || [])[+escolha];
    if (arma) {
      arma.bonus = (+arma.bonus || 0) + 1;
      arma.bforja = 1;
    }
  });
  mostraAviso('Bênção da Forja: +1 até o próximo descanso longo.');
}
function desfazBencaoDaForja(ficha) {
  ficha.caX = (ficha.caX || []).filter(x => !x.bforja);
  (ficha.armas || []).forEach(arma => {
    if (!arma.bforja) return;
    arma.bonus = (+arma.bonus || 0) - 1;
    delete arma.bforja;
  });
}

/* Caminho da Sepultura (Domínio da Sepultura, Canalizar Divindade, 2º): ação; o alvo marcado a até 9 m fica vulnerável ao dano do
   próximo ataque que o acertar (efeito uma: sai quando é atacado), até o fim do seu próximo turno */
function caminhoDaSepultura() {
  const ficha = fichaAberta();
  const canal = ficha && recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'canal_c');
  if (!canal || (+(ficha.res || {}).canal_c || 0) >= canal.max) return mostraAviso('Sem usos de Canalizar Divindade.');
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && marcadosNoMapa14a(eu)[0];
  if (!alvo || metrosEntre(eu, alvo) > 9.01) return mostraAviso('Caminho da Sepultura: na mesa, marque (🎯) alguém a até 9 m.');
  comAcaoDaMesa('ac', () => {
    gastaRecurso('canal_c');
    const molde = { src: eu.id, vul: TIPOS_DE_DANO.join(', '), uma: 1, n: 1, q: 'fim', anc: 'src', nt: 'o próximo ataque que o acertar causa dano dobrado' };
    pedeCondicoes([alvo.id], [], 'Caminho da Sepultura', molde);
    avisaNaMesa('💀 Caminho da Sepultura: o próximo ataque que acertar ' + esc(nomeVisto(alvo)) + ' causa dano dobrado.');
  });
}

/* Círculo da Mortalidade (Sepultura, 1º): a cura de magia em quem está com 0 PV dá o máximo nos dados.
   Chamada por danoAplica (mod/mesa/130) com a cura já rolada; refaz a expressão da magia no círculo dela e usa o máximo
   (com espaço maior que o da magia, os dados a mais ficam de fora). maximoDaExpressao vem de 40-ficha/080. */
function circuloDaMortalidade(alvo, origem, valor, de) {
  const fonte = origem && MAPA.toks.get(origem);
  const ficha = fonte && infoDoToken(fonte).f;
  if (!ficha || !temSub14a(ficha, 'clerigo', 'sepultura', 1) || (+(infoDoToken(alvo).pv || [1])[0] || 0) > 0) return valor;
  const magia = (ficha.magias || []).find(m => m.nome.toLowerCase() === String(de || '').toLowerCase());
  const doLivro = magia && magiaDoCatalogo(ficha, magia.nome);
  if (!doLivro || doLivro.kind !== 'CURA') return valor;
  const contas = calcula(ficha);
  const maximo = maximoDaExpressao(danoDaMagia(magia, doLivro, contas, contaDaMagia(ficha, contas, magia), +magia.nv));
  if (!(maximo > valor)) return valor;
  avisaNaMesa('💀 Círculo da Mortalidade: a cura em ' + esc(nomeVisto(alvo)) + ' (0 PV) usa o máximo dos dados: ' + maximo + '.');
  return maximo;
}

/* Vínculo Encorajador (Domínio da Paz, Tasha, 1º): ação; até PB criaturas (as marcadas ou, sem marca, os aliados a até 9 m) somam
   1d4 nos ataques, testes e salvaguardas por 10 minutos (o 1×/turno e os 9 m entre elas ficam com quem joga) */
function vinculoEncorajador() {
  const ficha = fichaAberta();
  const recurso = recursoComSobra(ficha, ['Vínculo Encorajador']);
  if (!recurso || recurso.resta < 1) return mostraAviso('Vínculo Encorajador: sem usos (voltam no descanso longo).');
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return mostraAviso('Vínculo Encorajador: use na mesa, com o seu token no mapa.');
  const limite = calcula(ficha).pb;
  const marcados = marcadosNoMapa14a(null).filter(t => !opostos(t, eu) && metrosEntre(eu, t) <= 9.01);
  const grupo = (marcados.length ? marcados : aliadosPerto(9)).slice(0, limite);
  comAcaoDaMesa('ac', () => {
    gastaRecurso(recurso.id);
    const molde = { src: eu.id, da: '1d4', ds: '1d4', dk: '1d4', n: 100, q: 'fim', anc: 'src', nt: '1×/turno, a até 9 m de outro do vínculo' };
    pedeCondicoes(
      grupo.map(t => t.id),
      [],
      'Vínculo Encorajador',
      molde
    );
    avisaNaMesa('🕊 Vínculo Encorajador: ' + grupo.map(t => esc(nomeVisto(t))).join(', ') + ' somam 1d4 por 10 minutos.');
  });
}

/* ================= DRUIDA ================= */

/* Espírito do Fogo Selvagem (Círculo do Fogo Selvagem, Tasha, 2º): ação e uma Forma Selvagem. O espírito aparece ao seu lado
   (arraste para até 9 m) por 1 hora; as criaturas marcadas, a até 3 m dele, fazem DES ou sofrem 2d6 de fogo. */
function espiritoDoFogoSelvagem() {
  const ficha = fichaAberta();
  const forma = ficha && recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'forma');
  if (!forma || (+(ficha.res || {}).forma || 0) >= forma.max) return mostraAviso('Sem usos de Forma Selvagem.');
  if (!SESSAO || !tokenDaFichaAberta()) return mostraAviso('Espírito do Fogo Selvagem: use na mesa, com o seu token no mapa.');
  const contas = calcula(ficha);
  const nivel = nivelNaClasse(ficha, 'druida');
  const ataque = contas.pb + contas.m.sab;
  const monstro = monstroSimples({
    id: 'fogoselvagem',
    nome: 'Espírito do Fogo Selvagem',
    tipoM: 'Elemental',
    ca: 13,
    pv: 5 + 5 * nivel,
    desl: '9 m, Voo 9 m (pairar)',
    at: { for: 10, des: 14, con: 14, int: 13, sab: 15, car: 11 },
    imu: 'fogo',
    imuC: 'Enfeitiçado, Amedrontado, Agarrado, Caído, Impedido',
    sent: 'Visão no escuro 18 m',
    tr: [{ n: 'Vínculo', t: 'Age logo depois de você e só se esquiva, a não ser que você gaste a ação bônus para comandá-lo.' }],
    ac: [
      { n: 'Semente de Chama', atk: ataque, a: 'mag', al: 'distância 18 m', dano: '1d6+' + contas.pb, td: 'Fogo', t: '' },
      {
        n: 'Teletransporte Ígneo',
        atk: '',
        sv: 'des',
        cd: cdDoAtributo(contas, 'sab'),
        dano: '1d6+' + contas.pb,
        td: 'Fogo',
        t: 'Vai até 4,5 m com quem quiser a 1,5 m; quem ficou a 1,5 m da saída faz DES.'
      }
    ],
    r: 'Espírito do Fogo Selvagem de ' + (ficha.nome || 'druida') + ' (' + nivel + 'º nível)'
  });
  comAcaoDaMesa('ac', eu => {
    mudaFicha(f => (f.res = { ...(f.res || {}), forma: (+(f.res || {}).forma || 0) + 1 }));
    criaturaNoMapa(ficha, monstro, 'fogoDe', '#c2541b');
    const alvos = marcadosNoMapa14a(eu).map(t => t.id);
    const cd = cdDoAtributo(contas, 'sab');
    if (alvos.length)
      pedeSalvaguarda({ alvos, at: 'des', cd, nome: 'Espírito do Fogo Selvagem', dano: { expr: '2d6', tipo: 'fogo', metade: false }, src: eu.id });
    else avisaNaMesa('🔥 Espírito do Fogo Selvagem: quem estiver a até 3 m dele faz DES CD ' + cd + ' ou sofre 2d6 de fogo (marque e peça a salvaguarda).');
  });
}

/* Halo de Esporos (Círculo dos Esporos, Tasha, 2º): reação; o alvo marcado a até 3 m faz CON ou sofre o dado necrótico
   (dois dados na Simbiose) */
function haloDeEsporos() {
  const ficha = fichaAberta();
  const halo = recursoPorNome(ficha, ['Halo de Esporos']);
  if (!halo) return;
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && marcadosNoMapa14a(eu)[0];
  if (!alvo || metrosEntre(eu, alvo) > 3.01) return mostraAviso('Halo de Esporos: na mesa, marque (🎯) quem entrou ou começou o turno a até 3 m.');
  const dado = (ficha.dmgX || {}).simbiose ? halo.roll + '+' + halo.roll : halo.roll;
  const cd = cdDoAtributo(calcula(ficha), 'sab');
  comAcaoDaMesa('re', () =>
    pedeSalvaguarda({ alvos: [alvo.id], at: 'con', cd, nome: 'Halo de Esporos', dano: { expr: dado, tipo: 'necrótico', metade: false }, src: eu.id })
  );
}
/* Simbiose (Esporos, 2º): ação e uma Forma Selvagem; 4 PV temporários por nível de druida e liga o dano extra 'simbiose'
   (1d6 necrótico nos acertos corpo a corpo) por 10 minutos */
function simbiose() {
  const ficha = fichaAberta();
  const forma = ficha && recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'forma');
  if (!forma || (+(ficha.res || {}).forma || 0) >= forma.max) return mostraAviso('Sem usos de Forma Selvagem.');
  comAcaoDaMesa('ac', () => {
    const temporarios = 4 * nivelNaClasse(ficha, 'druida');
    mudaFicha(f => {
      f.res = { ...(f.res || {}), forma: (+(f.res || {}).forma || 0) + 1 };
      f.dmgX = { ...(f.dmgX || {}), simbiose: true };
      ganhaPvTemporario(f, temporarios, 'Simbiose');
    });
    avisaNaMesa('🍄 Simbiose: +' + temporarios + ' PV temporários; Halo com dois dados e +1d6 necrótico corpo a corpo por 10 minutos.');
  });
}

/* ================= FEITICEIRO ================= */

/* Favorecido pelos Deuses (Alma Favorecida, Xanathar, 1º): soma 2d4 a uma salvaguarda que falhou (salvaguardaOpcoes, 20-mesa/130)
   ou a um ataque que errou (dano extra 'favorecido' com hitD, oferecido no "errou por pouco") */
function favorecidoNaSalvaguarda(ficha, teste, ja) {
  const recurso = temSub14a(ficha, 'feiticeiro', 'almafavorecida', 1) && recursoComSobra(ficha, ['Favorecido pelos Deuses']);
  if (!recurso || recurso.resta < 1 || ja.has('Favorecido pelos Deuses') || teste.tot + 8 < teste.cd) return [];
  return [{ n: 'Favorecido pelos Deuses', d: 'soma 2d4 ao total ' + teste.tot + ' · 1×/descanso', res: recurso.id, soma: '2d4' }];
}

/* Força do Túmulo (Adepto das Sombras, Xanathar, 1º): ao cair a 0 PV, CAR CD 5 + dano para ficar com 1 PV (não vale em crítico;
   dano radiante fica com quem joga). Chamada por danoNosPv (mod/mesa/131) depois das outras quedas seguras. */
function forcaDoTumulo(ficha, contas, dano, critico) {
  const recurso = temSub14a(ficha, 'feiticeiro', 'sombras', 1) && recursoComSobra(ficha, ['Força do Túmulo']);
  if (!recurso || recurso.resta < 1 || critico) return null;
  const cd = 5 + dano;
  const dado = sorteiaFace(20);
  const total = dado + contas.sv.car;
  const passou = total >= cd;
  if (passou) ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
  const conta = 'Força do Túmulo: CAR d20[' + dado + '] ' + comSinal(contas.sv.car) + ' = ' + total + ' contra CD ' + cd;
  return { hp: passou ? 1 : 0, tx: conta + (passou ? ', ficou com 1 PV (não vale contra dano radiante)' : ', não resistiu') };
}

/* Cão do Mal Presságio (Adepto das Sombras, 6º): ação bônus e 3 pontos de feitiçaria. O cão aparece ao seu lado (arraste para
   perto do alvo) e caça o alvo marcado por 5 minutos; perto dele, o alvo tem desvantagem nas salvaguardas contra as suas magias. */
function caoDoMalPressagio() {
  const ficha = fichaAberta();
  const pontos = ficha && recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === 'pontos');
  if (!pontos || pontos.max - (+(ficha.res || {}).pontos || 0) < 3) return mostraAviso('Cão do Mal Presságio: precisa de 3 pontos de feitiçaria.');
  const eu = SESSAO && tokenDaFichaAberta();
  const alvo = eu && marcadosNoMapa14a(eu)[0];
  if (!alvo) return mostraAviso('Cão do Mal Presságio: na mesa, marque (🎯) o alvo a até 36 m.');
  const monstro = monstroSimples({
    id: 'caomalpressagio',
    nome: 'Cão do Mal Presságio',
    tipoM: 'Monstruosidade',
    ca: 14,
    pv: 37,
    desl: '15 m',
    at: { for: 17, des: 15, con: 15, int: 3, sab: 12, car: 7 },
    sent: 'Visão no escuro 18 m',
    tr: [
      { n: 'Caçador', t: 'Só se move em direção a ' + nomeVisto(alvo) + ' e só ataca esse alvo; sabe onde ele está.' },
      { n: 'Sombrio', t: 'Atravessa criaturas e objetos como terreno difícil (5 de energia se terminar o turno dentro de um).' }
    ],
    ac: [{ n: 'Mordida', atk: 5, a: 'mag', al: 'alcance 1,5 m', dano: '2d6+3', td: 'Perfurante', t: 'FOR CD 13 ou cai.' }],
    r: 'Cão do Mal Presságio de ' + (ficha.nome || 'feiticeiro')
  });
  comAcaoDaMesa('bo', () => {
    mudaFicha(f => (f.res = { ...(f.res || {}), pontos: (+(f.res || {}).pontos || 0) + 3 }));
    criaturaNoMapa(ficha, monstro, 'caoDe', '#2d2d44', { temp: Math.floor(nivelNaClasse(ficha, 'feiticeiro') / 2) });
    const nota = 'a 1,5 m do cão, desvantagem nas salvaguardas contra as magias de ' + (ficha.nome || 'quem o caça');
    pedeCondicoes([alvo.id], [], 'Cão do Mal Presságio', { src: eu.id, n: 50, q: 'fim', anc: 'src', nt: nota });
    avisaNaMesa('🐺 Cão do Mal Presságio caça ' + esc(nomeVisto(alvo)) + ' por 5 minutos. Arraste o cão para até 9 m do alvo.');
  });
}

/* depois de conjurar uma magia com espaço (pagaMagia, mod/ficha/161):
   - Voz da Autoridade (clérigo da Ordem, Tasha, 1º): o aliado alvo pode atacar com a reação;
   - Magia Tempestuosa (feiticeiro da Tempestade, Xanathar, 1º): ação bônus para voar 3 m sem provocar ataques de oportunidade;
   - Coração da Tempestade (6º): magia elétrica ou trovejante: as criaturas marcadas a até 3 m sofrem metade do nível de feiticeiro. */
function aoConjurar14A(ficha, magia, circulo) {
  if (!ficha || !(+circulo >= 1)) return;
  if (temSub14a(ficha, 'clerigo', 'ordem', 1))
    avisaNaMesa('⚖ Voz da Autoridade: se a magia teve um aliado como alvo, ele pode usar a reação para atacar com arma quem você escolher.');
  if (!temSub14a(ficha, 'feiticeiro', 'tempestade', 1)) return;
  avisaNaMesa('🌀 Magia Tempestuosa: ação bônus para voar até 3 m sem provocar ataques de oportunidade.');
  const doLivro = magia && magiaDoCatalogo(ficha, magia.nome);
  const tipos = tiposDe((doLivro && doLivro.tipo) || '');
  const tipo = tipos.find(t => t === 'elétrico' || t === 'trovejante');
  const eu = SESSAO && tokenDaFichaAberta();
  if (!tipo || !eu || nivelNaClasse(ficha, 'feiticeiro') < 6) return;
  const dano = Math.floor(nivelNaClasse(ficha, 'feiticeiro') / 2);
  const perto = marcadosNoMapa14a(eu).filter(t => metrosEntre(eu, t) <= 3.01);
  perto.forEach(t => aplicaDanoDe(eu.id, t.id, dano, tipo, 'Coração da Tempestade'));
  if (perto.length) avisaNaMesa('⚡ Coração da Tempestade: ' + dano + ' de ' + tipo + ' em ' + perto.map(t => esc(nomeVisto(t))).join(', ') + '.');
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

/* dano que chega num token (danoAplica, mod/mesa/130): Protetor Ancestral e Círculo da Mortalidade */
function ajustaDano14A(alvo, origem, valor, cura, de) {
  return cura ? circuloDaMortalidade(alvo, origem, valor, de) : protetorAncestralReduz(alvo, origem, valor, cura);
}

/* descanso longo (act.longo, mod/ficha/900): a Bênção da Forja acaba */
function descansoLongo14A() {
  const ficha = fichaAberta();
  if (!ficha || !((ficha.caX || []).some(x => x.bforja) || (ficha.armas || []).some(arma => arma.bforja))) return;
  mudaFicha(desfazBencaoDaForja);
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

Object.assign(act, {
  auratemp(b) {
    auraDaTempestade(b.dataset.g === '1', b.dataset.v);
  },
  surtob(b) {
    aplicaSurtoDoBarbaro(+b.dataset.v);
  },
  surtobnovo() {
    surtoDoBarbaroDeNovo();
  },
  furiainfec() {
    furiaInfecciosa();
  },
  chamadocaca() {
    chamadoDaCacada();
  },
  palavrasperturb() {
    palavrasPerturbadoras();
  },
  espectro14() {
    espectroAmaldicoado();
  },
  tentaculo(b) {
    tentaculoDasProfundezas(b.dataset.v === '1');
  },
  bencaoforja(b) {
    bencaoDaForja(b.dataset.v);
  },
  caminhosepul() {
    caminhoDaSepultura();
  },
  vinculoenc() {
    vinculoEncorajador();
  },
  fogoselv() {
    espiritoDoFogoSelvagem();
  },
  simbiose() {
    simbiose();
  },
  haloesporos() {
    haloDeEsporos();
  },
  caomal() {
    caoDoMalPressagio();
  }
});

/* exported aoEntrarEmFuria14A, sincronizaArmasDaBesta, acertoComArma14A, reacoesDasSubclasses14A, ajustaDano14A, descansoLongo14A, botoesDasSubclasses14A, favorecidoNaSalvaguarda, forcaDoTumulo, aoConjurar14A */
