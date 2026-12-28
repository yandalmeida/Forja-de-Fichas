/* ================= ATALHOS DAS FERRAMENTAS DA MESA =================
   Cada ferramenta pode ter uma tecla e um botão fixo na barra. Quem escolhe é a pessoa, na janela "Atalhos" (tecla ?, ou Extras).
   Guardado em PERFIL.atalhos (10-nucleo/070), que vai junto com a conta:
   { desliga: true, teclas: { ferramenta: 'R', ou '' = sem tecla }, barra: [ferramentas] }. Só o que difere do padrão fica em "teclas".
   A lista de ferramentas é a da própria barra (mapaGrupos, 020): ferramenta nova já aparece aqui, sem tecla. */
const TECLAS_PADRAO = {
  mpficha: 'F',
  mpnotas: 'B',
  mpconversa: 'C',
  almabre: 'L',
  mpseltool: 'S',
  mpregua: 'R',
  mparea: 'A',
  mpdes: 'D',
  mpnota: 'N',
  mpini: 'I',
  mpirmeu: 'O',
  mpfit: '0',
  'mpzoom:1': '+',
  'mpzoom:-1': '-',
  mptela: 'M',
  atalhos: '?',
  mpgrade: 'G',
  mpfog: 'V',
  mpmur: 'P',
  mptoknovo: 'T',
  encabrir: 'E',
  cpGerador: 'E'
};
const MAXIMO_NA_BARRA = 5;
/* aparecem só às vezes ou já têm jeito próprio (Ctrl+V): não ganham atalho */
const SEM_ATALHO = ['mpcola', 'sqver', 'mpmeu'];
/* na barra cabe uma palavra curta */
const NOME_CURTO = {
  mpmapa: 'Imagem',
  mptp: 'Portais',
  mpgat: 'Armad.',
  mpamb: 'Clima',
  mptoknovo: 'Token',
  snaptog: 'Ímã',
  cbtrava: 'Auto',
  inimodo: 'Combate',
  encabrir: 'Encontro',
  cpGerador: 'Encontro',
  svnovo: 'Salvag.',
  dsfvai: 'Desfazer',
  dsfhist: 'Histórico',
  mpsec: 'Secreto',
  descabre: 'Descanso',
  tvabre: 'TV',
  tvsegue: 'TV segue',
  areatog: 'Mirar',
  inipasso: 'Próximo',
  inimeufim: 'Fim turno',
  mpfit: 'Ver tudo',
  mpirmeu: 'Eu',
  mptela: 'Tela cheia',
  mptrava: 'Travar'
};

const meusAtalhos = () => (PERFIL.atalhos && typeof PERFIL.atalhos === 'object' ? PERFIL.atalhos : {});
const teclasLigadas = () => !meusAtalhos().desliga;
function teclaDe(chave) {
  const minhas = meusAtalhos().teclas || {};
  return chave in minhas ? String(minhas[chave] || '') : TECLAS_PADRAO[chave] || '';
}
/* a tecla para mostrar na tela: vazia quando os atalhos do teclado estão desligados */
const teclaNaTela = chave => (teclasLigadas() ? teclaDe(chave) : '');
const fixadasNaBarra = () => (Array.isArray(meusAtalhos().barra) ? meusAtalhos().barra : []);

/* tudo o que pode ter atalho agora, por grupo: [{ nome, itens: [{ chave, acao, valor, icone, nome, ligado, grupo }] }] */
function ferramentasComAtalho() {
  const souMestre = SESSAO.souMestre;
  const item = (acao, icone, nome, mais = {}) => ({ chave: acao + (mais.valor ? ':' + mais.valor : ''), acao, icone, nome, ...mais });
  const semEstado = nome => String(nome).replace(/: (ligad[oa]s?|desligad[oa]s?|automático)$/, '');
  const principais = [
    minhaFicha() && item('mpficha', '🧾', 'Ficha', { ligado: FICHA_RAPIDA.ab }),
    minhaFicha() && item('mpnotas', '📝', 'Notas da ficha'),
    item('mpconversa', '💬', 'Conversa e rolagens', { ligado: conversaAberta() }),
    item('almabre', '📖', 'Regras do jogo'),
    souMestre && item('sfxabre', '🔊', 'Sons'),
    item('mpseltool', '⬚', 'Seleção', { ligado: MAPA.selTool }),
    item('atalhos', '⌨', 'Atalhos')
  ];
  const vista = [
    item('mpirmeu', '🧍', 'Ir ao meu token'),
    item('mpfit', '⤢', 'Ver o mapa todo'),
    item('mpzoom', '＋', 'Aumentar zoom', { valor: '1' }),
    item('mpzoom', '－', 'Diminuir zoom', { valor: '-1' }),
    item('mptrava', '🔒', 'Travar a visão', { ligado: MAPA.trava }),
    item('mptela', '⛶', 'Modo imersivo', { ligado: MAPA.cheio })
  ];
  const daBarra = mapaGrupos().map(grupo => ({
    nome: grupo.lb,
    itens: [
      ...grupo.t
        .filter(({ a }) => a !== 'atalhos' && !SEM_ATALHO.includes(a))
        .map(({ a, ic, lb, on }) => item(a, ic, semEstado(lb), { ligado: on, grupo: grupo.k })),
      ...(grupo.k === 'cmb' ? [souMestre ? item('inipasso', '▶', 'Próximo turno', { valor: '1' }) : item('inimeufim', '▶', 'Terminar meu turno')] : [])
    ]
  }));
  return [{ nome: 'Principais', itens: principais.filter(Boolean) }, { nome: 'Visão do mapa', itens: vista }, ...daBarra];
}
const todasComAtalho = () => ferramentasComAtalho().flatMap(grupo => grupo.itens);

/* ---- usar ---- */
/* um clique de verdade, para passar pelo mesmo caminho do botão (módulos que ainda vão carregar, ação do turno...) */
function clicaNaAcao(acao, valor) {
  const botao = document.createElement('button');
  botao.hidden = true;
  botao.dataset.a = acao;
  if (valor) botao.dataset.v = valor;
  document.body.append(botao);
  botao.click();
  botao.remove();
}
function usaAtalho(chave) {
  const ferramenta = todasComAtalho().find(item => item.chave === chave);
  if (!ferramenta) return avisaNaMesa('Esta ferramenta não está disponível agora.');
  const { acao, valor, grupo } = ferramenta;
  const painel = PAINEIS_DO_MAPA[acao];
  if (painel) {
    // o painel abre com o caminho de volta para o grupo dele, como se a pessoa tivesse passado pelo menu
    const abrindo = !MAPA[painel];
    if (abrindo && MAPA.selTool) desligaSelecao(true);
    if (abrindo) fechaPaineis();
    MAPA.grp = abrindo ? grupo : null;
  }
  clicaNaAcao(acao, valor);
}

/* a combinação apertada, como fica guardada: "R", "Shift+R", "F2", "?". Vazia = não serve de atalho */
const TECLAS_DE_FUNCAO = /^F([1-46-9]|10)$/; // F5 recarrega; F11 e F12 são do navegador
function combinacaoDe(evento) {
  if (evento.ctrlKey || evento.metaKey || evento.altKey || evento.isComposing) return '';
  const tecla = String(evento.key || '');
  if (TECLAS_DE_FUNCAO.test(tecla)) return (evento.shiftKey ? 'Shift+' : '') + tecla;
  if (tecla.length !== 1 || tecla === ' ') return '';
  const maiuscula = tecla.toUpperCase();
  const letra = maiuscula !== tecla.toLowerCase();
  // nos sinais (?, +, !) o Shift já faz parte da tecla
  return (letra && evento.shiftKey ? 'Shift+' : '') + maiuscula;
}
const mapaNaTela = () => !!SESSAO && !TV && !MAPA.off && view === 'sessao' && abaDaSessao === 'mapa';

/* ---- escolher ---- */
let escolhendoTecla = '';
let recadoDosAtalhos = '';
function guardaAtalhos(muda) {
  const atalhos = { ...meusAtalhos(), teclas: { ...(meusAtalhos().teclas || {}) }, barra: [...fixadasNaBarra()] };
  muda(atalhos);
  PERFIL.atalhos = atalhos;
  guardaPerfil();
  desenhaBarraDaMesa();
}
/* cada tecla faz uma coisa só: quem estava com ela fica sem */
function trocaTecla(chave, tecla) {
  const nomes = new Map(todasComAtalho().map(item => [item.chave, item.nome]));
  const minhas = meusAtalhos().teclas || {};
  const antes = tecla ? [...new Set([...Object.keys(TECLAS_PADRAO), ...Object.keys(minhas)])].filter(outra => outra !== chave && teclaDe(outra) === tecla) : [];
  guardaAtalhos(({ teclas }) => {
    antes.forEach(outra => (teclas[outra] = ''));
    if (tecla === (TECLAS_PADRAO[chave] || '')) delete teclas[chave];
    else teclas[chave] = tecla;
  });
  const perdeu = antes.map(outra => nomes.get(outra)).filter(Boolean);
  recadoDosAtalhos = !tecla
    ? nomes.get(chave) + ' ficou sem tecla.'
    : `${tecla} agora é ${nomes.get(chave)}.` + (perdeu.length ? ` ${perdeu.join(' e ')} ficou sem tecla.` : '');
}
function linhaDoAtalhoHTML({ chave, icone, nome }) {
  const tecla = teclaDe(chave);
  const escolhendo = escolhendoTecla === chave;
  const fixa = fixadasNaBarra().includes(chave);
  return (
    `<li class="atl"><span class="atic" aria-hidden="true">${icone}</span><span class="atnm">${esc(nome)}</span>` +
    (escolhendo ? `<button class="btn sm" data-a="atalhosem" data-v="${chave}">Sem tecla</button>` : '') +
    `<button class="attc${escolhendo ? ' on' : ''}${tecla ? '' : ' vazia'}" data-a="atalhotecla" data-v="${chave}"` +
    ` aria-label="${esc(nome)}: ${escolhendo ? 'aperte a nova tecla' : tecla ? 'tecla ' + esc(tecla) + '. Trocar' : 'sem tecla. Escolher'}">` +
    `${escolhendo ? 'Aperte…' : tecla ? esc(tecla) : '+ tecla'}</button>` +
    `<button class="atfx" data-a="atalhofixa" data-v="${chave}" aria-pressed="${fixa}" aria-label="${esc(nome)}: fixar na barra"` +
    ` title="${fixa ? 'Tirar da barra' : 'Fixar na barra'}">📌</button></li>`
  );
}
function atalhosHTML() {
  const ligadas = teclasLigadas();
  return (
    `<div id="atalhosJan"><h3>⌨ Atalhos da mesa</h3>` +
    `<p class="mute atdica">Toque na tecla de uma ferramenta e aperte a nova. O 📌 deixa a ferramenta sempre à vista na barra (até ${MAXIMO_NA_BARRA}).` +
    ` ${usuarioLogado && SUPABASE ? 'Vale em todos os seus aparelhos.' : 'Fica guardado neste aparelho.'}</p>` +
    `<div class="cfgl sw"><button class="cfgi" data-a="atalholiga" aria-pressed="${ligadas}"><b>Atalhos do teclado</b>` +
    `<i class="lig" aria-label="${ligadas ? 'Ligado' : 'Desligado'}"></i><small>Desligue se apertar sem querer. Os botões fixados continuam.</small></button></div>` +
    `<p class="atrec" role="status">${esc(recadoDosAtalhos)}</p>` +
    `<div class="atlista${ligadas ? '' : ' semteclas'}">` +
    ferramentasComAtalho()
      .filter(grupo => grupo.itens.length)
      .map(grupo => `<section><h4>${esc(grupo.nome)}</h4><ul>${grupo.itens.map(linhaDoAtalhoHTML).join('')}</ul></section>`)
      .join('') +
    `</div><div class="row atpe"><button class="btn ghost" data-a="atalhopadrao">Voltar ao padrão</button>` +
    `<button class="btn pri" data-a="fechamodal">Pronto</button></div></div>`
  );
}
/* redesenha a janela sem perder a rolagem nem o foco */
function redesenhaAtalhos(foco) {
  const janela = $('#atalhosJan');
  if (!janela) return;
  const lista = janela.querySelector('.atlista');
  const rolagem = lista ? lista.scrollTop : 0;
  janela.outerHTML = atalhosHTML();
  $('#atalhosJan .atlista').scrollTop = rolagem;
  const botao = foco && [...document.querySelectorAll('#atalhosJan [data-a=' + foco[0] + ']')].find(b => !foco[1] || b.dataset.v === foco[1]);
  if (botao) botao.focus({ preventScroll: true });
}
function paraDeEscolher(chave) {
  escolhendoTecla = '';
  redesenhaAtalhos(['atalhotecla', chave]);
}
/* na captura: enquanto a pessoa escolhe a tecla, Esc cancela a escolha em vez de fechar a janela */
document.addEventListener(
  'keydown',
  evento => {
    if (!escolhendoTecla) return;
    if (!$('#atalhosJan')) {
      escolhendoTecla = '';
      return;
    }
    if (['Shift', 'Control', 'Alt', 'Meta', 'Dead', 'AltGraph', 'CapsLock'].includes(evento.key)) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    const chave = escolhendoTecla;
    if (evento.key === 'Escape') return paraDeEscolher(chave);
    if (evento.key === 'Backspace' || evento.key === 'Delete') trocaTecla(chave, '');
    else {
      const tecla = combinacaoDe(evento);
      if (!tecla) {
        recadoDosAtalhos = 'Essa tecla não dá: use uma letra, um número, um sinal ou F1 a F10 (menos F5), com ou sem Shift.';
        return redesenhaAtalhos(['atalhotecla', chave]);
      }
      trocaTecla(chave, tecla);
    }
    paraDeEscolher(chave);
  },
  true
);
document.addEventListener('keydown', evento => {
  if (evento.defaultPrevented || evento.repeat || !mapaNaTela() || !teclasLigadas()) return;
  if (digitandoOuEmJanela(evento) || reacaoAberta()) return; // mod/mesa/106 e 090
  const tecla = combinacaoDe(evento);
  const ferramenta = tecla && todasComAtalho().find(item => teclaDe(item.chave) === tecla);
  if (!ferramenta) return;
  evento.preventDefault();
  usaAtalho(ferramenta.chave);
});

/* ---- botões fixados, na barra ---- */
function fixadasNaBarraHTML() {
  const disponiveis = new Map(todasComAtalho().map(item => [item.chave, item]));
  const itens = fixadasNaBarra()
    .map(chave => disponiveis.get(chave))
    .filter(Boolean);
  if (!itens.length) return '';
  const botoes = itens.map(({ chave, acao, icone, nome, ligado }) => {
    const tecla = teclaNaTela(chave);
    return (
      `<button class="mpt fixo${ligado ? ' on' : ''}" data-a="atalhousa" data-v="${chave}" data-tip="${esc(nome + (tecla ? ' (' + tecla + ')' : ''))}"` +
      ` aria-label="${esc(nome)}"${ligado === undefined ? '' : ` aria-pressed="${!!ligado}"`}>` +
      `<span class="ic">${icone}</span><span class="nm">${esc(NOME_CURTO[acao] || nome.split(' ')[0])}</span></button>`
    );
  });
  return botoes.join('') + '<hr>';
}

Object.assign(act, {
  atalhos() {
    escolhendoTecla = '';
    recadoDosAtalhos = '';
    abreJanela(atalhosHTML());
  },
  atalhousa(botao) {
    usaAtalho(botao.dataset.v);
  },
  atalhotecla(botao) {
    const chave = botao.dataset.v;
    escolhendoTecla = escolhendoTecla === chave ? '' : chave;
    recadoDosAtalhos = escolhendoTecla ? 'Aperte a nova tecla. Esc cancela.' : '';
    redesenhaAtalhos(['atalhotecla', chave]);
  },
  atalhosem(botao) {
    trocaTecla(botao.dataset.v, '');
    paraDeEscolher(botao.dataset.v);
  },
  atalhofixa(botao) {
    const chave = botao.dataset.v;
    const fixas = fixadasNaBarra();
    const tirar = fixas.includes(chave);
    // as que não aparecem agora (outra mesa, outro sistema) não ocupam lugar
    const aVista = todasComAtalho().filter(item => fixas.includes(item.chave)).length;
    if (!tirar && aVista >= MAXIMO_NA_BARRA) recadoDosAtalhos = `A barra já tem ${MAXIMO_NA_BARRA} fixadas: tire uma antes.`;
    else {
      guardaAtalhos(atalhos => (atalhos.barra = tirar ? fixas.filter(outra => outra !== chave) : [...fixas, chave]));
      recadoDosAtalhos = tirar ? 'Saiu da barra.' : 'Fixada na barra.';
    }
    redesenhaAtalhos(['atalhofixa', chave]);
  },
  atalholiga() {
    guardaAtalhos(atalhos => {
      if (atalhos.desliga) delete atalhos.desliga;
      else atalhos.desliga = true;
    });
    recadoDosAtalhos = '';
    redesenhaAtalhos(['atalholiga']);
  },
  atalhopadrao() {
    PERFIL.atalhos = undefined;
    guardaPerfil();
    desenhaBarraDaMesa();
    recadoDosAtalhos = 'Teclas e barra voltaram ao padrão.';
    redesenhaAtalhos(['atalhopadrao']);
  }
});
