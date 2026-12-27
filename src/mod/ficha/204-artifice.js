/* ---------- Artífice na mesa (bloco G da automação de D&D) ----------
   Artilheiro: Canhão Místico (token, disparo, detonar, cobertura) e Arma de Fogo Arcana.
   Ferreiro de Batalha: Defensor de Aço (token, comandar, Reparo, Desviar Ataque), Descarga Arcana e INT com arma mágica.
   Alquimista: Elixir Experimental, Sábio Alquímico e as magias sem espaço (Reagentes e Maestria Química).
   Armeiro: armas da armadura, Campo Defensivo, Puxão do Guardião e o que o Infiltrador ganha.
   As regras são as do catálogo (src/catalogos/artifice.js). Cada função diz onde é chamada. */

/* ataque mágico, CD e INT do artífice */
const contaDeArtifice = (ficha, contas) => contaDaMagia(ficha, contas, { cls: 'artifice' });
const sobraNoArtifice = (ficha, recurso) => (recurso ? recurso.max - (+(ficha.res || {})[recurso.id] || 0) : 0);

/* gasta o menor espaço livre; devolve o texto do que gastou ('' = não tinha) */
function gastaMenorEspaco() {
  const ficha = fichaAberta();
  const espaco = espacosLivres(ficha, calcula(ficha))[0];
  if (!espaco) return '';
  const dePacto = String(espaco)[0] === 'p';
  mudaFicha(g => {
    if (dePacto) g.pactUsed = (+g.pactUsed || 0) + 1;
    else g.slots[espaco] = (+g.slots[espaco] || 0) + 1;
  });
  return dePacto ? 'espaço de pacto' : `espaço de ${espaco}º círculo`;
}

/* gasta a ação (tipo 'ac', 'bo' ou 're') do meu token e segue; fora da mesa, segue direto */
function comAcaoDoArtifice(tipo, segue) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return segue(null);
  pedeAcao(tipo, gasto => {
    gastaAcao(gasto, eu);
    segue(eu);
  });
}
const marcadosNaMesa = () => (SESSAO && MAPA.alvos ? [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean) : []);

/* um quadrado vazio ao lado do token, começando pela direita */
function quadradoLivreAoLado(eu) {
  const lado = tamanhoDaCelula();
  const vizinhos = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1]
  ].map(([dx, dy]) => ({ x: eu.x + dx * lado, y: eu.y + dy * lado }));
  const noMapa = ({ x, y }) => x > 0 && y > 0 && x < window.larguraDoMapa() && y < window.alturaDoMapa();
  const vazio = ({ x, y }) =>
    ![...MAPA.toks.values()].some(t => andarDe(t) === andarDe(eu) && Math.max(Math.abs(t.x - x), Math.abs(t.y - y)) < (lado * Math.max(1, +t.tam || 1)) / 2);
  return vizinhos.find(q => noMapa(q) && vazio(q)) || vizinhos.find(noMapa) || { x: eu.x, y: eu.y };
}

async function poeCriaturaNoMapa(ficha, eu, monstro, dados, cor) {
  const { x, y } = quadradoLivreAoLado(eu);
  const token = await novoToken({
    dono: usuarioLogado.id,
    nome: monstro.nome + ' de ' + (ficha.nome || '?'),
    cor,
    img: arteDoMonstro({ ...monstro, tipoM: 'Constructo' }),
    tam: 1,
    x,
    y,
    dados: {
      mon: monstro,
      hp: monstro.pv,
      max: monstro.pv,
      ca: monstro.ca,
      temp: 0,
      cond: [],
      pub: true,
      artDe: ficha.id,
      ts: Date.now(),
      and: andarDe(eu) || undefined,
      ...dados
    }
  });
  return !!token;
}

/* ---------- Canhão Místico (Artilheiro, 3º) ---------- */
const TIPOS_DE_CANHAO = {
  chamas: { n: 'Lança-chamas', d: 'cone de 4,5 m, DES, fogo (metade se passar)' },
  balista: { n: 'Balista de Força', d: 'ataque mágico a até 36 m, energia, empurra 1,5 m' },
  protetor: { n: 'Protetor', d: '1d8 + INT PV temporários para você e aliados a até 3 m' }
};
/* em 2024 o canhão é um só e escolhe a opção na hora do disparo */
const CANHAO_LIVRE = { n: 'escolhe ao disparar', d: 'Lança-chamas, Balista de Força ou Protetor, escolhido a cada disparo' };
const tipoDoCanhao = tipo => TIPOS_DE_CANHAO[tipo] || CANHAO_LIVRE;
/* o dano do disparo sobe no 9º (Canhão Explosivo) */
const dadosDoCanhao = ficha => (nivelDeArtifice(ficha) >= 9 ? '3d8' : '2d8');
const limiteDeCanhoes = ficha => (nivelDeArtifice(ficha) >= 15 ? 2 : 1);

function monstroDoCanhao(ficha, tipo) {
  const nivel = nivelDeArtifice(ficha);
  return {
    ...monstroVazio(),
    id: 'canhao_' + tipo,
    nome: TIPOS_DE_CANHAO[tipo] ? 'Canhão (' + TIPOS_DE_CANHAO[tipo].n + ')' : 'Canhão Místico',
    tam: 'Pequeno',
    tipoM: 'Objeto',
    ali: 'Sem tendência',
    ca: 18,
    pv: 5 * nivel,
    desl: '4,5 m',
    at: { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 },
    nd: '—',
    imu: 'veneno, psíquico',
    tr: [
      { n: 'Canhão Místico', t: 'Dura 1 hora ou até cair a 0 PV. Consertar devolve 2d6 PV. Age com a ação bônus do artífice, a até 18 m.' },
      ...(TIPOS_DE_CANHAO[tipo] ? [tipo] : Object.keys(TIPOS_DE_CANHAO)).map(k => ({ n: TIPOS_DE_CANHAO[k].n, t: TIPOS_DE_CANHAO[k].d + '.' }))
    ],
    r: 'Canhão Místico de ' + (ficha.nome || 'artífice') + ' (' + nivel + 'º nível)'
  };
}

function canhaoHTML(ficha) {
  const recurso = recursoDoArtifice(ficha, 'Canhão Místico');
  const vivos = criaturasDoArtifice(ficha, 'canhao');
  const custo = sobraNoArtifice(ficha, recurso) > 0 ? 'usa o do descanso longo' : 'gasta o menor espaço de magia livre';
  const criar = (artificeNovo(ficha) ? [['livre', { ...CANHAO_LIVRE, n: 'Criar o canhão' }]] : Object.entries(TIPOS_DE_CANHAO))
    .map(
      ([k, tipo]) =>
        `<button class="btn" style="text-align:left;justify-content:flex-start;white-space:normal;height:auto;padding:10px"` +
        ` data-a="artcanhao" data-t="${k}"><span><b>${tipo.n}</b><br><small class="mute">${tipo.d}</small></span></button>`
    )
    .join('');
  const linhas = vivos
    .map(
      t =>
        `<div class="row" style="justify-content:space-between;gap:8px"><span><b>${esc(TIPOS_DE_CANHAO[t.dados.canT] ? TIPOS_DE_CANHAO[t.dados.canT].n : 'Canhão Místico')}</b> · ` +
        `${pvDaCriatura(t)}/${+t.dados.max} PV</span><span class="row" style="gap:6px">` +
        (TIPOS_DE_CANHAO[t.dados.canT] ? [''] : Object.keys(TIPOS_DE_CANHAO))
          .map(
            modo =>
              `<button class="btn sm pri" data-a="artdispara" data-k="${t.id}" data-t="${modo}" title="Ação bônus">${modo ? TIPOS_DE_CANHAO[modo].n : 'Disparar'}</button>`
          )
          .join('') +
        (nivelDeArtifice(ficha) >= 9
          ? `<button class="btn sm" data-a="artdetona" data-k="${t.id}" title="${artificeNovo(ficha) ? 'Reação, quando o canhão sofre dano: 3d10' : 'Ação: 3d8'} de energia a até 6 m">Detonar</button>`
          : '') +
        `<button class="btn sm ghost" data-a="artdispensa" data-k="${t.id}" title="Ação">Dispensar</button></span></div>`
    )
    .join('');
  return (
    `<h3>🔥 Canhão Místico</h3>` +
    (linhas ? `<div style="display:grid;gap:8px;margin-bottom:12px">${linhas}</div>` : '') +
    (vivos.length < limiteDeCanhoes(ficha)
      ? `<p class="mute" style="font-size:13px;margin:0 0 10px">Criar um canhão é uma ação e ${custo}. CA 18, ${5 * nivelDeArtifice(ficha)} PV.</p>` +
        `<div style="display:grid;gap:8px">${criar}</div>`
      : '')
  );
}

/* No 15º dá para criar e disparar os dois canhões com a mesma ação: guarda o que já foi pago neste turno. */
const CANHOES_DO_TURNO = { criou: '', disparou: '', ids: [] };
const mesmoTurnoDoCanhao = chave => !!situacaoTurno() && CANHOES_DO_TURNO[chave] === situacaoTurno();

function canhaoCria(tipo) {
  const ficha = fichaAberta();
  const eu = SESSAO && meuTokenNaCena();
  if (!ficha || !ehArtifice(ficha, 'artilheiro', 3) || !(TIPOS_DE_CANHAO[tipo] || (tipo === 'livre' && artificeNovo(ficha)))) return;
  if (!eu || !$('#mapa')) return mostraAviso('Canhão Místico: abra a mesa e ponha o seu token no mapa.');
  if (criaturasDoArtifice(ficha, 'canhao').length >= limiteDeCanhoes(ficha)) return avisaNaMesa('Você já tem o máximo de canhões.');
  const recurso = recursoDoArtifice(ficha, 'Canhão Místico');
  const temUso = sobraNoArtifice(ficha, recurso) > 0;
  if (!temUso && !espacosLivres(ficha, calcula(ficha)).length) return avisaNaMesa('Canhão Místico: sem uso e sem espaço de magia.');
  const cria = async () => {
    CANHOES_DO_TURNO.criou = situacaoTurno();
    let gasto = 'uso do descanso longo';
    const forte = nivelDeArtifice(ficha) >= 15 ? 1 : undefined; // Posição Fortificada: dá meia cobertura
    if (!(await poeCriaturaNoMapa(ficha, eu, monstroDoCanhao(ficha, tipo), { artT: 'canhao', canT: tipo, forte }, '#b5622d'))) return;
    if (temUso) gastaRecurso(recurso.id);
    else gasto = gastaMenorEspaco();
    avisaNaMesa(`🔥 ${tipo === 'livre' ? 'Canhão Místico' : tipoDoCanhao(tipo).n} ao seu lado (${gasto}).`);
  };
  if (nivelDeArtifice(ficha) >= 15 && mesmoTurnoDoCanhao('criou')) return cria();
  comAcaoDoArtifice('ac', cria);
}

/* quem está no alcance do canhão; avisa dos que ficaram fora */
function alvosDoCanhao(canhao, metros) {
  const marcados = marcadosNaMesa().filter(t => t.id !== canhao.id);
  const perto = marcados.filter(t => metrosEntre(canhao, t) <= metros + 0.01);
  if (!marcados.length) avisaNaMesa('Canhão: marque os alvos (🎯) antes de disparar.');
  else if (perto.length < marcados.length) avisaNaMesa(`Canhão: ${marcados.length - perto.length} alvo(s) fora do alcance de ${textoEmMetros(metros)}.`);
  return perto;
}

function disparaChamas(ficha, canhao, conta) {
  const alvos = alvosDoCanhao(canhao, 4.5);
  if (!alvos.length) return null;
  const dano = { expr: dadosDoCanhao(ficha), tipo: 'fogo', metade: true };
  return () => pedeSalvaguarda({ alvos: alvos.map(t => t.id), at: 'des', cd: conta.dc, nome: 'Lança-chamas', dano, src: canhao.id });
}
function disparaBalista(ficha, canhao, conta) {
  if (!alvosDoCanhao(canhao, 36).length) return null;
  const expr = dadosDoCanhao(ficha);
  return () =>
    rolaD20('Ataque mágico · Balista de Força', conta.atk, {
      ataque: true,
      src: canhao.id,
      fxMag: true,
      tipo: 'energia',
      crit: 20,
      cond: [],
      ef: { src: canhao.id, emp: 1, mt: 1.5 },
      efn: 'Balista de Força',
      alc: { t: 'dist', r: [36, 36], mag: 1 },
      after: { label: 'Dano · Balista de Força', expr, tipo: 'energia', fl: 'ms' }
    });
}
/* o Protetor vale para o canhão, para você e para quem você escolher a até 3 m: os aliados marcados ou, sem marcar, todos */
function disparaProtetor(ficha, canhao, conta) {
  const aliado = t => t.id === canhao.id || (!opostos(t, canhao) && ladoDe(t) !== 'neu' && estaDePe(t));
  const perto = [...MAPA.toks.values()].filter(t => aliado(t) && metrosEntre(canhao, t) <= 3.01);
  const escolhidos = perto.filter(t => t.id === canhao.id || MAPA.alvos.has(t.id));
  const alvos = escolhidos.length > 1 ? escolhidos : perto;
  return () => {
    const rolagem = rolaExpressao((artificeNovo(ficha) && nivelDeArtifice(ficha) >= 9 ? '2d8+' : '1d8+') + Math.max(0, conta.md)); // Canhão Explosivo de 2024 soma 1d8
    alvos.forEach(t => aplicaDanoDe(canhao.id, t.id, rolagem.total, 'temp', 'Canhão Protetor', true));
    mostraRolagem({ label: '🛡 Canhão Protetor', total: rolagem.total, det: rolagem.det + ' PV temporários · ' + alvos.map(t => esc(nomeVisto(t))).join(', ') });
  };
}
const DISPAROS = { chamas: disparaChamas, balista: disparaBalista, protetor: disparaProtetor };

/* o canhão escolhido na janela, se estiver de pé e a até 18 m de você */
function canhaoNoAlcance(ficha, id) {
  const canhao = criaturasDoArtifice(ficha, 'canhao').find(t => t.id === id);
  const eu = meuTokenNaCena();
  if (!canhao || !eu) return null;
  if (pvDaCriatura(canhao) > 0 && metrosEntre(eu, canhao) <= 18.01) return canhao;
  avisaNaMesa(pvDaCriatura(canhao) > 0 ? 'O canhão está a mais de 18 m de você.' : 'O canhão foi destruído.');
  return null;
}
function canhaoDispara(id, modo) {
  const ficha = fichaAberta();
  const canhao = canhaoNoAlcance(ficha, id);
  if (!canhao) return;
  const dispara = (DISPAROS[canhao.dados.canT] || DISPAROS[modo] || DISPAROS.balista)(ficha, canhao, contaDeArtifice(ficha, calcula(ficha)));
  if (!dispara) return;
  const outroNoMesmoTurno = mesmoTurnoDoCanhao('disparou') && !CANHOES_DO_TURNO.ids.includes(id);
  const segue = () => {
    CANHOES_DO_TURNO.ids = mesmoTurnoDoCanhao('disparou') ? [...CANHOES_DO_TURNO.ids, id] : [id];
    CANHOES_DO_TURNO.disparou = situacaoTurno();
    dispara();
  };
  if (nivelDeArtifice(ficha) >= 15 && outroNoMesmoTurno) return segue();
  comAcaoDoArtifice('bo', segue);
}
/* Canhão Explosivo (9º): ação, o canhão some e cada criatura a até 6 m faz DES */
function canhaoDetona(id) {
  const ficha = fichaAberta();
  const em2024 = artificeNovo(ficha);
  // em 2024 a reação responde ao dano, mesmo o que derrubou o canhão
  const canhao = em2024 ? criaturasDoArtifice(ficha, 'canhao').find(t => t.id === id && metrosEntre(meuTokenNaCena(), t) <= 18.01) : canhaoNoAlcance(ficha, id);
  if (!canhao || nivelDeArtifice(ficha) < 9) return;
  const alvos = [...MAPA.toks.values()].filter(t => t.id !== id && estaDePe(t) && metrosEntre(canhao, t) <= 6.01).map(t => t.id);
  const cd = contaDeArtifice(ficha, calcula(ficha)).dc;
  comAcaoDoArtifice(em2024 ? 're' : 'ac', async eu => {
    if (alvos.length)
      await pedeSalvaguarda({
        alvos,
        at: 'des',
        cd,
        nome: 'Canhão detonado',
        dano: { expr: em2024 ? '3d10' : '3d8', tipo: 'energia', metade: true },
        src: eu ? eu.id : undefined
      });
    else avisaNaMesa('🔥 O canhão explode, mas não havia ninguém a até 6 m.');
    tokenApagar([id]);
  });
}

/* Posição Fortificada (15º): você e os aliados a até 3 m de um canhão têm meia cobertura. Chamada por cobertura (mod/mesa/080) */
function canhaoDaCobertura(alvo) {
  if (!MAPA.toks) return false;
  return [...MAPA.toks.values()].some(t => {
    const dados = t.dados || {};
    return dados.artT === 'canhao' && dados.forte && +dados.hp > 0 && t.id !== alvo.id && !opostos(t, alvo) && metrosEntre(t, alvo) <= 3.01;
  });
}

/* ---------- Defensor de Aço (Ferreiro de Batalha, 3º) ---------- */
const REPAROS_POR_DIA = 3;
function monstroDoDefensor(ficha, contas) {
  const nivel = nivelDeArtifice(ficha);
  const conta = contaDeArtifice(ficha, contas);
  const em2024 = artificeNovo(ficha),
    int = contas.m.int,
    cura = em2024 ? int : contas.pb;
  return {
    ...monstroVazio(),
    id: 'defensor_aco',
    nome: 'Defensor de Aço',
    tam: 'Médio',
    tipoM: 'Constructo',
    ali: 'Neutro',
    ca: em2024 ? 12 + int : nivel >= 15 ? 17 : 15,
    caN: 'armadura natural',
    pv: em2024 ? 5 + 5 * nivel : Math.max(1, 2 + int + 5 * nivel),
    desl: '12 m',
    at: { for: 14, des: 12, con: 14, int: 4, sab: 10, car: 6 },
    nd: '—',
    imu: 'veneno',
    imuC: 'enfeitiçado, envenenado, exausto',
    sent: 'Visão no escuro 18 m',
    idi: 'entende os idiomas que você fala',
    tr: [
      { n: 'Sob comando', t: 'Age logo depois de você e só se Esquiva, a menos que você use a ação bônus para mandar outra ação.' },
      em2024
        ? { n: 'Laço de Aço', t: 'Soma ' + contas.pb + ' (a sua proficiência) a todo teste de atributo e salvaguarda.' }
        : { n: 'Vigilante', t: 'Nunca é surpreendido.' },
      { n: 'Reparo (3/dia)', t: 'Ação: um construto ou objeto a até 1,5 m, ou ele mesmo, recupera 2d8 + ' + cura + ' PV.' }
    ],
    ac: [
      {
        n: 'Dilacerar',
        atk: conta.atk,
        a: 'mag',
        al: 'alcance 1,5 m',
        dano: '1d8+' + (em2024 ? 2 + int : contas.pb),
        td: 'Energia',
        t: 'O seu ataque mágico.'
      }
    ],
    re: [{ n: 'Desviar Ataque', atk: '', dano: '', td: '', cd: '', sv: '', t: 'Quem ataca outro alvo a até 1,5 m dele tem desvantagem.' }],
    r: 'Defensor de Aço de ' + (ficha.nome || 'artífice') + ' (' + nivel + 'º nível)'
  };
}

function defensorHTML(ficha, contas) {
  const monstro = monstroDoDefensor(ficha, contas);
  const defensor = defensorDe(ficha);
  const reparos = REPAROS_POR_DIA - (+(ficha.res || {}).art_reparo || 0);
  let botoes = `<button class="btn pri" data-a="artdefensor" data-t="novo">Pôr no mapa</button>`;
  if (defensor && pvDaCriatura(defensor) > 0)
    botoes =
      `<button class="btn pri" data-a="artcomanda" title="Ação bônus">Dilacerar</button>` +
      (artificeNovo(ficha) && nivelDeArtifice(ficha) >= 5
        ? `<button class="btn" data-a="artcomanda" data-t="ataque" title="Troca um dos seus ataques deste turno">Dilacerar no lugar de um ataque</button>`
        : '') +
      `<button class="btn" data-a="artreparo"${reparos > 0 ? '' : ' disabled'} title="Ação bônus: 2d8 + ${artificeNovo(ficha) ? 'INT' : 'proficiência'} PV">Reparo (${reparos})</button>`;
  else if (defensor)
    botoes =
      `<button class="btn pri" data-a="artdefensor" data-t="volta" title="Ação e um espaço, até 1 hora depois">Reanimar</button>` +
      `<button class="btn" data-a="artdefensor" data-t="novo" title="Depois de um descanso longo">Refazer no descanso longo</button>`;
  return (
    `<h3>🛡 Defensor de Aço</h3>` +
    `<p>CA ${monstro.ca} · ${defensor ? pvDaCriatura(defensor) + '/' : ''}${monstro.pv} PV · ${monstro.desl} · ` +
    `Dilacerar +${monstro.ac[0].atk}, ${esc(monstro.ac[0].dano)} de energia</p>` +
    `<div class="row" style="gap:8px;flex-wrap:wrap">${botoes}</div>`
  );
}

/* o defensor entra na iniciativa logo depois de você (ao ser posto no mapa ou comandado com o combate em curso) */
function defensorNaIniciativa(eu, defensor) {
  if (!iniciativaLigada()) return;
  const entradas = entradasDaIniciativa();
  const minha = entradas.find(e => e.dados.tok === eu.id || e.dados.u === usuarioLogado.id);
  if (!minha || entradas.some(e => entradaTemToken(e, defensor))) return;
  gravaObjeto({
    id: 'ie-' + SESSAO.id + '-' + defensor.id,
    tipo: 'ie',
    dono: usuarioLogado.id,
    dados: { n: nomeVisto(defensor), v: +minha.dados.v || 0, d: (+minha.dados.d || 0) - 0.5, tok: defensor.id }
  });
}

/* modo 'novo' (feito num descanso longo) não gasta nada; 'volta' reanima com uma ação e um espaço */
function defensorCria(modo) {
  const ficha = fichaAberta();
  const eu = SESSAO && meuTokenNaCena();
  if (!ficha || !ehArtifice(ficha, 'ferreiro', 3)) return;
  if (!eu || !$('#mapa')) return mostraAviso('Defensor de Aço: abra a mesa e ponha o seu token no mapa.');
  const contas = calcula(ficha);
  const monstro = monstroDoDefensor(ficha, contas);
  const caido = defensorDe(ficha);
  const poe = async () => {
    if (caido) await salvaDadosDoToken(caido, { mon: monstro, hp: monstro.pv, max: monstro.pv, ca: monstro.ca, cond: [] });
    else if (!(await poeCriaturaNoMapa(ficha, eu, monstro, { artT: 'defensor' }, '#6b7a8f'))) return;
    const defensor = defensorDe(ficha);
    if (defensor) defensorNaIniciativa(eu, defensor);
    avisaNaMesa(`🛡 Defensor de Aço de pé: CA ${monstro.ca}, ${monstro.pv} PV.`);
  };
  if (modo !== 'volta') return poe();
  if (!espacosLivres(ficha, contas).length) return avisaNaMesa('Reanimar o defensor pede um espaço de magia.');
  comAcaoDoArtifice('ac', () => {
    gastaMenorEspaco();
    poe();
  });
}
/* noLugar: em 2024, do 5º em diante, um dos ataques da ação Atacar vira o Dilacerar do defensor */
function defensorComanda(noLugar) {
  const defensor = defensorDePe(fichaAberta());
  if (!defensor) return avisaNaMesa('O Defensor de Aço não está de pé no mapa.');
  if (!marcadosNaMesa().length) return avisaNaMesa('Marque o alvo (🎯) antes de mandar o defensor atacar.');
  comAcaoDoArtifice(noLugar ? 'atk' : 'bo', eu => {
    if (eu) defensorNaIniciativa(eu, defensor);
    window.abreAtaqueDoToken(defensor, 0);
  });
}
/* Reparo: o construto marcado a até 1,5 m do defensor ou, sem marcar, o próprio defensor */
function defensorRepara() {
  const ficha = fichaAberta();
  const defensor = defensorDePe(ficha);
  if (!defensor || (+(ficha.res || {}).art_reparo || 0) >= REPAROS_POR_DIA) return avisaNaMesa('Sem Reparo: o defensor caiu ou já usou os 3 do dia.');
  const construto = t => /constru|objeto/i.test(String((infoDoToken(t).mon || {}).tipoM || ''));
  const alvo = marcadosNaMesa().find(t => construto(t) && !opostos(t, defensor) && metrosEntre(defensor, t) <= 1.51) || defensor;
  comAcaoDoArtifice('bo', () => {
    gastaRecurso('art_reparo');
    const rolagem = rolaExpressao('2d8+' + (artificeNovo(ficha) ? calcula(ficha).m.int : calcula(ficha).pb));
    aplicaDanoDe(defensor.id, alvo.id, rolagem.total, '', 'Reparo', true, true);
    mostraRolagem({ label: '🛡 Reparo em ' + nomeVisto(alvo), total: '+' + rolagem.total, det: rolagem.det + ' PV' });
  });
}

/* a outra metade da Descarga: cura em quem você marcar, ou o dano quando quem acertou foi o defensor */
function descargaArcana(modo) {
  const ficha = fichaAberta();
  const recurso = ehArtifice(ficha, 'ferreiro', 9) && recursoDoArtifice(ficha, 'Descarga Arcana');
  if (sobraNoArtifice(ficha, recurso) < 1) return mostraAviso('Sem usos de Descarga Arcana.');
  const eu = SESSAO && tokenDaFichaAberta();
  if (eu && situacaoUsou(eu, 'descarga')) return avisaNaMesa('Descarga Arcana: só uma vez por turno.');
  const marcado = marcadosNaMesa()[0];
  if (modo === 'dano' && !marcado) return mostraAviso('Descarga Arcana: marque (🎯) quem o defensor acertou.');
  const rolagem = rolaExpressao(dadosDaDescarga(ficha));
  gastaRecurso(recurso.id);
  if (eu) situacaoMarca(eu, 'descarga');
  const cura = modo !== 'dano';
  const alvo = marcado || eu;
  if (alvo) aplicaDanoDe((eu || alvo).id, alvo.id, rolagem.total, cura ? '' : 'energia', 'Descarga Arcana', cura);
  else mudaFicha(g => (g.pv.atual = Math.min(calcula(g).pv, (+g.pv.atual || 0) + rolagem.total)));
  mostraRolagem({
    label: '⚡ Descarga Arcana' + (alvo ? ' em ' + nomeVisto(alvo) : ''),
    total: (cura ? '+' : '') + rolagem.total,
    det: rolagem.det + (cura ? ' PV' : ' de energia')
  });
}

/* ---------- Arma de Fogo Arcana (Artilheiro, 5º) e Sábio Alquímico (Alquimista, 5º) ----------
   Uma rolagem de cada magia de artífice, conjurada com o foco da subclasse. Chamada por danoDaSubclasseNaMagia (40-ficha/198). */
const TIPOS_DO_ALQUIMISTA = ['ácido', 'fogo', 'necrótico', 'veneno'];
function danoDoArtificeNaMagia(ficha, contas, doLivro, magia, expressao) {
  if (!nivelDeArtifice(ficha) || (magia.cls || classeQueConjura(ficha, contas)) !== 'artifice') return expressao;
  // raios seguintes da mesma magia (Raio Ardente): o bônus já entrou no primeiro
  const eu = SESSAO && tokenDaFichaAberta();
  const raio = eu && economiaDe(eu).rai;
  if (raio && raio.n === magia.nome) return expressao;
  const cura = doLivro.kind === 'CURA';
  if (ehArtifice(ficha, 'artilheiro', 5) && !cura && doLivro.kind !== 'TEMP') return expressao + '+1d8';
  // em 2024 o necrótico saiu da lista
  const tipoCerto = tiposDe(doLivro.tipo || '').some(tipo => TIPOS_DO_ALQUIMISTA.includes(tipo) && !(tipo === 'necrótico' && artificeNovo(ficha)));
  if (ehArtifice(ficha, 'alquimista', 5) && (cura || tipoCerto)) return expressao + '+' + Math.max(1, contas.m.int);
  return expressao;
}

/* ---------- Elixir Experimental (Alquimista, 3º) ----------
   ficha.elixires = ['1'..'6'] prontos; somem no descanso longo. mesa: efeito no token (n = rodadas de duração). */
const ELIXIRES = {
  1: { n: 'Cura', d: 'recupera 2d4 + INT PV' },
  2: { n: 'Rapidez', d: '+3 m de deslocamento por 1 hora', mesa: { vp: 3, n: 600 } },
  3: { n: 'Resiliência', d: '+1 na CA por 10 minutos', mesa: { ca: 1, n: 100 } },
  4: { n: 'Ousadia', d: '+1d4 em ataques e salvaguardas por 1 minuto', mesa: { da: '1d4', ds: '1d4', n: 10 } },
  5: { n: 'Voo', d: 'voo de 3 m por 10 minutos', mesa: { vv: 3, n: 100 } },
  6: { n: 'Transformação', d: 'como Alterar-se, por 10 minutos', mesa: { livre: 1, n: 100 } }
};
/* em 2024 os efeitos crescem no 9º e no 15º, beber é ação bônus e o 6 deixa escolher */
function elixiresDaFicha(ficha) {
  if (!artificeNovo(ficha)) return ELIXIRES;
  const nivel = nivelDeArtifice(ficha),
    porNivel = (no3, no9, no15) => (nivel >= 15 ? no15 : nivel >= 9 ? no9 : no3);
  const passo = porNivel(3, 4.5, 6),
    voo = porNivel(3, 6, 9);
  return {
    1: { n: 'Cura', d: `recupera ${porNivel(2, 3, 4)}d8 + INT PV`, cura: porNivel('2d8', '3d8', '4d8') },
    2: { n: 'Rapidez', d: `+${textoEmMetros(passo)} de deslocamento por 1 hora`, mesa: { vp: passo, n: 600 } },
    3: { n: 'Resiliência', d: '+1 na CA por ' + porNivel('10 minutos', '1 hora', '8 horas'), mesa: { ca: 1, n: porNivel(100, 600, 4800) } },
    4: {
      n: 'Ousadia',
      d: '+1d4 em ataques e salvaguardas por ' + porNivel('1 minuto', '10 minutos', '1 hora'),
      mesa: { da: '1d4', ds: '1d4', n: porNivel(10, 100, 600) }
    },
    5: { n: 'Voo', d: `voo de ${textoEmMetros(voo)} por 10 minutos`, mesa: { vv: voo, n: 100 } }
  };
}
function elixirHTML(ficha, escolheDoDado) {
  const lista = elixiresDaFicha(ficha);
  if (escolheDoDado)
    return (
      `<h3>✨ Saiu 6: escolha o efeito</h3><div style="display:grid;gap:8px">` +
      Object.entries(lista)
        .map(([k, elixir]) => `<button class="btn" data-a="artelixir" data-t="${k}" data-gratis="1">${elixir.n}: ${elixir.d}</button>`)
        .join('') +
      `</div>`
    );
  const doDia = sobraNoArtifice(ficha, recursoDoArtifice(ficha, 'Elixir Experimental'));
  const prontos = (ficha.elixires || [])
    .map(
      (k, i) =>
        `<div class="row" style="justify-content:space-between;gap:8px"><span><b>${(lista[k] || ELIXIRES[k]).n}</b><br><small class="mute">${(lista[k] || ELIXIRES[k]).d}</small></span>` +
        `<button class="btn sm pri" data-a="artbebe" data-v="${i}" title="${artificeNovo(ficha) ? 'Ação bônus' : 'Ação'}: quem estiver marcado, ou você">Usar</button></div>`
    )
    .join('');
  const escolhas = Object.entries(lista)
    .map(([k, elixir]) => `<button class="btn sm" data-a="artelixir" data-t="${k}" title="${elixir.d}">${elixir.n}</button>`)
    .join('');
  return (
    `<h3>✨ Elixir Experimental</h3>` +
    (prontos ? `<div style="display:grid;gap:8px;margin-bottom:12px">${prontos}</div>` : `<p class="mute">Nenhum elixir pronto.</p>`) +
    `<button class="btn" data-a="artelixir" data-t="d6"${doDia > 0 ? '' : ' disabled'}>🎲 Sortear um do dia (${Math.max(0, doDia)})</button>` +
    `<p class="mute" style="font-size:13px;margin:12px 0 6px">Ou escolher o efeito, com uma ação e o menor espaço livre:</p>` +
    `<div class="row" style="gap:6px;flex-wrap:wrap">${escolhas}</div>`
  );
}
function elixirFaz(qual, gratis) {
  const ficha = fichaAberta(),
    lista = ficha && elixiresDaFicha(ficha);
  if (!ficha || !ehArtifice(ficha, 'alquimista', 3)) return;
  const guarda = k => {
    mudaFicha(g => (g.elixires = [...(g.elixires || []), k]));
    abreJanela(elixirHTML(fichaAberta()));
  };
  if (qual === 'd6') {
    const recurso = recursoDoArtifice(ficha, 'Elixir Experimental');
    if (sobraNoArtifice(ficha, recurso) < 1) return mostraAviso('Os elixires do dia já foram feitos.');
    const face = sorteiaFace(6);
    gastaRecurso(recurso.id);
    const saiu = lista[face];
    mostraRolagem({ label: '✨ Elixir Experimental', total: face, det: saiu ? saiu.n + ': ' + saiu.d : 'Você escolhe o efeito.' });
    if (!saiu) return abreJanela(elixirHTML(fichaAberta(), true));
    return guarda(String(face));
  }
  if (!lista[qual]) return;
  if (gratis) return guarda(qual); // o 6 do dado, em 2024
  if (!espacosLivres(ficha, calcula(ficha)).length) return mostraAviso('Escolher o efeito pede um espaço de magia.');
  comAcaoDoArtifice('ac', () => {
    gastaMenorEspaco();
    guarda(qual);
  });
}

/* o que o elixir faz em quem bebe: na mesa, no token; fora dela, na própria ficha */
function elixirNoAlvo(ficha, chave, eu, alvo) {
  const elixir = elixiresDaFicha(ficha)[chave] || ELIXIRES[chave];
  const int = calcula(ficha).m.int;
  const nome = 'Elixir: ' + elixir.n;
  const partes = [];
  const rola = (expressao, temporarios) => {
    const total = Math.max(1, rolaExpressao(expressao).total);
    partes.push(total + (temporarios ? ' PV temporários' : ' PV'));
    if (alvo) return aplicaDanoDe(eu.id, alvo.id, total, temporarios ? 'temp' : '', nome, true, true);
    mudaFicha(g => {
      if (temporarios) ganhaPvTemporario(g, total, nome);
      else g.pv.atual = Math.min(calcula(g).pv, (+g.pv.atual || 0) + total);
    });
  };
  if (chave === '1') rola((elixir.cura || '2d4') + comSinal(int));
  else partes.push(elixir.d);
  if (nivelDeArtifice(ficha) >= 9 && !artificeNovo(ficha)) rola('2d6' + comSinal(int), true); // Reagentes Restauradores
  if (elixir.mesa && alvo) pedeCondicoes([alvo.id], [], nome, { src: eu.id, q: 'ini', anc: 'src', ...elixir.mesa });
  mostraRolagem({ label: '✨ ' + nome + (alvo ? ' · ' + nomeVisto(alvo) : ''), total: '✦', det: partes.map(esc).join(' · ') });
}
function elixirUsa(indice) {
  const ficha = fichaAberta();
  const chave = (ficha.elixires || [])[indice];
  if (!ELIXIRES[chave]) return;
  const eu = SESSAO && tokenDaFichaAberta();
  const marcado = eu && marcadosNaMesa().find(t => !opostos(t, eu));
  if (marcado && metrosEntre(eu, marcado) > 1.51) return avisaNaMesa('Elixir: ' + esc(nomeVisto(marcado)) + ' está a mais de 1,5 m.');
  fechaJanela();
  comAcaoDoArtifice(artificeNovo(ficha) ? 'bo' : 'ac', () => {
    mudaFicha(g => (g.elixires = (g.elixires || []).filter((k, i) => i !== indice)));
    elixirNoAlvo(fichaAberta(), chave, eu, eu ? marcado || eu : null);
  });
}

/* Reagentes Restauradores (9º) e Maestria Química (15º): a magia sai sem espaço, pelo botão do recurso */
const PV_DA_CURA = 70;
function magiaDoAlquimista(nomeDoRecurso) {
  const ficha = fichaAberta();
  const recurso = ficha && recursoDoArtifice(ficha, nomeDoRecurso);
  if (sobraNoArtifice(ficha, recurso) < 1) return mostraAviso('Sem usos até o próximo descanso longo.');
  const nome = nomeDoRecurso.replace(/ \(.*/, '');
  comAcaoDoArtifice('ac', async eu => {
    gastaRecurso(recurso.id);
    if (!eu) return mostraRolagem({ label: 'Conjurou ' + nome, total: '✦', det: 'Sem gastar espaço.' });
    if (nome !== 'Cura') return carregaFicha().then(() => window.restauracao({ nome })); // mod/ficha/167
    const alvo = marcadosNaMesa().find(t => !opostos(t, eu)) || eu;
    aplicaDanoDe(eu.id, alvo.id, PV_DA_CURA, '', 'Cura', true, true);
    await carregaFicha();
    ['cego', 'surdo', ...(fichaAberta().sis === '2014' ? [] : ['envenenado'])]
      .filter(c => condicoesDe(alvo).includes(c))
      .forEach(c => window.restauraCondicao(alvo.id, c, 'Cura'));
    mostraRolagem({ label: '✨ Cura · ' + nomeVisto(alvo), total: '+' + PV_DA_CURA, det: 'PV, sem gastar espaço' });
  });
}
function campoDefensivo(id) {
  const ficha = fichaAberta();
  if (!ficha || modeloDaArmadura(ficha) !== 'guardiao') return;
  const nivel = nivelDeArtifice(ficha);
  comAcaoDoArtifice('bo', () => {
    gastaRecurso(id);
    let texto = '';
    mudaFicha(g => (texto = ganhaPvTemporario(g, nivel, 'Campo Defensivo').txt));
    mostraRolagem({ label: '🛡 Campo Defensivo', total: nivel, det: esc(texto) });
  });
}
/* Puxão do Guardião (15º): reação; o alvo marcado a até 9 m faz FOR ou é puxado até 7,5 m */
function puxaoDoGuardiao(id) {
  const ficha = fichaAberta();
  const eu = SESSAO && tokenDaFichaAberta();
  if (modeloDaArmadura(ficha) !== 'guardiao') return mostraAviso('O puxão é do modelo Guardião.');
  if (!eu) return mostraAviso('Puxão do Guardião: use na mesa, com o seu token no mapa.');
  const alvo = marcadosNaMesa().find(t => t.id !== eu.id);
  if (!alvo) return avisaNaMesa('Puxão do Guardião: marque o alvo (🎯).');
  if (metrosEntre(eu, alvo) > 9.01) return avisaNaMesa('Puxão do Guardião: o alvo está a mais de 9 m.');
  if ((+alvo.tam || 1) > 3) return avisaNaMesa('Puxão do Guardião: só criaturas Enormes ou menores.');
  const cd = contaDeArtifice(ficha, calcula(ficha)).dc;
  comAcaoDoArtifice('re', () => {
    gastaRecurso(id);
    pedeSalvaguarda({ alvos: [alvo.id], at: 'for', cd, nome: 'Puxão do Guardião', cond: [], ef: { src: eu.id, emp: 1, mt: -7.5 }, src: eu.id });
    avisaNaMesa('⚔ Se o alvo parar a 1,5 m, você pode atacá-lo corpo a corpo na mesma reação.');
  });
}

Object.assign(act, {
  artcanhoes() {
    abreJanela(canhaoHTML(fichaAberta()));
  },
  artcanhao(b) {
    fechaJanela();
    canhaoCria(b.dataset.t);
  },
  artdispara(b) {
    fechaJanela();
    canhaoDispara(b.dataset.k, b.dataset.t);
  },
  artdetona(b) {
    fechaJanela();
    canhaoDetona(b.dataset.k);
  },
  artdispensa(b) {
    fechaJanela();
    comAcaoDoArtifice('ac', () => tokenApagar([b.dataset.k]));
  },
  artdefensores() {
    const ficha = fichaAberta();
    abreJanela(defensorHTML(ficha, calcula(ficha)));
  },
  artdefensor(b) {
    fechaJanela();
    defensorCria(b.dataset.t);
  },
  artcomanda(b) {
    fechaJanela();
    defensorComanda(b.dataset.t === 'ataque');
  },
  artreparo() {
    fechaJanela();
    defensorRepara();
  },
  artdescura() {
    descargaArcana('cura');
  },
  artdesdano() {
    descargaArcana('dano');
  },
  artelixires() {
    abreJanela(elixirHTML(fichaAberta()));
  },
  artelixir(b) {
    elixirFaz(b.dataset.t, !!b.dataset.gratis);
  },
  artbebe(b) {
    elixirUsa(+b.dataset.v);
  },
  artmagia(b) {
    const ficha = fichaAberta();
    const recurso = recursosDaFicha(ficha, calcula(ficha)).find(r => r.id === b.dataset.r);
    if (recurso) magiaDoAlquimista(recurso.n);
  },
  artcampo(b) {
    campoDefensivo(b.dataset.r);
  },
  artpuxao(b) {
    puxaoDoGuardiao(b.dataset.r);
  }
});
