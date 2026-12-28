/* ---------- Livros extras (bloco K da frente automacao-dnd) ----------
   Costa da Espada (scag), Ravenloft (vrgr), Novos Arquétipos (na) e as espécies de Volo e Mordenkainen.
   - ACOES_DOS_LIVROS: o que se usa com um botão. O botão aparece ao lado do recurso que gasta (botoesDosLivrosExtras, chamada por
     botoesDoRecursoHTML, 030) ou, se não gasta nada, no cartão "Ações da subclasse e da espécie" (acoesDosLivrosHTML, chamada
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
const NOMES_DOS_CONTOS = [
  'Animal Esperto',
  'Duelista Famoso',
  'Amigos Queridos',
  'Fugitivo',
  'Vingador',
  'Viajante',
  'Enganador',
  'Fantasma',
  'Brutamontes',
  'Dragão',
  'Anjo',
  'Dobra-Mentes'
];
const ACOES_DOS_LIVROS = [
  /* Costa da Espada */
  {
    id: 'colheita',
    n: 'Hora da Colheita',
    dica: 'Ação: inimigos a até 9 m fazem SAB ou ficam amedrontados até o fim do seu próximo turno',
    quando: f => ehDoLivro(f, 'monge', 'scag_longamorte', 6)
  },
  {
    id: 'longamorte',
    n: 'Toque da Longa Morte',
    dica: 'Ação: 1 a 10 pontos de ki; o alvo faz CON ou sofre 2d10 necrótico por ponto (metade se passar)',
    quando: f => ehDoLivro(f, 'monge', 'scag_longamorte', 17),
    recurso: f => (f.sis === '2014' ? 'ki' : 'foco')
  },
  {
    id: 'desafio',
    n: 'Desafio do Campeão',
    dica: 'Ação bônus: quem você escolher a até 9 m faz SAB ou não pode se afastar mais de 9 m de você',
    quando: f => ehDoLivro(f, 'paladino', 'scag_coroa', 3),
    recurso: 'canal_p'
  },
  {
    id: 'mare',
    n: 'Virar a Maré',
    dica: 'Ação bônus: aliados a até 9 m com metade dos PV ou menos recuperam 1d6 + CAR',
    quando: f => ehDoLivro(f, 'paladino', 'scag_coroa', 3),
    recurso: 'canal_p'
  },
  {
    id: 'exaltado',
    n: 'Exaltar',
    dica: 'Ação, 1 hora: resistência a dano físico não mágico; você e aliados a até 9 m com vantagem em salvaguardas de SAB',
    quando: f => ehDoLivro(f, 'paladino', 'scag_coroa', 20),
    recurso: 'Campeão Exaltado'
  },
  {
    id: 'abjuracao',
    n: 'Abjuração Arcana',
    dica: 'Ação: um celestial, corruptor, elemental ou fada a até 9 m faz SAB ou foge por 1 minuto',
    quando: f => ehDoLivro(f, 'clerigo', 'scag_arcano', 2),
    recurso: 'canal_c'
  },
  {
    id: 'desafiamorte',
    n: 'Recuperar PV',
    dica: 'Ao passar numa salvaguarda contra a morte ou estabilizar alguém com Poupar os Moribundos: 1d8 + CON',
    quando: f => ehDoLivro(f, 'bruxo', 'scag_imortal', 6),
    recurso: 'Desafiar a Morte'
  },
  {
    id: 'indestrutivel',
    n: 'Usar',
    dica: 'Ação bônus: recupera 1d8 + nível de bruxo em PV',
    quando: f => ehDoLivro(f, 'bruxo', 'scag_imortal', 14),
    recurso: 'Vida Indestrutível'
  },
  /* Ravenloft */
  {
    id: 'conto',
    n: 'Contos do Além',
    dica: 'Ação bônus: rola o dado de Inspiração e guarda o conto sorteado',
    quando: f => ehDoLivro(f, 'bardo', 'vrgr_espiritos', 3),
    recurso: 'insp'
  },
  {
    id: 'contar',
    n: 'Contar',
    dica: 'Ação: dá o efeito do conto guardado ao alvo marcado a até 9 m (ou a você)',
    rotulo: f => 'Contar: ' + NOMES_DOS_CONTOS[f.conto.n - 1],
    quando: f => !!f.conto && ehDoLivro(f, 'bardo', 'vrgr_espiritos', 3)
  },
  {
    id: 'pavor',
    n: 'Assumir a forma',
    dica: 'Ação bônus, 1 minuto: 1d10 + nível de bruxo PV temporários; 1×/turno, quem você acertar faz SAB ou fica amedrontado',
    quando: f => ehDoLivro(f, 'bruxo', 'vrgr_mortovivo', 1),
    recurso: 'Forma do Pavor'
  },
  /* Volo e Mordenkainen */
  {
    id: 'transforma',
    n: 'Ativar',
    dica: '1 minuto: 1×/turno, soma o seu nível ao dano de um ataque ou magia',
    quando: f => !!transformacaoDoAasimar(f),
    recurso: f => transformacaoDoAasimar(f).n
  },
  {
    id: 'passamarca',
    n: 'Passar a marca para outro',
    dica: 'O alvo da Marca do Caçador ou da Bruxaria caiu: ação bônus, marque (🎯) o próximo a até 27 m',
    quando: f => !!f.marcaCaiu && f.conc === f.marcaCaiu
  },
  {
    id: 'consumo',
    n: 'Consumo Radiante: queimar',
    dica: 'No fim de cada turno seu: metade do nível em dano radiante em você e em todos a até 3 m',
    quando: f => ehDaEspecie(f, 'aasimar_flagelo') && !!(f.dmgX || {}).aasimar && !iniciativaLigada() // no combate sai sozinho (mod/ficha/253)
  },
  {
    id: 'brilho',
    n: 'Brilho Interior: queimar',
    dica: 'No fim de cada turno seu: dano radiante igual à proficiência em quem estiver a até 3 m',
    quando: f => f.revelacao === 'brilho' && !!(f.dmgX || {}).revelacao && !iniciativaLigada() // no combate sai sozinho (mod/ficha/253)
  },
  {
    id: 'rainha',
    n: 'Teletransportar',
    dica: 'Ação bônus: até 9 m; no 3º nível, resistência a todo dano até o começo do seu próximo turno',
    quando: f => ehDaEspecie(f, 'shadar_kai'),
    recurso: 'Bênção da Rainha Corvo'
  },
  {
    id: 'draconiano',
    n: 'Gritar',
    dica: 'Ação bônus: vantagem para você e seus aliados contra inimigos a até 3 m de você, até o começo do seu próximo turno',
    quando: f => ehDaEspecie(f, 'kobold'),
    recurso: 'Grito Draconiano'
  },
  {
    id: 'rastejar',
    n: 'Rastejar',
    dica: 'Ação: até o fim do seu próximo turno, seus aliados têm vantagem contra os inimigos a até 3 m de você',
    quando: f => ehDaEspecie(f, 'kobold'),
    recurso: 'Rastejar e Implorar'
  },
  {
    id: 'oculto',
    n: 'Sumir',
    dica: 'Ação bônus: invisível até o começo do seu próximo turno, ou até atacar',
    quando: f => ehDaEspecie(f, 'firbolg'),
    recurso: 'Passo Oculto'
  },
  {
    id: 'mandibulas',
    n: 'Morder',
    dica: 'Ação bônus: ataque de mordida; se acertar, ganha PV temporários',
    quando: f => ehDaEspecie(f, 'povo_lagarto'),
    recurso: 'Mandíbulas Famintas'
  },
  {
    id: 'agressivo',
    n: 'Agressivo',
    dica: 'Ação bônus: mais um deslocamento, em direção a um inimigo',
    quando: f => ehDaEspecie(f, 'orc14')
  },
  {
    id: 'felina',
    n: 'Agilidade Felina',
    dica: 'Dobra o deslocamento neste turno; volta depois de um turno sem se mover',
    quando: f => ehDaEspecie(f, 'tabaxi')
  },
  {
    id: 'furiosadisp',
    n: 'Investida Furiosa',
    dica: 'Em fúria, ação bônus: Disparar',
    quando: f => ehDoLivro(f, 'barbaro', 'scag_batalha', 10) && !!(f.dmgX || {}).furia
  },
  /* Novos Arquétipos */
  {
    id: 'imortal',
    n: 'Fúria Imortal',
    dica: 'Ação bônus no fim do turno, em fúria e abaixo da metade dos PV: recupera o Dano de Fúria',
    quando: f => ehDoLivro(f, 'barbaro', 'na_imortal', 3) && !!(f.dmgX || {}).furia
  },
  {
    id: 'bastiao',
    n: 'Usar',
    dica: 'Inimigos a até 18 m fazem SAB ou têm desvantagem para atacar outros por 1 minuto',
    quando: f => ehDoLivro(f, 'barbaro', 'na_protetor', 14),
    recurso: 'Bastião Incansável'
  },
  {
    id: 'ventocortante',
    n: 'Vento Cortante',
    dica: 'Ação: linha de 9 m, DES ou 2d10 cortante e cai; no 6º, 18 m e 5d10',
    quando: f => ehDoLivro(f, 'clerigo', 'na_ar', 2),
    recurso: 'canal_c'
  },
  {
    id: 'elemento',
    n: 'Elemento',
    dica: 'Água, ar, fogo ou terra: define a resistência e o dano da Fúria Elemental',
    rotulo: f => 'Elemento: ' + (ELEMENTOS_DA_FURIA[f.elemFuria] || ['escolher'])[0],
    quando: f => ehDoLivro(f, 'barbaro', 'na_elemental', 3)
  },
  {
    id: 'abracourso',
    n: 'Abraço Esmagador',
    dica: 'Em fúria, ação bônus: 2d8 + FOR em quem você está agarrando',
    quando: f => ehDoLivro(f, 'barbaro', 'na_urso', 10) && !!(f.dmgX || {}).furia
  },
  {
    id: 'vinganca',
    n: 'Marca da Vingança',
    dica: 'Ação: um alvo a até 18 m faz CAR ou fica vulnerável a dano radiante por 1 minuto',
    quando: f => ehDoLivro(f, 'bruxo', 'na_arcanjo', 14),
    recurso: 'Marca da Vingança'
  },
  {
    id: 'fontesangue',
    n: 'Fonte de Sangue',
    dica: 'Ação: sofre de 1d6 a 5d6 e recupera 1 ponto de feitiçaria por dado',
    quando: f => ehDoLivro(f, 'feiticeiro', 'na_sangue', 14),
    recurso: 'Fonte de Sangue'
  },
  /* mais espécies */
  {
    id: 'presente',
    n: 'Ajudar',
    dica: 'Ação bônus: o próximo ataque contra o inimigo marcado tem vantagem',
    quando: f => ehDaEspecie(f, 'hobgoblin'),
    recurso: 'Presente Feérico'
  },
  {
    id: 'vampirica',
    n: 'Morder e curar',
    dica: 'Depois de acertar a mordida: 1d4 + CON perfurante no alvo marcado, e você recupera o mesmo tanto (não role o dano à parte)',
    quando: f => ehDaEspecie(f, 'dhampir'),
    recurso: 'Mordida Vampírica'
  },
  /* Naga (Plane Shift: Amonkhet): o ataque é a arma natural da lista; o botão faz o que vem depois do acerto */
  {
    id: 'impulsonaga',
    n: 'Impulso Veloz',
    dica: 'Ação bônus, com as mãos livres: +1,5 m de deslocamento até o fim do turno',
    quando: f => ehDaEspecie(f, 'naga')
  },
  {
    id: 'venenonaga',
    n: 'Mordida: veneno',
    dica: 'Depois de acertar a mordida: o alvo marcado faz CON ou sofre 1d4 de veneno',
    quando: f => ehDaEspecie(f, 'naga')
  },
  {
    id: 'constricao',
    n: 'Constrição: prender',
    dica: 'Depois de acertar a constrição: o alvo marcado fica agarrado e contido até escapar',
    quando: f => ehDaEspecie(f, 'naga')
  },
  /* outras espécies de Plane Shift e Unearthed Arcana */
  {
    id: 'bebersangue',
    n: 'Sede de Sangue',
    dica: 'Ataque contra o alvo marcado, se estiver agarrado, contido, incapacitado ou for aliado: 1 perfurante + 1d6 necrótico, e você recupera o necrótico',
    quando: f => ehDaEspecie(f, 'vampiro_ixalan', 'vampiro_zendikar')
  },
  {
    id: 'asasvestigiais',
    n: 'Abrir as asas',
    dica: 'Voo igual ao deslocamento até o fim do turno',
    quando: f => ehDaEspecie(f, 'glitchling'),
    recurso: 'Asas Vestigiais'
  }
];

/* ---- Aasimar de Volo: a transformação de 1 minuto do 3º nível ---- */
const TRANSFORMACOES_DO_AASIMAR = {
  aasimar_protetor: { n: 'Alma Radiante', tipo: 'radiante' },
  aasimar_flagelo: { n: 'Consumo Radiante', tipo: 'radiante' },
  aasimar_caido: { n: 'Mortalha Necrótica', tipo: 'necrótico' }
};
const transformacaoDoAasimar = ficha => (nivelDaFicha(ficha) >= 3 && TRANSFORMACOES_DO_AASIMAR[ficha.especie]) || null;

/* ---- usar uma ação ---- */
function recursoDaAcao(ficha, acao, contas) {
  const nome = typeof acao.recurso === 'function' ? acao.recurso(ficha) : acao.recurso;
  if (!nome) return null;
  // o nome dos recursos de espécie vem com " (espécie)"
  return recursosDaFicha(ficha, contas).find(r => r.id === nome || r.n === nome || r.n.startsWith(nome + ' (')) || null;
}
/* max 0: recurso que só mostra um dado para rolar, sem limite de usos (Sopro do Dragão) */
const usosQueSobram = (ficha, recurso) => (recurso.max ? recurso.max - (+(ficha.res || {})[recurso.id] || 0) : Infinity);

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
    .map(acao => botaoDaAcaoHTML(acao, ficha, recurso.max && !acao.reserva ? desligado : ''))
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
      e: (alvoProfano() ? 2 : 1) * (nivelNaClasse(ficha, 'bruxo') >= 12 ? 2 : 1) + 'd8',
      tp: 'radiante',
      q: 'primeiro acerto do turno · dobra contra corruptores e mortos-vivos · radiante'
    });
  if (ehDoLivro(ficha, 'barbaro', 'na_elemental', 3) && (ficha.dmgX || {}).furia) {
    const nivel = nivelNaClasse(ficha, 'barbaro');
    add({
      id: 'elemfuria',
      n: 'Fúria Elemental',
      e: nivel >= 16 ? '1d10' : nivel >= 9 ? '1d8' : '1d6',
      w: W => W.corpo,
      sempre: true,
      tp: danoDoElemento(ficha),
      q: 'em fúria, no lugar do Dano de Fúria · ' + (danoDoElemento(ficha) || 'escolha o elemento em Combate')
    });
  }
  const golpeDivino = tipoDoGolpeDivino(ficha); // 40-ficha/233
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
/* o Dano de Fúria (danosDoBarbaro, 10-nucleo/081): dobra na Ira Sangrenta; na Fúria Elemental dá lugar ao dado do elemento, e a Forma de Urso
   troca os benefícios da fúria pelos dela */
function danoDaFuriaDosLivros(ficha, base) {
  if (ehDoLivro(ficha, 'barbaro', 'na_elemental', 3) || ehDoLivro(ficha, 'barbaro', 'na_urso', 3)) return '';
  return ehDoLivro(ficha, 'barbaro', 'na_imortal', 10) ? base * 2 : base;
}

/* ---- Raivoso Elemental (Novos Arquétipos): o elemento escolhido fica em ficha.elemFuria ---- */
const ELEMENTOS_DA_FURIA = { agua: ['Água', 'frio'], ar: ['Ar', 'elétrico'], fogo: ['Fogo', 'fogo'], terra: ['Terra', 'ácido'] };
const danoDoElemento = ficha => (ELEMENTOS_DA_FURIA[ficha.elemFuria] || ['', ''])[1];
/* Despertar do Elemento (3º, resistência) e Apogeu Elemental (14º, imunidade); chamada por defesasDaFicha (20-mesa/120) */
function defesasDosLivros(ficha) {
  const tipo = danoDoElemento(ficha);
  if (!tipo || !ehDoLivro(ficha, 'barbaro', 'na_elemental', 3))
    return [
      ...defesasDosPatronos(ficha),
      ...defesasDasOrigens(ficha),
      ...defesasDosMonges(ficha),
      ...defesasDoJogador(ficha),
      ...defesasDoJogador14(ficha),
      ...defesasDosNovosOficiais(ficha)
    ]; // 232, 235, 239, 243, 244 e 248
  const imune = nivelNaClasse(ficha, 'barbaro') >= 14;
  return [{ k: 'livro.elem', n: imune ? 'Apogeu Elemental' : 'Despertar do Elemento', tp: imune ? 'imu' : 'res', t: [tipo] }];
}

/* ---- reduzir alguém a 0 PV (abateRecebe, 080) ----
   Toque da Morte (Longa Morte 3º): PV temporários = SAB + nível de monge, se quem caiu estava a até 1,5 m */
function toqueDaMorteFonte(ficha, contas) {
  if (!ehDoLivro(ficha, 'monge', 'scag_longamorte', 3)) return null;
  const valor = Math.max(1, contas.m.sab + nivelNaClasse(ficha, 'monge'));
  return { k: 'toquemorte', n: 'Toque da Morte', v: valor, ic: '👻', dica: 'Ao reduzir a 0 PV uma criatura a até 1,5 m de você.' };
}

/* ataques que a espécie ou a subclasse dá: entram sozinhos na lista (como as Lâminas Psíquicas, 198) e saem quando deixam de valer.
   Quem já anotou uma arma com o mesmo nome fica com a sua. Chamada por desenhaFicha */
function armasDosLivros(ficha) {
  const ataque = (nome, dado, tipo, attr = 'for') => ({ nome, dado, tipo, flag: '', attr, prof: true, bonus: 0, props: [], ativa: true, kg: 0, livro: 1 });
  const de2014 = ficha.sis === '2014';
  const armas = [];
  if (ehDoLivro(ficha, 'barbaro', 'scag_batalha', 3)) armas.push(ataque('Espinhos da armadura (ação bônus, em fúria)', '1d4', 'perfurante'));
  armas.push(...armasDoUrso(ficha).map(arma => ataque(...arma))); // 40-ficha/230
  armas.push(...armasDeCorrente(ficha).map(arma => ({ ...ataque(), ...arma }))); // 40-ficha/236
  armas.push(...armasDosPatrulheiros(ficha).map(arma => ({ ...ataque(), ...arma }))); // 40-ficha/241
  if (temPedraEncantada(ficha)) armas.push({ ...ataque('Pedra Encantada (9/27 m)', '1d10', 'concussão mágico'), props: ['leve', 'arremesso'] }); // 40-ficha/233
  if (daOrigem('aberrante', 1)(ficha)) armas.push({ ...ataque('Tentáculo (ação bônus)', '1d4', 'concussão'), flag: 'f' }); // 40-ficha/235
  if (ehDaEspecie(ficha, 'tabaxi')) armas.push(ataque('Garras Felinas', de2014 ? '1d4' : '1d6', 'cortante'));
  if (ehDaEspecie(ficha, 'aarakocra')) armas.push(ataque('Garras', de2014 ? '1d4' : '1d6', 'cortante'));
  if (ehDaEspecie(ficha, 'povo_lagarto')) armas.push(ataque('Mordida', '1d6', de2014 ? 'perfurante' : 'cortante'));
  if (ehDaEspecie(ficha, 'dhampir')) armas.push(ataque('Mordida Vampírica', '1d4', 'perfurante', 'con'));
  if (ehDaEspecie(ficha, 'naga')) armas.push(ataque('Mordida', '1d4', 'perfurante'), ataque('Constrição', '1d6', 'concussão'));
  if (ehDaEspecie(ficha, 'viashino')) armas.push(ataque('Mordida', '1d4', 'perfurante'), ataque('Cauda Chicoteante (reação)', '1d4', 'cortante'));
  armas.push(...armasDosTracos(ficha, armas).map(([nome, dado, tipo, attr]) => ataque(nome, dado, tipo, attr))); // as outras espécies (40-ficha/242)
  armas.push(...golpeDesarmadoDaFicha(ficha).map(arma => ataque(...arma)), ...armasDaFera(ficha).map(arma => ({ ...ataque(), ...arma }))); // 40-ficha/256
  // Caçador de Sangue (209), Místico (210) livros de fãs (216), prestígio (217) e Alterar-se (259)
  [
    ...armasDoCacadorDeSangue(ficha),
    ...armasDoHomebrew2(ficha),
    ...armasDosFas(ficha, calcula(ficha)),
    ...armasDoPrestigio(ficha, calcula(ficha)),
    ...armasDaFormaAlterada(ficha)
  ].forEach(({ nome, dado, tipo, attr, flag, bonus = 0 }) => armas.push({ ...ataque(nome, dado, tipo, attr), flag, bonus }));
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
/* depois de falhar (salvaguardaOpcoes, 20-mesa/130): Salvar as Aparências (hobgoblin) soma o número de aliados à vista (até 3; em 2014, até 5) */
function salvarAsAparencias(ficha, contas, teste) {
  if (!SESSAO || !ehDaEspecie(ficha, 'hobgoblin')) return null;
  const recurso = recursoDaAcao(ficha, { recurso: 'Salvar as Aparências' }, contas);
  const eu = recurso && usosQueSobram(ficha, recurso) > 0 && meuTokenNaCena();
  const aliados = eu ? Math.min(ficha.sis === '2014' ? 5 : 3, aliadosPerto(9).filter(t => t.id !== eu.id).length) : 0;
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

/* exported toqueDaMorteFonte, botoesDosLivrosExtras, acoesDosLivrosHTML, danosDosLivrosExtras, danoDaFuriaDosLivros, defesasDosLivros, sincronizaArmasDosLivros, salvarAsAparencias, reacoesDosLivros */
