/* ---------- Subclasses dos outros livros oficiais: o que cada botão faz ----------
   Botões e contas em 40-ficha/215; o mecanismo (usaAcaoDoLivro e PASSOS_DOS_LIVROS), em mod/ficha/208. */

/* salvaguarda nos inimigos do alcance (ou nos marcados): passo inteiro de um botão */
const ELEMENTOS_DO_GIGANTE = ['ácido', 'elétrico', 'fogo', 'frio', 'trovejante'];
const passoDeSalvaguarda = (eco, metros, de, dados) => ({
  eco,
  mesa: true,
  impede: semInimigos(metros),
  faz: situacao => testeDe(situacao, inimigosDoBotao(situacao.eu, metros), de, typeof dados === 'function' ? dados(situacao) : dados)
});
/* o mesmo, para um alvo só */
const passoNumAlvo = (eco, metros, de, dados) => ({
  eco,
  mesa: true,
  impede: umMarcado(metros),
  faz: situacao => testeDe(situacao, [umInimigoPerto(situacao.eu, metros)], de, typeof dados === 'function' ? dados(situacao) : dados)
});
const avisoNaMesa = (eco, texto) => ({ eco, mesa: true, faz: () => avisaNaMesa(texto) });
const repeteNoFim = (contas, at, de) => ({ rep: { at, cd: cdDaClasse(contas, de) } });
/* troca dois tokens de lugar */
function trocaDeLugar(a, b) {
  const [x, y] = [a.x, a.y];
  Object.assign(a, { x: b.x, y: b.y });
  Object.assign(b, { x, y });
  gravaMovimento(a);
  gravaMovimento(b);
}
const criaturaMinha = marca => {
  const eu = SESSAO && meuTokenNaCena();
  return (eu && [...MAPA.toks.values()].find(token => (token.dados || {})[marca] === eu.id && estaDePe(token))) || null;
};
/* atributos medianos para criaturas cujo livro não está no catálogo com os valores */
const ATRIBUTOS_COMUNS = { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 };

/* ---- Bardo dos Espíritos de 2024 ---- */
const FAZ_O_ESPIRITO = [
  ({ eu, alvo, D, contas }) => aplicaDanoDe(eu.id, alvo.id, Math.max(1, rolaExpressao('1' + D + comSinal(contas.m.car)).total), '', 'Amado', true),
  ({ eu, alvo, D, contas }) => aplicaDanoDe(eu.id, alvo.id, Math.max(1, rolaExpressao('1' + D + comSinal(contas.m.car)).total), 'energia', 'Atirador'),
  ({ eu, alvo, D }) => pedeCondicoes([alvo.id], [], 'Vingador', { ...ateMeuProximoTurno(eu, true), ret: '1' + D, rtp: 'energia' }),
  ({ alvo }) =>
    podeMexerNoToken(alvo)
      ? comecaTeleporte(alvo, 9, 'Renegado')
      : avisaNaMesa('🌀 Renegado: ' + esc(nomeVisto(alvo)) + ' pode usar a reação para se teletransportar até 9 m.'),
  ({ eu, alvo }) => pedeCondicoes([alvo.id], [], 'Vidente', { ...ateMeuProximoTurno(eu), aa: 1, sm: 1, nt: 'vantagem em todo teste de d20' }),
  ({ eu, alvo, D, ficha }) => {
    aplicaDanoDe(eu.id, alvo.id, rolaExpressao('1' + D).total + nivelNaClasse(ficha, 'bardo'), 'temp', 'Andarilho', true);
    pedeCondicoes([alvo.id], [], 'Andarilho (enquanto tiver os PV temporários)', { src: eu.id, vp: 3 });
  },
  s =>
    testeDe(s, [s.alvo], 'car', {
      at: 'sab',
      nome: 'Trapaceiro',
      dano: { expr: '2' + s.D, tipo: 'psíquico', metade: true },
      cond: ['enfeiticado'],
      ef: ateMeuProximoTurno(s.eu)
    }),
  ({ eu, alvo, D }) =>
    pedeCondicoes([alvo.id], ['invisivel'], 'Sombra', {
      src: eu.id,
      n: 1,
      q: 'fim',
      anc: 'alvo',
      atk: 2,
      nt: 'ao acabar, quem está a 1,5 m faz CON ou sofre 2' + D + ' necrótico'
    }),
  s => testeDe(s, [s.alvo], 'car', { at: 'des', nome: 'Incendiário', dano: { expr: '4' + s.D, tipo: 'fogo', metade: true } }),
  s => testeDe(s, inimigosDoBotao(s.eu, 9), 'car', { at: 'sab', nome: 'Covarde', cond: ['amedrontado'], ef: { ...ateMeuProximoTurno(s.eu), vel: 0.5 } }),
  s => testeDe(s, inimigosDoBotao(s.eu, 9), 'car', { at: 'for', nome: 'Bruto', dano: { expr: '3' + s.D, tipo: 'trovejante', metade: true }, cond: ['caido'] }),
  ({ eu, alvo, D }) => {
    aplicaDanoDe(eu.id, alvo.id, rolaExpressao('2' + D).total, '', 'Sacerdote', true);
    const curaveis = ['cego', 'surdo', 'enfeiticado', 'envenenado', 'paralisado', 'atordoado'];
    condicoesDe(alvo)
      .filter(c => curaveis.includes(c))
      .forEach(c => restauraCondicao(alvo.id, c, 'Sacerdote'));
  }
];
const ESPIRITO_CONTRA_INIMIGO = [2, 7, 9, 10, 11];
function liberaEspirito(situacao) {
  const { ficha, eu } = situacao;
  const { n, d } = ficha.conto24;
  const alvo = marcadosNoAlcance(eu, 9)[0] || eu;
  FAZ_O_ESPIRITO[n - 1]({ ...situacao, alvo, D: 'd' + d });
  mudaFicha(f => {
    delete f.conto24;
  });
}

/* ---- Arqueiro Arcano de 2024. D = dado do Tiro Arcano; quem não tem salvaguarda só soma o dano ---- */
const TIROS_ARCANOS = {
  banidor: { n: 'Banidor', dados: 1, tipo: 'psíquico', at: 'car', cond: ['incapacitado'], nt: 'some do plano' },
  sedutor: { n: 'Sedutor', dados: 2, tipo: 'psíquico', at: 'sab', cond: ['enfeiticado'] },
  explosivo: { n: 'Explosivo', dados: 2, tipo: 'energia', raio: 3 },
  debilitante: { n: 'Debilitante', dados: 2, tipo: 'necrótico', at: 'con', cond: ['envenenado'], nt: 'causa um dado do tiro a menos de dano' },
  agarrador: { n: 'Agarrador', dados: 1, tipo: 'cortante', at: 'for', cond: ['contido'], minuto: true },
  perfurante: { n: 'Perfurante', dados: 2, tipo: 'perfurante', at: 'des', soDano: true },
  rastreador: { n: 'Rastreador', dados: 2, tipo: 'energia', at: 'des', soDano: true },
  sombrio: { n: 'Sombrio', dados: 1, tipo: 'psíquico', at: 'sab', cond: ['cego'] }
};
function atiraArcano(situacao) {
  const { eu, contas, recurso, escolha } = situacao;
  const tiro = TIROS_ARCANOS[escolha];
  const nome = 'Tiro ' + tiro.n;
  const expressao = recurso.roll.replace(/^\d+/, tiro.dados);
  const alvos = marcadosSemMim(eu);
  // Perfurante e Rastreador trocam o ataque por DES (some o dano da arma à parte)
  if (tiro.soDano) return testeDe(situacao, alvos, 'int', { at: tiro.at, nome, dano: { expr: expressao, tipo: tiro.tipo, metade: true } });
  const [alvo] = alvos;
  const { total } = rolaExpressao(expressao);
  const atingidos = tiro.raio ? [...MAPA.toks.values()].filter(token => estaDePe(token) && metrosEntre(alvo, token) <= tiro.raio + 0.1) : [alvo];
  atingidos.forEach(token => aplicaDanoDe(eu.id, token.id, total, tiro.tipo, nome));
  mostraRolagem({ label: nome, total, det: esc(tiro.tipo + ' · ' + nomesDosTokens(atingidos)), mudo: true });
  if (!tiro.at) return;
  const duracao = tiro.minuto ? { ...porUmMinuto(eu), rep: { at: 'for', cd: cdDaClasse(contas, 'int') } } : { src: eu.id, n: 1, q: 'fim', anc: 'alvo' };
  testeDe(situacao, [alvo], 'int', { at: tiro.at, nome, cond: tiro.cond, ef: { ...duracao, ...(tiro.nt ? { nt: tiro.nt } : {}) } });
}

/* ---- Paladino dos Gênios Nobres ---- */
function destroiComGenio(situacao) {
  const { eu, escolha } = situacao;
  const alvo = umInimigoPerto(eu, 36);
  if (escolha === 'dao') return pedeCondicoes([alvo.id], ['agarrado', 'contido'], 'Esmagamento do Dao', { src: eu.id });
  if (escolha === 'djinni') {
    pedeCondicoes([eu.id], [], 'Fuga do Djinni', {
      ...ateMeuProximoTurno(eu, true),
      res: 'concussão, cortante, perfurante',
      nt: 'imune a agarrado, caído e contido'
    });
    return comecaTeleporte(eu, 9, 'Fuga do Djinni');
  }
  if (escolha === 'marid')
    return testeDe(situacao, [alvo, ...vizinhosDe(alvo, eu, 3)], 'car', {
      at: 'for',
      nome: 'Onda do Marid',
      cond: ['caido'],
      ef: { src: eu.id, emp: 1, mt: 4.5 }
    });
  const outro = vizinhosDe(alvo, eu, 9)[0];
  [alvo, outro].filter(Boolean).forEach(token => aplicaDanoDe(eu.id, token.id, rolaExpressao('2d4').total, 'fogo', 'Fúria do Efreeti'));
}
/* inimigos meus a até tantos metros de um alvo, sem contar ele */
const vizinhosDe = (alvo, eu, metros) =>
  [...MAPA.toks.values()].filter(token => token.id !== alvo.id && opostos(token, eu) && estaDePe(token) && metrosEntre(alvo, token) <= metros + 0.1);

/* ---- Herdeiro dos Três: Sede de Sangue e Aura de Malevolência ---- */
function sedeDeSangue({ eu, ficha, contas }) {
  const [, tipo] = DEUSES_DA_ALIANCA[ficha.alianca] || ['', 'necrótico'];
  if (nivelNaClasse(ficha, 'ladino') >= 13)
    inimigosSemMarca(eu, 3).forEach(token => aplicaDanoDe(eu.id, token.id, Math.max(1, contas.m.int), tipo, 'Aura de Malevolência'));
  comecaTeleporte(eu, 9, 'Sede de Sangue');
}

/* ---- criaturas ---- */
function chamaVestigio({ ficha, contas, escolha }) {
  const [nome, resiste] = VESTIGIOS[escolha];
  const nivel = nivelNaClasse(ficha, 'bruxo');
  mudaFicha(f => {
    f.vestigio = escolha;
  });
  const monstro = monstroSimples({
    id: 'vestigio',
    nome: 'Vestígio ' + nome,
    tipoM: nome,
    ca: 13 + contas.m.car,
    pv: 4 + 4 * nivel,
    desl: '9 m, Voo 9 m (pairar)',
    at: ATRIBUTOS_COMUNS,
    res: resiste,
    tr: [
      {
        n: 'Vínculo',
        t: 'Age no seu turno e só se esquiva, a não ser que você gaste a ação bônus ou um ataque. Soma a sua proficiência em testes e salvaguardas.'
      }
    ],
    ac: [
      {
        n: 'Golpe',
        atk: contas.pb + contas.m.car,
        a: 'mag',
        al: 'alcance 1,5 m ou distância 18 m',
        dano: '1d6' + comSinal(3 + contas.m.car),
        td: resiste,
        t: ''
      }
    ],
    r: 'Vestígio de ' + (ficha.nome || 'bruxo')
  });
  criaturaNoMapa(ficha, monstro, 'vestDe', '#7a6bb0');
}
const VESTIGIOS = { celestial: ['Celestial', 'radiante'], corruptor: ['Corruptor', 'fogo'], mortovivo: ['Morto-vivo', 'necrótico'] };
function usaPoderDivino(situacao) {
  const { eu, contas, ficha } = situacao;
  const forma = ficha.vestigio || 'celestial';
  if (forma === 'celestial') {
    const alvo = aliadoOuEu(eu, 18);
    aplicaDanoDe(eu.id, alvo.id, Math.max(1, rolaExpressao('2d8' + comSinal(contas.m.car)).total), '', 'Poder Divino', true);
    return ['cego', 'surdo', 'envenenado'].filter(c => condicoesDe(alvo).includes(c)).forEach(c => restauraCondicao(alvo.id, c, 'Poder Divino'));
  }
  if (forma === 'corruptor') {
    const vestigio = criaturaMinha('vestDe');
    return vestigio ? trocaDeLugar(eu, vestigio) : mostraAviso('Poder Divino: chame o vestígio primeiro.');
  }
  const alvo = umInimigoPerto(eu, 36);
  if (!alvo) return mostraAviso('Poder Divino: marque (🎯) o alvo.');
  pedeCondicoes([alvo.id], [], 'Poder Divino', { ...porUmMinuto(eu), dsrc: 1, nt: 'também para atacar o vestígio' });
}
function manifestaEco({ ficha, contas }) {
  const monstro = monstroSimples({
    id: 'eco',
    nome: 'Eco',
    tipoM: 'Eco',
    ca: 14 + contas.pb,
    pv: 1,
    desl: '9 m, Voo 9 m (pairar)',
    at: { ...contas.at },
    imuC: 'Enfeitiçado, Amedrontado, Agarrado, Caído, Contido, Envenenado, Paralisado, Atordoado, Cego, Surdo, Exausto, Petrificado, Inconsciente',
    tr: [
      {
        n: 'Imagem',
        t: 'Você a move até 9 m no seu turno, sem ação. Some se terminar o turno a mais de 9 m de você. Os seus ataques podem sair do espaço dela.'
      }
    ],
    ac: [],
    r: 'Eco de ' + (ficha.nome || 'guerreiro')
  });
  criaturaNoMapa(ficha, monstro, 'ecoDe', '#4b5b78');
}
function invocaDraco({ ficha, contas, escolha }) {
  const nivel = nivelNaClasse(ficha, 'patrulheiro');
  const extra = nivel >= 15 ? '2d6' : nivel >= 7 ? '1d6' : '';
  const monstro = monstroSimples({
    id: 'draco',
    nome: 'Draco de ' + escolha,
    tipoM: 'Dragão',
    tam: nivel >= 15 ? 'Grande' : nivel >= 7 ? 'Médio' : 'Pequeno',
    ca: 14 + contas.pb,
    pv: 5 + 5 * nivel,
    desl: nivel >= 7 ? '12 m, Voo 12 m' : '12 m',
    at: ATRIBUTOS_COMUNS,
    imu: escolha,
    tr: [
      { n: 'Vínculo', t: 'Age logo depois de você e só se esquiva, a não ser que você gaste a ação bônus para comandá-lo.' },
      { n: 'Golpes Infundidos', t: 'Reação: quando alguém que ele veja a até 9 m acerta com uma arma, o ataque causa +1d6 de ' + escolha + '.' }
    ],
    ac: [
      {
        n: 'Mordida',
        atk: contas.pb + contas.m.sab,
        a: 'mag',
        al: 'alcance 1,5 m',
        dano: '1d6+' + contas.pb + (extra ? '+' + extra : ''),
        td: 'Perfurante',
        t: extra ? 'Do dano, ' + extra + ' é de ' + escolha + '.' : ''
      }
    ],
    r: 'Draco de ' + (ficha.nome || 'patrulheiro') + ' (' + nivel + 'º nível)'
  });
  criaturaNoMapa(ficha, monstro, 'dracoDe', '#6b8f5b');
}
async function criaReanimado({ eu, ficha, contas }) {
  const nivel = nivelNaClasse(ficha, 'artifice');
  const explosao = nivel >= 9 ? '4d4' : '2d4';
  const monstro = monstroSimples({
    id: 'reanimado',
    nome: 'Companheiro Reanimado',
    tipoM: 'Morto-vivo',
    ca: 10 + contas.m.int,
    pv: 5 + 5 * nivel,
    desl: '9 m',
    at: ATRIBUTOS_COMUNS,
    res: 'necrótico, veneno',
    imuC: 'Enfeitiçado, Envenenado, Exausto',
    tr: [
      { n: 'Vínculo', t: 'Age no seu turno e só se esquiva, a não ser que você gaste a ação bônus. Dano elétrico o cura.' },
      { n: 'Explosão', t: 'Ao morrer: quem está a 3 m faz DES CD ' + cdDaClasse(contas, 'int') + ' ou sofre ' + explosao + ' necrótico, metade se passar.' }
    ],
    ac: [
      {
        n: 'Golpe Pavoroso',
        atk: contas.pb + contas.m.int,
        a: 'mag',
        al: 'alcance 1,5 m',
        dano: '1d4' + comSinal(contas.m.int),
        td: 'Necrótico',
        t: 'O alvo não faz ataques de oportunidade até o começo do próximo turno dele.'
      },
      { n: 'Explosão', atk: '', sv: 'des', cd: cdDaClasse(contas, 'int'), dano: explosao, td: 'Necrótico', t: 'Metade se passar. Use quando ele morrer.' }
    ],
    r: 'Companheiro reanimado de ' + (ficha.nome || 'artífice')
  });
  await criaturaNoMapa(ficha, modificaReanimado(ficha, contas, monstro), 'reanDe', '#6b7a6b'); // 248
  depoisDeReanimar(eu, ficha, contas);
}

/* ---- cair a 0 PV (quedaDosLivros, mod/ficha/208) ----
   Casca Necrótica de 2024 e Guardião Ancestral: voltam com o dobro do nível em PV */
function quedaDosOficiais(ficha, contas) {
  const volta = (classe, chave, nivel, nome, rotulo) => {
    const recurso = oficial(classe, chave, nivel)(ficha) && recursosDaFicha(ficha, contas).find(r => r.n === nome);
    if (!recurso || usosQueSobram(ficha, recurso) < 1) return null;
    ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
    const pv = Math.min(contas.pv, 2 * nivelNaClasse(ficha, classe));
    return { hp: pv, tx: rotulo + ': ficou de pé com ' + pv + ' PV' };
  };
  const casca = volta('bruxo', 'rv24_mortovivo24', 10, 'Ressurreição Profana', 'Casca Necrótica');
  if (casca) {
    setTimeout(() => explodeACasca24(contas), 700);
    return casca;
  }
  return volta('patrulheiro', 'rv24_oco', 15, 'Guardião Ancestral (voltar à luta)', 'Guardião Ancestral');
}
function explodeACasca24(contas) {
  const eu = meuTokenNaCena();
  const perto = eu ? inimigosSemMarca(eu, 9) : [];
  if (perto.length)
    testeDe({ eu, contas }, perto, 'car', {
      at: 'con',
      nome: 'Casca Necrótica',
      dano: { expr: '2d10' + comSinal(contas.m.car), tipo: 'necrótico', metade: true }
    });
  avisaNaMesa('👻 Casca Necrótica: você ganha 1 nível de exaustão.');
}
/* Força do Túmulo de 2024: CAR CD 5 + o dano; se passar, fica com CAR + nível de feiticeiro e gasta o uso */
function forcaDoTumulo24(ficha, contas, dano) {
  const recurso = recursosDaFicha(ficha, contas).find(r => r.n === 'Força do Túmulo');
  if (!recurso || usosQueSobram(ficha, recurso) < 1) return null;
  const cd = 5 + dano;
  const teste = rolaExpressao('1d20' + comSinal(contas.sv.car));
  const passou = teste.total >= cd;
  if (passou) ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
  const pv = passou ? Math.max(1, Math.min(contas.pv, contas.m.car + nivelNaClasse(ficha, 'feiticeiro'))) : 0;
  return { hp: pv, tx: 'Força do Túmulo: CAR ' + teste.total + ' contra CD ' + cd + (passou ? ', ficou de pé com ' + pv + ' PV' : ', não resistiu') };
}
/* Surto de Ação (aoUsarRecursoDosLivros, mod/ficha/208): Surto de Incentivo do Porta-Estandarte */
function surtoDeIncentivo(ficha, eu) {
  if (!oficial('guerreiro', 'fr24_estandarte', 10)(ficha)) return;
  const metros = nivelNaClasse(ficha, 'guerreiro') >= 18 ? 18 : 9;
  const aliados = aliadosDoBotao(eu, metros)
    .filter(token => token.id !== eu.id)
    .slice(0, Math.max(1, calcula(ficha).m.car));
  if (aliados.length) avisaNaMesa('⚔ Surto de Incentivo: ' + esc(nomesDosTokens(aliados)) + ' podem usar a reação para atacar ou andar sem provocar ataques.');
}

const umDosElementos = lista => ({ escolhas: comoEscolhas(lista) });
const ELEMENTOS_DE_FIZBAN = ['ácido', 'elétrico', 'fogo', 'frio', 'veneno'];
const danoDaAura = (contas, ficha) => (nivelNaClasse(ficha, 'patrulheiro') >= 11 ? { scura: 1, sr: 1 } : {});
const auraInquietante = situacao => {
  const { eu, ficha, contas } = situacao;
  const perto = inimigosSemMarca(eu, 3);
  if (perto.length)
    testeDe(situacao, perto, 'sab', {
      at: 'sab',
      nome: 'Aura Inquietante',
      cond: ['amedrontado'],
      ef: { ...ateMeuProximoTurno(eu), ...danoDaAura(contas, ficha) }
    });
};
const curaDoGrupo = (eu, contas, atributo, metros) => aliadosDoBotao(eu, metros).slice(0, Math.max(1, contas.m[atributo]));

/* Golpes Perturbadores (Cavaleiro do Pesar, 10º) */
const PERTURBADORES = {
  apatico: eu => ({ at: 'sab', nome: 'Apático', cond: ['incapacitado'], ef: ateMeuProximoTurno(eu) }),
  perdido: eu => ({ at: 'car', nome: 'Perdido', cond: ['cego'], ef: { src: eu.id, n: 1, q: 'fim', anc: 'alvo', vel0: 1 } }),
  exausto: eu => ({ at: 'con', nome: 'Exausto', cond: ['exausto'], ef: ateMeuProximoTurno(eu, true) })
};
Object.assign(PASSOS_DOS_LIVROS, {
  /* Gigantes */
  elemcutelo: { ...umDosElementos(ELEMENTOS_DO_GIGANTE), faz: guardaNaFicha('elemCutelo') },
  arremessapod: passoNumAlvo('bo', 4.5, 'for', {
    at: 'for',
    nome: 'Arremesso Poderoso',
    cond: [],
    ef: { nt: 'arremessado até 9 m: arraste o token; cai se terminar no ar', n: 1, q: 'ini', anc: 'alvo' }
  }),
  /* Faerûn */
  eclipse: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 18).length === 1 ? '' : 'marque (🎯) o aliado que recebe a Inspiração.'),
    faz({ eu, ficha, recurso }) {
      pedeCondicoes([aliadosMarcados(eu, 18)[0].id], [], 'Inspiração de Bardo', { ...porUmaHora(eu), bi: recurso.roll.replace(/^1/, '') });
      pedeCondicoes([eu.id], ['invisivel'], 'Eclipse Inspirador', { ...ateMeuProximoTurno(eu), atk: 2 });
      if (nivelNaClasse(ficha, 'bardo') >= 14) {
        pedeCondicoes([aliadosMarcados(eu, 18)[0].id], ['invisivel'], 'Eclipse Inspirador', {
          ...ateMeuProximoTurno(eu),
          atk: 2,
          nt: 'pode usar a reação para se teletransportar até 9 m'
        });
      }
      comecaTeleporte(eu, 9, 'Eclipse Inspirador');
    }
  },
  vitalunar: {
    mesa: true,
    escolhas: ({ ficha, recurso }) => [
      ['dado', '1' + recurso.roll.replace(/^1/, '') + ' (gasta Inspiração)'],
      ...(nivelNaClasse(ficha, 'bardo') >= 14 ? [['livre', '1d6, sem gastar']] : [])
    ],
    custo: ({ escolha }) => (escolha === 'livre' ? 0 : 1),
    faz({ eu, recurso, escolha }) {
      const alvo = aliadoOuEu(eu, 36);
      aplicaDanoDe(eu.id, alvo.id, rolaExpressao(escolha === 'livre' ? '1d6' : recurso.roll).total, '', 'Vitalidade Lunar', true);
      pedeCondicoes([alvo.id], [], 'Vitalidade Lunar', { src: eu.id, vp: 3, n: 1, q: 'fim', anc: 'alvo' });
    }
  },
  presciencia: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Presciência Divina', { ...porUmaHora(eu), aa: 1, sm: 1, nt: 'vantagem em todo teste de d20' })
  },
  fogomagico: {
    mesa: true,
    escolhas: ({ ficha }) => {
      const dado = nivelNaClasse(ficha, 'feiticeiro') >= 14 ? '1d8' : '1d4';
      return [
        ['temp', 'Chamas Revigorantes: PV temporários'],
        ['fogo', dado + ' de fogo'],
        ['radiante', dado + ' radiante']
      ];
    },
    faz(situacao) {
      const { eu, ficha, contas, escolha } = situacao;
      const forte = nivelNaClasse(ficha, 'feiticeiro') >= 14;
      if (escolha !== 'temp') {
        if (!umInimigoPerto(eu, 9)) return mostraAviso('Fogo Radiante: marque (🎯) alguém a até 9 m.');
        return fereUm(situacao, forte ? '1d8' : '1d4', escolha, 'Fogo Radiante');
      }
      const valor = rolaExpressao('1d4' + comSinal(contas.m.car)).total + (forte ? nivelNaClasse(ficha, 'feiticeiro') : 0);
      aplicaDanoDe(eu.id, aliadoOuEu(eu, 9).id, Math.max(1, valor), 'temp', 'Chamas Revigorantes', true);
    }
  },
  coroafogo: {
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Coroa de Fogo Mágico', { ...porUmMinuto(eu), vv: 18, nt: '1×/turno: gaste até CAR dados de vida para reduzir o dano' })
  },
  recgrupo: {
    mesa: true,
    faz({ eu, ficha, contas }) {
      const nivel = nivelNaClasse(ficha, 'guerreiro');
      const curados = curaDoGrupo(eu, contas, 'car', nivel >= 18 ? 18 : 9);
      curados.forEach(token => aplicaDanoDe(eu.id, token.id, rolaExpressao('1d4+' + nivel).total, '', 'Recuperação em Grupo', true));
      if (nivel >= 7) pedeCondicoes(idsDos(curados), [], 'Táticas de Equipe', { ...ateMeuProximoTurno(eu), aa: 1, sm: 1, nt: 'vantagem em todo teste de d20' });
    }
  },
  sedesangue: { eco: 're', mesa: true, faz: sedeDeSangue },
  alianca: {
    escolhas: () => Object.entries(DEUSES_DA_ALIANCA).map(([id, [nome, tipo]]) => [id, nome + ' (resistência a ' + tipo + ')']),
    faz: guardaNaFicha('alianca')
  },
  aterroriza: {
    ...passoNumAlvo('', 36, 'des', ({ eu, contas }) => ({
      at: 'sab',
      nome: 'Aterrorizar',
      cond: ['amedrontado'],
      ef: { ...porUmMinuto(eu), ...repeteNoFim(contas, 'sab', 'des'), vx: 1 }
    }))
  },
  destelem: {
    mesa: true,
    impede: umMarcado(36),
    escolhas: () => [
      ['dao', 'Dao: agarra e prende'],
      ['djinni', 'Djinni: teletransporte e resistência'],
      ['efreeti', 'Efreeti: 2d4 de fogo em dois'],
      ['marid', 'Marid: empurra e derruba']
    ],
    faz: destroiComGenio
  },
  auraelem: {
    mesa: true,
    ...umDosElementos(ELEMENTOS_DO_GIGANTE),
    faz({ eu, ficha, escolha }) {
      const protegidos = [eu, ...aliadosPerto(nivelNaClasse(ficha, 'paladino') >= 18 ? 9 : 3).filter(token => token.id !== eu.id)];
      pedeCondicoes(idsDos(protegidos), [], 'Aura de Proteção Elemental', { ...ateMeuProximoTurno(eu), res: escolha });
    }
  },
  herdeiro: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Herdeiro Nobre', { ...porMinutos(eu, 10), vv: 18, nt: 'reação: um teste que falhou na sua aura dá certo' })
  },
  geadacacador: {
    faz: situacao => recebeDoLivro(situacao, rolaExpressao('1d10+' + nivelNaClasse(situacao.ficha, 'patrulheiro')).total, 'Geada do Caçador', true)
  },
  almafort: {
    eco: 'ac',
    mesa: true,
    faz({ eu, ficha, contas }) {
      const curados = curaDoGrupo(eu, contas, 'sab', 36);
      curados.forEach(token =>
        aplicaDanoDe(eu.id, token.id, rolaExpressao('1d10+' + nivelNaClasse(ficha, 'patrulheiro')).total, '', 'Alma Fortificante', true)
      );
      pedeCondicoes(idsDos(curados), [], 'Alma Fortificante', { ...porUmaHora(eu), nt: 'vantagem contra amedrontado' });
    }
  },
  assombra: {
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Assombração Congelada', {
        ...porUmaHora(eu),
        imu: 'frio',
        nt: 'imune a agarrado, caído e contido; atravessa criaturas e objetos'
      })
  },
  assombrafrio: {
    mesa: true,
    impede: ({ eu }) =>
      !efeitosDoToken(eu).some(e => e.n === 'Assombração Congelada')
        ? 'assuma a forma espectral primeiro.'
        : inimigosSemMarca(eu, 4.5).length
          ? ''
          : 'ninguém a até 4,5 m.',
    faz({ eu }) {
      const { total } = rolaExpressao('2d4');
      inimigosSemMarca(eu, 4.5).forEach(token => aplicaDanoDe(eu.id, token.id, total, 'frio', 'Assombração Congelada'));
    }
  },
  /* Ravenloft */
  espirito24: {
    eco: 'bo',
    escolhas: ({ recurso }) => ESPIRITOS_DE_2024.slice(0, +(recurso.roll.match(/d(\d+)/) || [])[1] || 6).map((nome, i) => [String(i + 1), i + 1 + '. ' + nome]),
    faz: ({ escolha, recurso }) =>
      mudaFicha(ficha => {
        ficha.conto24 = { n: +escolha, d: +(recurso.roll.match(/d(\d+)/) || [])[1] || 6 };
      })
  },
  libera24: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu, ficha }) =>
      ESPIRITO_CONTRA_INIMIGO.includes(ficha.conto24.n) && !inimigosDoBotao(eu, 9).length
        ? 'ninguém a até 9 m.'
        : ESPIRITO_CONTRA_INIMIGO.slice(0, 3).includes(ficha.conto24.n) && !marcadosNoAlcance(eu, 9).length
          ? 'marque (🎯) o alvo a até 9 m.'
          : '',
    faz: liberaEspirito
  },
  pavor24: {
    eco: 'bo',
    faz(situacao) {
      PASSOS_DOS_LIVROS.pavor.faz(situacao);
      const { eu, ficha, contas } = situacao;
      if (eu && nivelNaClasse(ficha, 'bruxo') >= 14)
        pedeCondicoes([eu.id], [], 'Pavor Superior', {
          ...porUmMinuto(eu),
          vv: contas.desl,
          res: 'concussão, cortante, perfurante',
          nt: 'atravessa criaturas e objetos'
        });
    }
  },
  caminhosep24: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(9),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 9).id], [], 'Caminho para a Sepultura', { ...ateMeuProximoTurno(eu), aa: -1, sm: -1 })
  },
  fechasep24: {
    mesa: true,
    impede: ({ eu }) => {
      const alvo = umInimigoPerto(eu, 36);
      return alvo && efeitosDoToken(alvo).some(e => e.n === 'Caminho para a Sepultura') ? '' : 'marque (🎯) o amaldiçoado.';
    },
    faz(situacao) {
      const alvo = umInimigoPerto(situacao.eu, 36);
      fereUm(situacao, String(nivelNaClasse(situacao.ficha, 'clerigo')), 'necrótico', 'Caminho para a Sepultura');
      encerraEfeito(alvo, 'Caminho para a Sepultura');
    }
  },
  guardalma24: {
    mesa: true,
    faz: ({ eu, ficha }) => aplicaDanoDe(eu.id, aliadoOuEu(eu, 18).id, 2 * nivelNaClasse(ficha, 'clerigo'), '', 'Guardião de Almas', true)
  },
  andasombra24: PASSOS_DOS_LIVROS.andasombra,
  umbral24: { mesa: true, faz: PASSOS_DOS_LIVROS.umbral.faz },
  fantasmal24: PASSOS_DOS_LIVROS.fantasmal,
  iraselvagem: {
    eco: 'bo',
    mesa: true,
    faz(situacao) {
      const { eu, ficha } = situacao;
      pedeCondicoes([eu.id], [], 'Ira Selvagem', { ...porUmMinuto(eu), ca: nivelNaClasse(ficha, 'patrulheiro') >= 11 ? 2 : 1 });
      auraInquietante(situacao);
    }
  },
  aurainquieta: { mesa: true, impede: ({ eu }) => (inimigosSemMarca(eu, 3).length ? '' : 'ninguém a até 3 m.'), faz: auraInquietante },
  podfaminto: {
    impede: abaixoDaMetade,
    faz: situacao => recebeDoLivro(situacao, Math.max(1, rolaExpressao('1d10' + comSinal(situacao.contas.m.sab)).total), 'Poder Faminto')
  },
  choquevida: {
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 18).length === 1 ? '' : 'marque (🎯) o aliado caído.'),
    faz(situacao) {
      const { eu, ficha } = situacao;
      const nivel = nivelNaClasse(ficha, 'artifice');
      const [alvo] = aliadosMarcados(eu, 18);
      aplicaDanoDe(eu.id, alvo.id, nivel, '', 'Choque de Vida', true);
      const perto = vizinhosDe(alvo, eu, 3);
      if (perto.length)
        testeDe(situacao, perto, 'int', {
          at: 'des',
          nome: 'Choque de Vida',
          dano: { expr: (nivel >= 17 ? 4 : nivel >= 11 ? 3 : 2) + 'd4', tipo: 'elétrico', metade: true }
        });
    }
  },
  reanima: { eco: 'ac', mesa: true, faz: criaReanimado },
  /* Eberron e Drops */
  saltoportal: {
    mesa: true,
    faz({ eu }) {
      gravaEconomia(eu, { dx: (+economiaDe(eu).dx || 0) - 0.5 });
      comecaTeleporte(eu, 3, 'Salto de Portal');
    }
  },
  protdaninho: {
    eco: 'bo',
    mesa: true,
    faz({ eu, ficha }) {
      gravaEconomia(eu, { des: 1, dx: (+economiaDe(eu).dx || 0) + 1 });
      const resiste = nivelNaClasse(ficha, 'druida') >= 14 ? { res: 'concussão, cortante, perfurante' } : {};
      pedeCondicoes([eu.id], [], 'Protetores Daninhos', { ...porMinutos(eu, 10), livre: 1, ...resiste });
    }
  },
  infestaalvo: passoNumAlvo('', 36, 'sab', ({ eu }) => ({
    at: 'con',
    nome: 'Infestar',
    dano: { expr: '1d8', tipo: 'necrótico', metade: false },
    cond: [],
    ef: { src: eu.id, emp: 1, mt: 3 }
  })),
  desespero: {
    mesa: true,
    impede: umMarcado(36),
    escolhas: ({ ficha }) => [
      ['dano', 'Só o dano'],
      ['abandonado', 'Abandonado: INT ou surdo e sem aliados'],
      ['pavor', 'Pavor: desvantagem na próxima salvaguarda'],
      ...(nivelNaClasse(ficha, 'guerreiro') >= 10
        ? [
            ['apatico', 'Apático: SAB ou incapacitado'],
            ['perdido', 'Perdido: CAR ou cego e parado'],
            ['exausto', 'Exausto: CON ou 1 de exaustão']
          ]
        : [])
    ],
    faz(situacao) {
      const { eu, escolha, recurso } = situacao;
      const alvo = umInimigoPerto(eu, 36);
      fereUm(situacao, recurso.roll, 'psíquico', 'Golpe Desesperador');
      if (PERTURBADORES[escolha]) testeDe(situacao, [alvo], 'sab', PERTURBADORES[escolha](eu));
      if (escolha === 'pavor') pedeCondicoes([alvo.id], [], 'Pavor', { ...ateMeuProximoTurno(eu), sm: -1, uds: 1 });
      if (escolha === 'abandonado')
        testeDe(situacao, [alvo], 'sab', {
          at: 'int',
          nome: 'Abandonado',
          cond: ['surdo'],
          ef: { ...ateMeuProximoTurno(eu, true), nt: 'vê todos como inimigos' }
        });
    }
  },
  aparicao: {
    mesa: true,
    faz(situacao) {
      const { eu, ficha, contas } = situacao;
      const alvos = marcadosNoAlcance(eu, 12);
      const dado = recursosDaFicha(ficha, contas).find(r => r.n === 'Golpes Desesperadores');
      if (alvos.length)
        testeDe(situacao, alvos, 'sab', {
          at: 'sab',
          nome: 'Aparição Temida',
          dano: { expr: dado.roll, tipo: 'psíquico', metade: true },
          cond: ['amedrontado'],
          ef: ateMeuProximoTurno(eu, true)
        });
      comecaTeleporte(eu, 9, 'Aparição Temida');
    }
  },
  mantoluto: {
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Manto do Luto', { ...porUmMinuto(eu), livre: 1, nt: 'imune a enfeitiçado e amedrontado' })
  },
  /* Arcana Unleashed */
  vestigio: { mesa: true, escolhas: () => Object.entries(VESTIGIOS).map(([id, [nome]]) => [id, nome]), faz: chamaVestigio },
  poderdivino: { eco: 'bo', mesa: true, faz: usaPoderDivino },
  modmagia: {
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) =>
      pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Modificar Magia', { ...ateMeuProximoTurno(eu), ds: '-1d6', nt: 'só na primeira salvaguarda' })
  },
  tiroarcano: {
    mesa: true,
    impede: ({ eu }) => (marcadosSemMim(eu).length ? '' : 'marque (🎯) o alvo.'),
    escolhas: ({ recurso }) =>
      Object.entries(TIROS_ARCANOS).map(([id, tiro]) => [id, tiro.n + ' (' + recurso.roll.replace(/^\d+/, tiro.dados) + ' ' + tiro.tipo + ')']),
    faz: atiraArcano
  },
  transposicao24: {
    eco: 'bo',
    mesa: true,
    faz({ eu, ficha }) {
      const metros = nivelNaClasse(ficha, 'mago') >= 6 ? 18 : 9;
      const [aliado] = aliadosMarcados(eu, metros);
      if (aliado && podeMexerNoToken(aliado)) return trocaDeLugar(eu, aliado);
      comecaTeleporte(eu, metros, 'Transposição Benigna');
    }
  },
  invocadura: {
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 36).length ? '' : 'marque (🎯) as criaturas que você invocou.'),
    faz({ eu, ficha }) {
      const invocadas = aliadosMarcados(eu, 36);
      invocadas.forEach(token => aplicaDanoDe(eu.id, token.id, 2 * nivelNaClasse(ficha, 'mago'), 'temp', 'Invocações Duradouras', true));
      const resiste = TIPOS_DE_DANO.filter(tipo => !['energia', 'necrótico', 'psíquico', 'radiante'].includes(tipo)).join(', ');
      pedeCondicoes(idsDos(invocadas), [], 'Invocações Duradouras', { src: eu.id, res: resiste, nt: 'enquanto tiver os PV temporários' });
    }
  },
  hipnotico24: passoNumAlvo('ac', 3, 'int', ({ eu }) => ({
    at: 'sab',
    nome: 'Presença Hipnótica',
    cond: ['enfeiticado', 'incapacitado'],
    ef: { ...porUmMinuto(eu), vel0: 1, nt: 'acaba se sofrer dano ou ficar a mais de 3 m' }
  })),
  colhemorto: {
    eco: 're',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 36).length === 1 ? '' : 'marque (🎯) um morto-vivo seu.'),
    faz(situacao) {
      const [servo] = aliadosMarcados(situacao.eu, 36);
      if (podeMexerNoToken(servo)) salvaDadosDoToken(servo, { hp: 0 });
      recebeDoLivro(situacao, nivelNaClasse(situacao.ficha, 'mago'), 'Colher Morto-Vivo');
    }
  },
  fortmorto: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 18).length ? '' : 'marque (🎯) os seus mortos-vivos a até 18 m.'),
    faz: ({ eu, ficha }) =>
      aliadosMarcados(eu, 18).forEach(token => aplicaDanoDe(eu.id, token.id, nivelNaClasse(ficha, 'mago'), 'temp', 'Senhor da Morte', true))
  },
  focomistico: {
    impede: situacao => (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.'),
    escolhas: espacosDeMagia,
    faz: ({ escolha }) =>
      mudaFicha(ficha => {
        ficha.slots[escolha] = (+ficha.slots[escolha] || 0) + 1;
        ficha.res.foco = Math.max(0, (+ficha.res.foco || 0) - +escolha);
      })
  },
  /* Wildemount */
  manifestaeco: { eco: 'bo', mesa: true, faz: manifestaEco },
  trocaeco: {
    eco: 'bo',
    mesa: true,
    impede: () => (criaturaMinha('ecoDe') ? '' : 'manifeste o eco primeiro.'),
    faz: ({ eu }) => trocaDeLugar(eu, criaturaMinha('ecoDe'))
  },
  encarnacao: {
    mesa: true,
    impede: () => (criaturaMinha('ecoDe') ? '' : 'manifeste o eco primeiro.'),
    faz({ eu }) {
      gravaEconomia(eu, { atq: (+economiaDe(eu).atq || 0) + 1 });
      avisaNaMesa('⚔ Liberar Encarnação: mais um ataque corpo a corpo, a partir do eco.');
    }
  },
  martireco: avisoNaMesa('re', '👻 Mártir Sombrio: o eco se põe na frente e vira o alvo desse ataque.'),
  potencialeco: {
    faz: situacao => recebeDoLivro(situacao, Math.max(1, rolaExpressao('2d6' + comSinal(situacao.contas.m.con)).total), 'Recuperar Potencial', true)
  },
  desloctempo: avisoNaMesa('re', '🎲 Deslocamento Temporal: a criatura rola o d20 de novo e fica com o segundo resultado.'),
  estase: passoNumAlvo('ac', 18, 'int', ({ eu }) => ({
    at: 'con',
    nome: 'Estase Momentânea',
    cond: ['incapacitado'],
    ef: { ...ateMeuProximoTurno(eu, true), vel0: 1, nt: 'acaba se sofrer dano' }
  })),
  futuroconv: {
    eco: 're',
    mesa: true,
    escolhas: () => [
      ['passa', 'Passa'],
      ['falha', 'Falha']
    ],
    faz({ eu, escolha }) {
      const exaustao = condicoesDe(eu).includes('exausto') ? Math.min(6, (+(eu.dados || {}).exa || 1) + 1) : 1;
      salvaDadosDoToken(eu, { exa: exaustao, cond: [...new Set([...((eu.dados || {}).cond || []), 'exausto'])] });
      avisaNaMesa('🎲 Futuro Convergente: esse d20 ' + (escolha === 'passa' ? 'passa' : 'falha') + ' por um.');
    }
  },
  densidade: {
    eco: 'ac',
    mesa: true,
    impede: () => (tokensMarcados().length === 1 ? '' : 'marque (🎯) uma criatura a até 9 m.'),
    escolhas: () => [
      ['metade', 'Metade do peso: +3 m, desvantagem em FOR'],
      ['dobro', 'Dobro do peso: −3 m, vantagem em FOR']
    ],
    faz(situacao) {
      const { eu, escolha } = situacao;
      const [alvo] = tokensMarcados();
      const efeito = { ...porUmMinuto(eu), ...(escolha === 'metade' ? { vp: 3, tn: 'for' } : { vp: -3, tp: 'for' }) };
      if (opostos(alvo, eu)) testeDe(situacao, [alvo], 'int', { at: 'con', nome: 'Ajustar Densidade', cond: [], ef: efeito });
      else pedeCondicoes([alvo.id], [], 'Ajustar Densidade', efeito);
    }
  },
  pocograv: {
    mesa: true,
    impede: umMarcado(36),
    faz: ({ eu }) => pedeCondicoes([umInimigoPerto(eu, 36).id], [], 'Poço de Gravidade', { src: eu.id, emp: 1, mt: 1.5 })
  },
  atracaoviol: {
    eco: 're',
    mesa: true,
    impede: umMarcado(18),
    escolhas: () => [
      ['1d10', 'Acerto com arma: +1d10'],
      ['2d10', 'Queda: +2d10']
    ],
    faz: situacao => fereUm(situacao, situacao.escolha, 'concussão', 'Atração Violenta')
  },
  horizonteev: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Horizonte de Eventos', { ...porUmMinuto(eu), livre: 1, nt: 'inimigos que começam o turno a 9 m fazem FOR' })
  },
  horizontepuxa: passoDeSalvaguarda('', 9, 'int', ({ eu }) => ({
    at: 'for',
    nome: 'Horizonte de Eventos',
    dano: { expr: '2d10', tipo: 'energia', metade: true },
    cond: [],
    ef: { src: eu.id, vel0: 1, n: 1, q: 'ini', anc: 'alvo' }
  })),
  /* Fizban */
  soprodrag: {
    mesa: true,
    impede: precisaMarcar(9, 'marque (🎯) quem está no cone de 6 m ou na linha de 9 m.'),
    area: { f: 'cone', m: 6, lab: 'Cone de 6 m (a linha de 9 m: edite a área na ficha)' },
    ...umDosElementos(ELEMENTOS_DE_FIZBAN),
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 9), 'sab', {
        at: 'des',
        nome: 'Sopro do Dragão',
        dano: {
          expr: dadoArtesMarciais(situacao.ficha).replace(/^\d*/, nivelNaClasse(situacao.ficha, 'monge') >= 11 ? '3' : '2'),
          tipo: situacao.escolha,
          metade: true
        }
      })
  },
  asasabertas: {
    mesa: true,
    faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Asas Abertas', { src: eu.id, vv: contas.desl, ja: 1, n: 1, q: 'fim', anc: 'src' })
  },
  aspectowyrm: {
    eco: 'bo',
    mesa: true,
    escolhas: () => [['presenca', 'Presença Assustadora'], ...ELEMENTOS_DE_FIZBAN.map(tipo => [tipo, 'Resistência a ' + tipo])],
    faz(situacao) {
      const { eu, ficha, contas, escolha } = situacao;
      const inimigos = inimigosSemMarca(eu, 3);
      if (escolha === 'presenca') {
        const alvo = umInimigoPerto(eu, 3) || inimigos[0];
        if (alvo)
          testeDe(situacao, [alvo], 'sab', {
            at: 'sab',
            nome: 'Aspecto do Wyrm',
            cond: ['amedrontado'],
            ef: { ...porUmMinuto(eu), ...repeteNoFim(contas, 'sab', 'sab') }
          });
      } else pedeCondicoes(idsDos([eu, ...aliadosPerto(3).filter(token => token.id !== eu.id)]), [], 'Aspecto do Wyrm', { ...porUmMinuto(eu), res: escolha });
      if (nivelNaClasse(ficha, 'monge') >= 17 && inimigos.length)
        testeDe(situacao, inimigos, 'sab', {
          at: 'des',
          nome: 'Aspecto Ascendente',
          dano: { expr: '3d10', tipo: escolha === 'presenca' ? 'fogo' : escolha, metade: false }
        });
    }
  },
  invocadraco: { eco: 'ac', mesa: true, ...umDosElementos(ELEMENTOS_DE_FIZBAN), faz: invocaDraco },
  soprodraco: {
    eco: 'ac',
    mesa: true,
    impede: precisaMarcar(36, 'marque (🎯) quem está no cone de 9 m.'),
    area: { f: 'cone', m: 9, lab: 'Cone de 9 m' },
    ...umDosElementos(ELEMENTOS_DE_FIZBAN),
    faz: situacao =>
      testeDe(situacao, marcadosNoAlcance(situacao.eu, 36), 'sab', {
        at: 'des',
        nome: 'Sopro do Draco',
        dano: { expr: (nivelNaClasse(situacao.ficha, 'patrulheiro') >= 15 ? 10 : 8) + 'd6', tipo: situacao.escolha, metade: true }
      })
  },
  /* Guia do Mestre e Dragonlance */
  controlamorto: passoNumAlvo('ac', 9, 'car', ({ eu }) => ({
    at: 'sab',
    nome: 'Controlar Morto-Vivo',
    cond: ['enfeiticado'],
    ef: { src: eu.id, nt: 'obedece por 24 horas' }
  })),
  aspectoterr: passoDeSalvaguarda('ac', 9, 'car', ({ eu }) => ({
    at: 'sab',
    nome: 'Aspecto Terrível',
    cond: ['amedrontado'],
    ef: { ...porUmMinuto(eu), nt: 'a mais de 9 m, repete no fim do turno' }
  })),
  senhorterror: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Senhor do Terror', {
        ...porUmMinuto(eu),
        ac: -1,
        nt: 'inimigo com medo de você que começa o turno a 9 m sofre 4d10 psíquico'
      })
  },
  sombraataca: {
    eco: 'bo',
    mesa: true,
    impede: situacao => (efeitosDoToken(situacao.eu).some(e => e.n === 'Senhor do Terror') ? umMarcado(9)(situacao) : 'ative o Senhor do Terror primeiro.'),
    faz: situacao =>
      ataqueDoBotao(situacao, umInimigoPerto(situacao.eu, 9), {
        nome: 'Senhor do Terror',
        atributo: 'car',
        dano: '3d10' + comSinal(situacao.contas.m.car),
        tipo: 'necrótico'
      })
  },
  fenomenolunar: {
    eco: 'bo',
    mesa: true,
    escolhas: () => [
      ['cheia', 'Cheia: cega e cura'],
      ['nova', 'Nova: fere, prende e esconde você'],
      ['crescente', 'Crescente: teletransporte e resistência']
    ],
    faz(situacao) {
      const { eu, escolha } = situacao;
      const alvos = inimigosDoBotao(eu, 9);
      if (escolha === 'cheia') {
        if (alvos.length)
          testeDe(situacao, alvos, 'car', { at: 'con', nome: 'Fenômeno Lunar: Cheia', cond: ['cego'], ef: { src: eu.id, n: 1, q: 'fim', anc: 'alvo' } });
        return aplicaDanoDe(eu.id, aliadoOuEu(eu, 9).id, rolaExpressao('3d8').total, '', 'Fenômeno Lunar', true);
      }
      if (escolha === 'nova') {
        if (alvos.length)
          testeDe(situacao, alvos, 'car', {
            at: 'des',
            nome: 'Fenômeno Lunar: Nova',
            dano: { expr: '3d10', tipo: 'necrótico', metade: false },
            cond: [],
            ef: { src: eu.id, vel0: 1, n: 1, q: 'fim', anc: 'alvo' }
          });
        return pedeCondicoes([eu.id], ['invisivel'], 'Fenômeno Lunar', ateMeuProximoTurno(eu, true));
      }
      const aliado = aliadosMarcados(eu, 1.5)[0];
      pedeCondicoes(idsDos([eu, aliado].filter(Boolean)), [], 'Fenômeno Lunar', { ...ateMeuProximoTurno(eu), res: 'todos' });
      comecaTeleporte(eu, 18, 'Fenômeno Lunar', aliado && aliado.id);
    }
  }
});

function descansoDosOficiais(ficha) {
  delete ficha.conto24;
  descansoDosNovosOficiais(ficha); // 248
}
