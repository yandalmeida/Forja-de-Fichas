/* ================= FILTRO DO PAINEL DE COMBATE: AÇÃO, AÇÃO BÔNUS E REAÇÃO =================
   Tocar em Ação, Bônus ou Reação deixa no painel só o que gasta aquilo e que ainda dá para usar: armas, magias que a ficha consegue pagar,
   habilidades com uso sobrando, poções e poderes de item. Tocar de novo volta ao painel inteiro, e o filtro cai sozinho quando a vez muda.
   Os botões são os mesmos da ficha (act.usadofiltro chama a ação original). O tempo de cada um vem da explicação dele ("Ação bônus: ...")
   ou da tabela TEMPO_DO_BOTAO. O que a ficha só tem em texto aparece no fim, para ler. */

const NOME_DO_FILTRO = { ac: 'a ação', bo: 'a ação bônus', re: 'a reação' };
const chaveDoFiltro = token => token.id + '|' + idDoTurnoAtual(token);
function filtroDeAcao(token) {
  const filtro = MAPA.filtroAcao;
  return filtro && filtro.chave === chaveDoFiltro(token) ? filtro.tempo : '';
}

/* ---- quanto custa cada coisa ---- */
const TEMPOS_NO_TEXTO = /(?<!\p{L})(a[çc][ãa]o b[ôo]nus|rea[çc][ãa]o|a[çc][ãa]o)(?!\p{L})/iu;
const COMECO_DA_DICA = 45; // mais adiante o texto já fala de outra coisa ("...Desengajar como ação bônus")
/* 'ac', 'bo', 're' ou '' pelo começo da explicação do botão */
function tempoPeloTexto(texto) {
  const achado = TEMPOS_NO_TEXTO.exec(String(texto || '').slice(0, COMECO_DA_DICA));
  if (!achado) return '';
  if (/^r/i.test(achado[1])) return 're';
  return /b[ôo]nus/i.test(achado[1]) ? 'bo' : 'ac';
}
const acaoAte2014 = ficha => (ficha.sis === '2014' ? 'ac' : 'bo');
/* item de usar: em 2014, sempre a ação; em 2024, frasco de arremesso troca um dos ataques e veneno na lâmina é ação bônus */
function gastoDoItem(ficha, indice) {
  const item = (ficha.itens || [])[+indice] || {};
  if (ficha.sis === '2014') return 'ac';
  if (/veneno/i.test(item.n)) return 'bo';
  return FRASCOS_DO_LIVRO.includes(item.k) || (TALENTOS_E_ITENS.I[item.k] || {}).dano ? 'atk' : 'ac'; // 40-ficha/262
}
/* botões da ficha que não dizem o tempo na explicação */
const TEMPO_DO_BOTAO = {
  maosUsar: acaoAte2014,
  itusar: acaoAte2014, // beber poção
  italq: (ficha, botao) => (gastoDoItem(ficha, botao.dataset.v) === 'bo' ? 'bo' : 'ac'),
  inata: ficha => (ficha.inataOn ? '' : 'bo'), // desligar é livre
  dxtog: (ficha, { dataset }) => (dataset.v === 'furia' && !(ficha.dmgX || {}).furia ? 'bo' : ''),
  palmavibra: (_, { dataset }) => (dataset.v ? 'ac' : ''),
  fonte: () => 'bo',
  estrela: () => 'bo',
  dadoscura: () => 'bo',
  espguerreiro: () => 'bo',
  iramar: () => 'bo',
  espurso: () => 'bo',
  esppastor: () => 'bo',
  mantoinsp: () => 'bo',
  presencazelosa: () => 'bo',
  preservarvida: () => 'ac',
  santuario: (_, botao) => (botao.dataset.v ? '' : 'ac'),
  ajudaterra: () => 'ac',
  explosaoel: () => 'ac'
};
/* estes botões não descontam a ação por conta própria: quem desconta é gastaPelaFicha (toque na ficha) ou o painel, e só se o uso aconteceu */
const PAINEL_DESCONTA = new Set(
  'dxtog inata palmavibra itusar italq espguerreiro iramar espurso esppastor mantoinsp preservarvida santuario ajudaterra explosaoel'.split(' ')
);
function tempoDoBotao(ficha, botao) {
  const { a: acao, v, r } = botao.dataset;
  if (acao === 'livroacao') {
    const { eco } = PASSOS_DOS_LIVROS[v] || {};
    if (typeof eco === 'string' && eco) return eco;
  }
  if (acao === 'resroll') return (RECURSOS_DE_USAR[r] || {}).eco || '';
  if (TEMPO_DO_BOTAO[acao]) return TEMPO_DO_BOTAO[acao](ficha, botao);
  return tempoPeloTexto(botao.title) || tempoPeloTexto(botao.textContent);
}
/* Disparada, Desengajar e Esconder mudam de custo com a classe (caRapida) */
function tempoDaAcaoDoTurno(token, acao) {
  if (['dash', 'des', 'esc'].includes(acao)) return caRapida(token, acao);
  if (['mira', 'paci', 'vento'].includes(acao)) return 'bo';
  return ['esq', 'prep', 'aga', 'aju', 'sol'].includes(acao) ? 'ac' : '';
}

/* ---- o que a ficha oferece ---- */
/* um botão da ficha redesenhado para o painel */
function botaoDoFiltroHTML({ acao, dados = {}, nome, detalhe = '', tempo }) {
  const atributos = Object.entries(dados)
    .filter(([chave]) => chave !== 'a')
    .map(([chave, valor]) => ` data-${chave}="${esc(valor)}"`)
    .join('');
  return (
    `<button class="atkb" data-a="usadofiltro" data-faz="${acao}" data-tempo="${tempo}"${atributos} title="${esc(detalhe || nome)}">` +
    `<b>${esc(nome)}</b>${detalhe ? `<small>${esc(detalhe)}</small>` : ''}</button>`
  );
}
/* os botões de um pedaço da ficha que gastam este tempo e não estão desligados */
function botoesDoTempo(ficha, html, tempo, dono) {
  const caixa = document.createElement('template');
  caixa.innerHTML = html;
  return [...caixa.content.querySelectorAll('button[data-a]')]
    .filter(botao => !botao.disabled && tempoDoBotao(ficha, botao) === tempo)
    .map(botao => {
      const rotulo = botao.textContent.trim();
      const generico = !rotulo || /^(usar|ativar|curar|pedir|converter|dar a um aliado|\d.*|usar de novo.*)$/i.test(rotulo);
      return {
        acao: botao.dataset.a,
        dados: { ...botao.dataset },
        nome: generico ? dono : rotulo,
        detalhe: botao.title || (generico ? '' : dono),
        tempo
      };
    });
}
function habilidadesDoTempo(ficha, contas, tempo) {
  const dosRecursos = recursosDaFicha(ficha, contas)
    .filter(recurso => !recurso.ipw) // poder de item: entra em poderesDeItemDoTempo
    .flatMap(recurso => {
      const restam = usosQueSobram(ficha, recurso);
      if (restam <= 0) return [];
      const dado = RECURSOS_DE_USAR[recurso.id]
        ? `<button data-a="resroll" data-k="${esc(recurso.roll)}" data-l="${esc(recurso.n)}" data-r="${esc(recurso.id)}">Usar</button>`
        : '';
      const maos = recurso.id === 'maos' ? '<button data-a="maosUsar">Usar</button>' : '';
      const html = dado + maos + botoesExtrasDoRecurso(ficha, recurso, restam) + botoesDoRecursoHTML(ficha, recurso, restam);
      return botoesDoTempo(ficha, html, tempo, recurso.n);
    });
  const semRecurso = ACOES_DOS_LIVROS.filter(acao => !acao.recurso && acao.quando(ficha))
    .map(acao => botaoDaAcaoHTML(acao, ficha))
    .join('');
  return [
    ...furiaDoTempo(ficha, contas, tempo),
    ...botoesDoTempo(ficha, botaoDaMagiaAtivaHTML(ficha), tempo, ficha.conc || ficha.magiaAtiva || ''),
    ...dosRecursos,
    ...botoesDoTempo(ficha, semRecurso, tempo, '')
  ];
}
function furiaDoTempo(ficha, contas, tempo) {
  const furia = tempo === 'bo' && danosExtras(ficha, contas).find(dano => dano.id === 'furia');
  if (!furia || danoExtraLigado(ficha, furia) || usosLivres(ficha, contas, 'furia') < 1) return [];
  return [{ acao: 'dxtog', dados: { v: 'furia' }, nome: 'Entrar em fúria', detalhe: usosLivres(ficha, contas, 'furia') + ' sobrando', tempo }];
}
function itensDoTempo(ficha, tempo) {
  return (ficha.itens || []).flatMap((item, indice) => {
    const doCatalogo = TALENTOS_E_ITENS.I[item.k] || {};
    const seBebe = doCatalogo.uso || pocaoComEfeito(item.k);
    const quantos = item.q === undefined || item.q === '' ? 1 : +item.q || 0;
    if (quantos < 1 || !(seBebe || doCatalogo.dano || doCatalogo.cd || itemTemBotaoDeCombate(item))) return [];
    const acao = seBebe ? 'itusar' : 'italq';
    if (TEMPO_DO_BOTAO[acao](ficha, { dataset: { v: indice } }) !== tempo) return [];
    const detalhe = [quantos > 1 && '×' + quantos, doCatalogo.uso && 'cura ' + doCatalogo.uso].filter(Boolean).join(' · ');
    return [{ acao, dados: { v: indice }, nome: item.n, detalhe, tempo }];
  });
}
function poderesDeItemDoTempo(ficha, tempo) {
  return poderesDosItens(ficha)
    .filter(({ p: poder, x: item, on }) => {
      const gastos = +(ficha.res || {})['ip_' + poder.id] || 0;
      return on && poder.ac === tempo && !(+poder.max && gastos >= +poder.max) && !(+poder.cg > (+item.cg || 0));
    })
    .map(({ p: poder, nome, x: item }) => ({
      acao: 'ipuse',
      dados: { v: poder.id },
      nome: nomeDoPoder(poder, item, nome),
      detalhe: [poder.n && poder.n !== nome && nome, poderEfeitoTexto(poder)].filter(Boolean).join(' · '),
      tempo
    }));
}

/* ---- magias que cabem neste tempo e que dá para pagar agora ---- */
function magiasDoTempo(ficha, contas, tempo) {
  return magiasProntas(ficha).filter(({ magia, nivel }) => {
    if (tipoDeAcaoDaMagia(magiaDoCatalogo(ficha, magia.nome)) !== tempo) return false;
    const escrito = String(magia.nome || '')
      .trim()
      .toLowerCase();
    return !nivel || pagamentosDaMagia({ ...ficha, magias: [{ ...magia, prep: true }] }, contas, escrito).length > 0;
  });
}

/* ---- ataques da ação bônus: Segunda arma leve, Rajada de Golpes... ---- */
const recursoDoBonus = (ficha, bonus) => recursosDaFicha(ficha, calcula(ficha)).find(recurso => (bonus.res || []).includes(recurso.id));
/* gasta o ponto que o ataque bônus pede; false (com aviso) se não tem */
function pagaAtaqueBonus(bonus) {
  const ficha = bonus && bonus.res ? minhaFicha() : null;
  const recurso = ficha && recursoDoBonus(ficha, bonus);
  if (!recurso) return true;
  if (usosQueSobram(ficha, recurso) < 1) {
    avisaNaMesa('Sem ' + recurso.n + ' para ' + bonus.n + '.');
    return false;
  }
  ficha.res = { ...(ficha.res || {}), [recurso.id]: (+(ficha.res || {})[recurso.id] || 0) + 1 };
  salvaFicha(ficha);
  if (bonus.n === 'Rajada de Golpes') comecaRajadaDaFera(ficha); // mod/ficha/263
  if ((view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
  return true;
}
function ataquesBonusHTML(ficha) {
  return ataquesPorAcao(ficha)
    .bo.map((bonus, indice) => ({ bonus, indice, recurso: recursoDoBonus(ficha, bonus) }))
    .filter(({ recurso }) => !recurso || usosQueSobram(ficha, recurso) > 0)
    .map(({ bonus, indice, recurso }) => {
      const detalhe = [bonus.q + (bonus.q > 1 ? ' ataques' : ' ataque'), recurso && 'gasta 1 de ' + recurso.n].filter(Boolean).join(' · ');
      return `<button class="atkb" data-a="ataquebonus" data-v="${indice}"><b>${esc(bonus.n)}</b><small>${esc(detalhe)}</small></button>`;
    })
    .join('');
}

/* ---- o que a ficha só tem em texto ---- */
const PEDE_NO_TEXTO = {
  ac: /^ação(?! bônus)(?!\p{L})|(?<!\p{L})(como|usa|use|usar|gasta|gaste|gastar|com) (uma |a sua |sua )?ação(?! bônus| de ataque| atacar)(?!\p{L})/iu,
  bo: /^ação bônus|(?<!\p{L})(como|usa|use|usar|gasta|gaste|gastar|com) (uma |a |a sua |sua )?ação bônus/iu,
  re: /^reação(?!\p{L})|(?<!\p{L})(como|usa|use|usar|gasta|gaste|gastar|com) (uma |a |a sua |sua )?reação(?!\p{L})/iu
};
/* o primeiro custo escrito é o da habilidade; os seguintes falam de outras coisas ("...não pode usar ação bônus") */
function gastaPeloTexto(texto, tempo) {
  const onde = custo => String(texto || '').search(PEDE_NO_TEXTO[custo]);
  const aqui = onde(tempo);
  return aqui >= 0 && ['ac', 'bo', 're'].every(outro => outro === tempo || onde(outro) < 0 || onde(outro) > aqui);
}
/* estas já mudam os botões de sempre (Disparada, Desengajar, Esconder, Mira Firme, Rajada) */
const JA_NAS_ACOES_COMUNS = ['Ação Ardilosa', 'Mira Firme', 'Foco do Monge'];
function habilidadesEscritas(ficha) {
  const lista = [];
  (ficha.classes || []).forEach(classe => {
    for (let nivel = 1; nivel <= Math.min(30, +classe.n || 0); nivel++) doNivelF(ficha, classe, nivel).forEach(h => !h.off && lista.push([h.n, h.t]));
  });
  (ficha.feats || []).filter(h => caracteristicaVale(ficha, h)).forEach(h => lista.push([h.n, h.t]));
  (ficha.tl || []).forEach(({ k }) => TALENTOS_E_ITENS.T[k] && lista.push([TALENTOS_E_ITENS.T[k].n, TALENTOS_E_ITENS.T[k].r]));
  return lista;
}
/* jaTem: o que já apareceu com botão, em texto corrido */
function soNoTexto(ficha, tempo, jaTem) {
  const vistas = new Set();
  return habilidadesEscritas(ficha).filter(([nome, texto]) => {
    const simples = nomeSimples(nome);
    if (!simples || vistas.has(simples) || !gastaPeloTexto(texto, tempo)) return false;
    vistas.add(simples);
    return !jaTem.includes(simples);
  });
}
const soNoTextoHTML = (lista, tempo) =>
  lista.length
    ? `<details class="filtroTexto"><summary>Também na ficha, para ler (${lista.length})</summary><div class="chips">` +
      lista.map(([nome]) => `<button class="chip" data-a="lehabilidade" data-tempo="${tempo}" data-v="${esc(nome)}">${esc(nome)}</button>`).join('') +
      `</div></details>`
    : '';

/* ---- reações: a maioria o site oferece sozinho na hora certa ---- */
/* reacaoLista também traz o que se usa numa salvaguarda que falhou sem gastar a reação (Inspiração Heroica, Indomável...) */
function semGastarReacao(ficha, contas) {
  const teste = { tot: 5, cd: 15, n: 5, b: 20 };
  const nomes = ['des', 'sab'].flatMap(atributo =>
    salvaguardaOpcoes(ficha, contas, atributo, teste, new Set())
      .filter(opcao => !opcao.reacao)
      .map(opcao => opcao.n)
  );
  return nomes;
}
function reacoesSozinhas(ficha, contas, jaTem) {
  const livres = semGastarReacao(ficha, contas);
  const prontas = reacaoLista(ficha, contas)
    .filter(([nome, falta]) => !falta && !livres.includes(nome) && !jaTem.includes(nomeSimples(nome)))
    .map(([nome]) => nome);
  return regraLigada('opo') ? ['Ataque de oportunidade', ...prontas] : prontas;
}
const reacoesSozinhasHTML = nomes =>
  nomes.length ? `<div class="filtroSozinho"><b>O site pergunta na hora certa</b><ul>${nomes.map(nome => `<li>${esc(nome)}</li>`).join('')}</ul></div>` : '';

/* ---- telas ---- */
const usouNoTurno = (economia, tempo) => (tempo === 'ac' ? !temAcaoSobrando(economia) : !!economia[tempo]);
function botaoDoFiltro(token, economia, tempo, rotulo) {
  const usada = usouNoTurno(economia, tempo);
  const ligado = filtroDeAcao(token) === tempo;
  return (
    `<button class="ecoc${usada ? ' us' : ''}${ligado ? ' on' : ''}" data-a="ecofiltro" data-v="${tempo}" data-id="${esc(token.id)}" aria-pressed="${ligado}"` +
    ` title="${usada ? 'Já usada neste turno. ' : ''}${ligado ? 'Toque para ver tudo de novo' : 'Toque para ver o que dá para usar com ' + NOME_DO_FILTRO[tempo]}">${rotulo}</button>`
  );
}
function topoDoFiltroHTML(token, economia, tempo, naVez) {
  const usada = usouNoTurno(economia, tempo);
  const ataques = tempo === 'ac' && usada ? +economia.atq || 0 : 0;
  const situacao = !usada
    ? naVez || tempo === 're'
      ? 'livre'
      : 'na sua vez'
    : ataques
      ? 'usada, ainda tem ' + ataques + (ataques > 1 ? ' ataques' : ' ataque')
      : 'já usada neste turno';
  const marca = `<button class="btn sm" data-a="ecotog" data-v="${tempo}" data-id="${esc(token.id)}">${usada ? 'Devolver' : 'Já usei'}</button>`;
  return `<div class="filtroTopo"><span><b>Com ${NOME_DO_FILTRO[tempo]}</b> <small>${situacao}</small></span>${marca}</div>`;
}
/* o que a ficha de quem joga oferece neste tempo, além das ações comuns do turno */
function opcoesDaFichaHTML(token, tempo) {
  const ficha = token.membro === usuarioLogado.id ? minhaFicha() : null;
  if (!ficha || ehCpr(ficha) || incapacitadoPor(token)) return '';
  const contas = calcula(ficha);
  const magias = magiasDoTempo(ficha, contas, tempo);
  const botoes = [...habilidadesDoTempo(ficha, contas, tempo), ...poderesDeItemDoTempo(ficha, tempo), ...itensDoTempo(ficha, tempo)];
  const bonus = tempo === 'bo' ? ataquesBonusHTML(ficha) : '';
  const armas = tempo === 'ac' ? armasNoPainelHTML(token, ficha, contas) : '';
  const jaTem = [
    ...JA_NAS_ACOES_COMUNS,
    ...botoes.flatMap(botao => [botao.nome, botao.detalhe]),
    ...magias.map(({ magia }) => magia.nome),
    ...(tempo === 'bo' ? ataquesPorAcao(ficha).bo.map(ataque => ataque.n) : [])
  ]
    .map(nomeSimples)
    .join(' | ');
  const sozinhas = tempo === 're' ? reacoesSozinhas(ficha, contas, jaTem) : [];
  const grupo = (titulo, html) => (html ? `<div class="atkt"><b>${titulo}</b></div>${html}` : '');
  return (
    `<div class="atks">${armas}${grupo('Atacar', bonus)}${grupo('Habilidades e itens', botoes.map(botaoDoFiltroHTML).join(''))}` +
    grupo(ehSw(ficha) ? 'Poderes' : 'Magias', magias.map(magia => magiaNoPainelHTML(ficha, magia)).join('')) +
    `${reacoesSozinhasHTML(sozinhas)}${soNoTextoHTML(soNoTexto(ficha, tempo, jaTem + ' | ' + sozinhas.map(nomeSimples).join(' | ')), tempo)}</div>`
  );
}

/* ---- toques ---- */
/* o que muda na ficha quando algo é usado de verdade */
const retratoDoUso = ficha => JSON.stringify([ficha.res, ficha.itens, ficha.dmgX, ficha.inataOn, ficha.slots, ficha.palma]);
function usaEDesconta(token, tempo, usa) {
  pedeAcao(
    tempo,
    gasto => {
      const antes = retratoDoUso(minhaFicha());
      usa();
      if (gasto && retratoDoUso(minhaFicha()) !== antes) gastaAcao(gasto, token);
      desenhaIniciativa();
    },
    { src: token }
  );
}
/* o que pedir a pedeAcao: igual ao tempo do botão, menos quando o item troca um ataque */
const gastoDoBotao = (ficha, acao, botao, tempo) => (acao === 'italq' ? gastoDoItem(ficha, botao.dataset.v) : tempo);
/* toque num botão da própria ficha, durante a luta; true = esta função cuidou do toque (chamada pelo clique geral, 60-acoes/030) */
function gastaPelaFicha(botao, usa) {
  const { a: acao } = botao.dataset;
  if (!PAINEL_DESCONTA.has(acao)) return false;
  const token = tokenDaFichaAberta();
  if (!token || !economiaLigada(token)) return false;
  if (acao === 'italq' && usaItemEmCombate(+botao.dataset.v)) return true; // paga por conta própria (mod/ficha/262)
  const ficha = minhaFicha();
  const tempo = tempoDoBotao(ficha, botao);
  if (!tempo) return false;
  usaEDesconta(token, gastoDoBotao(ficha, acao, botao, tempo), usa);
  return true;
}
Object.assign(act, {
  ecofiltro({ dataset: { id, v: tempo } }) {
    const token = MAPA.toks.get(id);
    if (!token) return;
    MAPA.filtroAcao = filtroDeAcao(token) === tempo ? null : { chave: chaveDoFiltro(token), tempo };
    MAPA.mira = null;
    desenhaMapaTokens();
    desenhaIniciativa();
  },
  usadofiltro(botao) {
    const { faz, tempo } = botao.dataset;
    const ficha = minhaFicha();
    const token = meuTokenNaCena();
    if (!ficha || !token || !act[faz]) return;
    idDaFichaAberta = ficha.id; // as ações da ficha usam a ficha aberta
    if (faz === 'italq' && usaItemEmCombate(+botao.dataset.v)) return;
    if (PAINEL_DESCONTA.has(faz)) usaEDesconta(token, gastoDoBotao(ficha, faz, botao, tempo), () => act[faz](botao));
    else act[faz](botao);
  },
  ataquebonus({ dataset: { v: indice } }) {
    const ficha = minhaFicha();
    const token = meuTokenNaCena();
    const bonus = ficha && ataquesPorAcao(ficha).bo[+indice];
    if (!bonus || !token) return;
    pedeAcao(
      'bo',
      gasto => {
        if (!pagaAtaqueBonus(bonus)) return;
        gravaEconomia(token, { ...(gasto ? { bo: 1 } : {}), atq: (+economiaDe(token).atq || 0) + bonus.q });
        MAPA.filtroAcao = null;
        avisaNaMesa('✦ ' + bonus.n + ': mais ' + bonus.q + (bonus.q > 1 ? ' ataques' : ' ataque') + '. Escolha a arma.');
        desenhaIniciativa();
      },
      { src: token }
    );
  },
  lehabilidade({ dataset: { v: nome, tempo } }) {
    const ficha = minhaFicha();
    const achada = ficha && habilidadesEscritas(ficha).find(([n, texto]) => n === nome && gastaPeloTexto(texto, tempo));
    if (achada) abreJanela(`<h3>${esc(achada[0])}</h3><p>${esc(achada[1])}</p><button class="btn" data-a="fechamodal">Fechar</button>`);
  }
});
