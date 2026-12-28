/* ================= NOVOS ARQUÉTIPOS: MONGE =================
   O que os botões de 40-ficha/239 fazem. */
const cdDoMonge = contas => cdDaClasse(contas, 'sab');
const maosDoMonge = contas => (contas.m.des > contas.m.for ? 'des' : 'for');
const pontosLivresDoMonge = ({ ficha, contas }) => {
  const recurso = recursoDoMonge(ficha, contas);
  return recurso ? usosQueSobram(ficha, recurso) : 0;
};
const pedeChi = quantos => situacao => (pontosLivresDoMonge(situacao) >= quantos ? '' : 'precisa de ' + quantos + ' pontos.');
const gastaChi = ({ ficha, contas }, quantos) => gastaMaisUsos(recursoDoMonge(ficha, contas).id, quantos);
/* um golpe desarmado do botão: rola contra a CA e fere */
function golpeDesarmado(situacao, alvo, nome, tipo = 'concussão') {
  const { ficha, contas } = situacao;
  const atributo = maosDoMonge(contas);
  return ataqueDoBotao(situacao, alvo, { nome, atributo, dano: dadoArtesMarciais(ficha) + comSinal(contas.m[atributo]), tipo });
}
/* n vezes o dado de Artes Marciais: 4 × 1d8 = 4d8 */
const dadosMarciais = (ficha, quantos) => dadoArtesMarciais(ficha).replace(/^\d+/, n => String(n * quantos));

/* ---- Aço ---- */
const dadosDoPunho = ficha => dadosMarciais(ficha, nivelDeMonge(ficha) >= 5 ? 4 : 3);
function firmaOPunho({ eu, ficha, escolha }) {
  const brutal = escolha === '3' ? { aa: 1, critMeu: 18 } : {};
  const nt = 'um golpe só na ação Atacar: +' + dadosDoPunho(ficha) + (escolha === '3' ? ', vantagem e crítico 18–20' : '');
  pedeCondicoes([eu.id], [], 'Punho de Ferro', { ...ateOFimDesteTurno(eu), uma: 1, livre: 1, dadosMg: dadosDoPunho(ficha), nt, ...brutal });
}
function desarmaComForca(situacao) {
  const { eu, contas } = situacao;
  const alvo = umInimigoPerto(eu, 1.5);
  if (!ataqueDoBotao(situacao, alvo, { nome: 'Desarme Feroz', atributo: maosDoMonge(contas) })) return;
  pedeSalvaguarda({
    ...{ alvos: [alvo.id], at: window.disputaAt(alvo), cd: cdDoMonge(contas), nome: 'Desarme Feroz', cond: [], src: eu.id },
    ef: { src: eu.id, n: 1, q: 'fim', anc: 'alvo', livre: 1, nt: 'a arma foi tomada pelo monge' },
    efOk: { ...ateMeuProximoTurno(eu), aa: -1 }
  });
}
function contraAtacaComFerro(situacao) {
  const { eu, ficha, contas } = situacao;
  const alvo = umInimigoPerto(eu, 3);
  const nome = 'Contra-Ataque Devastador';
  const atributo = maosDoMonge(contas);
  if (!ataqueDoBotao(situacao, alvo, { nome, atributo, bonus: -5 })) return;
  const rolagem = rolaExpressao(dadosMarciais(ficha, nivelDeMonge(ficha) >= 5 ? 5 : 4) + comSinal(contas.m[atributo]), true);
  mostraRolagem({ label: nome + ' · crítico!', total: rolagem.total, det: esc(rolagem.det), critDmg: true });
  aplicaDanoDe(eu.id, alvo.id, rolagem.total, 'concussão', nome);
}

/* ---- Bêbado ---- */
const ligaOuDesliga = ({ ficha }) =>
  mudaFicha(dados => {
    dados.bebado = estaBebado(ficha) ? 0 : 1;
  });
function atordoaComArremesso(situacao) {
  const { eu, contas } = situacao;
  const alvo = umInimigoPerto(eu, 6);
  if (!golpeDesarmado(situacao, alvo, 'Arremesso Atordoante')) return;
  pedeSalvaguarda({
    alvos: [alvo.id],
    at: 'con',
    cd: cdDoMonge(contas),
    nome: 'Ataque Atordoante',
    cond: ['atordoado'],
    ef: ateMeuProximoTurno(eu, true),
    src: eu.id
  });
}
/* disputa contra o alvo marcado: ele escolhe a melhor entre Atletismo e Acrobacia; perdendo, cai */
function disputaEDerruba(situacao, alvo, nome, pericia, comVantagemAqui) {
  const minhas = [window.rolaDisputa(situacao.eu, pericia), window.rolaDisputa(situacao.eu, pericia)];
  const minha = comVantagemAqui && minhas[1].t > minhas[0].t ? minhas[1] : minhas[0];
  const dele = window.rolaDisputa(alvo, window.disputaMelhor(alvo));
  const caiu = minha.t > dele.t;
  mostraRolagem({
    label: nome,
    total: minha.t,
    det: esc(NOME_DA_PERICIA[pericia] + ' ' + minha.tx + ' contra ' + dele.tx + ': ' + (caiu ? 'derrubou' : 'não derrubou'))
  });
  if (caiu) pedeCondicoes([alvo.id], ['caido'], nome, { src: situacao.eu.id });
}
const quemMeAgarra = eu => efeitosDoToken(eu).find(efeito => (efeito.cond || []).includes('agarrado'));
function escorre(situacao) {
  const { eu } = situacao;
  const agarrao = quemMeAgarra(eu);
  const quem = MAPA.toks.get(agarrao.src);
  const cd = +agarrao.esc || (quem ? window.cdDaDisputa(quem) : 10);
  if (!testaPericia(situacao, 'acro', 'Escorrer feito Água', { cd }).passou) return;
  tiraEfeito(eu.id, [agarrao.id]);
  if (quem) golpeDesarmado(situacao, quem, 'Escorrer feito Água');
}

/* ---- Tatuado ---- */
const limiteDeTatuagens = ficha => (nivelDeMonge(ficha) >= 18 ? 4 : nivelDeMonge(ficha) >= 11 ? 3 : 2);
function despertaTatuagem({ ficha, escolha }) {
  mudaFicha(dados => {
    dados.tatuagens = [...tatuagensDespertas(ficha).filter(chave => chave !== escolha), escolha].slice(-limiteDeTatuagens(ficha));
  });
}
const PODERES_DAS_TATUAGENS = {
  carvalho: ({ eu }) => pedeCondicoes([eu.id], [], 'Tatuagem do Carvalho', { ...ateMeuProximoTurno(eu), tp: 'con' }),
  garca: ({ eu }) => pedeCondicoes([eu.id], [], 'Tatuagem da Garça', { ...ateMeuProximoTurno(eu), tp: 'des' }),
  dragao: ({ eu, contas }) =>
    pedeCondicoes([eu.id], [], 'Tatuagem do Dragão', { ...ateOFimDesteTurno(eu), vv: contas.desl, nt: 'no fim do turno, desce devagar, sem dano' }),
  macaco: ({ eu, contas }) =>
    pedeCondicoes([eu.id], [], 'Tatuagem do Macaco', { ...ateOFimDesteTurno(eu), livre: 1, nt: 'escalada de ' + contas.desl + ' m e vantagem em Acrobacia' }),
  fenix: situacao => fereUm(situacao, '1d6', 'fogo', 'Tatuagem da Fênix'),
  tigre: situacao => {
    const { contas, eu } = situacao;
    disputaEDerruba(situacao, umInimigoPerto(eu, 3), 'Tatuagem do Tigre', contas.sk.acro > contas.sk.atle ? 'acro' : 'atle', true);
  },
  serpente: situacao => {
    const { eu, contas } = situacao;
    const alvo = umInimigoPerto(eu, 1.5);
    if (!golpeDesarmado(situacao, alvo, 'Tatuagem da Serpente', 'perfurante')) return;
    const cd = cdDoMonge(contas);
    const ef = { ...porUmMinuto(eu), rep: { at: 'con', cd, q: 'fim' } };
    pedeSalvaguarda({ alvos: [alvo.id], at: 'con', cd, nome: 'Tatuagem da Serpente', cond: ['envenenado'], ef, src: eu.id });
  }
};
const PRECISAM_DE_ALVO = ['fenix', 'tigre', 'serpente'];
const escolhasDeTatuagem = ({ eu, ficha }) =>
  tatuagensDespertas(ficha)
    .filter(chave => !PRECISAM_DE_ALVO.includes(chave) || umInimigoPerto(eu, 3))
    .map(chave => [chave, TATUAGENS[chave]]);
function desencarnaTatuagem(situacao) {
  const { eu, contas, escolha } = situacao;
  gastaChi(situacao, 5);
  mudaFicha(ficha => {
    ficha.tatuagens = (ficha.tatuagens || []).filter(chave => chave !== escolha);
  });
  const dano = { expr: '10d8', tipo: 'energia', metade: true, mg: 1 };
  pedeSalvaguarda({
    alvos: idsDos(emVolta(eu, 9)),
    at: 'des',
    cd: cdDoMonge(contas),
    nome: 'Desencarnar Tatuagem',
    dano,
    cond: [],
    ef: { src: eu.id, emp: 1, mt: 3 },
    src: eu.id
  });
}
/* Tatuagem de Poder (6º): vantagem fixa de cada tatuagem desperta (ajusteDaSalvaguarda, mod/mesa/130) */
function tatuagemNaSalvaguarda(ficha, dados, vantagem) {
  if (!ficha || !doMonge('tatuado', 6)(ficha)) return;
  const tem = chave => tatuagensDespertas(ficha).includes(chave);
  const condicoes = dados.cond || [];
  const tipo = String((dados.dano || {}).tipo || '');
  if (tem('dragao') && dados.at === 'sab' && condicoes.includes('amedrontado')) vantagem.v.push('Tatuagem do Dragão');
  if (tem('fenix') && dados.at === 'des' && /fogo/.test(tipo)) vantagem.v.push('Tatuagem da Fênix');
  if (tem('serpente') && dados.at === 'con' && (condicoes.includes('envenenado') || /veneno/.test(tipo))) vantagem.v.push('Tatuagem da Serpente');
}

/* ---- Ninjútsu ---- */
function somaNaFumaca({ eu, escolha }) {
  const dura = escolha === '4';
  const nt = dura ? 'enquanto estiver na fumaça, atacar não revela' : 'acaba ao atacar ou conjurar';
  pedeCondicoes([eu.id], ['invisivel'], 'Bomba de Fumaça', {
    ...(dura ? ateMeuProximoTurno(eu, true) : ateOFimDesteTurno(eu)),
    ...(dura ? {} : { atk: 2 }),
    nt
  });
}
const viraFantasma = eu =>
  pedeCondicoes([eu.id], [], 'Passo Fantasma', {
    ...porUmMinuto(eu),
    ...{ res: 'concussão, cortante e perfurante não mágico, veneno', ic: 'agarrado caido contido paralisado petrificado', ac: -1 },
    nt: 'Percepção CD 20 para ver; atravessa criaturas e objetos; só arma mágica fere quem está no Plano Material'
  });

/* ---- Punho Sagrado ---- */
/* Chama Sagrada de um golpe que acertou: o dado cresce com o nível do personagem, e o alvo tem desvantagem */
function chamasNoPunho({ eu, ficha, contas }, vezes = 1) {
  const alvo = umInimigoPerto(eu, 3);
  const nivel = nivelDaFicha(ficha);
  const expr = (nivel >= 17 ? 4 : nivel >= 11 ? 3 : nivel >= 5 ? 2 : 1) + 'd8';
  for (let i = 0; i < vezes; i++)
    pedeSalvaguarda({
      ...{ alvos: [alvo.id], at: 'des', cd: cdDoMonge(contas), nome: 'Chama Sagrada' + (vezes > 1 ? ' (' + (i + 1) + 'º golpe)' : ''), src: eu.id },
      ...{ dano: { expr, tipo: 'radiante', metade: false, mg: 1 }, cond: null, des: [alvo.id], desN: 'Chamas Divinas' }
    });
}

/* ---- Sadhaka ---- */
const EFEITOS_DOS_MANTRAS = { testes: { dk: '1d4' }, salva: { ds: '1d4' }, ataque: { da: '1d4' } };
/* os dados dos mantras ficam num efeito no token; as resistências e o dano, na ficha */
function poeMantrasNoToken(eu, mantras) {
  tiraEfeitoPeloNome(eu, 'Mantra de Poder');
  const efeito = Object.assign({}, ...mantras.map(chave => EFEITOS_DOS_MANTRAS[chave] || {}));
  if (Object.keys(efeito).length) setTimeout(() => pedeCondicoes([eu.id], [], 'Mantra de Poder', { src: eu.id, livre: 1, ...efeito }), 300);
}
function entoaMantra({ eu, ficha, escolha }) {
  const limite = nivelDeMonge(ficha) >= 11 ? 2 : 1;
  const atuais = ficha.mantras || [];
  const mantras = atuais.includes(escolha) ? atuais.filter(chave => chave !== escolha) : [...atuais, escolha].slice(-limite);
  mudaFicha(dados => {
    dados.mantras = mantras;
  });
  if (eu) poeMantrasNoToken(eu, mantras);
}
const dadoDoAkasha = ficha => {
  const nivel = nivelDeMonge(ficha);
  return nivel >= 18 ? 12 : nivel >= 14 ? 10 : nivel >= 10 ? 8 : 6;
};
const NIRVANAS = [
  ['8', 'Presciência (8 pontos)'],
  ['6', 'Vazio Mental (6 pontos)']
];
function alcancaONirvana({ eu, escolha }) {
  const umaHora = { src: eu.id, n: 600, q: 'ini', anc: 'src' };
  if (escolha === '8')
    return pedeCondicoes([eu.id], [], 'Presciência', { ...umaHora, aa: 1, ac: -1, sm: 1, tk: ATRIBUTOS.join(' '), nt: 'não pode ser surpreendido' });
  pedeCondicoes([eu.id], [], 'Vazio Mental', { ...umaHora, res: '', imu: 'psíquico', ic: 'enfeiticado', nt: 'imune a ler pensamentos e emoções' });
}
const custoEscolhido = ({ escolha }) => +escolha || 1;

Object.assign(PASSOS_DOS_LIVROS, {
  punhoferro: {
    eco: 'bo',
    mesa: true,
    escolhas: situacao => [
      ['1', 'Punho de Ferro (1 ponto)'],
      ...(nivelDeMonge(situacao.ficha) >= 6 && pontosLivresDoMonge(situacao) >= 3 ? [['3', 'Brutalidade Absoluta (3 pontos)']] : [])
    ],
    custo: custoEscolhido,
    faz: firmaOPunho
  },
  defblindada: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Defesa Blindada', { ...ateMeuProximoTurno(eu), res: DANOS_FISICOS.join(', ') })
  },
  posmontanha: {
    eco: 'bo',
    mesa: true,
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Posição da Montanha', { ...ateMeuProximoTurno(eu), tp: 'for', nt: 'o Encontrão empurra até 3 m' })
  },
  desarmeferoz: { mesa: true, impede: umMarcado(1.5), custo: () => 2, faz: desarmaComForca },
  contraaco: { eco: 're', mesa: true, impede: umMarcado(3), custo: () => 3, faz: contraAtacaComFerro },
  bebeforte: {
    eco: ({ ficha }) => (estaBebado(ficha) ? null : nivelDeMonge(ficha) >= 17 ? 'bo' : 'ac'),
    impede: situacao => (estaBebado(situacao.ficha) ? '' : pedeChi(1)(situacao)),
    faz: ligaOuDesliga
  },
  contrarasteira: {
    eco: 're',
    mesa: true,
    impede: umMarcado(3),
    faz(situacao) {
      const alvo = umInimigoPerto(situacao.eu, 3);
      if (golpeDesarmado(situacao, alvo, 'Contra-Rasteira')) disputaEDerruba(situacao, alvo, 'Contra-Rasteira', 'acro');
    }
  },
  escorreagua: { eco: 'bo', mesa: true, impede: ({ eu }) => (quemMeAgarra(eu) ? '' : 'ninguém está agarrando você.'), faz: escorre },
  arremessaatord: { eco: 'bo', mesa: true, impede: umMarcado(6), faz: atordoaComArremesso },
  recuperaebria: {
    eco: 'ac',
    faz(situacao) {
      const { ficha, contas } = situacao;
      const dado = sorteiaFace(20);
      const total = dado + contas.sv.con;
      const quantos = Math.max(1, contas.m.sab);
      const texto =
        'CON d20[' + dado + '] ' + comSinal(contas.sv.con) + ' contra CD 15: ' + (total >= 15 ? 'recupera ' + quantos + ' pontos' : 'não recupera nada');
      mostraRolagem({ label: 'Recuperação Ébria', total, nat: dado, det: esc(texto) });
      if (total >= 15) devolveUsos(recursoDoMonge(ficha, contas).id, quantos);
    }
  },
  halitofogo: {
    eco: 'ac',
    mesa: true,
    custo: () => 5,
    faz: ({ contas }) =>
      comecaArea({
        ...{ f: 'cone', m: 9, lab: 'Cone de 9 m', nome: 'Hálito Flamejante', sv: 'des', cd: cdDaClasse(contas, 'con') },
        ...{ dano: { expr: '12d6', tipo: 'fogo', metade: true }, cond: null, ef: null, z: null, inst: true }
      })
  },
  duastecnicas: {
    mesa: true,
    impede({ eu }) {
      if (!economiaDe(eu).bo) return 'use a primeira técnica com a ação bônus antes.';
      return situacaoUsou(eu, 'duastecnicas') ? 'só duas por ação bônus.' : '';
    },
    faz({ eu }) {
      situacaoMarca(eu, 'duastecnicas');
      gravaEconomia(eu, { bo: undefined });
      avisaNaMesa('🍶 Sempre Bêbado: escolha agora outra técnica, diferente da primeira.');
    }
  },
  despertatat: {
    escolhas: ({ ficha }) => Object.entries(TATUAGENS).filter(([chave]) => !tatuagensDespertas(ficha).includes(chave)),
    faz: despertaTatuagem
  },
  usatatuagem: {
    mesa: true,
    impede: situacao => (escolhasDeTatuagem(situacao).length ? '' : 'desperte uma tatuagem, ou marque (🎯) o alvo da Fênix, da Serpente ou do Tigre.'),
    escolhas: escolhasDeTatuagem,
    faz: situacao => PODERES_DAS_TATUAGENS[situacao.escolha](situacao)
  },
  desencarna: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      if (!tatuagensDespertas(situacao.ficha).length) return 'nenhuma tatuagem desperta.';
      return pedeChi(5)(situacao) || (emVolta(situacao.eu, 9).length ? '' : 'nenhum inimigo a até 9 m.');
    },
    escolhas: ({ ficha }) => tatuagensDespertas(ficha).map(chave => [chave, TATUAGENS[chave]]),
    faz: desencarnaTatuagem
  },
  escaladaveloz: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu, contas }) => pedeCondicoes([eu.id], [], 'Escalada Veloz', { ...ateOFimDesteTurno(eu), livre: 1, nt: 'escalada de ' + contas.desl + ' m' })
  },
  bombaninja: {
    eco: 'bo',
    mesa: true,
    impede: pedeChi(2),
    escolhas: situacao => [
      ['2', 'Até o fim deste turno (2 pontos)'],
      ...(nivelDeMonge(situacao.ficha) >= 11 && pontosLivresDoMonge(situacao) >= 4 ? [['4', 'Até o fim do próximo turno (4 pontos)']] : [])
    ],
    custo: situacao => +situacao.escolha || 2,
    faz: somaNaFumaca
  },
  percepsobre: { eco: 'bo', mesa: true, custo: () => 3, faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Percepção Sobrenatural', { ...porUmMinuto(eu), vi: 3 }) },
  passofantasma: {
    eco: 'ac',
    mesa: true,
    impede: pedeChi(5),
    faz(situacao) {
      gastaChi(situacao, 5);
      viraFantasma(situacao.eu);
    }
  },
  energiainterior: {
    eco: 'bo',
    mesa: true,
    impede: pedeChi(2),
    escolhas: situacao =>
      [2, 4, 6].filter(n => n <= pontosLivresDoMonge(situacao)).map(n => [String(n), '+' + n / 2 + (n > 2 ? ' círculos' : ' círculo') + ' (' + n + ' pontos)']),
    faz(situacao) {
      gastaChi(situacao, +situacao.escolha);
      COMBATE.sangue = { acima: +situacao.escolha / 2, turno: idDoTurnoAtual(situacao.eu), teto: 4 };
      avisaNaMesa('✨ Energia Divina Interior: a próxima magia deste turno vale ' + +situacao.escolha / 2 + ' acima, até o 4º círculo.');
    }
  },
  punhochamas: { mesa: true, impede: umMarcado(3), faz: situacao => chamasNoPunho(situacao) },
  rajadachamas: {
    mesa: true,
    impede: umMarcado(3),
    custo: () => 2,
    escolhas: () => [
      ['2', 'Os dois golpes acertaram'],
      ['1', 'Só um acertou']
    ],
    faz: situacao => chamasNoPunho(situacao, +situacao.escolha)
  },
  armadurainterior: {
    eco: 'ac',
    mesa: true,
    impede(situacao) {
      const { ficha } = situacao;
      if (ficha.escudo || (ficha.armadura && ficha.armadura !== 'nenhuma')) return 'só sem armadura e sem escudo.';
      return pedeChi(3)(situacao) || (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.');
    },
    escolhas: espacosDeMagia,
    faz(situacao) {
      const { eu, escolha } = situacao;
      gastaChi(situacao, 3);
      gastaEspacoDe(+escolha);
      pedeCondicoes([eu.id], [], 'Armadura Interior', { ...porUmMinuto(eu), ca: +escolha, res: 'concussão, cortante e perfurante não mágico' });
    }
  },
  mantrapoder: {
    escolhas: () => Object.entries(MANTRAS_DO_SADHAKA).map(([chave, [nome, custo]]) => [chave, nome + ' (−' + custo + ' pontos)']),
    faz: entoaMantra
  },
  akashainterior: {
    faz({ ficha }) {
      const faces = dadoDoAkasha(ficha);
      const valor = sorteiaFace(faces);
      mudaFicha(dados => {
        dados.akasha = valor;
      });
      mostraRolagem({ label: 'Akasha Interior', total: valor, det: esc('1d' + faces + ': +' + valor + ' no máximo de pontos') });
    }
  },
  nirvana: { eco: 'ac', mesa: true, escolhas: () => NIRVANAS, custo: custoEscolhido, faz: alcancaONirvana }
});

/* exported tatuagemNaSalvaguarda */

/* Concentração Inabalável (11º): cada dado de vida cura mais (act.hd, mod/ficha/900) */
const curaDoSadhaka = ficha => (doMonge('sadhaka', 11)(ficha) ? Math.floor(nivelDeMonge(ficha) / 2) : 0);
