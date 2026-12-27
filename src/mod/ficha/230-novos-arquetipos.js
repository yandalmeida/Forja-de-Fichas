/* ================= NOVOS ARQUÉTIPOS (Biblioteca Élfica) =================
   O que os botões de 40-ficha/230 fazem, e os efeitos que saem sozinhos do acerto e da queda a 0 PV. */

/* ---- Bárbaro ---- */
const RITUAL_DE_MISTICISMO = 'Ritual de Misticismo';
/* Ritual de Misticismo (Cicatrizes Rúnicas, 6º): gasta o espaço escolhido; 1 hora por círculo */
function fazRitualDeMisticismo({ eu, escolha }) {
  mudaFicha(ficha => {
    ficha.slots = { ...(ficha.slots || {}), [escolha]: (+(ficha.slots || {})[escolha] || 0) + 1 };
  });
  pedeCondicoes([eu.id], [], RITUAL_DE_MISTICISMO, { src: eu.id, n: 600 * +escolha, q: 'ini', anc: 'src', dve: 18, tk: 'sab' });
}
/* Cicatriz Ritualística (14º): o benefício e o círculo da magia que acabou de conjurar */
const BENEFICIOS_DA_CICATRIZ = { pv: 'PV temporários', golpe: 'Ataque e dano', ca: 'Classe de Armadura', elementos: 'Resistência aos elementos' };
function usaCicatriz({ eu, escolha }) {
  const [beneficio, circulo] = escolha.split(':');
  if (!circulo) {
    const botao = n => `<button class="btn" data-a="livroacao" data-v="cicatrizrit" data-e="${beneficio}:${n}">${n}º</button>`;
    return abreJanela(
      `<h3>${esc(BENEFICIOS_DA_CICATRIZ[beneficio])}</h3><p class="mute">Qual foi o círculo da magia?</p>` +
        `<div class="row" style="flex-wrap:wrap;gap:8px">${[1, 2, 3, 4].map(botao).join('')}</div>`
    );
  }
  const valor = +circulo;
  const nome = 'Cicatriz: ' + BENEFICIOS_DA_CICATRIZ[beneficio];
  if (beneficio === 'pv') {
    const rolagem = rolaExpressao('1d8+' + 2 * valor);
    return aplicaDanoDe(eu.id, eu.id, rolagem.total, 'temp', nome, true);
  }
  const efeito = {
    golpe: { ...ateMeuProximoTurno(eu, true), da: String(valor), dm: String(valor), nt: 'só corpo a corpo' },
    ca: { ...ateMeuProximoTurno(eu), ca: valor },
    elementos: { src: eu.id, n: valor, q: 'ini', anc: 'src', res: 'ácido, elétrico, fogo, frio, trovejante' }
  }[beneficio];
  pedeCondicoes([eu.id], [], nome, efeito);
}
/* Bônus fixo no ataque e no dano corpo a corpo até o começo do próximo turno (Fúria Absorvente, Desistente 14º) */
const somaMagiaAbsorvida = ({ eu, escolha }) => {
  const circulo = Math.min(9, +escolha);
  pedeCondicoes([eu.id], [], 'Fúria Absorvente', { ...ateMeuProximoTurno(eu), da: String(circulo), dm: String(circulo), nt: 'só corpo a corpo' });
};

Object.assign(PASSOS_DOS_LIVROS, {
  ritualmist: {
    mesa: true,
    impede: situacao => (espacosDeMagia(situacao).length ? '' : 'sem espaços de magia.'),
    escolhas: espacosDeMagia,
    faz: fazRitualDeMisticismo
  },
  percepcega: {
    eco: 'bo',
    mesa: true,
    impede: ({ eu }) => (comEfeito(eu, RITUAL_DE_MISTICISMO) ? '' : 'faça o Ritual de Misticismo primeiro.'),
    faz: ({ eu }) => pedeCondicoes([eu.id], [], 'Percepção às Cegas', { ...ateMeuProximoTurno(eu), vi: 9 })
  },
  cicatrizrit: { mesa: true, escolhas: () => Object.entries(BENEFICIOS_DA_CICATRIZ), faz: usaCicatriz },
  supersticioso: {
    eco: 're',
    mesa: true,
    impede: umMarcado(9),
    faz: situacao => {
      testeDe(situacao, [umInimigoPerto(situacao.eu, 9)], 'car', { at: 'sab', nome: 'Supersticioso Revoltado', cond: [] });
      avisaNaMesa('🚫 Supersticioso Revoltado: se falhar, o inimigo perde a magia e o espaço dela.');
    }
  },
  furiaabsorve: { eco: 're', mesa: true, faz: somaMagiaAbsorvida },
  terranatal: { faz: ({ ficha }) => ligaNaFicha('terranatal', !(ficha.dmgX || {}).terranatal) },
  defensortribo: {
    eco: 're',
    mesa: true,
    impede: ({ eu }) => (aliadosMarcados(eu, 18).length ? '' : 'marque (🎯) o aliado que caiu ou ficou paralisado.'),
    faz({ eu }) {
      const [aliado] = aliadosMarcados(eu, 18);
      pedeCondicoes([aliado.id], [], 'Defensor da Tribo', { ...porUmMinuto(eu), nt: 'ninguém pode atacá-lo enquanto o protetor estiver no espaço dele' });
      avisaNaMesa('🛡 Defensor da Tribo: ' + esc(nomeVisto(eu)) + ' pode andar até o seu deslocamento para chegar a ' + esc(nomeVisto(aliado)) + '.');
    }
  }
});

/* ---- vantagem em salvaguardas (vantagemDosLivrosNaSalvaguarda, mod/ficha/208) ---- */
function vantagemDosArquetipos(ficha, atributo) {
  const ligada = (ficha || {}).dmgX || {};
  if (ligada.terranatal && ['for', 'des'].includes(atributo) && doNovoArquetipo('barbaro', 'protetor', 6)(ficha)) return 'Terra Natal';
  if (!ligada.furia || atributo !== 'con') return '';
  if (doNovoArquetipo('barbaro', 'imortal', 14)(ficha)) return 'Fortitude Instintiva';
  return doNovoArquetipo('barbaro', 'urso', 14)(ficha) ? 'Vigor do Urso' : '';
}

/* ---- depois do dano de um ataque (depoisDoDanoDosLivros, mod/ficha/208) ---- */
/* Ira Primitiva (Raivoso Elemental, 10º): quem sofre o dano do elemento num ataque corpo a corpo, em fúria */
function iraPrimitiva({ ficha, eu, alvo, contas }) {
  const [, tipo] = ELEMENTOS_DA_FURIA[ficha.elemFuria] || [];
  const nome = 'Ira Primitiva';
  if (ficha.elemFuria === 'ar') return pedeCondicoes([alvo], [], nome, { ...ateMeuProximoTurno(eu, true), sr: 1 });
  const cd = cdDaClasse(contas, 'con');
  const pedido = {
    agua: { at: 'con', cond: ['contido'], ef: ateMeuProximoTurno(eu) },
    fogo: { at: 'des', cond: [], ef: { src: eu.id, per: { e: '1d4', tp: tipo, q: 'ini' }, rep: { at: 'des', cd }, nt: 'em chamas; uma ação apaga' } },
    terra: { at: 'con', cond: [], ef: { ...ateMeuProximoTurno(eu), aa: -1 } }
  }[ficha.elemFuria];
  setTimeout(() => pedeSalvaguarda({ alvos: [alvo], cd, nome, src: eu.id, ...pedido }), 600);
}
function acertoDosArquetipos(pendente, ficha, eu) {
  const [alvo] = pendente.alvos || [];
  if (!alvo || !pendente.atq || !estaNaFuria(ficha) || !MAPA.toks.has(alvo)) return;
  const tipos = tiposDe((pendente.tps || {})[alvo] || pendente.tipo || '');
  if (doNovoArquetipo('barbaro', 'elemental', 10)(ficha) && tipos.includes(danoDoElemento(ficha))) iraPrimitiva({ ficha, eu, alvo, contas: calcula(ficha) });
  // Abraço Esmagador (Guerreiro Urso, 10º): as garras agarram e impedem, sem salvaguarda
  if (doNovoArquetipo('barbaro', 'urso', 10)(ficha) && /garras de urso/i.test(pendente.rotulo || '')) {
    const cd = cdDaClasse(calcula(ficha), 'for');
    pedeCondicoes([alvo], ['agarrado', 'contido'], 'Abraço Esmagador', { src: eu.id, nt: 'escapa com CD ' + cd });
  }
}

/* ---- cair a 0 PV (quedaDosLivros, mod/ficha/208) ----
   Fortitude Instintiva (Furioso Imortal, 14º): se um ataque derrubaria e ainda há uso de Fúria, entra em fúria e fica com 1 PV */
function quedaDosArquetipos(ficha, contas) {
  if (estaNaFuria(ficha) || !doNovoArquetipo('barbaro', 'imortal', 14)(ficha)) return null;
  const furia = recursosDaFicha(ficha, contas).find(recurso => recurso.id === 'furia');
  if (!furia || usosQueSobram(ficha, furia) < 1) return null;
  ficha.res = { ...(ficha.res || {}), furia: (+(ficha.res || {}).furia || 0) + 1 };
  ficha.dmgX = { ...(ficha.dmgX || {}), furia: true };
  return { hp: 1, tx: 'Fortitude Instintiva: entrou em fúria e ficou com 1 PV (gasta a reação)' };
}

/* exported vantagemDosArquetipos, acertoDosArquetipos, quedaDosArquetipos */

/* Desistente (14º): em fúria, quem ataca com magia tem desvantagem (vantagemNoAtaque, mod/mesa/060) */
function furiaAtrapalhaMagia(alvo, alcance) {
  const { f: ficha } = (alvo && alcance && alcance.mag && infoDoToken(alvo)) || {};
  return !!ficha && estaNaFuria(ficha) && doNovoArquetipo('barbaro', 'desistente', 14)(ficha);
}
