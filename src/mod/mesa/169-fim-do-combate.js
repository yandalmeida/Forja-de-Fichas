/* ================= FIM DO COMBATE =================
   Embaixo do resumo (resumoHTML, 130), o mestre escolhe o que entregar: XP, tesouro e a limpeza do mapa. Tudo é opcional: cada parte tem a sua caixinha,
   e "Fechar" não entrega nada. XP e tesouro têm destinatários próprios, e cada item pode ir para uma pessoa só.
   A entrega usa o que a mesa já tinha: XP no tema da sessão (gravaRegras) e tesouro como saque (110). Cyberpunk segue só com o resumo.
   O tesouro sorteado é uma sugestão do site, com contas próprias a partir do nível de desafio; não vem de tabela de livro. */
const FIM_DO_COMBATE = { cid: '' };
const jogadoresComFicha = () => membrosDaMesa.filter(m => m.user_id !== SESSAO.mestre && m.ficha_id);
const nomeDoJogador = m => (m.ficha && m.ficha.nome) || (m.card && m.card.nome) || m.nick || 'Jogador';
const inimigosCaidos = () => [...MAPA.toks.values()].filter(t => !t.membro && +(t.dados || {}).max > 0 && +t.dados.hp <= 0 && ladoDe(t) !== 'ali');
/* não sobrou inimigo de pé: no celular, "Encerrar combate" deixa de ficar atrás de "Mais" (iniciativaHTML, 040) */
function inimigosCairam() {
  const inimigos = [...MAPA.toks.values()].filter(t => !t.membro && ladoDe(t) !== 'ali' && ladoDe(t) !== 'neu' && entradaDoToken(t));
  return inimigos.length > 0 && inimigos.every(semVida);
}
/* uma vez por combate: as escolhas ficam enquanto a janela abre e fecha */
function preparaFimDoCombate(resumo) {
  const { cid } = resumoDoCombate;
  if (FIM_DO_COMBATE.cid === cid) return;
  const todos = jogadoresComFicha().map(m => m.user_id);
  Object.assign(FIM_DO_COMBATE, {
    cid,
    darXp: (regrasDaMesa() || {}).prog === 'xp' && resumo.xp > 0,
    xp: resumo.xp || '',
    dividir: true,
    quemXp: new Set(todos),
    darTesouro: false,
    ouro: '',
    itens: [],
    quemTesouro: new Set(todos),
    limpar: true
  });
}

/* ---- tesouro sugerido ---- */
/* bicho, planta e gosma não andam com bolsa */
const TEM_BOLSA = /^(Humanoide|Gigante|Drag|Corruptor|Celestial|Fada|Morto|Monstruosidade|Aberra)/i;
const multiplicadorDoOuro = nd => (nd < 5 ? 1 : nd < 11 ? 3 : nd < 17 ? 8 : 20);
function ouroDaCriatura({ nd, tp }) {
  if (!TEM_BOLSA.test(tp || '')) return 0;
  const desafio = desafioEmNumero(nd);
  return desafio < 1 ? rolaExpressao('1d6').total : rolaExpressao('2d6').total * Math.round(desafio * multiplicadorDoOuro(desafio));
}
const raridadesPeloDesafio = nd =>
  nd < 5 ? ['comum', 'incomum'] : nd < 11 ? ['incomum', 'raro'] : nd < 17 ? ['raro', 'muito raro'] : ['muito raro', 'lendário'];
/* derrotados = [{ nd, tp, chefe }] → { ouro, itens: [{ n, q }] }. Chefe sempre deixa um item mágico */
function sorteiaTesouro(derrotados) {
  const ouro = derrotados.reduce((soma, criatura) => soma + ouroDaCriatura(criatura), 0);
  const maior = Math.max(0, ...derrotados.map(({ nd }) => desafioEmNumero(nd)));
  const itens = [];
  const cura = TALENTOS_E_ITENS.I.p_cura;
  if (cura && !saqueEhSw5e() && ouro && sorteiaFace(2) === 1) itens.push({ n: cura.n, q: sorteiaFace(2) });
  if (derrotados.some(({ chefe }) => chefe) || sorteiaFace(100) <= Math.min(75, 10 + maior * 5)) {
    const raridades = raridadesPeloDesafio(maior);
    const raridade = raridades[sorteiaFace(4) === 1 ? 1 : 0];
    const servem = saqueItensDoSistema().filter(([, item]) => String(item.rar || '').toLowerCase() === raridade && (saqueEhSw5e() || seloDe(item.pk) === 'of'));
    if (servem.length) itens.push({ n: escolheUm(servem)[1].n, q: 1 });
  }
  return { ouro, itens };
}

/* ---- a janela ---- */
const caixinhaDoFim = (chave, titulo, extra = '') =>
  `<label class="row" style="gap:8px;flex-wrap:nowrap;cursor:pointer;margin:0;font-size:15px"><input type="checkbox" data-fim="${chave}"${FIM_DO_COMBATE[chave] ? ' checked' : ''}` +
  ` style="width:20px;min-height:20px;flex:none"> <b>${titulo}</b>${extra}</label>`;
const quemRecebeHTML = chave =>
  `<div class="chips" role="group" aria-label="Quem recebe">` +
  jogadoresComFicha()
    .map(m => {
      const vai = FIM_DO_COMBATE[chave].has(m.user_id);
      return `<button class="chip${vai ? ' on' : ''}" data-a="fimquem" data-k="${chave}" data-v="${esc(m.user_id)}" aria-pressed="${vai}">${esc(nomeDoJogador(m))}</button>`;
    })
    .join('') +
  `</div>`;
const avisoDoXp = () => {
  const { xp, dividir, quemXp } = FIM_DO_COMBATE;
  const cada = dividir && quemXp.size ? Math.trunc(+xp / quemXp.size) : +xp || 0;
  const porMarcos = (regrasDaMesa() || {}).prog !== 'xp';
  return (
    (quemXp.size ? `Cada um recebe ${comMilhar(cada)} XP.` : 'Escolha quem recebe.') +
    (porMarcos ? ' Sua mesa sobe de nível por marcos: o XP fica guardado, mas não muda o nível.' : '')
  );
};
const xpDoFimHTML = () =>
  `<div style="display:grid;gap:8px;margin-top:8px"><div class="mini" style="align-items:end"><div><label for="fim-xp">XP</label>` +
  `<input id="fim-xp" data-fim="xp" type="number" min="0" inputmode="numeric" value="${esc(FIM_DO_COMBATE.xp)}"></div>` +
  `<label class="row" style="gap:8px;flex-wrap:nowrap;min-height:44px;cursor:pointer;margin:0"><input type="checkbox" data-fim="dividir"${FIM_DO_COMBATE.dividir ? ' checked' : ''}` +
  ` style="width:20px;min-height:20px;flex:none"> Dividir entre eles</label></div>` +
  quemRecebeHTML('quemXp') +
  `<p class="mute" id="fimXpCada" style="font-size:13px;margin:0">${avisoDoXp()}</p></div>`;
function itemDoFimHTML(item, i) {
  const destinos = [
    ['', 'Quem pegar primeiro'],
    ...jogadoresComFicha()
      .filter(m => FIM_DO_COMBATE.quemTesouro.has(m.user_id))
      .map(m => [m.user_id, nomeDoJogador(m)])
  ];
  return (
    `<div class="row" style="gap:6px;align-items:center">` +
    `<input data-fimi="${i}.n" list="fim-itens" value="${esc(item.n)}" placeholder="Item" aria-label="Item" style="flex:2 1 170px;width:auto;min-width:0">` +
    `<input data-fimi="${i}.q" type="number" min="1" value="${esc(item.q)}" aria-label="Quantidade" style="flex:0 0 64px;width:64px">` +
    `<select data-fimi="${i}.para" aria-label="Para quem" style="flex:1 1 130px;width:auto;min-width:0">${destinos
      .map(([valor, nome]) => `<option value="${esc(valor)}"${(item.para || '') === valor ? ' selected' : ''}>${esc(nome)}</option>`)
      .join('')}</select>` +
    `<button class="x" data-a="fimitem" data-v="${i}" aria-label="Tirar item">×</button></div>`
  );
}
const tesouroDoFimHTML = () =>
  `<div style="display:grid;gap:8px;margin-top:8px"><div class="mini" style="align-items:end"><div><label for="fim-ouro">${saqueEhSw5e() ? 'Créditos' : 'Peças de ouro'}</label>` +
  `<input id="fim-ouro" data-fim="ouro" type="number" min="0" inputmode="numeric" value="${esc(FIM_DO_COMBATE.ouro)}" placeholder="0"></div>` +
  `<button class="btn" data-a="fimsorteia">🎲 Sortear tesouro</button></div>` +
  quemRecebeHTML('quemTesouro') +
  FIM_DO_COMBATE.itens.map(itemDoFimHTML).join('') +
  `<div><button class="btn sm" data-a="fimitem">+ Item</button></div>` +
  `<p class="mute" style="font-size:13px;margin:0">O ouro é dividido entre os escolhidos. Cada um recebe um aviso e guarda na ficha. O sorteio é uma sugestão do site.</p>` +
  `<datalist id="fim-itens">${saqueItensDoSistema()
    .slice(0, 1500)
    .map(([, item]) => `<option value="${esc(item.n)}">`)
    .join('')}</datalist></div>`;
function partesDoFimHTML() {
  const { darXp, darTesouro } = FIM_DO_COMBATE;
  const entregue = resumoDoCombate.ent || {};
  const ja = feito => (feito ? ' <span class="mute" style="font-size:13px">✅ já entregue</span>' : '');
  const caidos = inimigosCaidos();
  const cartao = conteudo => `<div class="card" style="padding:12px;margin:0">${conteudo}</div>`;
  const semJogador = '<p class="mute" style="font-size:13px;margin:8px 0 0">Nenhum jogador escolheu personagem nesta mesa.</p>';
  const temJogador = jogadoresComFicha().length > 0;
  return (
    cartao(caixinhaDoFim('darXp', '⭐ Dar XP', ja(entregue.xp)) + (darXp ? (temJogador ? xpDoFimHTML() : semJogador) : '')) +
    cartao(caixinhaDoFim('darTesouro', '🎁 Dar tesouro', ja(entregue.tesouro)) + (darTesouro ? (temJogador ? tesouroDoFimHTML() : semJogador) : '')) +
    (caidos.length
      ? cartao(
          caixinhaDoFim('limpar', `Tirar do mapa os inimigos caídos (${caidos.length})`) +
            `<p class="mute" style="font-size:13px;margin:4px 0 0 28px">${esc(caidos.map(t => infoDoToken(t).nome).join(', '))}</p>`
        )
      : '') +
    `<p id="fimErro" role="status" style="color:var(--acc);margin:0;font-size:14px"></p>`
  );
}
/* chamada por resumoHTML (130) no lugar da antiga linha de XP */
function fimDoCombateHTML(resumo) {
  preparaFimDoCombate(resumo);
  return (
    `<h4 style="margin:16px 0 4px">O que entregar?</h4><p class="mute" style="font-size:13px;margin:0 0 8px">` +
    (resumo.xp ? `Os inimigos derrotados valem <b>${resumo.xp.toLocaleString('pt-BR')} XP</b>. ` : '') +
    `Tudo aqui é opcional, e só você vê.</p><div id="fimPartes" style="display:grid;gap:8px">${partesDoFimHTML()}</div>`
  );
}
const redesenhaFim = () => {
  const partes = $('#fimPartes');
  if (partes) partes.innerHTML = partesDoFimHTML();
};

/* ---- a entrega ---- */
async function entregaXp() {
  const { xp, dividir, quemXp } = FIM_DO_COMBATE;
  const quem = jogadoresComFicha().filter(m => quemXp.has(m.user_id));
  const cada = Math.trunc(dividir ? +xp / quem.length : +xp);
  const tabela = { ...((SESSAO.tema || {}).xp || {}) };
  quem.forEach(m => (tabela[m.user_id] = xpDe(m.user_id) + cada));
  if (!(await gravaRegras({ xp: tabela }))) return false;
  publicaNaMesa({ label: '⭐ Experiência', total: '+' + comMilhar(cada) + ' XP', det: 'Para ' + quem.map(nomeDoJogador).join(', ') + '.' });
  return true;
}
/* um saque por pessoa com o ouro e os itens dela; o item de "quem pegar primeiro" vai sozinho e só os escolhidos o veem (so) */
function saquesDoFim() {
  const quem = jogadoresComFicha().filter(m => FIM_DO_COMBATE.quemTesouro.has(m.user_id));
  const itens = FIM_DO_COMBATE.itens
    .filter(item => item.n.trim())
    .map(item => {
      const n = item.n.trim().slice(0, 80);
      const [k = ''] = saqueItensDoSistema().find(([, doCatalogo]) => doCatalogo.n.toLowerCase() === n.toLowerCase()) || [];
      const para = quem.length === 1 ? quem[0].user_id : quem.some(m => m.user_id === item.para) ? item.para : '';
      return { para, item: { n, q: Math.max(1, Math.min(999, +item.q || 1)), k } };
    });
  const partes = divideMoedas(Math.max(0, Math.trunc(+FIM_DO_COMBATE.ouro || 0)), quem.length || 1);
  const ts = Date.now();
  const saque = dados => ({ id: 'sq' + uid(), tipo: 'saque', dados: { nome: 'Tesouro do combate', po: 0, ts, ...dados } });
  const deCada = quem
    .map((m, i) => ({ para: m.user_id, po: partes[i], itens: itens.filter(x => x.para === m.user_id).map(x => x.item) }))
    .filter(({ po, itens: dele }) => po > 0 || dele.length);
  const livres = itens.filter(x => !x.para);
  return [...deCada.map(saque), ...livres.map(({ item }, i) => saque({ para: 'todos', so: quem.map(m => m.user_id), itens: [item], ts: ts - i - 1 }))];
}
function faltaNoFim() {
  const { darXp, xp, quemXp, darTesouro, quemTesouro, ouro, itens } = FIM_DO_COMBATE;
  if (darXp && !(+xp > 0)) return 'Diga quanto XP dar, ou desmarque.';
  if (darXp && !quemXp.size) return 'Escolha quem recebe o XP.';
  if (darTesouro && !quemTesouro.size) return 'Escolha quem recebe o tesouro.';
  if (darTesouro && !(+ouro > 0) && !itens.some(item => item.n.trim())) return 'O tesouro está vazio. Sorteie, escreva um item, ou desmarque.';
  return '';
}
document.addEventListener('change', evento => {
  const { fim, fimi } = evento.target.dataset || {};
  if (fim) {
    FIM_DO_COMBATE[fim] = evento.target.type === 'checkbox' ? evento.target.checked : evento.target.value;
    // só as chaves redesenham: refazer a janela ao sair de um número comeria o toque no botão seguinte
    if (fim === 'darXp' || fim === 'darTesouro') redesenhaFim();
    else if ($('#fimXpCada')) $('#fimXpCada').textContent = avisoDoXp();
  }
  if (fimi) {
    const [i, chave] = fimi.split('.');
    if (FIM_DO_COMBATE.itens[+i]) FIM_DO_COMBATE.itens[+i][chave] = evento.target.value;
  }
});
Object.assign(act, {
  fimquem(botao) {
    const quem = FIM_DO_COMBATE[botao.dataset.k];
    const { v } = botao.dataset;
    if (!quem.delete(v)) quem.add(v);
    redesenhaFim();
    const mesmo = $(`#fimPartes [data-a=fimquem][data-k="${botao.dataset.k}"][data-v="${CSS.escape(v)}"]`);
    if (mesmo) mesmo.focus({ preventScroll: true });
  },
  fimsorteia() {
    Object.assign(FIM_DO_COMBATE, sorteiaTesouro(derrotadosDoResumo()));
    redesenhaFim();
    if (!FIM_DO_COMBATE.ouro && !FIM_DO_COMBATE.itens.length)
      $('#fimErro').textContent = 'Desta vez eles não carregavam nada. Sorteie de novo ou escreva o tesouro.';
  },
  fimitem(botao) {
    if (botao.dataset.v == null) FIM_DO_COMBATE.itens.push({ n: '', q: 1 });
    else FIM_DO_COMBATE.itens.splice(+botao.dataset.v, 1);
    redesenhaFim();
  },
  async fimconclui(botao) {
    const falta = faltaNoFim();
    if (falta) return ($('#fimErro').textContent = falta);
    const { darXp, darTesouro, limpar } = FIM_DO_COMBATE;
    const temJogador = jogadoresComFicha().length > 0;
    botao.disabled = true;
    const feito = [];
    const entregue = (resumoDoCombate.ent = { ...resumoDoCombate.ent });
    // o que já foi entregue é desmarcado na hora: se a parte seguinte falhar, tentar de novo não entrega duas vezes
    if (darXp && temJogador) {
      if (!(await entregaXp())) return (botao.disabled = false);
      Object.assign(FIM_DO_COMBATE, { darXp: false });
      entregue.xp = 1;
      feito.push('XP entregue');
    }
    if (darTesouro && temJogador) {
      if (!(await gravaVariosObjetos(saquesDoFim()))) {
        gravaResumo();
        redesenhaFim();
        return (botao.disabled = false);
      }
      Object.assign(FIM_DO_COMBATE, { darTesouro: false, ouro: '', itens: [] });
      entregue.tesouro = 1;
      feito.push('tesouro enviado');
    }
    gravaResumo();
    const caidos = limpar ? inimigosCaidos().map(t => t.id) : [];
    fechaJanela();
    if (caidos.length) await tokenApagar(caidos);
    if (caidos.length) feito.push(caidos.length + (caidos.length > 1 ? ' caídos fora do mapa' : ' caído fora do mapa'));
    if (feito.length) mostraRolagem({ label: 'Fim do combate', total: '🏁', det: feito.join(' · ') + '.', mudo: true });
  }
});
