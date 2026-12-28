/* ================= MÍSTICO NA MESA =================
   As disciplinas e os talentos psiônicos (catalogos/psionica.js) no combate automático: gastam a ação, pedem a salvaguarda, aplicam o dano,
   a cura e o efeito em quem está marcado. Fora da mesa continua a rolagem simples (usaPsionico, 150).
   O que não está em EFEITO_PSIONICO e não tem dano é só texto: gasta os pontos e a ação e avisa a mesa. */

const ELEMENTOS_PSIONICOS = ['ácido', 'frio', 'fogo', 'elétrico', 'trovejante'];
const DANOS_DE_ARMA = ['concussão', 'cortante', 'perfurante'];
const resisteA = tipos => tipos.map(tipo => [tipo, { res: tipo }]);

/* para: 'eu', 'aliados' (marcados, até max; sem marca, você) ou 'alvos' (padrão nas salvaguardas).
   tipos: o jogador escolhe o tipo do dano;
   ef(custo, contas): o que muda; cond; dura: outra duração; escolhe: [[rótulo, ef]]; eco: marca na economia do turno; faz: resolve à parte */
const EFEITO_PSIONICO = {
  // Imortal
  'Escudo Adaptável': { para: 'eu', escolhe: resisteA(ELEMENTOS_PSIONICOS) },
  'Adaptação de Energia': { para: 'aliados', max: 1, escolhe: resisteA(ELEMENTOS_PSIONICOS) },
  'Imunidade de Energia': { para: 'aliados', max: 1, escolhe: ELEMENTOS_PSIONICOS.map(tipo => [tipo, { imu: tipo }]) },
  'Transformação: Pele Resistente': { para: 'eu', ef: () => ({ ca: 2 }) },
  'Transformação: Voo': { para: 'eu', ef: (custo, contas) => ({ vv: contas.desl }) },
  'Ataque Bruto': { para: 'eu', proximoAcerto: 'corpo a corpo' },
  'Passo Rápido': { para: 'eu', ef: custo => ({ vp: 3 * custo }) },
  'Defesa Ágil': { para: 'eu', eco: { esq: 1 } },
  'Borrão de Movimento': { para: 'eu', cond: ['invisivel'], ef: () => ({ nt: 'só enquanto se move' }) },
  'Impulso de Velocidade': { para: 'eu', eco: { des: 1 } },
  'Ataque Venenoso': { cond: ['envenenado'] },
  'Coroado da Dor': { ef: () => ({ nt: 'sem reações' }) },
  'Chamado à Inação': { cond: ['incapacitado'] },
  'Visões de Desespero': { ef: () => ({ vel0: 1 }), dura: 'fim' },
  'Memória Dolorosa': { cond: ['incapacitado'], ef: () => ({ vel0: 1 }), repete: true },
  'Olhar do Horror': { ef: () => ({ nt: 'não consegue se aproximar do místico' }) },
  'Mundo do Horror': { cond: ['amedrontado'], ef: () => ({ vel0: 1 }), repete: true },
  Derrubada: { cond: ['caido'] },
  'Forma Microscópica': { para: 'eu', ef: () => ({ ca: 5, nt: 'sem atacar com armas; +10 em Furtividade' }) },
  'Forma de Ogro': { ef: () => ({ dm: '+1d4' }) },
  'Forma Gigante': { ef: () => ({ dm: '+2d6', nt: '+3 m de alcance' }) },
  'Redução Psíquica': { para: 'aliados', raio: 9, ef: () => ({ res: 'psíquico', nt: 'vantagem em salvaguardas de INT, SAB e CAR' }) },
  'Esconder o Metal': { para: 'eu', ef: custo => ({ ca: custo }) },
  'Pele de Aço': { para: 'eu', ef: () => ({ res: 'cortante, perfurante' }) },
  'Resistência ao Ferro': { para: 'eu', escolhe: resisteA(DANOS_DE_ARMA) },
  // Desperto
  'Perceber o Invisível': { para: 'eu', ef: () => ({ vo: 1 }) },
  'Intuição Precognitiva': { para: 'eu', ef: () => ({ da: '1d4', ds: '1d4' }) },
  'Chicote do Ego': { ef: () => ({ nt: 'só pode Esquivar, Desengajar ou Esconder' }), dura: 'fim' },
  Insinuação: { ef: () => ({ nt: 'só pode Esquivar ou Atacar' }), dura: 'fim' },
  'Quebra Psíquica': { cond: ['atordoado'], dura: 'fim' },
  Atordoar: { cond: ['incapacitado'], ef: () => ({ nt: 'até sofrer dano' }) },
  'Tempestade Mental': { ef: () => ({ sm: -1 }), dura: 'fim' },
  'Martelo da Inquisição': { ef: () => ({ tn: 'sab', uds: 1 }) },
  'Distração Fictícia': { ef: () => ({ nt: 'sem reações; corpo a corpo contra ele com vantagem' }), dura: 'fim' },
  'Inimigo Fantasma': { ef: () => ({ nt: 'sem reações' }), porTurno: true },
  'Aperto Psíquico': { cond: ['paralisado'], repete: true },
  // Avatar
  'Olho Firme': { para: 'eu', ef: () => ({ tk: 'sab' }) },
  'Visão do Comandante': { para: 'alvos', ef: () => ({ ac: 1 }) },
  'Incitar o Medo': { cond: ['amedrontado'], repete: true },
  'Incitar Fúria': { para: 'aliados', max: 3, ef: () => ({ dm: '+1d4' }) },
  'Aura Reconfortante': { para: 'aliados', max: 3, ef: () => ({ ds: '1d4' }) },
  'Presença Suavizante': { para: 'aliados', max: 3 },
  // Wu Jen
  'Corrente de Vento': { cond: ['caido'] },
  'Manto de Ar': { para: 'eu', ef: () => ({ ac: -1 }) },
  'Forma de Vento': { para: 'eu', ef: () => ({ vv: 18 }) },
  'Forma de Névoa': { para: 'eu', ef: () => ({ res: DANOS_DE_ARMA.join(', '), nt: 'só pode usar Disparada' }) },
  Combustão: { ef: () => ({ per: { q: 'ini', e: '1d6', tp: 'fogo' } }) },
  Detonação: { cond: ['caido'] },
  'Armadura Inercial': { para: 'eu', ef: (custo, contas) => ({ cm: 14 + contas.m.des, res: 'energia' }) },
  'Agarrar Telecinético': { cond: ['agarrado'] },
  'Lança de Gelo': { ef: () => ({ vel: 0.5 }) },
  'Folha de Gelo': { cond: ['caido'] },
  'Chuva de Granizo': { ef: () => ({ vel0: 1 }) },
  Luz: { ef: () => ({ ac: 1 }) },
  'Feixe Radiante': { cond: ['cego'] },
  'Agarrar com Água': { cond: ['caido'] },
  'Esfera de Água': { cond: ['contido'] },
  'Parede de Trovão': { cond: ['caido'] },
  'Estrondo do Trovão': { cond: ['atordoado'], dura: 'fim' },
  'Forma Armada': { para: 'eu', ef: () => ({ res: DANOS_DE_ARMA.join(', ') }) },
  'Dardo Veloz': { para: 'eu', proximoAcerto: 'à distância' },
  'Invisibilidade Duradoura': { para: 'eu', cond: ['invisivel'] },
  'Passo da Vista': { para: 'eu', cond: ['invisivel'], ef: () => ({ atk: 2 }) },
  'Ataque Letal': { para: 'eu', proximoAcerto: '' },
  // Nômade
  'Andar de Uma Dúzia de Passos': { faz: ({ eu, nome, custo }) => comecaTeleporte(eu, 6 * custo, nome) },
  'Lá e Outra Vez': { faz: ({ eu, nome }) => comecaTeleporte(eu, 6, nome) },
  // talentos
  'Ponto Cego': { ef: () => ({ nt: 'não vê o místico' }), dura: 'fim' },
  'Batida Mental': { cond: ['caido'] },
  'Feixe de Energia': { tipos: ELEMENTOS_PSIONICOS },
  'Encanto Místico': { cond: ['enfeiticado'], dura: 'fim' },
  'Passo Leve': { para: 'eu', ef: () => ({ vp: 3 }), dura: 'turno' }
};
/* salvaguardas da mesa pedem o tipo escrito como no resto do site */
const TIPO_PSIONICO = { força: 'energia' };

/* ---- duração ---- */
const RODADAS = { minuto: 10, minutos: 10, hora: 600, horas: 600, rodada: 1 };
function duracaoPsionica(eu, texto, dura, nome) {
  const concentra = /^C/.test(texto) ? { conc: 1, mag: nome } : {};
  if (dura === 'fim') return { ...ateMeuProximoTurno(eu, true), ...concentra };
  if (dura === 'turno' || texto === 'turno') return ateOFimDesteTurno(eu);
  const [, quanto, unidade] = texto.match(/(\d+) (minutos?|horas?|rodada)/) || [];
  if (!quanto) return { ...ateMeuProximoTurno(eu), ...concentra };
  return { ...porUmMinuto(eu), n: Math.min(4800, +quanto * RODADAS[unidade]), ...concentra };
}

/* ---- em quem ---- */
const alcancePsionico = texto => (/^toque/i.test(texto) ? 1.5 : numeroEmMetros((texto.match(/\ba (\d+(?:,\d+)?) m\b/) || [])[1]));
function quemRecebeAPsionica(uso) {
  const { eu, regra, texto, kind } = uso;
  const longe = token => {
    const alcance = alcancePsionico(texto);
    return alcance && !uso.area && metrosEntre(eu, token) > alcance + 0.1;
  };
  if (regra.para === 'eu') return [eu];
  if (regra.para === 'aliados' || kind === 'CURA' || kind === 'TEMP') {
    if (regra.raio) return [eu, ...aliadosDoBotao(eu, regra.raio).filter(token => token.id !== eu.id)];
    const aliados = tokensMarcados().filter(token => !opostos(eu, token) && !longe(token));
    const soEu = kind === 'TEMP' && regra.para !== 'aliados'; // Forma de Ogro, Santuário Congelado
    return aliados.length && !soEu ? aliados.slice(0, regra.max || 1) : [eu];
  }
  return marcadosSemMim(eu).filter(token => !longe(token));
}

/* ---- Atenuação Elementar (Wu Jen 3º): 1 ponto a mais e a disciplina ignora a resistência ---- */
const atenua = (ficha, dano) => !!ficha.atenuacao && !!dano && ELEMENTOS_PSIONICOS.includes(dano.tipo) && oficial('mistico', 'mi_wujen', 3)(ficha);

/* ---- resolver ---- */
function resolvePsionica(uso) {
  const { eu, nome, kind, dano, regra, psionico, contas, custo, duracao, alvos, escolhido } = uso;
  if (regra.eco) gravaEconomia(eu, regra.eco);
  if (regra.faz) return regra.faz(uso);
  const tipo = dano ? TIPO_PSIONICO[dano.tipo] || dano.tipo || '' : '';
  const base = { ...duracaoPsionica(eu, duracao, regra.dura, nome), ...(regra.ef ? regra.ef(custo, contas) : {}), ...(escolhido || {}) };
  const temEfeito = !!(regra.cond || regra.ef || escolhido || regra.porTurno);
  const atributo = ATRIBUTO_DA_SIGLA[kind];
  const ids = idsDos(alvos);
  if (regra.proximoAcerto !== undefined) {
    const nt = regra.proximoAcerto && 'só num acerto ' + regra.proximoAcerto;
    return pedeCondicoes([eu.id], [], nome, { ...ateOFimDesteTurno(eu), dm: '+' + dano.e, dmt: tipo, uma: 1, ...(nt ? { nt } : {}) });
  }
  if (atributo) {
    const ef = {
      ...base,
      ...(regra.repete ? { rep: { at: atributo, cd: psionico.dc, q: 'fim' } } : {}),
      ...(regra.porTurno ? { per: { q: 'ini', e: dano.e, tp: tipo } } : {})
    };
    return pedeSalvaguarda({
      alvos: ids,
      at: atributo,
      cd: psionico.dc,
      nome,
      cond: temEfeito ? regra.cond || [] : null,
      ef: temEfeito ? ef : null,
      dano: dano ? { expr: dano.e, tipo, metade: !uso.talento, ig: uso.atenuada ? '!*' : '' } : null,
      src: eu.id
    });
  }
  if (kind === 'ATQ') return atacaComPsionica(uso, tipo);
  if (temEfeito) pedeCondicoes(ids, regra.cond || [], nome, base);
  if (!dano) {
    if (!temEfeito) avisaNaMesa('🧠 ' + esc(nome) + ': ' + esc(uso.texto));
    return;
  }
  const rolagem = rolaExpressao(dano.e);
  mostraRolagem({ label: nome + (tipo ? ' · ' + tipo : ''), total: rolagem.total, det: rolagem.det });
  if (kind === 'AUTO' && !tipo) return; // Presença Encantadora: o total é o limite de PV
  const bom = kind === 'CURA' || kind === 'TEMP';
  ids.forEach(id => aplicaDanoDe(eu.id, id, rolagem.total, kind === 'TEMP' ? 'temp' : tipo + (uso.atenuada ? ';!*' : ''), nome, bom));
}
function atacaComPsionica({ eu, nome, psionico, dano, texto }, tipo) {
  const metros = alcancePsionico(texto) || numeroEmMetros((texto.match(/(\d+) m/) || [])[1]);
  rolaD20(nome + ' · ataque', psionico.atk, {
    ataque: true,
    cbOk: true,
    ecoOk: true,
    golpe: 1,
    src: eu.id,
    crit: 20,
    tipo,
    alc: metros ? { t: 'dist', r: [metros, metros] } : { t: 'cac', n: 1.5 },
    after: dano ? { label: 'Dano · ' + nome, expr: dano.e, tipo } : null
  });
}

/* talento (sem custo): o dano cresce com o nível do personagem; não há dano para quem passa */
function talentoComoUso([nome, kind, dado, texto], vezes, bonus) {
  const [, dados, faces] = dado.match(/^(\d+)d(\d+)$/) || [];
  const [, tipo = ''] = texto.match(/dano (?:de )?(força|psíquico)/) || [];
  const dano = dados ? { e: dados * vezes + 'd' + faces + (bonus ? comSinal(bonus) : ''), tipo } : '';
  return { nome, custo: 0, tempo: texto, duracao: '', kind, dano, texto, talento: true };
}

/* ---- usar: confere, pergunta, paga e resolve ---- */
const ecoDaPsionica = tempo => (/^ação bônus/i.test(tempo) ? 'bo' : /^rea/i.test(tempo) ? 're' : /^ação/i.test(tempo) ? 'ac' : null);
let psionicaEmEspera = null;
/* uso: { nome, custo, tempo, duracao, kind, dano: { e, tipo } ou '', texto, talento } */
function usaPsionicaNaMesa(uso, escolha) {
  const ficha = fichaAberta();
  const contas = calcula(ficha);
  const eu = tokenDaFichaAberta();
  const regra = EFEITO_PSIONICO[uso.nome] || {};
  const psionico = contaDoPsionico(ficha, contas);
  const atenuada = !uso.talento && atenua(ficha, uso.dano);
  const custo = uso.custo + (atenuada ? 1 : 0);
  const forma = comoPagarPsi(ficha, custo, ecoDaPsionica(uso.tempo)); // Consumo de Energia e Maestria Psiônica (260)
  if (forma === 'psi' && custo > psionico.left) return mostraAviso(uso.nome + ': precisa de ' + custo + ' pontos psi (você tem ' + psionico.left + ').');
  if ((regra.escolhe || regra.tipos) && !escolha) return perguntaDaPsionica(uso, regra);
  const dano = regra.tipos ? { ...uso.dano, tipo: escolha } : uso.dano;
  const area = /esfera|cone|cubo|linha/i.test(uso.texto) ? areaDe(uso.texto) : null;
  const alvos = quemRecebeAPsionica({ ...uso, eu, regra, area });
  const precisa =
    !regra.faz && !regra.eco && (ATRIBUTO_DA_SIGLA[uso.kind] || uso.kind === 'ATQ' || regra.para === 'alvos' || (uso.kind === 'AUTO' && uso.dano.tipo));
  if (precisa && !alvos.length) {
    if (area && miraParaMarcar(uso.nome, area, () => usaPsionicaNaMesa(uso, escolha))) return;
    const alcance = alcancePsionico(uso.texto);
    return mostraAviso(uso.nome + ': marque (🎯) o alvo' + (alcance ? ' a até ' + String(alcance).replace('.', ',') + ' m' : '') + '.');
  }
  const escolhido = escolha && ((regra.escolhe || []).find(([rotulo]) => rotulo === escolha) || [])[1];
  const segue = gasto => {
    if (gasto) gastaAcao(gasto, eu);
    mudaFicha(aberta => {
      if (custo) pagaPsi(aberta, custo, forma);
      if (/^C/.test(uso.duracao)) aberta.conc = uso.nome;
      if (atenuada) delete aberta.atenuacao;
    });
    resolvePsionica({ ...uso, dano, eu, contas, psionico, regra, alvos, escolhido, atenuada });
  };
  const tempo = ecoDaPsionica(uso.tempo);
  if (!tempo || forma === 'maestria') return segue(null);
  pedeAcao(tempo, segue, { src: eu });
}
function perguntaDaPsionica(uso, regra) {
  psionicaEmEspera = uso;
  const rotulos = regra.tipos || regra.escolhe.map(([rotulo]) => rotulo);
  const botoes = rotulos.map(rotulo => `<button class="btn" data-a="psiescolhe" data-v="${esc(rotulo)}">${esc(rotulo)}</button>`);
  abreJanela(`<h3>${esc(uso.nome)}</h3><p class="mute">${esc(uso.texto)}</p><div class="row" style="flex-wrap:wrap;gap:8px">${botoes.join('')}</div>`);
}
act.psiescolhe = botao => {
  fechaJanela();
  if (psionicaEmEspera) usaPsionicaNaMesa(psionicaEmEspera, botao.dataset.v);
  psionicaEmEspera = null;
};
/* na mesa, com o seu token no mapa: true se este arquivo cuida do uso (usaPsionico e psionicoTalento, 150) */
function psionicaCuidou(uso) {
  if (!SESSAO || !tokenDaFichaAberta()) return false;
  usaPsionicaNaMesa(uso);
  return true;
}

PASSOS_DOS_LIVROS.atenuacao = {
  eco: '',
  faz: () =>
    mudaFicha(ficha => {
      if (ficha.atenuacao) delete ficha.atenuacao;
      else ficha.atenuacao = 1;
    })
};
