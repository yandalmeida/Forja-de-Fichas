/* ---------- Pergaminhos de magia, Bastão da Absorção, Espada Vorpal e Broche Escudo ----------
   Ler um pergaminho: a magia precisa estar na lista de uma classe sua; de círculo maior do que você conjura, teste de conjuração
   contra CD 10 + círculo, e falhar gasta o pergaminho. CD e ataque são os do pergaminho, não os seus. */

/* [CD, ataque] de cada círculo do pergaminho */
const FORCA_DO_PERGAMINHO = [
  [13, 5],
  [13, 5],
  [13, 5],
  [15, 7],
  [15, 7],
  [17, 9],
  [17, 9],
  [18, 10],
  [18, 10],
  [19, 11]
];
const naListaDaFicha = (ficha, doLivro) => ficha.classes.some(classe => (doLivro.cl || []).includes(classe.c));
/* Ladrão de nível alto: usa itens mágicos sem ligar para a classe (13º nas duas edições) */
const usaItemDeOutraClasse = ficha => temSubclasse(ficha, 'ladino', 'ladrao', 13, 13);
const maiorCirculo = contas => {
  const espacos = contas.slots.reduce((maior, quantos, i) => (quantos > 0 ? i + 1 : maior), 0);
  return Math.max(espacos, contas.pact ? contas.pact.lv : 0);
};

function escolheMagiaDoPergaminho(indice) {
  const ficha = fichaAberta();
  const item = ficha && ficha.itens[indice];
  const circulos = circulosDoPergaminho(item);
  if (!circulos) return;
  const magias = MAGIAS_DND.lista.filter(m => pacoteLiberado(ficha, m, 1) && circulos.includes(m.nv)).sort((a, b) => a.nv - b.nv || a.n.localeCompare(b.n));
  const grupo = (titulo, lista) =>
    lista.length
      ? `<optgroup label="${titulo}">${lista.map(m => `<option value="${esc(m.n)}">${esc(m.n)} (${m.nv ? m.nv + 'º' : 'truque'})</option>`).join('')}</optgroup>`
      : '';
  const suas = magias.filter(m => naListaDaFicha(ficha, m));
  abreJanela(
    `<h3>📜 ${esc(item.n)}</h3><label for="per-m">Qual magia está escrita?</label>` +
      `<select id="per-m">${grupo('Da sua lista', suas)}${grupo(
        'De outras classes',
        magias.filter(m => !suas.includes(m))
      )}</select>` +
      `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="perguarda" data-v="${indice}">Guardar</button></div>`
  );
}
/* escreve a magia num pergaminho da pilha; os outros continuam em branco */
function guardaMagiaNoPergaminho(indice, nome) {
  fechaJanela();
  mudaFicha(ficha => {
    const item = ficha.itens[indice];
    if (+item.q > 1) {
      item.q = +item.q - 1;
      ficha.itens.splice(indice + 1, 0, { ...clone(item), q: 1, magia: nome });
    } else item.magia = nome;
  });
}

function lePergaminho(indice, tipoEscolhido) {
  const ficha = fichaAberta();
  const item = ficha && ficha.itens[indice];
  const doLivro = item && item.magia && magiaDoCatalogo(ficha, item.magia);
  if (!doLivro) return;
  if (!naListaDaFicha(ficha, doLivro) && !usaItemDeOutraClasse(ficha))
    return mostraAviso(doLivro.n + ' não está na lista de nenhuma classe sua: o pergaminho é ilegível para você.');
  const tipos = !tipoEscolhido && tipoPergunta(doLivro);
  if (tipos) return abreJanela(tiposDoPergaminhoHTML(doLivro, indice, tipos));
  fechaJanela();
  const tempo = /b[ôo]nus/i.test(doLivro.t) ? 'bo' : /rea[çc]/i.test(doLivro.t) ? 're' : 'ac';
  pedeAcao(SESSAO && economiaLigada(tokenDaFichaAberta()) ? tempo : null, gasto => conjuraDoPergaminho(indice, doLivro, tipoEscolhido, gasto));
}
const tiposDoPergaminhoHTML = (doLivro, indice, tipos) =>
  `<h3>📜 ${esc(doLivro.n)}</h3><p>O que escolher?</p><div class="chips">` +
  tipos.map(t => `<button class="chip" data-a="perler" data-v="${indice}" data-t="${esc(t)}">${esc(t)}</button>`).join('') +
  '</div>';
function conjuraDoPergaminho(indice, doLivro, tipoEscolhido, gasto) {
  const ficha = fichaAberta();
  const contas = calcula(ficha);
  const item = ficha.itens[indice];
  if (!item || item.magia !== doLivro.n) return;
  if (+item.q > 1) item.q = +item.q - 1;
  else ficha.itens.splice(indice, 1);
  if (doLivro.nv > maiorCirculo(contas) && !decifraPergaminho(ficha, contas, doLivro)) return salvaEDesenha(ficha);
  limpaMagiasDePergaminho(ficha);
  const [cd, atk] = FORCA_DO_PERGAMINHO[doLivro.nv];
  ficha.magias.push({ nome: doLivro.n, nv: doLivro.nv, dano: '', prep: true, cls: classeQueConjura(ficha, contas), tag: 'Pergaminho', def: { cd, atk } });
  const i = ficha.magias.length - 1;
  COMBATE.mag = gasto ? { i, g: gasto } : null;
  COMBATE.tpE = tipoEscolhido ? { i, t: tipoEscolhido, ok: 1 } : null;
  conjuraMagia(i, 'free', doLivro.nv);
}
/* círculo acima do que você conjura: d20 + modificador de conjuração contra CD 10 + círculo */
function decifraPergaminho(ficha, contas, doLivro) {
  const { md } = contaDaMagia(ficha, contas, { cls: classeQueConjura(ficha, contas) });
  const d20 = sorteiaFace(20);
  const cd = 10 + doLivro.nv;
  const passou = d20 + md >= cd;
  const fim = passou ? 'você decifra a magia.' : 'a magia some do pergaminho sem efeito.';
  mostraRolagem({ label: '📜 ' + doLivro.n, total: d20 + md, det: `d20[${d20}] ${comSinal(md)} contra CD ${cd}: ${fim}`, nat: d20 });
  return passou;
}
/* a magia lida fica na lista só para "Usar de novo" e os raios que faltam; some na próxima leitura e no descanso longo */
function limpaMagiasDePergaminho(ficha) {
  ficha.magias = (ficha.magias || []).filter(m => m.tag !== 'Pergaminho');
}
function salvaEDesenha(ficha) {
  salvaFicha(ficha);
  desenhaFicha();
}

/* ---- Bastão da Absorção: guarda até 50 círculos ao todo; cada um guardado devolve espaço de até 5º ---- */
const TETO_DO_BASTAO = 50;
function absorveMagia(indice, circulo) {
  const item = fichaAberta().itens[indice];
  const cabe = TETO_DO_BASTAO - (+item.absorveu || 0);
  if (!circulo) {
    const botoes = [1, 2, 3, 4, 5, 6, 7, 8, 9]
      .filter(n => n <= cabe)
      .map(n => `<button class="btn sm" data-a="absorve" data-v="${indice}" data-n="${n}">${n}º</button>`);
    if (!botoes.length) return mostraAviso('O bastão já absorveu 50 círculos e não absorve mais.');
    return abreJanela(
      `<h3>Bastão da Absorção</h3><p>Reação: a magia mirava só você. De que círculo ela era?</p><div class="row" style="flex-wrap:wrap;gap:6px">${botoes.join('')}</div>`
    );
  }
  fechaJanela();
  pedeAcao('re', gasto => {
    if (gasto) gastaAcao(gasto, tokenDaFichaAberta());
    mudaFicha(ficha => {
      const bastao = ficha.itens[indice];
      bastao.guarda = (+bastao.guarda || 0) + circulo;
      bastao.absorveu = (+bastao.absorveu || 0) + circulo;
    });
    if (SESSAO) avisaNaMesa('🌀 Bastão da Absorção: a magia de ' + circulo + 'º círculo é absorvida e não tem efeito.');
  });
}
function usaEnergiaDoBastao(indice, circulo) {
  const ficha = fichaAberta();
  const guardado = +ficha.itens[indice].guarda || 0;
  const gastos = [1, 2, 3, 4, 5].filter(n => n <= guardado && +ficha.slots[n] > 0);
  if (!circulo) {
    if (!gastos.length) return mostraAviso('Nenhum espaço gasto de até 5º círculo que a energia guardada pague.');
    const botoes = gastos.map(n => `<button class="btn sm" data-a="absorveusa" data-v="${indice}" data-n="${n}">Espaço de ${n}º</button>`);
    return abreJanela(
      `<h3>Bastão da Absorção</h3><p>Energia guardada: ${guardado}. Qual espaço recuperar?</p><div class="row" style="flex-wrap:wrap;gap:6px">${botoes.join('')}</div>`
    );
  }
  if (!gastos.includes(circulo)) return;
  fechaJanela();
  mudaFicha(f => {
    f.itens[indice].guarda = guardado - circulo;
    f.slots[circulo] = Math.max(0, +f.slots[circulo] - 1);
  });
}

/* Espada Vorpal: 20 natural corta a cabeça; quem não pode perdê-la sofre 6d8 a mais. Chamada por ataqueNosAlvos (10-nucleo/092) */
function vorpalDecapita(acertos) {
  const { total } = rolaExpressao('6d8');
  const quem = acertos.map(id => esc(nomeVisto(MAPA.toks.get(id)))).join(', ');
  avisaNaMesa(
    '⚔️ Espada Vorpal: 20 natural corta uma cabeça de ' + quem + '. Se a criatura não tem cabeça, não precisa dela ou é grande demais: +' + total + ' cortante.'
  );
}
/* Broche Escudo: imune a Mísseis Mágicos (rolaDanoDaMagia, mod/ficha/161) */
function semQuemIgnoraMisseis(alvos) {
  const imune = id => {
    const { f } = infoDoToken(MAPA.toks.get(id));
    return !!f && itemVestido(f, 'broche_escudo');
  };
  const imunes = alvos.filter(imune);
  if (imunes.length) avisaNaMesa('🛡 Broche Escudo: ' + imunes.map(id => esc(nomeVisto(MAPA.toks.get(id)))).join(', ') + ' não sofre os Mísseis Mágicos.');
  return alvos.filter(id => !imunes.includes(id));
}

Object.assign(act, {
  peresc(botao) {
    escolheMagiaDoPergaminho(+botao.dataset.v);
  },
  perguarda(botao) {
    guardaMagiaNoPergaminho(+botao.dataset.v, $('#per-m').value);
  },
  perler(botao) {
    lePergaminho(+botao.dataset.v, botao.dataset.t);
  },
  absorve(botao) {
    absorveMagia(+botao.dataset.v, +botao.dataset.n);
  },
  absorveusa(botao) {
    usaEnergiaDoBastao(+botao.dataset.v, +botao.dataset.n);
  }
});
