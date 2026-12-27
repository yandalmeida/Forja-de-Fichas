/* ================= SW5e: GRANADAS, MINAS, VENENOS E MUNIÇÃO ESPECIAL =================
   O catálogo descreve cada item em texto, sempre com as mesmas frases; lerExplosivo transforma o texto em salvaguarda, dano, condição,
   área e duração, e a mesa resolve sozinha. Um item novo do catálogo só precisa seguir o mesmo jeito de escrever
   (testes/sw5e_area_e_explosivos.py confere todos). As maestrias de Explosivos, Venenos e Área entram em contaDoExplosivo. */

const FAMILIAS_DE_EXPLOSIVO = [
  ['granada', /^(grenade_(?!launcher)|thermal_detonator)/],
  ['mina', /^mine_/],
  ['carga', /^charge_/],
  ['projetor', /^projector_(canister|tank)_/],
  ['flechete', /^flechette_(clip|mag)_/],
  ['missil', /^(missile|rocket)_/],
  ['flecha', /^arrow_combustive/],
  ['veneno', /^poison$/]
];
const MAESTRIA_DO_EXPLOSIVO = {
  granada: 'explosives_mastery',
  mina: 'explosives_mastery',
  missil: 'explosives_mastery',
  veneno: 'poisoner_mastery',
  projetor: 'area_mastery'
};
/* família do item da ficha: 'sw5e_grenade_gas' e 'sw5e_ap_grenade_gas_2' são 'granada'. 'acerto' = munição que age em quem ela acerta */
function familiaDoExplosivo(chaveDoItem) {
  const chave = (/^sw5e_(?:ap_)?(.+?)(?:_\d)?$/.exec(String(chaveDoItem || '')) || [])[1];
  if (!chave) return '';
  const familia = FAMILIAS_DE_EXPLOSIVO.find(([, padrao]) => padrao.test(chave));
  if (familia) return familia[0];
  return /_(cartridge|cell|dart)$|^(arrow|bolt)_/.test(chave) ? 'acerto' : '';
}

/* ---- do texto para os números ---- */
const metrosDoTexto = texto => +String(texto).replace(',', '.');
const metrosPorExtenso = numero => String(numero).replace('.', ',') + ' m';
const DANO_DO_EXPLOSIVO = /(\d+d\d+)(?: de dano)?(?: de)? (ácido|cinético|energia|íon|fogo|frio|sônico|elétrico|psíquico|veneno)/g;
const CONDICOES_DO_EXPLOSIVO = [
  ['surdo', /\bsurd[oa]\b/],
  ['cego', /\bceg[oa]\b/],
  ['chocado', /\bchocad[oa]\b/],
  ['amedrontado', /\bamedrontad[oa]\b/],
  ['atordoado', /\batordoad[oa]\b/],
  ['envenenado', /\benvenenad[oa]\b/],
  ['caido', /\bderrubad[oa]\b/]
];
/* onde pega: raio em volta de um ponto, linha ou cone; usos = quantas vezes a carga dá para usar assim */
function areasDoExplosivo(texto) {
  const linha = (m, usos) => ({ rotulo: 'Linha de ' + metrosPorExtenso(m), usos, area: { f: 'linha', m, w: 1.5, lab: 'Linha de ' + metrosPorExtenso(m) } });
  const cone = m => ({ rotulo: 'Cone de ' + metrosPorExtenso(m), usos: 1, area: { f: 'cone', m, lab: 'Cone de ' + metrosPorExtenso(m) } });
  if (/linha de 4,5 × 1,5 m \(três usos\) ou cone de 4,5 m/.test(texto)) return [linha(4.5, 3), cone(4.5)];
  if (/três rajadas em linha de 4,5/.test(texto)) return [linha(4.5, 3), linha(13.5, 1)];
  if (/cone de 4,5 m/.test(texto)) return [cone(4.5)];
  const raio = /raio de ([\d,]+) m/.exec(texto) || /([\d,]+) m de raio/.exec(texto) || /a até ([\d,]+) m (?:faz|fazem) /.exec(texto);
  if (!raio) return [];
  const m = metrosDoTexto(raio[1]);
  return [{ rotulo: 'Raio de ' + metrosPorExtenso(m), usos: 1, area: { f: 'circ', m, lab: 'Raio de ' + metrosPorExtenso(m) } }];
}
/* a condição e quanto dura; cd entra na salvaguarda repetida */
function efeitoDoExplosivo(texto, at, cd) {
  const cond = CONDICOES_DO_EXPLOSIVO.filter(([, padrao]) => padrao.test(texto)).map(([chave]) => chave);
  const repete = /Repete a salvaguarda no (fim|começo)/.exec(texto);
  const umMinuto = { n: 10, q: 'fim', anc: 'alvo', ...(repete ? { rep: { at, cd, q: repete[1] === 'fim' ? 'fim' : 'ini' } } : {}) };
  const umTurno = { n: 1, q: 'fim', anc: 'alvo' };
  const lento = /1 nível de lent/.test(texto) ? { vp: -4.5, nt: '1 nível de lento' } : null;
  const atrapalha = /desvantagem no primeiro ataque/.test(texto) ? { aa: -1, atk: 1 } : null;
  if (!cond.length && !lento && !atrapalha) return null;
  if (cond.includes('caido')) return { cond, ef: {} };
  if (/enquanto estiver na névoa/.test(texto)) return { cond, ef: { zn: 1 } };
  if (/inconsciente por 1 minuto/.test(texto)) {
    const sono = { cond: ['inconsciente'], rot: ' (sono)', ...umMinuto, nt: 'acorda ao sofrer dano ou se alguém gastar a ação' };
    return { cond, ef: { ...umTurno, mais: sono } };
  }
  const atéOComeço = /até o (?:começo|início) do (seu )?próximo turno( dele| dela)?/.exec(texto);
  const doMeuTurno = atéOComeço && atéOComeço[1] && !atéOComeço[2];
  const duracao = /por 1 minuto/.test(texto) ? umMinuto : atéOComeço ? { n: 1, q: 'ini', anc: doMeuTurno ? 'src' : 'alvo' } : umTurno;
  return { cond, ef: { ...duracao, ...lento, ...atrapalha } };
}
/* { familia, at, cd, dano: { expr, tipo, metade }, efeito(cd), areas, fica (a área continua no mapa), extra } ou null */
function lerExplosivo(chaveDoItem) {
  const familia = familiaDoExplosivo(chaveDoItem);
  const texto = familia && String((TALENTOS_E_ITENS.I[chaveDoItem] || {}).r || '');
  const pedido = texto && /salvaguarda de (FOR|DES|CON|INT|SAB|CAR) CD (\d+)/i.exec(texto);
  if (!pedido) return null;
  const [consequencias, aoCair] = texto.slice(pedido.index + pedido[0].length).split(/(?=Quem cair a 0 PV)/);
  const danos = [...consequencias.matchAll(DANO_DO_EXPLOSIVO)];
  const at = pedido[1].toLowerCase();
  return {
    familia,
    at,
    cd: +pedido[2],
    dano: danos.length
      ? { expr: danos.map(d => d[1]).join('+'), tipo: danos.map(d => d[2]).join(' e '), metade: /metade|só metade/.test(consequencias) }
      : null,
    efeito: cd => efeitoDoExplosivo(consequencias, at, cd),
    areas: areasDoExplosivo(texto),
    fica: /entra ou começa o turno/.test(texto),
    extra: aoCair ? aoCair.split(/(?<=\.) /)[0] : ''
  };
}

/* ---- a conta com as maestrias ----
   CD: a do item ou 8 + proficiência + INT, a maior. baixa: tira a proficiência da CD e soma no dano (o dobro nos venenos) */
function contaDoExplosivo(ficha, contas, explosivo, baixa) {
  const mestre = temEscolhaSw(ficha, MAESTRIA_DO_EXPLOSIVO[explosivo.familia]);
  const podeBaixar = mestre && !!explosivo.dano;
  const cheia = mestre ? Math.max(explosivo.cd, cdDaClasse(contas, 'int')) : explosivo.cd;
  const soma = podeBaixar && baixa ? contas.pb * (explosivo.familia === 'veneno' ? 2 : 1) : 0;
  const cd = soma ? cheia - contas.pb : cheia;
  const dano = explosivo.dano && { ...explosivo.dano, expr: explosivo.dano.expr + (soma ? '+' + soma : '') };
  return { mestre, podeBaixar, cd, dano };
}
const textoDaConta = ({ cd, dano }) => 'CD ' + cd + (dano ? ' · ' + dano.expr + ' ' + dano.tipo : '');
/* o que a maestria muda para cada alvo na hora da salvaguarda (pedeSalvaguarda, mod/mesa/130) */
function maestriaNaSalvaguarda(familia, mestre, eu, ids) {
  if (!mestre) return {};
  if (familia === 'projetor') return { cobMenos: 1 };
  if (familia === 'veneno') {
    const envenenados = ids.filter(id => condicoesDe(MAPA.toks.get(id)).includes('envenenado'));
    return envenenados.length ? { des: envenenados, desN: 'Maestria de Venenos' } : {};
  }
  return ids.includes(eu.id) ? { van: [eu.id], vanN: 'Maestria de Explosivos' } : {};
}
/* o pedido de salvaguarda pronto, sem os alvos */
function salvaguardaDoExplosivo(explosivo, conta, nome, eu) {
  const efeito = explosivo.efeito(conta.cd);
  return {
    at: explosivo.at,
    cd: conta.cd,
    nome,
    dano: conta.dano,
    cond: efeito ? efeito.cond : null,
    ef: efeito ? { ...efeito.ef, src: eu.id } : null,
    src: eu.id
  };
}
/* a área que fica no mapa por 1 minuto (gás, fogo) e age em quem entra ou começa o turno nela */
function zonaDoExplosivo(explosivo, conta, nome, eu) {
  const { at, cd, dano, cond, ef } = salvaguardaDoExplosivo(explosivo, conta, nome, eu);
  const defesa = conta.mestre && explosivo.familia !== 'projetor' ? { van: eu.id, vanN: 'Maestria de Explosivos' } : {};
  return { n: nome, src: eu.id, anc: eu.id, rest: 10, q: 'ini', tr: [{ w: ['ent', 'ini'], sv: at, cd, dano, cond, ef, ...defesa }] };
}

/* ---- o inventário ---- */
/* gasta um uso do item: a carga de três disparos só some no terceiro */
function gastaExplosivo(indice, usos) {
  mudaFicha(ficha => {
    const item = ficha.itens[indice];
    if (!item) return;
    if (usos > 1 && +item.disparos > 0) item.disparos = +item.disparos - 1;
    else {
      item.q = (+item.q || 1) - 1;
      item.disparos = usos > 1 ? usos - 1 : 0;
    }
    if (!item.disparos) delete item.disparos;
    if (item.q <= 0 && !item.disparos && !item.armadas) ficha.itens.splice(indice, 1);
  });
}
const precisaArmar = familia => familia === 'mina' || familia === 'carga';
/* ---- usar ---- */
const vibroarma = arma => (swArmaDoCatalogo(arma) || {}).grupo === 'vibro';
const levaVeneno = arma => arma.ativa !== false && (vibroarma(arma) || (arma.flag === 'r' && tiposDe(arma.tipo).includes('cinético')));
function abreExplosivo(indice) {
  const ficha = fichaAberta();
  const item = ficha.itens[indice];
  const explosivo = item && lerExplosivo(item.k);
  if (!explosivo) return;
  const contas = calcula(ficha);
  const { podeBaixar } = contaDoExplosivo(ficha, contas, explosivo);
  const botoes = [];
  const botao = (rotulo, dados, principal) =>
    botoes.push(
      `<button class="btn ${principal ? 'pri' : ''}" data-a="explosivovai" data-v="${indice}" ` +
        Object.entries(dados)
          .map(([chave, valor]) => `data-${chave}="${valor}"`)
          .join(' ') +
        `>${esc(rotulo)}</button>`
    );
  const alvos =
    explosivo.familia === 'veneno'
      ? ficha.armas.map((arma, i) => [i, arma.nome, arma]).filter(([, , arma]) => levaVeneno(arma))
      : explosivo.areas.map((area, i) => [i, area.rotulo, area]);
  const temUnidade = (+item.q || 0) > 0;
  if (!precisaArmar(explosivo.familia) || +item.armadas > 0)
    alvos.forEach(([i, rotulo, alvo]) => {
      if (explosivo.familia !== 'veneno' && !temUnidade && !item.armadas && !(alvo.usos > 1 && +item.disparos > 0)) return;
      const comeco = precisaArmar(explosivo.familia) ? 'Detonar · ' : '';
      const sobra = alvo.usos > 1 ? ' · ' + (+item.disparos || alvo.usos) + ' disparos' : '';
      botao(comeco + rotulo + sobra + ' · ' + textoDaConta(contaDoExplosivo(ficha, contas, explosivo, false)), { t: i }, true);
      if (podeBaixar) botao(comeco + rotulo + ' · CD menor, mais dano: ' + textoDaConta(contaDoExplosivo(ficha, contas, explosivo, true)), { t: i, b: 1 });
    });
  if (precisaArmar(explosivo.familia) && temUnidade) botao(explosivo.familia === 'mina' ? 'Armar (gasta a ação)' : 'Instalar (leva 1 minuto)', { arma: 1 });
  if (!botoes.length) return mostraAviso(item.n + ': cubra uma vibroarma ou uma arma de projéteis, e a ficha não tem nenhuma.');
  abreJanela(
    `<h3>💣 ${esc(item.n)}</h3><p class="mute">${esc((TALENTOS_E_ITENS.I[item.k] || {}).r || '')}</p>` +
      `<div style="display:grid;gap:8px">${botoes.join('')}<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
}
function armaExplosivo(indice, familia) {
  const eu = SESSAO && tokenDaFichaAberta();
  const arma = gasto => {
    if (gasto) gastaAcao(gasto, eu);
    mudaFicha(ficha => {
      const item = ficha.itens[indice];
      item.q = (+item.q || 1) - 1;
      item.armadas = (+item.armadas || 0) + 1;
    });
    mostraAviso('Armada. Quando disparar, use o item de novo e escolha Detonar.');
  };
  if (!eu || familia !== 'mina') return arma(null);
  pedeAcao('ac', arma, { src: eu });
}
/* a dose na arma: vale para um acerto, ou dois com a maestria, e seca em 1 minuto (sai no fim do combate) */
function passaVeneno(indice, naArma, conta) {
  const eu = SESSAO && tokenDaFichaAberta();
  const passa = gasto => {
    if (gasto) gastaAcao(gasto, eu);
    const item = fichaAberta().itens[indice];
    const dose = { n: item.n, cd: conta.cd, expr: conta.dano.expr, tipo: conta.dano.tipo, resta: conta.mestre ? 2 : 1, ...(conta.mestre ? { mestre: 1 } : {}) };
    mudaFicha(ficha => (separaUmaArma(ficha, naArma).veneno = dose)); // a dose dá para uma arma só
    gastaExplosivo(indice, 1);
    mostraAviso('☠ ' + dose.n + ' em ' + fichaAberta().armas[naArma].nome + ': vale para ' + (dose.resta > 1 ? 'os próximos 2 acertos.' : 'o próximo acerto.'));
  };
  if (!eu) return passa(null);
  pedeAcao('ac', passa, { src: eu });
}
/* sem mapa: só rola e mostra */
function explodeSemMapa(indice, forma, explosivo, conta) {
  const nome = fichaAberta().itens[indice].n;
  pagaExplosivo(indice, forma, explosivo);
  const pedido = `Salvaguarda de ${NOME_DO_ATRIBUTO[explosivo.at]} CD ${conta.cd} · ${forma.rotulo}`;
  if (!conta.dano) return mostraRolagem({ label: nome, total: 'CD ' + conta.cd, det: pedido });
  const rolagem = rolaExpressao(conta.dano.expr);
  mostraRolagem({ label: nome, total: rolagem.total, det: `${rolagem.det} ${esc(conta.dano.tipo)} · metade: ${Math.floor(rolagem.total / 2)}<br>${pedido}` });
}
function pagaExplosivo(indice, forma, explosivo) {
  if (!precisaArmar(explosivo.familia)) return gastaExplosivo(indice, forma.usos);
  mudaFicha(ficha => {
    const item = ficha.itens[indice];
    item.armadas = Math.max(0, (+item.armadas || 0) - 1);
    if (!item.armadas) delete item.armadas;
    if (!item.armadas && !(+item.q > 0)) ficha.itens.splice(indice, 1);
  });
}
/* a mira no mapa; a ação e o item só são gastos quando a pessoa confirma o lugar (area.paga, aoeok em mod/mesa/901) */
function miraExplosivo(indice, forma, explosivo, conta) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu || !$('#mapa')) return explodeSemMapa(indice, forma, explosivo, conta);
  const ficha = fichaAberta();
  const nome = ficha.itens[indice].n;
  const { cond, ef } = salvaguardaDoExplosivo(explosivo, conta, nome, eu);
  const arremesso = explosivo.familia === 'granada' ? alcanceDoArremesso(ficha) : 0;
  const custo = precisaArmar(explosivo.familia) ? '' : explosivo.familia === 'granada' ? 'ac' : 'atk';
  comecaArea({
    ...forma.area,
    ...(precisaArmar(explosivo.familia) && forma.area.f === 'cone' ? { livre: 1 } : {}),
    lab: forma.area.lab + (arremesso ? ' · até ' + metrosPorExtenso(arremesso) : ''),
    nome,
    src: eu.id,
    sv: explosivo.at,
    cd: conta.cd,
    dano: conta.dano,
    cond,
    ef,
    inst: !explosivo.fica,
    ...(explosivo.fica ? { z: { ...zonaDoExplosivo(explosivo, conta, nome, eu), semSv: 1 } } : {}),
    canto: /contornam cantos/.test((TALENTOS_E_ITENS.I[ficha.itens[indice].k] || {}).r),
    naSalvaguarda: ids => maestriaNaSalvaguarda(explosivo.familia, conta.mestre, eu, ids),
    paga(area, continua) {
      if (arremesso && metrosEntre(eu, { ...area.a, tam: 1 }) > arremesso + 0.1)
        return avisaNaMesa('🎯 Longe demais: você arremessa a até ' + metrosPorExtenso(arremesso) + '.');
      const vai = gasto => {
        if (gasto) gastaAcao(gasto, eu);
        pagaExplosivo(indice, forma, explosivo);
        if (explosivo.extra) avisaNaMesa('💀 ' + esc(nome) + ': ' + esc(explosivo.extra));
        continua();
      };
      if (custo) pedeAcao(custo, vai, { src: eu });
      else vai(null);
    }
  });
}
/* 9 m + 1,5 m por ponto do modificador de FOR; com o lança-granadas, o alcance da arma */
function alcanceDoArremesso(ficha) {
  const lancador = (ficha.armas || []).find(arma => arma.ativa !== false && arma.swk === 'grenade_launcher');
  if (lancador) return 108;
  return Math.max(1.5, 9 + 1.5 * calcula(ficha).m.for);
}

/* ---- com o ataque: munição especial, míssil e veneno ---- */
/* o dado e o tipo que a munição dá à arma: lançadores não têm dado próprio, e algumas células trocam o tipo de dano */
function municaoNaArma(arma, item) {
  const doCatalogo = swArmaDoCatalogo(arma);
  const texto = String((TALENTOS_E_ITENS.I[item.k] || {}).r || '').split(/salvaguarda/i)[0];
  if (!doCatalogo || !/^sw5e_/.test(item.k || '')) return;
  if (!doCatalogo.dado) {
    const dado = (/\d+d\d+/.exec(texto) || [''])[0];
    arma.dado = dado;
    arma.tipo = dado ? 'cinético' : '';
    return;
  }
  const novoTipo = /passam? a causar dano (?:de )?([a-zà-ú]+)/.exec(texto);
  arma.tipo = novoTipo ? novoTipo[1] : doCatalogo.tipo;
}
/* o que o ataque com esta arma leva: { salvas: [pedidos para quem for acertado], explode: { no alvo, acertando ou não }, veneno } */
function explosivosDoAtaque(ficha, arma, contas) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return {};
  const municao = itemDeMunicao(ficha, arma);
  const explosivo = municao && lerExplosivo(municao.k);
  const leva = {};
  if (explosivo && explosivo.familia === 'acerto' && !explosivo.fica)
    leva.salvas = [salvaguardaDoExplosivo(explosivo, contaDoExplosivo(ficha, contas, explosivo), municao.n, eu)];
  if (explosivo && (['missil', 'flecha'].includes(explosivo.familia) || (explosivo.familia === 'acerto' && explosivo.fica)))
    leva.explode = {
      explosivo,
      conta: contaDoExplosivo(ficha, contas, explosivo, !!municao.baixa),
      nome: municao.n,
      soNoAcerto: explosivo.familia === 'acerto'
    };
  if (arma.veneno && +arma.veneno.resta > 0) leva.veneno = { ...arma.veneno, ficha: ficha.id, arma: ficha.armas.indexOf(arma) };
  return Object.keys(leva).length ? { swMunicao: leva } : {};
}
/* depois do ataque (092-rolar-d20): a explosão no primeiro alvo, mesmo se o tiro errou */
function municaoExplode({ explode }, src, alvos, acertos) {
  const alvo = alvos[0];
  if (!explode || !alvo || (explode.soNoAcerto && !acertos.length)) return;
  const { explosivo, conta, nome } = explode;
  const raio = explosivo.areas.length ? explosivo.areas[0].area.m : 0.75;
  const passo = (raio / (+gradeDoMapa().m || 1.5)) * tamanhoDaCelula();
  const area = { f: 'circ', m: raio, L: passo, nome, a: { x: alvo.x, y: alvo.y }, b: { x: alvo.x + passo, y: alvo.y }, inst: !explosivo.fica };
  if (explosivo.fica) {
    criaZonaDaMagia({ ...area, z: zonaDoExplosivo(explosivo, conta, nome, src) }, []);
    return avisaNaMesa('🔥 ' + esc(nome) + ': o chão pega fogo por 1 minuto.');
  }
  criaZonaDaMagia(area, []);
  const atingidos = [...MAPA.toks.values()].filter(t => !semVida(t) && andarDe(t) === andarDe(alvo) && metrosEntre(alvo, t) <= raio + 0.1).map(t => t.id);
  pedeSalvaguarda({
    ...salvaguardaDoExplosivo(explosivo, conta, nome, src),
    alvos: atingidos,
    org: { x: alvo.x, y: alvo.y },
    ...maestriaNaSalvaguarda(explosivo.familia, conta.mestre, src, atingidos)
  });
}
/* depois do acerto: salvaguardas da munição e do veneno, que gasta uma dose */
function municaoAcerta({ salvas = [], veneno }, src, atingidos) {
  if (!atingidos.length) return;
  salvas.forEach(pedido => pedeSalvaguarda({ ...pedido, alvos: atingidos }));
  if (!veneno) return;
  pedeSalvaguarda({
    alvos: atingidos,
    at: 'con',
    cd: veneno.cd,
    nome: veneno.n,
    dano: { expr: veneno.expr, tipo: veneno.tipo, metade: true },
    src: src.id,
    ...maestriaNaSalvaguarda('veneno', veneno.mestre, src, atingidos)
  });
  const ficha = fichas[veneno.ficha];
  const arma = ficha && ficha.armas[veneno.arma];
  if (!arma || !arma.veneno) return;
  arma.veneno.resta = +arma.veneno.resta - 1;
  if (arma.veneno.resta <= 0) delete arma.veneno;
  salvaFicha(ficha);
  if (view === 'ficha' || FICHA_RAPIDA.ab) desenhaFicha();
}
/* o veneno seca quando o combate acaba (fimDeCombateNaFicha) */
function venenoSeca(ficha) {
  const comVeneno = (ficha.armas || []).filter(arma => arma.veneno);
  comVeneno.forEach(arma => delete arma.veneno);
  return comVeneno.length > 0;
}

Object.assign(act, {
  explosivo: botao => abreExplosivo(+botao.dataset.v),
  explosivobaixa(botao) {
    mudaFicha(ficha => {
      const item = ficha.itens[+botao.dataset.v];
      item.baixa = item.baixa ? 0 : 1;
    });
  },
  explosivovai(botao) {
    const { v, t, b, arma } = botao.dataset;
    const ficha = fichaAberta();
    const indice = +v;
    const explosivo = lerExplosivo((ficha.itens[indice] || {}).k);
    fechaJanela();
    if (!explosivo) return;
    if (arma) return armaExplosivo(indice, explosivo.familia);
    const conta = contaDoExplosivo(ficha, calcula(ficha), explosivo, !!b);
    if (explosivo.familia === 'veneno') return passaVeneno(indice, +t, conta);
    miraExplosivo(indice, explosivo.areas[+t], explosivo, conta);
  }
});
/* o mesmo, pela aba Combate (botão em 40-ficha/223) */
PASSOS_DOS_LIVROS.explosivos = {
  eco: '',
  escolhas: ({ ficha }) =>
    ficha.itens.map((item, i) => [String(i), item.n + ' ×' + ((+item.q || 0) + (+item.armadas || 0)), item]).filter(([, , item]) => explosivoPronto(item)),
  faz: ({ escolha }) => (escolha ? abreExplosivo(+escolha) : mostraAviso('Nenhum explosivo, veneno ou cartucho projetor no inventário.'))
};
