/* ---------- Livros extras (bloco K da frente automacao-dnd) ----------
   Costa da Espada (scag), Ravenloft (vrgr), Novos Arquétipos (na) e as espécies de Volo e Mordenkainen.
   - ACOES_DOS_LIVROS: o que se usa com um botão. O botão aparece ao lado do recurso que gasta (botoesDosLivrosExtras, chamada por
     botoesDaSubclasseNoRecurso, 198) ou, se não gasta nada, no cartão "Ações da subclasse e da espécie" (acoesDosLivrosHTML, chamada
     ao lado de recursosHTML, 020). Toque no botão: act.livroacao → usaAcaoDoLivro.
   - o resto são funções chamadas de um ponto só cada; o comentário de cada uma diz de onde.
   temSubclasse e recursoPorNome vêm de 40-ficha/192. */

/* subclasse pela chave inteira (scag_, vrgr_, na_; a cópia de 2014 vem como scag14_): não confunde com a de outro livro */
const chaveComLivro = (ficha, classe) => String(((ficha.classes || []).find(x => x.c === classe) || {}).sk || '').replace(/^([a-z]+)14_/, '$1_');
/* em 2024, a subclasse de nível 1 ou 2 começa no 3º */
const ehDoLivro = (ficha, classe, chave, nivel) =>
  chaveComLivro(ficha, classe) === chave && nivelNaClasse(ficha, classe) >= (ficha.sis === '2014' ? nivel : Math.max(3, nivel));
const ehDaEspecie = (ficha, ...especies) => especies.includes(ficha.especie);

/* quem um botão atinge: os marcados (🎯) no alcance; sem marcação, todos do lado certo no alcance */
const tokensMarcados = () => [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
function inimigosDoBotao(eu, metros) {
  const noAlcance = token => token.id !== eu.id && estaDePe(token) && metrosEntre(eu, token) <= metros + 0.1;
  const marcados = tokensMarcados().filter(noAlcance);
  return marcados.length ? marcados : [...MAPA.toks.values()].filter(token => noAlcance(token) && opostos(token, eu));
}
function aliadosDoBotao(eu, metros) {
  const marcados = tokensMarcados().filter(token => !opostos(token, eu) && metrosEntre(eu, token) <= metros + 0.1);
  return marcados.length ? marcados : aliadosPerto(metros);
}
const nomesDosTokens = tokens => tokens.map(token => nomeVisto(token)).join(', ');
const idsDos = tokens => tokens.map(token => token.id);
/* duração contada nos turnos de quem usou */
const ateMeuProximoTurno = (eu, fim) => ({ src: eu.id, n: 1, q: fim ? 'fim' : 'ini', anc: 'src' });
const porUmMinuto = eu => ({ src: eu.id, n: 10, q: 'ini', anc: 'src' });
const cdDaClasse = (contas, atributo) => 8 + contas.pb + contas.m[atributo];

/* cura ou PV temporários na própria ficha; na mesa passa pelo token, para todos verem */
function recebeDoLivro({ eu }, valor, nome, temporario) {
  if (eu) return aplicaDanoDe(eu.id, eu.id, valor, temporario ? 'temp' : '', nome, true);
  mudaFicha(ficha => {
    if (temporario) ganhaPvTemporario(ficha, valor, nome);
    else ficha.pv.atual = Math.min(calcula(ficha).pv, (+ficha.pv.atual || 0) + valor);
  });
  mostraAviso(nome + ': ' + valor + (temporario ? ' PV temporários.' : ' PV.'));
}
const curaRolada = (nome, expressao) => situacao => {
  const rolagem = rolaExpressao(expressao(situacao));
  recebeDoLivro(situacao, Math.max(1, rolagem.total), nome);
  mostraRolagem({ label: '✨ ' + nome, total: '+' + Math.max(1, rolagem.total), det: esc(rolagem.det), mudo: true });
};

/* ---- Contos do Além (bardo dos Espíritos, 3º): guarda um conto e depois conta. D = dado de Inspiração ---- */
const conjuraConto = (situacao, alvos, dados) =>
  pedeSalvaguarda({ alvos: idsDos(alvos), cd: cdDaClasse(situacao.contas, 'car'), src: situacao.eu.id, cond: [], ...dados });
const CONTOS_DO_ALEM = [
  {
    n: 'Animal Esperto',
    t: 'por 10 minutos, soma D aos testes de INT, SAB e CAR',
    faz: ({ eu, alvo, D }) =>
      pedeCondicoes([alvo.id], [], 'Animal Esperto: +' + D + ' em testes de INT, SAB e CAR', { src: eu.id, livre: 1, n: 100, q: 'ini', anc: 'src' })
  },
  {
    n: 'Duelista Famoso',
    t: 'ataque mágico corpo a corpo: 2D + CAR de energia',
    faz({ eu, alvo, D, contas }) {
      const natural = sorteiaFace(20);
      const total = natural + contas.pb + contas.m.car;
      const ca = infoDoToken(alvo).ca;
      const acertou = natural === 20 || (natural !== 1 && (ca == null || total >= ca));
      const rolagem = rolaExpressao('2' + D + comSinal(contas.m.car), natural === 20);
      mostraRolagem({
        label: 'Duelista Famoso',
        total,
        nat: natural,
        det: esc('d20 ' + natural + ' · ' + nomeVisto(alvo) + (acertou ? ' sofre ' + rolagem.total + ' de energia (' + rolagem.det + ')' : ': errou'))
      });
      if (acertou) aplicaDanoDe(eu.id, alvo.id, rolagem.total, 'energia', 'Duelista Famoso');
    }
  },
  {
    n: 'Amigos Queridos',
    t: 'o alvo e quem estiver a 1,5 m dele ganham D + CAR PV temporários',
    faz({ eu, alvo, D, contas }) {
      const vizinho = [...MAPA.toks.values()].find(t => t.id !== alvo.id && !opostos(t, eu) && estaDePe(t) && metrosEntre(t, alvo) <= 1.6);
      const valor = Math.max(1, rolaExpressao('1' + D).total + contas.m.car);
      [alvo, vizinho].filter(Boolean).forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'temp', 'Amigos Queridos', true));
    }
  },
  {
    n: 'Fugitivo',
    t: 'o alvo usa a reação para se teletransportar até 9 m',
    faz({ alvo }) {
      if (podeMexerNoToken(alvo)) comecaTeleporte(alvo, 9, 'Fugitivo');
      else avisaNaMesa('🌀 Fugitivo: ' + esc(nomeVisto(alvo)) + ' pode usar a reação para se teletransportar até 9 m.');
    }
  },
  {
    n: 'Vingador',
    t: 'por 1 minuto, quem acertar o alvo de perto sofre D de energia',
    faz: ({ eu, alvo, D }) => pedeCondicoes([alvo.id], [], 'Vingador', { ...porUmMinuto(eu), ret: '1' + D, rtp: 'energia' })
  },
  {
    n: 'Viajante',
    t: 'D + nível de bardo PV temporários, +3 m e +1 na CA enquanto durarem',
    faz({ eu, alvo, D, ficha }) {
      aplicaDanoDe(eu.id, alvo.id, rolaExpressao('1' + D).total + nivelNaClasse(ficha, 'bardo'), 'temp', 'Viajante', true);
      pedeCondicoes([alvo.id], [], 'Viajante (enquanto tiver os PV temporários)', { src: eu.id, ca: 1, vp: 3 });
    }
  },
  {
    n: 'Enganador',
    t: 'SAB ou 2D psíquico e incapacitado até o fim do próximo turno',
    inimigo: true,
    faz: s =>
      conjuraConto(s, [s.alvo], {
        at: 'sab',
        nome: 'Enganador',
        dano: { expr: '2' + s.D, tipo: 'psíquico', metade: false },
        cond: ['incapacitado'],
        ef: { src: s.eu.id, n: 1, q: 'fim', anc: 'alvo' }
      })
  },
  {
    n: 'Fantasma',
    t: 'invisível até o fim do próximo turno dele ou até acertar um ataque',
    faz: ({ eu, alvo }) => pedeCondicoes([alvo.id], ['invisivel'], 'Fantasma', { src: eu.id, n: 1, q: 'fim', anc: 'alvo', atk: 2 })
  },
  {
    n: 'Brutamontes',
    t: 'inimigos marcados a 9 m: FOR ou 3D trovejante e caídos (metade se passar)',
    inimigo: true,
    faz: s => conjuraConto(s, s.inimigos, { at: 'for', nome: 'Brutamontes', dano: { expr: '3' + s.D, tipo: 'trovejante', metade: true }, cond: ['caido'] })
  },
  {
    n: 'Dragão',
    t: 'cone de 9 m: DES ou 4D de fogo (metade se passar)',
    inimigo: true,
    faz: s => conjuraConto(s, s.inimigos, { at: 'des', nome: 'Dragão', dano: { expr: '4' + s.D, tipo: 'fogo', metade: true } })
  },
  {
    n: 'Anjo',
    t: 'cura 2D + CAR e encerra cego, surdo, paralisado, petrificado ou envenenado',
    faz({ eu, alvo, D, contas }) {
      aplicaDanoDe(eu.id, alvo.id, Math.max(1, rolaExpressao('2' + D + comSinal(contas.m.car)).total), '', 'Anjo', true);
      const tira = condicoesDe(alvo).filter(c => ['cego', 'surdo', 'paralisado', 'petrificado', 'envenenado'].includes(c));
      if (tira.length) avisaNaMesa('✨ Anjo: tire também uma condição de ' + esc(nomeVisto(alvo)) + ' (' + tira.map(nomeDaCondicao).join(', ') + ').');
    }
  },
  {
    n: 'Dobra-Mentes',
    t: 'INT ou 3D psíquico e atordoado até o fim do próximo turno',
    inimigo: true,
    faz: s =>
      conjuraConto(s, [s.alvo], {
        at: 'int',
        nome: 'Dobra-Mentes',
        dano: { expr: '3' + s.D, tipo: 'psíquico', metade: false },
        cond: ['atordoado'],
        ef: { src: s.eu.id, n: 1, q: 'fim', anc: 'alvo' }
      })
  }
];
const dadoDaInspiracao = situacao => 'd' + ((String(situacao.recurso.roll || '').match(/d(\d+)/) || [])[1] || 6);
/* guarda o conto sorteado; no 14º (Conexão Mística) rola duas vezes e escolhe */
function sorteiaConto(situacao) {
  const { ficha } = situacao;
  const faces = +dadoDaInspiracao(situacao).slice(1);
  const primeiro = sorteiaFace(faces);
  const segundo = nivelNaClasse(ficha, 'bardo') >= 14 ? sorteiaFace(faces) : primeiro;
  if (primeiro === segundo && nivelNaClasse(ficha, 'bardo') < 14) return guardaConto(primeiro, faces);
  // dois números iguais: escolhe qualquer conto que o dado alcance
  const opcoes = primeiro === segundo ? Array.from({ length: faces }, (_, i) => i + 1) : [primeiro, segundo];
  const botao = n =>
    `<button class="btn" style="text-align:left" data-a="livroconto" data-v="${n}" data-d="${faces}"><b>${n}. ${CONTOS_DO_ALEM[n - 1].n}</b><br>` +
    `<small class="mute">${CONTOS_DO_ALEM[n - 1].t}</small></button>`;
  abreJanela(`<h3>Contos do Além</h3><p class="mute">Qual conto você guarda?</p><div style="display:grid;gap:8px">${opcoes.map(botao).join('')}</div>`);
}
function guardaConto(numero, faces) {
  mudaFicha(ficha => {
    ficha.conto = { n: numero, d: faces };
  });
  const conto = CONTOS_DO_ALEM[numero - 1];
  mostraAviso('Contos do Além: ' + conto.n + ' (' + conto.t + '). Use "Contar" quando quiser.');
}
function contaOConto(situacao) {
  const { ficha, eu } = situacao;
  const conto = CONTOS_DO_ALEM[ficha.conto.n - 1];
  const marcados = tokensMarcados().filter(t => metrosEntre(eu, t) <= 9.1);
  const alvo = marcados[0] || eu;
  conto.faz({ ...situacao, alvo, inimigos: marcados.filter(t => t.id !== eu.id), D: 'd' + ficha.conto.d });
  mudaFicha(f => {
    delete f.conto;
  });
  avisaNaMesa('✨ ' + esc(ficha.nome || 'O bardo') + ' conta: ' + conto.n + ' (' + esc(nomeVisto(alvo)) + ').');
}

/* ---- as ações ----
   quando(ficha) · recurso: nome ou id do que gasta · eco: 'ac', 'bo' ou '' · mesa: precisa do token no mapa
   impede(situacao): texto do que falta, antes de gastar · faz(situacao) */
const semInimigos =
  metros =>
  ({ eu }) =>
    inimigosDoBotao(eu, metros).length ? '' : 'ninguém a até ' + String(metros).replace('.', ',') + ' m.';
const ACOES_DOS_LIVROS = [
  /* Costa da Espada */
  {
    id: 'colheita',
    n: 'Hora da Colheita',
    dica: 'Ação: inimigos a até 9 m fazem SAB ou ficam amedrontados até o fim do seu próximo turno',
    quando: f => ehDoLivro(f, 'monge', 'scag_longamorte', 6),
    eco: 'ac',
    mesa: true,
    impede: semInimigos(9),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 9)),
        at: 'sab',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Hora da Colheita',
        cond: ['amedrontado'],
        src: eu.id,
        ef: ateMeuProximoTurno(eu, true)
      });
    }
  },
  {
    id: 'longamorte',
    n: 'Toque da Longa Morte',
    dica: 'Ação: 1 a 10 pontos de ki; o alvo faz CON ou sofre 2d10 necrótico por ponto (metade se passar)',
    quando: f => ehDoLivro(f, 'monge', 'scag_longamorte', 17),
    recurso: 'ki',
    eco: 'ac',
    mesa: true,
    quantos: 10,
    impede: ({ eu }) => (inimigosDoBotao(eu, 1.5).length === 1 ? '' : 'marque (🎯) uma criatura a até 1,5 m.'),
    faz({ eu, contas, pontos }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 1.5)),
        at: 'con',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Toque da Longa Morte',
        dano: { expr: 2 * pontos + 'd10', tipo: 'necrótico', metade: true },
        cond: [],
        src: eu.id
      });
    }
  },
  {
    id: 'desafio',
    n: 'Desafio do Campeão',
    dica: 'Ação bônus: quem você escolher a até 9 m faz SAB ou não pode se afastar mais de 9 m de você',
    quando: f => ehDoLivro(f, 'paladino', 'scag_coroa', 3),
    recurso: 'canal_p',
    eco: 'bo',
    mesa: true,
    impede: semInimigos(9),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 9)),
        at: 'sab',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Desafio do Campeão',
        cond: [],
        src: eu.id,
        ef: { src: eu.id, livre: 1 }
      });
    }
  },
  {
    id: 'mare',
    n: 'Virar a Maré',
    dica: 'Ação bônus: aliados a até 9 m com metade dos PV ou menos recuperam 1d6 + CAR',
    quando: f => ehDoLivro(f, 'paladino', 'scag_coroa', 3),
    recurso: 'canal_p',
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (feridosPelaMetade(eu).length ? '' : 'nenhum aliado a até 9 m está com metade dos PV ou menos.'),
    faz({ eu, contas }) {
      const curados = feridosPelaMetade(eu);
      curados.forEach(t => aplicaDanoDe(eu.id, t.id, Math.max(1, rolaExpressao('1d6').total + contas.m.car), '', 'Virar a Maré', true));
      avisaNaMesa('✨ Virar a Maré: ' + esc(nomesDosTokens(curados)) + '.');
    }
  },
  {
    id: 'exaltado',
    n: 'Exaltar',
    dica: 'Ação, 1 hora: resistência a dano físico não mágico; você e aliados a até 9 m com vantagem em salvaguardas de SAB',
    quando: f => ehDoLivro(f, 'paladino', 'scag_coroa', 20),
    recurso: 'Campeão Exaltado',
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], CAMPEAO_EXALTADO, { src: eu.id, res: 'concussão, cortante e perfurante', n: 600, q: 'ini', anc: 'src' })
  },
  {
    id: 'abjuracao',
    n: 'Abjuração Arcana',
    dica: 'Ação: um celestial, corruptor, elemental ou fada a até 9 m faz SAB ou foge por 1 minuto',
    quando: f => ehDoLivro(f, 'clerigo', 'scag_arcano', 2),
    recurso: 'canal_c',
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (inimigosDoBotao(eu, 9).length === 1 && tokensMarcados().length ? '' : 'marque (🎯) uma criatura a até 9 m.'),
    faz({ eu, ficha, contas }) {
      const nivel = nivelNaClasse(ficha, 'clerigo');
      const [alvo] = inimigosDoBotao(eu, 9);
      const desafio = nivel >= 17 ? '4' : nivel >= 14 ? '3' : nivel >= 11 ? '2' : nivel >= 8 ? '1' : '1/2';
      pedeSalvaguarda({
        alvos: [alvo.id],
        at: 'sab',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Abjuração Arcana',
        cond: ['amedrontado'],
        src: eu.id,
        ef: { ...porUmMinuto(eu), sr: 1 }
      });
      const banimento = nivel >= 5 ? ' Se falhar, com ND até ' + desafio + ' e fora do plano de origem, é banido por 1 minuto.' : '';
      avisaNaMesa('✨ Abjuração Arcana só afeta celestial, corruptor, elemental ou fada; acaba se o alvo sofrer dano.' + banimento);
    }
  },
  {
    id: 'desafiamorte',
    n: 'Recuperar PV',
    dica: 'Ao passar numa salvaguarda contra a morte ou estabilizar alguém com Poupar os Moribundos: 1d8 + CON',
    quando: f => ehDoLivro(f, 'bruxo', 'scag_imortal', 6),
    recurso: 'Desafiar a Morte',
    faz: curaRolada('Desafiar a Morte', ({ contas }) => '1d8' + comSinal(contas.m.con))
  },
  {
    id: 'indestrutivel',
    n: 'Usar',
    dica: 'Ação bônus: recupera 1d8 + nível de bruxo em PV',
    quando: f => ehDoLivro(f, 'bruxo', 'scag_imortal', 14),
    recurso: 'Vida Indestrutível',
    eco: 'bo',
    faz: curaRolada('Vida Indestrutível', ({ ficha }) => '1d8+' + nivelNaClasse(ficha, 'bruxo'))
  },
  /* Ravenloft */
  {
    id: 'conto',
    n: 'Contos do Além',
    dica: 'Ação bônus: rola o dado de Inspiração e guarda o conto sorteado',
    quando: f => ehDoLivro(f, 'bardo', 'vrgr_espiritos', 3),
    recurso: 'insp',
    eco: 'bo',
    faz: sorteiaConto
  },
  {
    id: 'contar',
    n: 'Contar',
    dica: 'Ação: dá o efeito do conto guardado ao alvo marcado a até 9 m (ou a você)',
    rotulo: f => 'Contar: ' + (CONTOS_DO_ALEM[f.conto.n - 1] || {}).n,
    quando: f => !!f.conto && ehDoLivro(f, 'bardo', 'vrgr_espiritos', 3),
    eco: 'ac',
    mesa: true,
    impede({ eu, ficha }) {
      const conto = CONTOS_DO_ALEM[ficha.conto.n - 1];
      const temInimigo = tokensMarcados().some(t => t.id !== eu.id && metrosEntre(eu, t) <= 9.1);
      return conto.inimigo && !temInimigo ? conto.n + ': marque (🎯) o alvo a até 9 m.' : '';
    },
    faz: contaOConto
  },
  {
    id: 'pavor',
    n: 'Assumir a forma',
    dica: 'Ação bônus, 1 minuto: 1d10 + nível de bruxo PV temporários; 1×/turno, quem você acertar faz SAB ou fica amedrontado',
    quando: f => ehDoLivro(f, 'bruxo', 'vrgr_mortovivo', 1),
    recurso: 'Forma do Pavor',
    eco: 'bo',
    faz(situacao) {
      recebeDoLivro(situacao, rolaExpressao('1d10+' + nivelNaClasse(situacao.ficha, 'bruxo')).total, 'Forma do Pavor', true);
      ligaNaFicha('pavor', true);
      if (situacao.eu) pedeCondicoes([situacao.eu.id], [], FORMA_DO_PAVOR, { ...porUmMinuto(situacao.eu), livre: 1 });
    }
  },
  /* Volo e Mordenkainen */
  {
    id: 'transforma',
    n: 'Ativar',
    dica: '1 minuto: 1×/turno, soma o seu nível ao dano de um ataque ou magia',
    quando: f => !!transformacaoDoAasimar(f),
    recurso: f => transformacaoDoAasimar(f).n,
    eco: 'ac',
    faz: ativaTransformacaoDoAasimar
  },
  {
    id: 'consumo',
    n: 'Consumo Radiante: queimar',
    dica: 'No fim de cada turno seu: metade do nível em dano radiante em você e em todos a até 3 m',
    quando: f => ehDaEspecie(f, 'aasimar_flagelo') && !!(f.dmgX || {}).aasimar,
    mesa: true,
    faz({ eu, contas }) {
      const dano = Math.ceil(contas.lvl / 2);
      const perto = [...MAPA.toks.values()].filter(t => estaDePe(t) && metrosEntre(eu, t) <= 3.1);
      perto.forEach(t => aplicaDanoDe(eu.id, t.id, dano, 'radiante', 'Consumo Radiante'));
      avisaNaMesa('🔥 Consumo Radiante: ' + dano + ' radiante em ' + esc(nomesDosTokens(perto)) + '.');
    }
  },
  {
    id: 'brilho',
    n: 'Brilho Interior: queimar',
    dica: 'No fim de cada turno seu: dano radiante igual à proficiência em quem estiver a até 3 m',
    quando: f => f.revelacao === 'brilho' && !!(f.dmgX || {}).revelacao,
    mesa: true,
    impede: ({ eu }) => (perto3m(eu).length ? '' : 'ninguém a até 3 m.'),
    faz({ eu, contas }) {
      const perto = perto3m(eu);
      perto.forEach(t => aplicaDanoDe(eu.id, t.id, contas.pb, 'radiante', 'Brilho Interior'));
      avisaNaMesa('🔥 Brilho Interior: ' + contas.pb + ' radiante em ' + esc(nomesDosTokens(perto)) + '.');
    }
  },
  {
    id: 'rainha',
    n: 'Teletransportar',
    dica: 'Ação bônus: até 9 m; no 3º nível, resistência a todo dano até o começo do seu próximo turno',
    quando: f => ehDaEspecie(f, 'shadar_kai'),
    recurso: 'Bênção da Rainha Corvo',
    eco: 'bo',
    mesa: true,
    faz({ eu, contas }) {
      comecaTeleporte(eu, 9, 'Bênção da Rainha Corvo');
      if (contas.lvl >= 3) pedeCondicoes([eu.id], [], 'Bênção da Rainha Corvo', { ...ateMeuProximoTurno(eu), res: 'todos' });
    }
  },
  {
    id: 'draconiano',
    n: 'Gritar',
    dica: 'Ação bônus: vantagem para você e seus aliados contra inimigos a até 3 m de você, até o começo do seu próximo turno',
    quando: f => ehDaEspecie(f, 'kobold'),
    recurso: 'Grito Draconiano',
    eco: 'bo',
    mesa: true,
    impede: semInimigos(3),
    faz: ({ eu }) => pedeCondicoes(idsDos(inimigosDoBotao(eu, 3)), [], 'Grito Draconiano', { ...ateMeuProximoTurno(eu), ac: 1 })
  },
  {
    id: 'oculto',
    n: 'Sumir',
    dica: 'Ação bônus: invisível até o começo do seu próximo turno, ou até atacar',
    quando: f => ehDaEspecie(f, 'firbolg'),
    recurso: 'Passo Oculto',
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], ['invisivel'], 'Passo Oculto', { ...ateMeuProximoTurno(eu), atk: 2 })
  },
  {
    id: 'mandibulas',
    n: 'Morder',
    dica: 'Ação bônus: ataque de mordida; se acertar, PV temporários iguais à proficiência',
    quando: f => ehDaEspecie(f, 'povo_lagarto'),
    recurso: 'Mandíbulas Famintas',
    eco: 'bo',
    faz(situacao) {
      recebeDoLivro(situacao, situacao.contas.pb, 'Mandíbulas Famintas', true);
      mostraAviso('Mandíbulas Famintas: role o ataque de mordida. Se errar, tire os ' + situacao.contas.pb + ' PV temporários.');
    }
  },
  {
    id: 'agressivo',
    n: 'Agressivo',
    dica: 'Ação bônus: mais um deslocamento, em direção a um inimigo',
    quando: f => ehDaEspecie(f, 'orc14'),
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => disparaDeNovo(eu)
  },
  {
    id: 'felina',
    n: 'Agilidade Felina',
    dica: 'Dobra o deslocamento neste turno; volta depois de um turno sem se mover',
    quando: f => ehDaEspecie(f, 'tabaxi'),
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Agilidade Felina', { ...ateMeuProximoTurno(eu, true), vel: 2 })
  },
  {
    id: 'furiosadisp',
    n: 'Investida Furiosa',
    dica: 'Em fúria, ação bônus: Disparar',
    quando: f => ehDoLivro(f, 'barbaro', 'scag_batalha', 10) && !!(f.dmgX || {}).furia,
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => disparaDeNovo(eu)
  },
  /* Novos Arquétipos */
  {
    id: 'imortal',
    n: 'Fúria Imortal',
    dica: 'Ação bônus no fim do turno, em fúria e abaixo da metade dos PV: recupera o Dano de Fúria',
    quando: f => ehDoLivro(f, 'barbaro', 'na_imortal', 3) && !!(f.dmgX || {}).furia,
    eco: 'bo',
    impede: ({ ficha, contas }) => ((+ficha.pv.atual || 0) < contas.pv / 2 ? '' : 'só abaixo da metade dos PV.'),
    faz: situacao => recebeDoLivro(situacao, bonusDaFuriaImortal(situacao.ficha), 'Fúria Imortal')
  },
  {
    id: 'bastiao',
    n: 'Usar',
    dica: 'Inimigos a até 18 m fazem SAB ou têm desvantagem para atacar outros por 1 minuto',
    quando: f => ehDoLivro(f, 'barbaro', 'na_protetor', 14),
    recurso: 'Bastião Incansável',
    eco: 'ac',
    mesa: true,
    impede: semInimigos(18),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 18)),
        at: 'sab',
        cd: cdDaClasse(contas, 'for'),
        nome: 'Bastião Incansável',
        cond: [],
        src: eu.id,
        ef: { ...porUmMinuto(eu), due: 1 }
      });
    }
  },
  {
    id: 'pesadelo',
    n: 'Usar',
    dica: 'O alvo marcado faz SAB ou sofre 4d10 psíquico',
    quando: f => ehDoLivro(f, 'paladino', 'na_danacao', 15),
    recurso: 'Pesadelo Interior',
    eco: 'ac',
    mesa: true,
    impede: () => (tokensMarcados().length === 1 ? '' : 'marque (🎯) um alvo.'),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(tokensMarcados()),
        at: 'sab',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Pesadelo Interior',
        dano: { expr: '4d10', tipo: 'psíquico', metade: false },
        cond: [],
        src: eu.id
      });
      avisaNaMesa('👻 Pesadelo Interior: se falhar, o alvo também passa a ter medo de um aliado dele, à sua escolha.');
    }
  },
  {
    id: 'ventocortante',
    n: 'Vento Cortante',
    dica: 'Linha de 18 m: os marcados fazem DES ou sofrem 5d10 cortante (metade se passarem)',
    quando: f => ehDoLivro(f, 'clerigo', 'na_ar', 6),
    recurso: 'canal_c',
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (tokensMarcados().some(t => t.id !== eu.id && metrosEntre(eu, t) <= 18.1) ? '' : 'marque (🎯) quem está na linha de 18 m.'),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: idsDos(inimigosDoBotao(eu, 18)),
        at: 'des',
        cd: cdDaClasse(contas, 'sab'),
        nome: 'Vento Cortante',
        dano: { expr: '5d10', tipo: 'cortante', metade: true },
        cond: [],
        src: eu.id
      });
    }
  },
  {
    id: 'elemento',
    n: 'Elemento',
    dica: 'Água, ar, fogo ou terra: define a resistência e o dano da Fúria Elemental',
    rotulo: f => 'Elemento: ' + (ELEMENTOS_DA_FURIA[f.elemFuria] || ['escolher'])[0],
    quando: f => ehDoLivro(f, 'barbaro', 'na_elemental', 3),
    faz: escolheElemento
  },
  {
    id: 'abracourso',
    n: 'Abraço Esmagador',
    dica: 'Em fúria, ação bônus: 2d8 + FOR em quem você está agarrando',
    quando: f => ehDoLivro(f, 'barbaro', 'na_urso', 10) && !!(f.dmgX || {}).furia,
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 1.5) ? '' : 'marque (🎯) quem você está agarrando.'),
    faz: situacao => fereUm(situacao, '2d8' + comSinal(situacao.contas.m.for), 'concussão', 'Abraço Esmagador')
  },
  {
    id: 'esmagamento',
    n: 'Esmagamento Rochoso',
    dica: 'Quem termina o turno preso no seu Abraço da Terra sofre 2d8 + SAB',
    quando: f => ehDoLivro(f, 'clerigo', 'na_terra', 6),
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 36) ? '' : 'marque (🎯) quem está preso no Abraço da Terra.'),
    faz: situacao => fereUm(situacao, '2d8' + comSinal(situacao.contas.m.sab), 'concussão', 'Esmagamento Rochoso')
  },
  {
    id: 'vinganca',
    n: 'Marca da Vingança',
    dica: 'Ação: um alvo a até 18 m faz CAR ou fica vulnerável a dano radiante por 1 minuto',
    quando: f => ehDoLivro(f, 'bruxo', 'na_arcanjo', 14),
    eco: 'ac',
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 18) ? '' : 'marque (🎯) um alvo a até 18 m.'),
    faz({ eu, contas }) {
      pedeSalvaguarda({
        alvos: [umInimigoPerto(eu, 18).id],
        at: 'car',
        cd: cdDaClasse(contas, 'car'),
        nome: 'Marca da Vingança',
        cond: [],
        src: eu.id,
        ef: { ...porUmMinuto(eu), vul: 'radiante' }
      });
    }
  },
  {
    id: 'fontesangue',
    n: 'Fonte de Sangue',
    dica: 'Ação: sofre 1d6 e recupera 1 ponto de feitiçaria',
    quando: f => ehDoLivro(f, 'feiticeiro', 'na_sangue', 14),
    eco: 'ac',
    impede: ({ ficha, contas }) => (pontosDeFeiticaria(ficha, contas) ? '' : 'nenhum ponto de feitiçaria gasto.'),
    faz({ ficha, contas }) {
      const recurso = pontosDeFeiticaria(ficha, contas);
      const rolagem = rolaExpressao('1d6');
      mudaFicha(f => {
        f.res[recurso.id] -= 1;
        // o sangue é seu: não passa por resistências
        f.pv.atual = Math.max(0, (+f.pv.atual || 0) - rolagem.total);
      });
      mostraRolagem({ label: 'Fonte de Sangue', total: '−' + rolagem.total, det: 'PV · recuperou 1 ponto de feitiçaria', mudo: true });
    }
  },
  /* mais espécies */
  {
    id: 'presente',
    n: 'Ajudar',
    dica: 'Ação bônus: o próximo ataque contra o inimigo marcado tem vantagem',
    quando: f => ehDaEspecie(f, 'hobgoblin'),
    recurso: 'Presente Feérico',
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 9) ? '' : 'marque (🎯) um inimigo a até 9 m.'),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 9).id], [], 'Presente Feérico', { ...ateMeuProximoTurno(eu), ac: 1, uma: 1 })
  },
  {
    id: 'vampirica',
    n: 'Morder e curar',
    dica: 'Depois de acertar a mordida: 1d4 + CON perfurante no alvo marcado, e você recupera o mesmo tanto (não role o dano à parte)',
    quando: f => ehDaEspecie(f, 'dhampir'),
    recurso: 'Mordida Vampírica',
    mesa: true,
    impede: ({ eu }) => (umInimigoPerto(eu, 1.5) ? '' : 'marque (🎯) quem você mordeu, a até 1,5 m.'),
    faz(situacao) {
      const dano = fereUm(situacao, '1d4' + comSinal(situacao.contas.m.con), 'perfurante', 'Mordida Vampírica');
      recebeDoLivro(situacao, dano, 'Mordida Vampírica');
    }
  }
];
const CAMPEAO_EXALTADO = 'Campeão Exaltado';
const FORMA_DO_PAVOR = 'Forma do Pavor';

/* todos a até 3 m, aliados também: o brilho não escolhe */
const perto3m = eu => [...MAPA.toks.values()].filter(t => t.id !== eu.id && estaDePe(t) && metrosEntre(eu, t) <= 3.1);
/* o único inimigo marcado (🎯) no alcance, ou null */
function umInimigoPerto(eu, metros) {
  const marcados = tokensMarcados().filter(token => token.id !== eu.id);
  return marcados.length === 1 && metrosEntre(eu, marcados[0]) <= metros + 0.1 ? marcados[0] : null;
}
/* rola o dano e aplica no inimigo marcado; devolve o total */
function fereUm({ eu }, expressao, tipo, nome) {
  const [alvo] = tokensMarcados().filter(token => token.id !== eu.id);
  const rolagem = rolaExpressao(expressao);
  const total = Math.max(1, rolagem.total);
  aplicaDanoDe(eu.id, alvo.id, total, tipo, nome);
  mostraRolagem({ label: nome, total, det: esc(rolagem.det + ' · ' + nomeVisto(alvo)), mudo: true });
  return total;
}
/* o recurso de feitiçaria, só se houver ponto gasto */
const pontosDeFeiticaria = (ficha, contas) => recursosDaFicha(ficha, contas).find(r => /pontos? de feiti/i.test(r.n) && +(ficha.res || {})[r.id] > 0);
const feridosPelaMetade = eu =>
  aliadosDoBotao(eu, 9).filter(token => {
    const { pv } = infoDoToken(token);
    return pv && pv[1] > 0 && pv[0] <= pv[1] / 2;
  });
function disparaDeNovo(eu) {
  gravaEconomia(eu, { dx: (+economiaDe(eu).dx || 0) + 1 });
  desenhaIniciativa();
}
function ligaNaFicha(chave, ligado) {
  mudaFicha(ficha => {
    ficha.dmgX = { ...(ficha.dmgX || {}), [chave]: ligado };
  });
}

/* ---- Aasimar de Volo: a transformação de 1 minuto do 3º nível ---- */
const TRANSFORMACOES_DO_AASIMAR = {
  aasimar_protetor: { n: 'Alma Radiante', tipo: 'radiante' },
  aasimar_flagelo: { n: 'Consumo Radiante', tipo: 'radiante' },
  aasimar_caido: { n: 'Mortalha Necrótica', tipo: 'necrótico' }
};
const transformacaoDoAasimar = ficha => (nivelDaFicha(ficha) >= 3 && TRANSFORMACOES_DO_AASIMAR[ficha.especie]) || null;
function ativaTransformacaoDoAasimar({ ficha, eu, contas }) {
  const { n: nome } = transformacaoDoAasimar(ficha);
  ligaNaFicha('aasimar', true);
  const voo = ficha.especie === 'aasimar_protetor' ? ' Você voa com deslocamento de 9 m.' : '';
  mostraAviso(nome + ': por 1 minuto, 1×/turno, some ' + contas.lvl + ' ao dano de um ataque ou magia.' + voo);
  const perto = ficha.especie === 'aasimar_caido' && eu ? inimigosDoBotao(eu, 3) : [];
  if (!perto.length) return;
  pedeSalvaguarda({
    alvos: idsDos(perto),
    at: 'car',
    cd: cdDaClasse(contas, 'car'),
    nome,
    cond: ['amedrontado'],
    src: eu.id,
    ef: ateMeuProximoTurno(eu, true)
  });
}

/* ---- usar uma ação ---- */
function recursoDaAcao(ficha, acao, contas) {
  const nome = typeof acao.recurso === 'function' ? acao.recurso(ficha) : acao.recurso;
  if (!nome) return null;
  // o nome dos recursos de espécie vem com " (espécie)"
  return recursosDaFicha(ficha, contas).find(r => r.id === nome || r.n === nome || r.n.startsWith(nome + ' (')) || null;
}
const usosQueSobram = (ficha, recurso) => recurso.max - (+(ficha.res || {})[recurso.id] || 0);

function usaAcaoDoLivro(id, pontos) {
  const ficha = fichaAberta();
  const acao = ACOES_DOS_LIVROS.find(a => a.id === id);
  if (!ficha || soLeitura || !acao || !acao.quando(ficha)) return;
  const contas = calcula(ficha);
  const recurso = recursoDaAcao(ficha, acao, contas);
  const eu = (SESSAO && tokenDaFichaAberta()) || null;
  const nome = acao.recurso && acao.n.length < 18 && recurso ? recurso.n : acao.n;
  if (acao.recurso && (!recurso || usosQueSobram(ficha, recurso) < (pontos || 1))) return mostraAviso(nome + ': sem usos até o descanso.');
  if (acao.mesa && !eu) return mostraAviso(nome + ': use na mesa, com o seu token no mapa. ' + acao.dica + '.');
  const situacao = { ficha, contas, eu, recurso, pontos };
  const falta = acao.impede ? acao.impede(situacao) : '';
  if (falta) return mostraAviso(nome + ': ' + falta);
  if (acao.quantos && !pontos) return perguntaQuantos(acao, Math.min(acao.quantos, usosQueSobram(ficha, recurso)));
  const usa = () => {
    if (recurso)
      mudaFicha(f => {
        f.res = { ...(f.res || {}), [recurso.id]: (+(f.res || {})[recurso.id] || 0) + (pontos || 1) };
      });
    acao.faz(situacao);
  };
  if (!eu || !acao.eco) return usa();
  pedeAcao(
    acao.eco,
    gasto => {
      gastaAcao(gasto, eu);
      usa();
    },
    { src: eu }
  );
}
function perguntaQuantos(acao, maximo) {
  const botoes = Array.from({ length: maximo }, (_, i) => `<button class="btn" data-a="livroacao" data-v="${acao.id}" data-q="${i + 1}">${i + 1}</button>`);
  abreJanela(`<h3>${acao.n}</h3><p class="mute">${acao.dica}. Quantos pontos?</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes.join('')}</div>`);
}

/* ---- botões ---- */
const botaoDaAcaoHTML = (acao, ficha, desligado = '') =>
  `<button class="btn sm" data-a="livroacao" data-v="${acao.id}"${desligado} title="${esc(acao.dica)}">` +
  `${esc(acao.rotulo ? acao.rotulo(ficha) : acao.n)}</button>`;
/* ao lado do recurso que a ação gasta */
function botoesDosLivrosExtras(ficha, recurso, desligado) {
  return ACOES_DOS_LIVROS.filter(acao => {
    if (!acao.recurso || !acao.quando(ficha)) return false;
    const nome = typeof acao.recurso === 'function' ? acao.recurso(ficha) : acao.recurso;
    return recurso.id === nome || recurso.n === nome || recurso.n.startsWith(nome + ' (');
  })
    .map(acao => botaoDaAcaoHTML(acao, ficha, desligado))
    .join('');
}
/* as que não gastam recurso, num cartão próprio */
function acoesDosLivrosHTML(ficha) {
  if (soLeitura) return '';
  const acoes = ACOES_DOS_LIVROS.filter(acao => !acao.recurso && acao.quando(ficha));
  if (!acoes.length) return '';
  return (
    `<div class="card"><h3>Ações da subclasse e da espécie</h3>` +
    `<div class="row" style="flex-wrap:wrap;gap:8px">${acoes.map(acao => botaoDaAcaoHTML(acao, ficha)).join('')}</div></div>`
  );
}
Object.assign(act, {
  livroacao(botao) {
    if (botao.dataset.q) fechaJanela();
    usaAcaoDoLivro(botao.dataset.v, +botao.dataset.q || 0);
  },
  livroelemento(botao) {
    fechaJanela();
    mudaFicha(ficha => {
      ficha.elemFuria = botao.dataset.v;
    });
  },
  livroconto(botao) {
    fechaJanela();
    guardaConto(+botao.dataset.v, +botao.dataset.d);
  }
});

/* ---- dano extra nas armas (última entrada de FONTES_DE_DANO_EXTRA, 10-nucleo/081) ---- */
function danosDosLivrosExtras({ ficha, contas }, add) {
  const aasimar = transformacaoDoAasimar(ficha);
  if (aasimar && (ficha.dmgX || {}).aasimar)
    add({ id: 'aasimar', n: aasimar.n, e: String(contas.lvl), tp: aasimar.tipo, q: '1×/turno, enquanto a transformação durar · ' + aasimar.tipo });
  if (ehDaEspecie(ficha, 'bugbear') && podeSurpreender()) add({ id: 'surpresa', n: 'Ataque Surpresa', e: '2d6', q: '1×/combate, contra quem ainda não agiu' });
  if (ehDoLivro(ficha, 'bruxo', 'na_arcanjo', 6))
    add({
      id: 'angelical',
      n: 'Poder Angelical',
      e: alvoProfano() ? '2d8' : '1d8',
      tp: 'radiante',
      q: 'primeiro acerto do turno · 2d8 contra corruptores e mortos-vivos · radiante'
    });
  if (ehDoLivro(ficha, 'barbaro', 'na_elemental', 3)) {
    const nivel = nivelNaClasse(ficha, 'barbaro');
    add({
      id: 'elemfuria',
      n: 'Fúria Elemental',
      e: nivel >= 16 ? '1d10' : nivel >= 9 ? '1d8' : '1d6',
      w: W => W.corpo,
      tp: danoDoElemento(ficha),
      q: 'em fúria, no lugar do Dano de Fúria · ' + (danoDoElemento(ficha) || 'escolha o elemento em Combate')
    });
  }
  const golpeDivino = { na_agua: 'elemental', na_terra: 'ácido', na_ar: 'elétrico' }[chaveComLivro(ficha, 'clerigo')];
  const nivelDeClerigo = nivelNaClasse(ficha, 'clerigo');
  if (golpeDivino && ficha.sis === '2014' && nivelDeClerigo >= 8 && !temOpcionalDeClasse(ficha, 'clerigo', 'golpesabenc'))
    add({ id: 'golpecl', n: 'Golpe Divino', e: (nivelDeClerigo >= 14 ? 2 : 1) + 'd8', q: '1×/turno · ' + golpeDivino });
}
/* Ataque Surpresa: fora do combate, quem joga decide; na mesa, só na 1ª rodada contra quem não agiu */
const podeSurpreender = () => !SESSAO || !iniciativaLigada() || (rodada1() && tokensMarcados().some(aindaNaoTeveAVez));
function aindaNaoTeveAVez(token) {
  const entradas = entradasDaIniciativa();
  const daVez = entradas.findIndex(e => e.id === objetoDaIniciativa().dados.vez);
  const dele = entradas.findIndex(e => entradaTemToken(e, token));
  return dele < 0 || daVez < 0 || dele > daVez;
}
const alvoProfano = () =>
  !!SESSAO && MAPA.toks && tokensMarcados().some(t => /corruptor|morto-vivo|mortos-vivos/i.test(((t.dados || {}).mon || {}).tipoM || ''));

/* Fúria Imortal (bárbaro): o Dano de Fúria, em dobro a partir do 10º (Ira Sangrenta) */
function bonusDaFuriaImortal(ficha) {
  const nivel = nivelNaClasse(ficha, 'barbaro');
  return (nivel >= 16 ? 4 : nivel >= 9 ? 3 : 2) * (nivel >= 10 ? 2 : 1);
}
/* o Dano de Fúria (danosDoBarbaro, 10-nucleo/081): dobra na Ira Sangrenta; na Fúria Elemental dá lugar ao dado do elemento */
function danoDaFuriaDosLivros(ficha, base) {
  if (ehDoLivro(ficha, 'barbaro', 'na_elemental', 3)) return '';
  return ehDoLivro(ficha, 'barbaro', 'na_imortal', 10) ? base * 2 : base;
}

/* ---- Raivoso Elemental (Novos Arquétipos): o elemento escolhido fica em ficha.elemFuria ---- */
const ELEMENTOS_DA_FURIA = { agua: ['Água', 'frio'], ar: ['Ar', 'elétrico'], fogo: ['Fogo', 'fogo'], terra: ['Terra', 'ácido'] };
const danoDoElemento = ficha => (ELEMENTOS_DA_FURIA[ficha.elemFuria] || ['', ''])[1];
function escolheElemento() {
  const botao = ([chave, [nome, tipo]]) => `<button class="btn" data-a="livroelemento" data-v="${chave}">${nome} (${tipo})</button>`;
  const botoes = Object.entries(ELEMENTOS_DA_FURIA).map(botao).join('');
  abreJanela(`<h3>Despertar do Elemento</h3><p class="mute">Qual é o seu elemento?</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes}</div>`);
}
/* Despertar do Elemento (3º, resistência) e Apogeu Elemental (14º, imunidade); chamada por defesasDaFicha (20-mesa/120) */
function defesasDosLivros(ficha) {
  const tipo = danoDoElemento(ficha);
  if (!tipo || !ehDoLivro(ficha, 'barbaro', 'na_elemental', 3)) return [];
  const imune = nivelNaClasse(ficha, 'barbaro') >= 14;
  return [{ k: 'livro.elem', n: imune ? 'Apogeu Elemental' : 'Despertar do Elemento', tp: imune ? 'imu' : 'res', t: [tipo] }];
}

/* ---- dano e cura das magias (danoDaSubclasseNaMagia, 198) ----
   Conjuração Potente: + SAB nos truques de clérigo; Foco Espiritual: + 1d6 nas magias de bardo que causam dano ou curam */
function danoDosLivrosNaMagia(ficha, contas, doLivro, magia) {
  const dominio = ['scag_arcano', 'na_criacao', 'na_mente', 'na_tempo'].some(chave => ehDoLivro(ficha, 'clerigo', chave, 8));
  const deClerigo = !magia.cls || magia.cls === 'clerigo';
  if (dominio && deClerigo && ficha.sis === '2014' && !(+doLivro.nv > 0) && contas.m.sab > 0) return '+' + contas.m.sab;
  const deBardo = !magia.cls || magia.cls === 'bardo';
  return deBardo && ehDoLivro(ficha, 'bardo', 'vrgr_espiritos', 6) ? '+1d6' : '';
}

/* ---- depois de rolar o dano de um ataque, com arma ou magia (rolaDanoNosAlvos, mod/nucleo/900) ----
   Forma do Pavor: 1×/turno, o primeiro acertado faz SAB ou fica amedrontado */
function depoisDoDanoDosLivros(pendente) {
  const ficha = SESSAO && fichaAberta();
  const eu = ficha && tokenDaFichaAberta();
  const [alvo] = pendente.alvos || [];
  if (!eu || !alvo || !pendente.atq || !(ficha.dmgX || {}).pavor || !ehDoLivro(ficha, 'bruxo', 'vrgr_mortovivo', 1) || situacaoUsou(eu, 'pavor')) return;
  situacaoMarca(eu, 'pavor');
  const pedido = {
    alvos: [alvo],
    at: 'sab',
    cd: cdDaClasse(calcula(ficha), 'car'),
    nome: FORMA_DO_PAVOR,
    cond: ['amedrontado'],
    src: eu.id,
    ef: ateMeuProximoTurno(eu, true)
  };
  setTimeout(() => pedeSalvaguarda(pedido), 600);
}

/* ---- cair a 0 PV (quedaSegura, mod/mesa/130): { hp, tx } ou null ----
   Domínio da Morte (Longa Morte 11º): 1 ki. Casca Necrótica (Morto-Vivo 10º): explode em volta e dá exaustão */
function quedaDosLivros(ficha, contas) {
  const paga = recurso => {
    ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
  };
  const ki = ehDoLivro(ficha, 'monge', 'scag_longamorte', 11) && recursosDaFicha(ficha, contas).find(r => r.id === 'ki');
  if (ki && usosQueSobram(ficha, ki) > 0) {
    paga(ki);
    return { hp: 1, tx: 'Domínio da Morte: gastou 1 ponto de ki e ficou com 1 PV' };
  }
  const casca = ehDoLivro(ficha, 'bruxo', 'vrgr_mortovivo', 10) && recursoPorNome(ficha, ['Casca Necrótica']);
  if (!casca || usosQueSobram(ficha, casca) < 1) return null;
  paga(casca);
  setTimeout(() => explodeACasca(nivelNaClasse(ficha, 'bruxo')), 700);
  return { hp: 1, tx: 'Casca Necrótica: explodiu e ficou com 1 PV; ganha 1 nível de exaustão' };
}
function explodeACasca(nivel) {
  const eu = meuTokenNaCena();
  if (!eu) return;
  const rolagem = rolaExpressao('2d10+' + nivel);
  const perto = [...MAPA.toks.values()].filter(t => t.id !== eu.id && opostos(t, eu) && estaDePe(t) && metrosEntre(eu, t) <= 9.1);
  perto.forEach(t => aplicaDanoDe(eu.id, t.id, rolagem.total, 'necrótico', 'Casca Necrótica'));
  const exaustao = condicoesDe(eu).includes('exausto') ? Math.min(6, (+(eu.dados || {}).exa || 1) + 1) : 1;
  salvaDadosDoToken(eu, { exa: exaustao, cond: [...new Set([...((eu.dados || {}).cond || []), 'exausto'])] });
  avisaNaMesa('👻 Casca Necrótica: ' + rolagem.total + ' necrótico em ' + (perto.length ? esc(nomesDosTokens(perto)) : 'ninguém') + '.');
}

/* ---- reduzir alguém a 0 PV (abateRecebe, 080) ----
   Toque da Morte (Longa Morte 3º): PV temporários = SAB + nível de monge, se quem caiu estava a até 1,5 m */
function toqueDaMorteFonte(ficha, contas) {
  if (!ehDoLivro(ficha, 'monge', 'scag_longamorte', 3)) return null;
  const valor = Math.max(1, contas.m.sab + nivelNaClasse(ficha, 'monge'));
  return { k: 'toquemorte', n: 'Toque da Morte', v: valor, ic: '👻', dica: 'Ao reduzir a 0 PV uma criatura a até 1,5 m de você.' };
}
function abateDosLivros(ficha, contas, aviso) {
  const fonte = aviso.u === usuarioLogado.id && toqueDaMorteFonte(ficha, contas);
  const eu = fonte && meuTokenNaCena();
  if (!eu || metrosEntre(eu, { x: aviso.x, y: aviso.y, tam: aviso.tam, dados: {} }) > 1.6) return;
  aplicaDanoDe(eu.id, eu.id, fonte.v, 'temp', fonte.n, true);
}

/* ---- ligar e desligar um dano extra (dxtog, mod/nucleo/900) ----
   Furioso de Batalha: Abandono Imprudente (6º) no Ataque Descuidado em fúria e Retaliação Espinhosa (14º) enquanto a fúria durar;
   Guerreiro Urso: +1 na CA em fúria (3º; mordida e garras em armasDosLivros) e Vigor do Urso (14º) */
const RETALIACAO_ESPINHOSA = 'Retaliação Espinhosa';
const FORMA_DE_URSO = 'Forma de Urso';
function aoLigarDanoDosLivros(id) {
  const ficha = fichaAberta();
  if (!ficha) return;
  const ligados = ficha.dmgX || {};
  const eu = (SESSAO && tokenDaFichaAberta()) || null;
  if (id === 'descuid' && ligados.descuid && ligados.furia && ehDoLivro(ficha, 'barbaro', 'scag_batalha', 6))
    recebeDoLivro({ eu }, Math.max(1, calcula(ficha).m.con), 'Abandono Imprudente', true);
  // Guerreiro Urso (Novos Arquétipos, 14º)
  if (id === 'furia' && ligados.furia && ehDoLivro(ficha, 'barbaro', 'na_urso', 14))
    recebeDoLivro({ eu }, 2 * nivelNaClasse(ficha, 'barbaro'), 'Vigor do Urso', true);
  if (id !== 'furia' || !eu) return;
  if (!ligados.furia) {
    const acabam = efeitosDoToken(eu).filter(e => e.n === RETALIACAO_ESPINHOSA || e.n === FORMA_DE_URSO);
    if (acabam.length)
      tiraEfeito(
        eu.id,
        acabam.map(e => e.id)
      );
    return;
  }
  if (ehDoLivro(ficha, 'barbaro', 'scag_batalha', 14)) pedeCondicoes([eu.id], [], RETALIACAO_ESPINHOSA, { ...porUmMinuto(eu), ret: '3', rtp: 'perfurante' });
  if (ehDoLivro(ficha, 'barbaro', 'na_urso', 3)) pedeCondicoes([eu.id], [], FORMA_DE_URSO, { ...porUmMinuto(eu), ca: 1 });
}

/* ataques que a espécie ou a subclasse dá: entram sozinhos na lista (como as Lâminas Psíquicas, 198) e saem quando deixam de valer.
   Quem já anotou uma arma com o mesmo nome fica com a sua. Chamada por desenhaFicha */
function armasDosLivros(ficha) {
  const ataque = (nome, dado, tipo, attr = 'for') => ({ nome, dado, tipo, flag: '', attr, prof: true, bonus: 0, props: [], ativa: true, kg: 0, livro: 1 });
  const emFuria = !!(ficha.dmgX || {}).furia;
  const armas = [];
  if (ehDoLivro(ficha, 'barbaro', 'scag_batalha', 3)) armas.push(ataque('Espinhos da armadura (ação bônus, em fúria)', '1d4', 'perfurante'));
  if (emFuria && ehDoLivro(ficha, 'barbaro', 'na_urso', 3))
    armas.push(ataque('Mordida de urso', '1d8', 'perfurante'), ataque('Garras de urso', '2d6', 'cortante'));
  if (ehDaEspecie(ficha, 'tabaxi')) armas.push(ataque('Garras Felinas', '1d4', 'cortante'));
  if (ehDaEspecie(ficha, 'povo_lagarto')) armas.push(ataque('Mordida', '1d6', 'perfurante'));
  if (ehDaEspecie(ficha, 'dhampir')) armas.push(ataque('Mordida Vampírica', '1d4', 'perfurante', 'con'));
  return armas;
}
function sincronizaArmasDosLivros(ficha) {
  const minhas = (ficha.armas || []).filter(arma => !arma.livro);
  const devia = armasDosLivros(ficha).filter(arma => !minhas.some(m => tiraAcentos(m.nome) === tiraAcentos(arma.nome)));
  const nomes = armas => armas.map(arma => arma.nome).join('|');
  if (nomes(devia) === nomes((ficha.armas || []).filter(arma => arma.livro))) return;
  ficha.armas = [...minhas, ...devia];
  salvaFicha(ficha);
}

/* ---- gastar um recurso que também ajuda aliados (resroll, mod/ficha/900; Surto de Ação, mod/mesa/902) ----
   Cavaleiro Dragão Púrpura: Grito de Batalha (3º) no Retomar o Fôlego e Surto Inspirador (10º) no Surto de Ação */
function aoUsarRecursoDosLivros(id, ficha) {
  const eu = SESSAO && ficha && meuTokenNaCena();
  if (!eu || !ehDoLivro(ficha, 'guerreiro', 'scag_purpura', 3)) return;
  const nivel = nivelNaClasse(ficha, 'guerreiro');
  const aliados = aliadosDoBotao(eu, 18).filter(t => t.id !== eu.id);
  if (!aliados.length) return;
  if (id === 'folego') {
    const faltando = t => (infoDoToken(t).pv || [0, 0])[1] - (infoDoToken(t).pv || [0, 0])[0];
    const curados = aliados
      .filter(t => faltando(t) > 0)
      .sort((a, b) => faltando(b) - faltando(a))
      .slice(0, 3);
    curados.forEach(t => aplicaDanoDe(eu.id, t.id, nivel, '', 'Grito de Batalha', true));
    if (curados.length) avisaNaMesa('✨ Grito de Batalha: +' + nivel + ' PV para ' + esc(nomesDosTokens(curados)) + '.');
  }
  if (id === 'surto' && nivel >= 10) {
    const quantos = nivel >= 18 ? 'dois aliados' : 'um aliado';
    avisaNaMesa('⚔ Surto Inspirador: ' + quantos + ' a até 18 m (' + esc(nomesDosTokens(aliados)) + ') pode usar a reação para um ataque com arma.');
  }
}

/* ---- salvaguardas ----
   vantagem (ajusteDaSalvaguarda, mod/mesa/130): Propósito Inabalável e Campeão Exaltado (Coroa) */
function vantagemDosLivrosNaSalvaguarda(token, atributo, condicoes) {
  const ficha = infoDoToken(token).f;
  const firme = ficha && ehDoLivro(ficha, 'paladino', 'scag_coroa', 15) && condicoes.some(c => c === 'paralisado' || c === 'atordoado');
  if (firme) return 'Propósito Inabalável';
  if (atributo !== 'sab') return '';
  const exaltado = [...MAPA.toks.values()].some(
    t => (t.id === token.id || !opostos(t, token)) && metrosEntre(t, token) <= 9.1 && efeitosDoToken(t).some(e => e.n === CAMPEAO_EXALTADO)
  );
  return exaltado ? CAMPEAO_EXALTADO : '';
}
/* depois de falhar (salvaguardaOpcoes, 20-mesa/130): Salvar as Aparências (hobgoblin) soma o número de aliados à vista, até 3 */
function salvarAsAparencias(ficha, contas, teste) {
  if (!SESSAO || !ehDaEspecie(ficha, 'hobgoblin')) return null;
  const recurso = recursoDaAcao(ficha, { recurso: 'Salvar as Aparências' }, contas);
  const eu = recurso && usosQueSobram(ficha, recurso) > 0 && meuTokenNaCena();
  const aliados = eu ? Math.min(3, aliadosPerto(9).filter(t => t.id !== eu.id).length) : 0;
  if (!aliados || teste.tot + aliados < teste.cd) return null;
  return { res: recurso.id, soma: String(aliados), texto: 'soma ' + aliados + ' (aliados à vista) ao total ' + teste.tot };
}

/* ---- reações ao dano (reacaoFicha, 20-mesa/080) ----
   Apogeu Elemental (Raivoso Elemental 14º): 2d6 + CON em quem o acertou corpo a corpo */
function reacoesDosLivros(ficha, contas, ataque) {
  const fonte = ataque && ataque.s && MAPA.toks.get(ataque.s);
  const eu = fonte && tokenDaFichaAberta();
  if (!eu || ataque.c === false || !ehDoLivro(ficha, 'barbaro', 'na_elemental', 14) || metrosEntre(eu, fonte) > 3.1) return [];
  const revida = () => {
    const rolagem = rolaExpressao('2d6' + comSinal(contas.m.con));
    aplicaDanoDe(eu.id, fonte.id, Math.max(1, rolagem.total), danoDoElemento(ficha), 'Apogeu Elemental');
  };
  return [{ n: 'Apogeu Elemental', d: 'sofre o dano e ' + nomeVisto(fonte) + ' sofre 2d6 + CON do seu elemento', fx: v => v, apos: revida }];
}
/* Vigor do Herói (Espírito Heroico 6º): −3 de dano físico não mágico, −5 no 10º (danoQuePassa, mod/mesa/131) */
function reducaoDosLivros(ficha, tipo) {
  if (!ehDoLivro(ficha, 'bruxo', 'na_heroico', 6) || /m[áa]gic/i.test(String(tipo || ''))) return 0;
  const tipos = tiposDe(tipo);
  const fisico = tipos.length > 0 && tipos.every(t => DANOS_FISICOS.includes(t));
  return fisico ? (nivelNaClasse(ficha, 'bruxo') >= 10 ? 5 : 3) : 0;
}

/* exported toqueDaMorteFonte, botoesDosLivrosExtras, acoesDosLivrosHTML, danosDosLivrosExtras, danoDaFuriaDosLivros, defesasDosLivros, danoDosLivrosNaMagia, depoisDoDanoDosLivros, quedaDosLivros, abateDosLivros, aoLigarDanoDosLivros, sincronizaArmasDosLivros, aoUsarRecursoDosLivros, vantagemDosLivrosNaSalvaguarda, salvarAsAparencias, reacoesDosLivros, reducaoDosLivros */
