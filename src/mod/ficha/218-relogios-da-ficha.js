/* ================= RELÓGIOS DA FICHA =================
   O que se liga na ficha por um tempo (Revelação Celestial, Fúria, Forma do Pavor, uma transformação com duração...) ganha um efeito
   no token com as rodadas que faltam. É o efeito que conta o tempo, como os das magias: a cada turno (mod/mesa/070) ou quando o mestre
   adianta o relógio do jogo (mod/mesa/060). Quando ele some do token, por tempo ou porque alguém tirou, a marca da ficha desliga, e a
   transformação ligada a ela sai junto (40-ficha/091).
   ficha.relogios = { id: token em que o efeito foi visto }: distingue "ainda não pus o efeito" de "o efeito acabou", até depois de
   recarregar a página. Quem confere: cuidaDosRelogios, no aparelho do dono da ficha. */
const UM_MINUTO = 10; // em rodadas
const DEZ_MINUTOS = 100;
const de2014Ou2024 = (em2014, em2024) => ficha => (ficha.sis === '2014' ? em2014 : em2024);
/* marcas de ficha.dmgX: [nome do efeito no token (ou nomes que servem), rodadas] */
const RELOGIOS_DAS_MARCAS = {
  revelacao: ['Revelação Celestial', UM_MINUTO],
  aasimar: [ficha => (transformacaoDoAasimar(ficha) || {}).n || 'Transformação celestial', UM_MINUTO],
  furia: ['Fúria', de2014Ou2024(UM_MINUTO, DEZ_MINUTOS)],
  pavor: [FORMA_DO_PAVOR, UM_MINUTO],
  armasag: ['Arma Sagrada', de2014Ou2024(UM_MINUTO, DEZ_MINUTOS)],
  votoini: ['Voto de Inimizade', UM_MINUTO],
  gigante: ['Poder Gigante', UM_MINUTO],
  cancao: ['Canção da Lâmina', UM_MINUTO],
  bracos: [['Braços Astrais', 'Forma Astral Desperta'], DEZ_MINUTOS],
  simbiose: ['Simbiose', DEZ_MINUTOS],
  duplicidade: ['Invocar Duplicidade', UM_MINUTO],
  aureola: ['Auréola Sagrada', UM_MINUTO],
  furiadragao: ['Fúria do Dragão', UM_MINUTO],
  sombria: ['Forma Sombria', UM_MINUTO],
  hibrida: ['Transformação Híbrida', DEZ_MINUTOS],
  soloprof: ['Profanar o Solo', UM_MINUTO],
  falcao: ['Espírito do Falcão', UM_MINUTO],
  unicornio: ['Espírito do Unicórnio', UM_MINUTO],
  bordao: ['Bordão Místico', UM_MINUTO],
  labia: ['Lábia', 600],
  bestial: ['Transformação Bestial', UM_MINUTO],
  perspicaz: ['Combatente Perspicaz', UM_MINUTO] // ladino Inquisitivo de 2014 (40-ficha/203)
};
/* o que dura 1 minuto e guarda mais do que ligado ou desligado, num campo próprio da ficha (prestígio, mod/ficha/217) */
const RELOGIOS_DE_CAMPOS = {
  armaMorfica: ficha => (ARMAS_MORFICAS[ficha.armaMorfica] || ['Arma Mórfica'])[0],
  passaroDeFogo: () => 'Pássaro de Fogo',
  inataOn: () => 'Feitiçaria Inata' // feiticeiro 2024 (40-ficha/160 soma a CD; mod/ficha/901 liga)
};
const valorPara = (ficha, valor) => (typeof valor === 'function' ? valor(ficha) : valor);

/* "1 minuto", "2 horas", "3 rodadas" → rodadas; 0 se o texto não diz um tempo ("até desfazer") */
function rodadasDoTexto(texto) {
  const [, quantos, unidade] = tiraAcentos(texto || '').match(/(\d+|uma?)\s*(rodada|turno|min|hora|h\b)/) || [];
  if (!unidade) return 0;
  const numero = +quantos || 1;
  return numero * (/^(rodada|turno)/.test(unidade) ? 1 : unidade === 'min' ? 10 : 600);
}
/* a transformação ativa com um tempo escrito em "Duração"; a que acompanha uma marca com relógio já sai com ela */
function relogioDaTransformacao(ficha) {
  const ativa = transformacaoAtiva(ficha);
  const rodadas = ativa ? rodadasDoTexto(ativa.dur) : 0;
  if (
    !rodadas ||
    (ativa.liga && ativa.volta !== false && efeitoVale(ativa.liga, { dmgX: ficha.dmgX || {}, revelacao: ficha.revelacao, conc: ficha.conc || '' }))
  )
    return null;
  return { id: 'tf_' + ativa.id, nomes: ['Forma: ' + ativa.n], rodadas, desliga: () => saiDaTransformacao(ficha.id, ativa.id) };
}
/* tudo o que está ligado agora e tem tempo: [{ id, nomes, rodadas, desliga(ficha) }] */
function relogiosLigados(ficha) {
  const ligadas = Object.keys(RELOGIOS_DAS_MARCAS).filter(id => (ficha.dmgX || {})[id]);
  const relogios = ligadas.map(id => {
    const [nome, rodadas] = RELOGIOS_DAS_MARCAS[id];
    return { id, nomes: [].concat(valorPara(ficha, nome)), rodadas: valorPara(ficha, rodadas), desliga: f => (f.dmgX = { ...f.dmgX, [id]: false }) };
  });
  Object.entries(RELOGIOS_DE_CAMPOS).forEach(([campo, nome]) => {
    if (ficha[campo]) relogios.push({ id: campo, nomes: [nome(ficha)], rodadas: UM_MINUTO, desliga: f => delete f[campo] });
  });
  const daForma = relogioDaTransformacao(ficha);
  return daForma ? [...relogios, daForma] : relogios;
}

const relogiosPedidos = new Map(); // o que acabei de pôr no token: não pede de novo enquanto o efeito não chega
function poeRelogio(token, relogio) {
  if (Date.now() - (relogiosPedidos.get(relogio.id) || 0) < 5000) return;
  relogiosPedidos.set(relogio.id, Date.now());
  pedeCondicoes([token.id], [], relogio.nomes[0], { src: token.id, n: relogio.rodadas, q: 'ini', anc: 'src', nt: 'ligado na ficha' });
}
/* desligado na ficha (botão, descanso, fim do combate): esquece na hora, para religar começar do zero, e depois tira o efeito do token */
const relogiosDesligados = new Set();
// nomes dos efeitos que cada relógio pôs no token: o de um campo (Arma Mórfica, Feitiçaria Inata) já não se calcula depois que o campo some
const nomesDosRelogios = new Map();
function anotaDesligados(ficha) {
  const ligados = new Set(relogiosLigados(ficha).map(relogio => relogio.id));
  Object.keys(ficha.relogios || {})
    .filter(id => !ligados.has(id))
    .forEach(id => {
      relogiosDesligados.add(id);
      delete ficha.relogios[id];
    });
}
function tiraRelogiosDesligados(token, ficha, ligados) {
  relogiosDesligados.forEach(id => {
    relogiosDesligados.delete(id);
    if (ligados.some(relogio => relogio.id === id)) return;
    const daForma = (ficha.tfs || []).find(t => 'tf_' + t.id === id);
    const nomes = RELOGIOS_DAS_MARCAS[id]
      ? [].concat(valorPara(ficha, RELOGIOS_DAS_MARCAS[id][0]))
      : daForma
        ? ['Forma: ' + daForma.n]
        : nomesDosRelogios.get(id) || (RELOGIOS_DE_CAMPOS[id] ? [RELOGIOS_DE_CAMPOS[id](ficha)] : []);
    nomes.forEach(nome => encerraEfeito(token, nome));
  });
}
/* confere os relógios da ficha de quem joga com o token dele; chamada a cada volta da mesa (cuidaDaMinhaConcentracao) e a cada gravação */
function cuidaDosRelogios(token, ficha) {
  if (ehCpr(ficha) || soLeitura) return;
  cuidaDoVoto(token, ficha); // o alvo caiu ou o Voto acabou (250)
  const vistos = { ...(ficha.relogios || {}) };
  const noToken = nomes => efeitosDoToken(token).filter(efeito => nomes.includes(efeito.n));
  const ligados = relogiosLigados(ficha);
  const acabaram = [];
  ligados.forEach(relogio => {
    nomesDosRelogios.set(relogio.id, relogio.nomes);
    if (noToken(relogio.nomes).length) {
      vistos[relogio.id] = token.id;
      relogiosPedidos.delete(relogio.id);
    } else if (vistos[relogio.id] === token.id) acabaram.push(relogio);
    else {
      poeRelogio(token, relogio);
      agendaRelogios(ficha); // volta logo para anotar que o efeito chegou
    }
  });
  [...relogiosPedidos.keys()].filter(id => !ligados.some(relogio => relogio.id === id)).forEach(id => relogiosPedidos.delete(id));
  tiraRelogiosDesligados(token, ficha, ligados);
  acabaram.forEach(relogio => {
    delete vistos[relogio.id];
    relogiosPedidos.delete(relogio.id);
  });
  if (!acabaram.length && JSON.stringify(vistos) === JSON.stringify(ficha.relogios || {})) return;
  ficha.relogios = vistos;
  acabaram.forEach(relogio => relogio.desliga(ficha));
  salvaFicha(ficha);
  if (!acabaram.length) return;
  mostraAviso('⏱ O tempo acabou: ' + acabaram.map(relogio => relogio.nomes[0]).join(', ') + '.');
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
}
/* depois de gravar a ficha: espera o botão que ligou a marca pôr o efeito dele */
let esperaDosRelogios = 0;
function agendaRelogios(ficha) {
  if (!ficha || ehCpr(ficha)) return;
  anotaDesligados(ficha);
  if (!SESSAO) return;
  clearTimeout(esperaDosRelogios);
  esperaDosRelogios = setTimeout(() => {
    const minha = SESSAO && MAPA.toks && regraLigada('efx') && minhaFicha();
    const token = minha && minha.id === ficha.id && meuTokenNaCena();
    if (token) cuidaDosRelogios(token, minha);
  }, 600);
}
