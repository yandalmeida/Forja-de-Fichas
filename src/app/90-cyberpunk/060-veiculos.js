/* ================= VEÍCULOS (Cyberpunk RED) =================
   Ficha: f.cp.veic = [{k, n, pde, max, nt}] (chave de CPR.VEICULOS, nome, pontos de dano estruturais atuais e máximos, notas).
   Mesa: veículo = token com dados.veic (chave), dados.cob = {m:'aco'} (serve de cobertura até ser destruído) e hp/max = PDE.
   Regras (livro, pp. 189-192): veículo não esquiva; tiro mirado num ponto fraco tem −8 e dobra o dano que passa;
   batida = 6d6 no veículo e no que ele acertou, e lesão crítica em todo mundo envolvido; manobra falhada = perde o controle;
   quem tem REF + perícia de condução até 9 gasta a Ação todo turno num teste DV 10 para manter o controle. */

const PERICIA_DO_VEICULO = {terra: 'dirigir', mar: 'pilotar_mar', ar: 'pilotar_ar'};

function veiculoDoCatalogo(chave) {
  return ((window.CPR && CPR.VEICULOS) || []).find(v => v[0] === chave) || null;
}

/* teste de condução: REF + perícia do tipo do veículo + 1d10 contra o DV */
function cpVeicTeste(ficha, item, rotulo, dv) {
  const veiculo = veiculoDoCatalogo(item.k);
  const pericia = PERICIA_DO_VEICULO[veiculo ? veiculo[2] : 'terra'];
  const calculo = cpCalc(ficha);
  const nivel = +ficha.cp.per[pericia] || 0;
  const nomePericia = (cpPerDe(pericia) || [0, 'Condução'])[1];
  cpMostra(rotulo + ' (DV ' + dv + ')', calculo.at.ref + nivel, calculo.mod, [['REF', calculo.at.ref], [nomePericia, nivel]]);
}

function cpVeicItemHTML(ficha, item, indice) {
  const veiculo = veiculoDoCatalogo(item.k);
  const tipo = veiculo ? {terra: 'Terrestre', mar: 'Marítimo', ar: 'Aéreo'}[veiculo[2]] : 'Veículo';
  const pericia = PERICIA_DO_VEICULO[veiculo ? veiculo[2] : 'terra'];
  const base = cpCalc(ficha).at.ref + (+ficha.cp.per[pericia] || 0);
  const dados = veiculo ? `${tipo} · MOV ${veiculo[5]} · ${veiculo[4]} lugares · ${veiculo[6]}` : tipo;
  const manobras = (CPR.MANOBRAS || []).map(([nome, dv]) =>
    `<option value="${dv}|${esc(nome)}">${esc(nome)} (DV ${dv})</option>`).join('');
  const controle = base <= 9
    ? `<p class="cpnota">REF + perícia ${base}: dirigir gasta a Ação todo turno num teste DV 10 para não perder o controle.</p>
       ${cpBtn('cpVeicControle', '🎲 Manter o controle (DV 10)', `data-i="${indice}"`, 'btn sm')}` : '';
  return `<div class="card cpbox cpveic"><div class="row" style="justify-content:space-between;align-items:baseline;gap:8px">
      <h3 style="margin:0">${esc(item.n)}</h3>${cpBtn('cpVeicDel', '✕', `data-i="${indice}" aria-label="Tirar ${esc(item.n)}"`, 'btn sm ghost')}</div>
    <small class="mute">${dados}</small>
    <div class="cpl"><span class="cpn">PDE</span><b class="cpb">${item.pde}</b><span class="mute">/ ${item.max}</span>
      ${cpBtn('cpVeicPde', '−', `data-i="${indice}" data-d="-1" aria-label="Tirar 1 PDE"`, 'btn sm ghost')}
      ${cpBtn('cpVeicPde', '+', `data-i="${indice}" data-d="1" aria-label="Devolver 1 PDE"`, 'btn sm ghost')}
      ${item.pde <= 0 ? '<span class="cpest">Destruído</span>' : ''}</div>
    <div class="row cpveicm"><select data-veicman="${indice}" aria-label="Manobra">${manobras}</select>
      ${cpBtn('cpVeicManobra', '🎲 Manobra', `data-i="${indice}"`, 'btn sm pri')}</div>
    ${controle}<p class="mute" style="margin:0;font-size:12.5px">Falhar numa manobra é perder o controle: o mestre decide para onde o veículo vai.</p></div>`;
}

function cpVeicHTML(ficha) {
  const lista = ficha.cp.veic.map((item, i) => cpVeicItemHTML(ficha, item, i)).join('');
  const opcoes = (CPR.VEICULOS || []).map(v => `<option value="${v[0]}">${esc(v[1])} · ${v[3]} PDE · ${v[7].toLocaleString('pt-BR')} eb</option>`).join('');
  const adicionar = RO ? '' : `<div class="row cpveica"><select id="cpVeicSel" aria-label="Veículo do catálogo"><option value="">Veículo do catálogo…</option>${opcoes}</select>
    ${cpBtn('cpVeicAdd', '+ Veículo', '', 'btn sm')}</div>`;
  return `<h2 class="cph">Veículos</h2>${lista ? `<div class="grid cp2">${lista}</div>` : '<p class="mute">Nenhum veículo.</p>'}${adicionar}`;
}

/* bloco do modal "Novo token" da mesa: os veículos da ficha (com os PDE atuais) e os do catálogo viram tokens com PDE e servem de cobertura */
function cpVeicModalHTML() {
  const ficha = typeof minhaFicha === 'function' ? minhaFicha() : null;
  const daFicha = ficha && ehCpr(ficha) ? ficha.cp.veic.map((item, i) =>
    `<button class="chip on" data-a="cpVeicToken" data-v="${esc(item.k)}" data-f="${i}">${esc(item.n)} <span class="mute">seu · ${item.pde}/${item.max} PDE</span></button>`).join('') : '';
  const chips = daFicha + (SES && SES.souMestre ? (CPR.VEICULOS || []).map(v =>
    `<button class="chip" data-a="cpVeicToken" data-v="${v[0]}">${esc(v[1])} <span class="mute">${v[3]} PDE</span></button>`).join('') : '');
  if (!chips) return '';
  return `<details class="cpcobm"><summary>Veículo (com PDE, serve de cobertura)</summary>
    <div class="row cpcobx">${chips}</div>
    <p class="mute cpcobt">Não esquiva. Mire num ponto fraco (−8) para dobrar o dano. Com 0 PDE fica destruído e deixa de proteger.
    Para dirigir, ponha o seu token ao lado e toque em Entrar no veículo.</p></details>`;
}

/* painel do token selecionado: entrar e sair de veículos usa o vínculo de montaria da mesa (dados.mont no motorista) */
function cpVeicPainel(token, pode) {
  if (MP.v2 === false) return '';
  const veiculo = montDe(token);
  const motorista = cavDe(token);
  if (veiculo) {
    const sair = pode ? `<button class="btn sm" data-a="desmontar" data-v="${esc(token.id)}">Sair do veículo</button>` : '';
    return `<div class="mpmont">Dirigindo <b>${esc(nomeVisto(veiculo))}</b> (MOV ${+veiculo.dados.mov || 20})${sair}
      <button class="btn sm ghost" data-a="montsel" data-v="${esc(veiculo.id)}">Selecionar veículo</button></div>`;
  }
  if (motorista) {
    return `<div class="mpmont">Com <b>${esc(nomeVisto(motorista))}</b> no volante
      <button class="btn sm ghost" data-a="montsel" data-v="${esc(motorista.id)}">Selecionar motorista</button></div>`;
  }
  if (!pode) return '';
  const perto = [...MP.toks.values()].filter(x => (!x.oculto || SES.souMestre) && montPode(token, x));
  return perto.length ? `<div class="mpmont">${perto.map(x =>
    `<button class="btn sm" data-a="montar" data-v="${esc(token.id)}" data-m="${esc(x.id)}">Entrar em ${esc(nomeVisto(x))}</button>`).join('')}
    <small class="mute">Entrar custa uma Ação; sair é só movimento.</small></div>` : '';
}

/* batida: 6d6 no veículo e em cada alvo marcado; todos os envolvidos sofrem uma lesão crítica */
function cpVeicBater(veiculoToken) {
  const alvos = [...MP.alvos].map(id => MP.toks.get(id)).filter(t => t && t.id !== veiculoToken.id);
  if (!alvos.length) {
    sesAvisoTxt('Marque no mapa o que o veículo vai acertar.');
    return;
  }
  const rolagem = cpDanoRolaTx(cpDanoLe('6d6'));
  closeModal();
  [veiculoToken, ...alvos].forEach(t => danoAplica(t.id, rolagem.v, '', 'Batida'));
  const nomes = [veiculoToken, ...alvos].map(t => mpInfo(t).nome).join(', ');
  const detalhe = `<span class="cpconta">${rolagem.tx}</span><br>Batida: ${esc(nomes)} levam ${rolagem.v}. `
    + 'Todo mundo envolvido (dentro do veículo ou atingido) sofre uma lesão crítica. Quem é atropelado pode esquivar antes: DES + Evasão + 1d10 contra DV 13.';
  show({label: 'Batida', total: rolagem.v, det: detalhe, fica: true});
  sesPublica({label: 'Batida · ' + mpInfo(veiculoToken).nome, total: rolagem.v, det: detalhe, mudo: false});
}

Object.assign(act, {
  cpVeicAdd() {
    if (RO) return;
    const ficha = F();
    const veiculo = veiculoDoCatalogo(($('#cpVeicSel') || {}).value || '');
    if (!veiculo) return;
    ficha.cp.veic.push({k: veiculo[0], n: veiculo[1], pde: veiculo[3], max: veiculo[3], nt: ''});
    cpSalva(ficha);
  },
  cpVeicDel(botao) {
    if (RO) return;
    const ficha = F();
    ficha.cp.veic.splice(+botao.dataset.i, 1);
    cpSalva(ficha);
  },
  cpVeicPde(botao) {
    if (RO) return;
    const ficha = F();
    const item = ficha.cp.veic[+botao.dataset.i];
    if (!item) return;
    item.pde = Math.max(0, Math.min(item.max, item.pde + (+botao.dataset.d)));
    cpSalva(ficha);
  },
  cpVeicManobra(botao) {
    const ficha = F();
    const item = ficha.cp.veic[+botao.dataset.i];
    const escolha = ($(`[data-veicman="${botao.dataset.i}"]`) || {}).value || '13|Manobra';
    const [dv, nome] = escolha.split('|');
    if (item) cpVeicTeste(ficha, item, nome, +dv);
  },
  cpVeicControle(botao) {
    const ficha = F();
    const item = ficha.cp.veic[+botao.dataset.i];
    if (item) cpVeicTeste(ficha, item, 'Manter o controle', 10);
  },
  async cpVeicToken(botao) {
    const veiculo = veiculoDoCatalogo(botao.dataset.v);
    if (!veiculo) return;
    /* veículo da ficha: entra com o nome e os PDE de agora */
    const ficha = botao.dataset.f != null ? minhaFicha() : null;
    const item = ficha && ficha.cp.veic[+botao.dataset.f];
    const tamanho = veiculo[0] === 'moto' || veiculo[0] === 'superbike' || veiculo[0] === 'jetski' ? 1 : 2;
    const pde = item ? item.pde : veiculo[3];
    const dados = {veic: veiculo[0], cob: {m: 'aco'}, hp: pde, max: item ? item.max : veiculo[3], ca: 0, mov: veiculo[5]};
    const criou = await mpNovoTok({dono: SBuser.id, nome: item ? item.n : veiculo[1], cor: '#475569', tam: tamanho, dados});
    if (criou) closeModal();
  },
  cpVeicBate() {
    const fonte = cpAtqFonte();
    if (fonte && fonte.dados && fonte.dados.veic) cpVeicBater(fonte);
  },
});
