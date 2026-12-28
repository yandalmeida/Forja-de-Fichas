/* ================= NOVOS ARQUÉTIPOS: CLÉRIGO =================
   O que os botões de 40-ficha/233 fazem. */
const cdDoDominio = ({ contas }) => cdDeMagiaDa(contas, 'clerigo');
const avisaSo = texto => () => avisaNaMesa(texto);

/* ---- Água ---- */
function envolveNaBolha({ eu, ficha }) {
  const [aliado = eu] = aliadosMarcados(eu, 18);
  const revigora = doDominio('agua', 6)(ficha) ? { per: { q: 'ini', e: '2', cura: 1 } } : {};
  pedeCondicoes([aliado.id], [], 'Bolha Protetora', {
    ...porUmMinuto(eu),
    ...{ res: 'ácido, fogo, frio, trovejante; concussão e cortante não mágico', vel: 0.5, ...revigora }
  });
}
/* quem está na área quando a nuvem surge já faz a salvaguarda; depois, no fim de cada turno (gatilho da zona) */
function chamaAChuvaAcida(situacao) {
  const { eu } = situacao;
  const nome = 'Chuva Ácida';
  const cd = cdDoDominio(situacao);
  const dano = { expr: '3d8', tipo: 'ácido', metade: true, mg: 1 };
  comecaArea({
    ...{ f: 'circ', m: 9, lab: 'Nuvem de 9 m de raio, a até 45 m', nome, sv: 'des', cd, dano, cond: null, ef: null, mg: 1, inst: false },
    // o centro a até 45 m: a mira avisa e não deixa confirmar mais longe (areaPassaDoAlcance, mod/mesa/100)
    quem: eu.id,
    alcance: 45,
    z: { n: nome, src: eu.id, tr: [{ w: ['fim'], sv: 'des', cd, dano }], rest: 10, q: 'ini', anc: eu.id, mov: 1, conc: 1, mag: nome },
    paga(area, continua) {
      mudaFicha(ficha => {
        ficha.conc = nome;
        ficha.concNv = 0;
      });
      continua();
    }
  });
}

/* ---- Mente ---- */
function lancaSurtoPsiquico(situacao) {
  const nome = 'Surto Psíquico';
  const alvo = umInimigoPerto(situacao.eu, 18);
  const [antes, maximo] = infoDoToken(alvo).pv || [0, 0];
  if (!ataqueDoBotao(situacao, alvo, { nome, atributo: 'sab', dano: '2d6', tipo: 'psíquico' })) return;
  setTimeout(() => {
    const [agora] = infoDoToken(MAPA.toks.get(alvo.id) || alvo).pv || [0];
    if (antes < maximo / 2 || agora >= maximo / 2 || agora <= 0) return;
    testeDe(situacao, [alvo], 'sab', { at: 'int', cd: cdDoDominio(situacao), nome, cond: ['atordoado'], ef: fimDoTurnoDele(situacao.eu) });
  }, 900);
}
const CONTROLE_MENTAL = 'Controle Mental';
function tomaAMente(situacao) {
  const alvo = umInimigoPerto(situacao.eu, 1.5);
  if (!ataqueDoBotao(situacao, alvo, { nome: CONTROLE_MENTAL, atributo: 'sab' })) return;
  testeDe(situacao, [alvo], 'sab', {
    at: 'sab',
    cd: cdDoDominio(situacao),
    nome: CONTROLE_MENTAL,
    ef: { ...fimDoTurnoDele(situacao.eu), livre: 1, nt: 'sob controle: só cumpre a ordem recebida; sem ordem, não faz nada no turno' }
  });
}
const ORDENS_MENTAIS = {
  atacar: 'faz um ataque com a arma que empunha em quem você escolher',
  conjurar: 'conjura um truque que conhece em quem você escolher',
  correr: 'usa Disparada e se afasta o máximo que puder',
  entregar: 'entrega a você um item que empunha'
};
const sobMeuEfeito = (eu, nome) => [...MAPA.toks.values()].filter(token => efeitosDoToken(token).some(efeito => efeito.n === nome && efeito.src === eu.id));

/* ---- Tempo ---- */
const VORTICE = 'Vórtice Temporal';
function puxaDeVolta({ eu }) {
  const presos = sobMeuEfeito(eu, VORTICE);
  const alvo = presos.find(token => MAPA.alvos.has(token.id)) || presos[0];
  pedeCondicoes([alvo.id], [], 'Vórtice: de volta', { src: eu.id, volta: 1 });
}

const comRecursoEscolhido = (condicao, aviso) => situacao => (condicao(situacao) ? '' : aviso);
Object.assign(PASSOS_DOS_LIVROS, {
  lancagelo: {
    eco: 'bo',
    mesa: true,
    impede: umMarcado(9),
    faz: situacao =>
      ataqueDoBotao(situacao, umInimigoPerto(situacao.eu, 9), {
        ...{ nome: 'Lança de Gelo', atributo: 'sab' },
        ...{ dano: '1d6' + comSinal(situacao.contas.m.sab) + '+1d6', tipo: 'perfurante e frio' }
      })
  },
  bolhaprot: { eco: 'ac', mesa: true, faz: envolveNaBolha },
  chuvaacida: { eco: 'ac', mesa: true, faz: chamaAChuvaAcida },
  criacaomenor: { eco: 'ac', faz: avisaSo('🔨 Criação Menor: um objeto simples de até 5 kg surge e dura 10 minutos.') },
  desconstruir: { eco: 'ac', faz: avisaSo('🧱 Desconstruir: o objeto vira cubos de matéria-prima (até 3 metros cúbicos e 50 kg).') },
  criaconstructo: {
    eco: 'ac',
    mesa: true,
    escolhas: ({ ficha }) => criaturasAte(['Constructo'], Math.floor(nivelNaClasse(ficha, 'clerigo') / 3)), // 234
    faz: situacao => poeCriaturaDoLivro(situacao, 'Criar Constructo', { semConc: true })
  },
  corpoadamante: {
    eco: 'ac',
    mesa: true,
    faz: ({ eu }) =>
      pedeCondicoes([eu.id], [], 'Corpo de Adamante', {
        ...{ src: eu.id, n: 600, q: 'ini', anc: 'src', res: 'concussão, cortante e perfurante não mágico' },
        ...{ cm: 23, semcrit: 1, nt: 'peso 5 vezes maior; ação bônus para voltar' }
      })
  },
  surtopsiq: { eco: 'ac', mesa: true, impede: umMarcado(18), faz: lancaSurtoPsiquico },
  controlemental: { eco: 'ac', mesa: true, impede: umMarcado(1.5), faz: tomaAMente },
  ordemmental: {
    eco: 're',
    mesa: true,
    impede: comRecursoEscolhido(({ eu }) => sobMeuEfeito(eu, CONTROLE_MENTAL).length, 'ninguém está sob o seu controle.'),
    escolhas: () => Object.keys(ORDENS_MENTAIS).map(ordem => [ordem, ordem[0].toUpperCase() + ordem.slice(1)]),
    faz: ({ eu, escolha }) => avisaNaMesa('🧠 Controle Mental: ' + esc(nomeVisto(sobMeuEfeito(eu, CONTROLE_MENTAL)[0])) + ' ' + ORDENS_MENTAIS[escolha] + '.')
  },
  deflexaomental: { eco: 're', faz: avisaSo('🪞 Deflexão Mental: você não sofre nada, e quem usou o efeito faz a salvaguarda contra a própria CD.') },
  mentecorpo: {
    eco: 're',
    faz({ contas }) {
      const natural = sorteiaFace(20);
      mostraRolagem({ label: 'Mente sobre Corpo · SAB', total: natural + contas.sv.sab, nat: natural, det: 'vale no lugar da salvaguarda pedida' });
    }
  },
  pedraencantada: { eco: 'bo', faz: () => ligaNaFicha('pedraencantada', true) },
  soltapedra: { faz: () => ligaNaFicha('pedraencantada', false) },
  abracoterra: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz(situacao) {
      const { eu, ficha, contas } = situacao;
      const alvo = umInimigoPerto(eu, 18);
      const cd = cdDoDominio(situacao);
      const grande = (+alvo.tam || 1) >= 2;
      const esmaga = doDominio('terra', 6)(ficha) ? { per: { q: 'fim', e: '2d8' + comSinal(contas.m.sab), tp: 'concussão;m' } } : {};
      testeDe(situacao, [alvo], 'sab', {
        ...{ at: 'for', cd, nome: 'Abraço da Terra', cond: ['agarrado'], ...(grande ? { van: [alvo.id], vanN: 'Grande ou maior' } : {}) },
        ef: { ...porUmMinuto(eu), ...esmaga, nt: 'ação para escapar: CD ' + cd + (grande ? ', com vantagem' : '') }
      });
    }
  },
  golpedoar: {
    faz: () =>
      mudaFicha(ficha => {
        ficha.golpeDoAr = ficha.golpeDoAr === 'trovejante' ? 'elétrico' : 'trovejante';
      })
  },
  ventocortante: {
    eco: 'ac',
    mesa: true,
    faz(situacao) {
      const aprimorado = doDominio('ar', 6)(situacao.ficha);
      const m = aprimorado ? 18 : 9;
      comecaArea({
        ...{ f: 'linha', m, w: 1.5, lab: 'Linha de ' + m + ' m', nome: 'Vento Cortante', sv: 'des', cd: cdDoDominio(situacao) },
        ...{ dano: { expr: aprimorado ? '5d10' : '2d10', tipo: 'cortante', metade: true, mg: 1 }, cond: ['caido'], ef: null, z: null, mg: 1, inst: true }
      });
    }
  },
  surtotemporal: {
    eco: 're',
    mesa: true,
    faz({ eu }) {
      const [aliado = eu] = aliadosMarcados(eu, 9);
      pedeCondicoes([aliado.id], [], 'Surto Temporal', {
        ...{ src: eu.id, n: 1, q: 'fim', anc: 'alvo', ja: 1, livre: 1 },
        nt: 'a ação bônus também serve para truque, ataque, Desengajar ou Esquivar'
      });
    }
  },
  acelsubita: {
    eco: 'bo',
    mesa: true,
    faz({ eu }) {
      gravaEconomia(eu, { ac: 0, atq: 0 });
      avisaNaMesa('⏩ Aceleração Súbita: ' + esc(nomeVisto(eu)) + ' tem mais uma ação neste turno (não dá para conjurar duas magias).');
    }
  },
  vortice: {
    eco: 'ac',
    mesa: true,
    impede: umMarcado(18),
    faz(situacao) {
      const { eu } = situacao;
      const cd = cdDoDominio(situacao);
      const ef = { ...porUmMinuto(eu), rep: { at: 'sab', cd, q: 'fim' }, nt: 'ao se mover, pode ser puxado de volta para onde começou o turno' };
      testeDe(situacao, [umInimigoPerto(eu, 18)], 'sab', { at: 'sab', cd, nome: VORTICE, ef });
    }
  },
  puxavortice: {
    eco: 're',
    mesa: true,
    impede: comRecursoEscolhido(({ eu }) => sobMeuEfeito(eu, VORTICE).length, 'ninguém está no seu vórtice.'),
    faz: puxaDeVolta
  },
  voltatempo: { eco: 're', faz: avisaSo('⏪ Voltar no Tempo: o turno recomeça. Desfaçam o que mudou (posições, PV, magias e usos) e joguem de novo.') }
});
