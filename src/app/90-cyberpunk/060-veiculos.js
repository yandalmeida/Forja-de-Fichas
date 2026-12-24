/* exported cpVeicHTML, cpArmasDoVeiculo, cpVeicGastaMun, cpNomadeHTML */
/* ================= VEÍCULOS (Cyberpunk RED) =================
   Ficha: f.cp.veic = [{k, n, pde, max, nt}] (chave de CPR.VEICULOS, nome, pontos de dano estruturais atuais e máximos, notas).
   Mesa: veículo = token com dados.veic (chave), dados.cob = {m:'aco'} (serve de cobertura até ser destruído) e hp/max = PDE.
   Regras (livro, pp. 189-192): veículo não esquiva; tiro mirado num ponto fraco tem −8 e dobra o dano que passa;
   batida = 6d6 no veículo e no que ele acertou, e lesão crítica em todo mundo envolvido; manobra falhada = perde o controle;
   quem tem REF + perícia de condução até 9 gasta a Ação todo turno num teste DV 10 para manter o controle. */

const PERICIA_DO_VEICULO = { terra: 'dirigir', mar: 'pilotar_mar', ar: 'pilotar_ar' };

function veiculoDoCatalogo(chave) {
  return ((window.CPR && CPR.VEICULOS) || []).find(v => v[0] === chave) || null;
}

/* teste de condução: REF + perícia do tipo do veículo + 1d10 contra o DV */
/* teste de condução contra o DV (o Nômade soma Moto: ver cpBaseConducao) */
function cpVeicTeste(ficha, item, rotulo, dv) {
  const conducao = cpBaseConducao(ficha, item.k);
  return cpTesteContraDV(rotulo, conducao.base, conducao.modificador, conducao.partes, +dv, 'perdeu o controle do veículo');
}

function cpVeicItemHTML(ficha, item, indice) {
  const veiculo = veiculoDoCatalogo(item.k);
  const tipo = veiculo ? { terra: 'Terrestre', mar: 'Marítimo', ar: 'Aéreo' }[veiculo[2]] : 'Veículo';
  const base = cpBaseConducao(ficha, item.k).base;
  const assentos = veiculo ? veiculo[4] + 2 * melhoriasDe(item).filter(u => u === 'assentos').length : 0;
  const pb = melhoriasDe(item).includes('blindado') ? ' · PB 13' : '';
  const dados = veiculo ? `${item.fam ? 'Da família · ' : ''}${tipo} · MOV ${veiculo[5]} · ${assentos} lugares · ${veiculo[6]}${pb}` : tipo;
  const melhorias = melhoriasDe(item).length
    ? `<ul class="cpveicup">${melhoriasDe(item)
        .map(chave => {
          const melhoria = melhoriaDoCatalogo(chave);
          return melhoria ? `<li title="${esc(melhoria[4])}"><b>${esc(melhoria[1])}</b> <small class="mute">${esc(melhoria[4])}</small></li>` : '';
        })
        .join('')}</ul>`
    : '';
  const manobras = (CPR.MANOBRAS || []).map(([nome, dv]) => `<option value="${dv}|${esc(nome)}">${esc(nome)} (DV ${dv})</option>`).join('');
  const controle =
    base <= 9
      ? `<p class="cpnota">Base de condução ${base}: dirigir gasta a Ação todo turno num teste DV 10 para não perder o controle.</p>
       ${cpBtn('cpVeicControle', '🎲 Manter o controle (DV 10)', `data-i="${indice}"`, 'btn sm')}`
      : '';
  return (
    `<div class="card cpbox cpveic"><div class="row" style="justify-content:space-between;align-items:baseline;gap:8px">
      <h3 style="margin:0">${esc(item.n)}</h3>${cpBtn('cpVeicDel', '✕', `data-i="${indice}" aria-label="Tirar ${esc(item.n)}"`, 'btn sm ghost')}</div>
` +
    `    <small class="mute">${dados}</small>${melhorias}
    <div class="cpl"><span class="cpn">PDE</span>` +
    `<b class="cpb">${item.pde}</b><span class="mute">/ ${item.max}</span>
      ${cpBtn('cpVeicPde', '−', `data-i="${indice}" data-d="-1" aria-label="Tirar 1 PDE"`, 'btn sm ghost')}
` +
    `      ${cpBtn('cpVeicPde', '+', `data-i="${indice}" data-d="1" aria-label="Devolver 1 PDE"`, 'btn sm ghost')}
      ${item.pde <= 0 ? '<span class="cpest">Destruído</span>' : ''}</div>
` +
    `    <div class="row cpveicm"><select data-veicman="${indice}" aria-label="Manobra">${manobras}</select>
      ${cpBtn('cpVeicManobra', '🎲 Manobra', `data-i="${indice}"`, 'btn sm pri')}</div>
` +
    `    ${controle}<p class="mute" style="margin:0;font-size:12.5px">Falhar numa manobra é perder o controle: o mestre decide para onde` +
    ` o veículo vai.</p></div>`
  );
}

function cpVeicHTML(ficha) {
  const lista = ficha.cp.veic.map((item, i) => cpVeicItemHTML(ficha, item, i)).join('');
  const opcoes = (CPR.VEICULOS || []).map(v => `<option value="${v[0]}">${esc(v[1])} · ${v[3]} PDE · ${v[7].toLocaleString('pt-BR')} eb</option>`).join('');
  const adicionar = RO
    ? ''
    : `<div class="row cpveica"><select id="cpVeicSel" aria-label="Veículo do catálogo"><option value="">Veículo do catálogo…</option>${opcoes}</select>
` + `    ${cpBtn('cpVeicAdd', '+ Veículo', '', 'btn sm')}</div>`;
  return `<h3>Veículos</h3>${lista ? `<div class="grid cp2">${lista}</div>` : '<p class="mute">Nenhum veículo.</p>'}${adicionar}`;
}

/* ---------- Oficina da Família (habilidade Moto do Nômade) ---------- */
/* ficha antiga (ou ainda não normalizada) pode ter veículo sem a lista de melhorias */
function melhoriasDe(item) {
  return Array.isArray(item && item.up) ? item.up : [];
}
function melhoriaDoCatalogo(chave) {
  return ((window.CPR && CPR.UPGRADES) || []).find(u => u[0] === chave) || null;
}
const VEICULOS_PEQUENOS = ['moto', 'superbike', 'jetski', 'girocoptero'];
/* melhorias pesadas só entram em veículo com chassis pesado (alojamento só pede isso no carro compacto e no esportivo) */
function precisaDeChassisPesado(melhoria, chaveDoVeiculo) {
  return melhoria === 'foguetes' || melhoria === 'armapesada' || (melhoria === 'alojamento' && ['carro', 'esportivo'].includes(chaveDoVeiculo));
}
function melhoriaServe(melhoria, item) {
  const veiculo = veiculoDoCatalogo(item.k);
  if (!veiculo) return false;
  const [chave, tipo] = [veiculo[0], veiculo[2]];
  const onde = {
    todos: true,
    sem_peq: !VEICULOS_PEQUENOS.includes(chave),
    terramar: tipo === 'terra' || tipo === 'mar',
    terra: tipo === 'terra',
    terramar_sem_moto: (tipo === 'terra' || tipo === 'mar') && !['moto', 'superbike', 'jetski'].includes(chave),
    motos: chave === 'moto' || chave === 'superbike',
    carros: ['carro', 'esportivo', 'supercarro'].includes(chave),
    aloj: ['aerozep', 'av4', 'lancha_cab', 'iate', 'carro', 'esportivo', 'supercarro'].includes(chave)
  }[melhoria[3]];
  return (
    !!onde && (melhoria[5] || !melhoriasDe(item).includes(melhoria[0])) && (!precisaDeChassisPesado(melhoria[0], chave) || melhoriasDe(item).includes('pesado'))
  );
}

/* armas instaladas pelas melhorias: [arma do catálogo, munição] (0 = arma branca, sem munição) */
const ARMAS_INSTALADAS = {
  metralhadora: ['fuzil_assalto', 30],
  lancachamas: ['lanca_chamas', 4],
  foguetes: ['lanca_foguetes', 3],
  lamina: ['branca_mpesada', 0]
};
function armasInstaladasDe(item) {
  return melhoriasDe(item)
    .filter(chave => ARMAS_INSTALADAS[chave])
    .map(chave => {
      const [arma, municao] = ARMAS_INSTALADAS[chave];
      return { k: arma, cap: municao, mun: municao };
    });
}

/* armas do veículo que o token está dirigindo, no formato das armas da ficha (índices a partir de −30) */
function cpArmasDoVeiculo(fonte) {
  const veiculo = fonte && montDe(fonte);
  const lista = veiculo && Array.isArray(veiculo.dados.arm) ? veiculo.dados.arm : [];
  return lista
    .map((instalada, j) => {
      const catalogo = ((window.CPR && CPR.ARMAS) || []).find(a => a[0] === instalada.k);
      if (!catalogo) return null;
      const arma = {
        n: catalogo[1].replace(/ \(.*\)$/, '') + ' do veículo (' + (instalada.cap ? instalada.mun + '/' + instalada.cap : 'fixa') + ')',
        k: catalogo[0],
        dano: catalogo[2],
        per: catalogo[8],
        cdt: catalogo[4],
        tags: catalogo[9],
        vt: veiculo.id,
        vj: j,
        ...(instalada.cap ? { cap: instalada.cap, mun: instalada.mun } : {})
      };
      return [-30 - j, arma];
    })
    .filter(Boolean);
}

/* já tem um veículo da família deste jogador no mapa? */
function cpFamiliaNaMesa() {
  return [...MP.toks.values()].some(t => t.dono === SBuser.id && t.dados && t.dados.fam);
}

/* gasta munição de uma arma instalada; só quem pode mexer no token do veículo grava */
function cpVeicGastaMun(arma, quantas = 1) {
  const veiculo = MP.toks.get(arma.vt);
  if (!veiculo || !mpPode(veiculo)) return;
  const lista = (veiculo.dados.arm || []).map((instalada, j) =>
    j === arma.vj ? { ...instalada, mun: Math.max(0, (+instalada.mun || 0) - quantas) } : instalada
  );
  mpDadosSalva(veiculo, { arm: lista });
}

/* cada nível de Moto dá uma escolha: um veículo da família ou uma melhoria num veículo da família */
function cpNomadeHTML(ficha) {
  const rank = ficha.cp.hab;
  const daFamilia = ficha.cp.veic.map((item, i) => [item, i]).filter(([item]) => item.fam);
  const escolhas = daFamilia.length + daFamilia.reduce((soma, [item]) => soma + item.up.length, 0);
  const permitidos = (CPR.FAMILIA || [])
    .filter(([, minimo]) => minimo <= rank)
    .map(([chave]) => veiculoDoCatalogo(chave))
    .filter(Boolean);
  const pegarVeiculo = RO
    ? ''
    : `<div class="row cpveica"><select id="cpFamSel" aria-label="Veículo da família">${permitidos
        .map(v => `<option value="${v[0]}">${esc(v[1])} · ${v[3]} PDE · MOV ${v[5]}</option>`)
        .join('')}</select>${cpBtn('cpFamAdd', '+ Veículo da família', '', 'btn sm')}</div>`;
  const lista = daFamilia
    .map(([item, i]) => {
      const opcoes = (CPR.UPGRADES || []).filter(m => m[2] <= rank && melhoriaServe(m, item));
      const melhorar =
        RO || !opcoes.length
          ? ''
          : `<div class="row cpveicm"><select data-famup="${i}" aria-label="Melhoria para ${esc(item.n)}">${opcoes
              .map(m => `<option value="${m[0]}">${esc(m[1])} (Moto ${m[2]})</option>`)
              .join('')}</select>${cpBtn('cpFamUp', '+ Melhoria', `data-i="${i}"`, 'btn sm')}</div>`;
      const tirar = RO
        ? ''
        : item.up
            .map((chave, j) =>
              cpBtn(
                'cpFamUpTira',
                '✕ ' + esc((melhoriaDoCatalogo(chave) || ['', chave])[1]),
                `data-i="${i}" data-j="${j}" aria-label="Tirar a melhoria"`,
                'btn sm ghost'
              )
            )
            .join('');
      return `<div class="cpfam"><b>${esc(item.n)}</b> <small class="mute">${item.pde}/${item.max} PDE</small>
      ${tirar ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">${tirar}</div>` : ''}${melhorar}</div>`;
    })
    .join('');
  return (
    `<div class="card cpbox"><div class="row" style="justify-content:space-between;align-items:center"><h3>Oficina da Família</h3>
      <span` +
    ` class="chip${escolhas > rank ? ' cpruim' : ''}">Escolhas <b>${escolhas}</b> / ${rank}</span></div>
    <p class="mute" style="margin:0;font-size:13px">Cada` +
    ` nível de Moto dá uma escolha: um veículo emprestado pela família (até o seu nível) ou uma melhoria
      num deles. Só um fica com` +
    ` você de cada vez; trocar leva até a manhã seguinte. Destruído, a família conserta em uma semana por 500 eb.
      O nível de Moto também` +
    ` soma em Dirigir, Pilotar e nas Tecnologias de Veículo.</p>
    ${pegarVeiculo}${lista || '<p class="mute" style="margin:0">Nenhum veículo da família ainda.</p>'}
` +
    `    <p class="mute" style="margin:0;font-size:12.5px">Os veículos da família aparecem também na aba Equipamento e podem ir para a mesa.</p>` +
    `</div>`
  );
}

/* bloco do modal "Novo token" da mesa: os veículos da ficha (com os PDE atuais) e os do catálogo viram tokens com PDE e servem de cobertura */
function cpVeicModalHTML() {
  const ficha = typeof minhaFicha === 'function' ? minhaFicha() : null;
  const daFicha =
    ficha && ehCpr(ficha)
      ? ficha.cp.veic
          .map(
            (item, i) =>
              `<button class="chip on" data-a="cpVeicToken" data-v="${esc(item.k)}" data-f="${i}">${esc(item.n)} <span class="mute">seu · ${item.pde}/${item.max} PDE</span>` +
              `</button>`
          )
          .join('')
      : '';
  const chips =
    daFicha +
    (SES && SES.souMestre
      ? (CPR.VEICULOS || [])
          .map(v => `<button class="chip" data-a="cpVeicToken" data-v="${v[0]}">${esc(v[1])} <span class="mute">${v[3]} PDE</span></button>`)
          .join('')
      : '');
  if (!chips) return '';
  return (
    `<details class="cpcobm"><summary>Veículo (com PDE, serve de cobertura)</summary>
    <div class="row cpcobx">${chips}</div>
    <p class="mute` +
    ` cpcobt">Não esquiva. Mire num ponto fraco (−8) para dobrar o dano. Com 0 PDE fica destruído e deixa de proteger.
    Para dirigir,` +
    ` ponha o seu token ao lado e toque em Entrar no veículo.</p></details>`
  );
}

/* painel do token selecionado: entrar e sair de veículos usa o vínculo de montaria da mesa (dados.mont no motorista) */
function cpVeicPainel(token, pode) {
  return cpVeicPainelVeiculo(token, pode) + cpNetPainelHTML(token) + cpInimigoPainelHTML(token);
}
function cpVeicPainelVeiculo(token, pode) {
  if (MP.v2 === false) return '';
  const veiculo = montDe(token);
  const motorista = cavDe(token);
  if (veiculo) {
    const sair = pode ? `<button class="btn sm" data-a="desmontar" data-v="${esc(token.id)}">Sair do veículo</button>` : '';
    return (
      `<div class="mpmont">Dirigindo <b>${esc(nomeVisto(veiculo))}</b> (MOV ${+veiculo.dados.mov || 20})${sair}
      <button class="btn sm` +
      ` ghost" data-a="montsel" data-v="${esc(veiculo.id)}">Selecionar veículo</button></div>${pode ? cpPerseguicaoHTML(token, veiculo) : ''}`
    );
  }
  const armas = Array.isArray((token.dados || {}).arm) ? token.dados.arm.filter(instalada => instalada.cap) : [];
  const recarregar =
    pode && armas.length && !motorista
      ? `<div class="mpmont">Armas instaladas: ${armas.map(instalada => instalada.mun + '/' + instalada.cap).join(', ')}
      <button class="btn` + ` sm ghost" data-a="cpVeicRecarrega" data-v="${esc(token.id)}">↺ Recarregar</button></div>`
      : '';
  if (motorista) {
    return (
      `<div class="mpmont">Com <b>${esc(nomeVisto(motorista))}</b> no volante
      <button class="btn sm ghost" data-a="montsel" data-v="${esc(motorista.id)}">Selecionar` + ` motorista</button></div>`
    );
  }
  if (!pode) return '';
  const perto = [...MP.toks.values()].filter(x => (!x.oculto || SES.souMestre) && montPode(token, x));
  return (
    recarregar +
    (perto.length
      ? `<div class="mpmont">${perto
          .map(x => `<button class="btn sm" data-a="montar" data-v="${esc(token.id)}" data-m="${esc(x.id)}">Entrar em ${esc(nomeVisto(x))}</button>`)
          .join('')}
` + `    <small class="mute">Entrar custa uma Ação; sair é só movimento.</small></div>`
      : '')
  );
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
  const detalhe =
    `<span class="cpconta">${rolagem.tx}</span><br>Batida: ${esc(nomes)} levam ${rolagem.v}. ` +
    ('Todo mundo envolvido (dentro do veículo ou atingido) sofre uma lesão crítica. Quem ' +
      'é atropelado pode esquivar antes: DES + Evasão + 1d10 contra DV 13.');
  show({ label: 'Batida', total: rolagem.v, det: detalhe, fica: true });
  sesPublica({ label: 'Batida · ' + mpInfo(veiculoToken).nome, total: rolagem.v, det: detalhe, mudo: false });
}

Object.assign(act, {
  cpFamAdd() {
    if (RO) return;
    const ficha = F();
    const veiculo = veiculoDoCatalogo(($('#cpFamSel') || {}).value || '');
    if (!veiculo) return;
    ficha.cp.veic.push({ k: veiculo[0], n: veiculo[1] + ' (família)', pde: veiculo[3], max: veiculo[3], nt: '', fam: true, up: [] });
    cpSalva(ficha);
  },
  /* chassis pesado soma 20 PDE no máximo e no atual */
  cpFamUp(botao) {
    if (RO) return;
    const ficha = F();
    const item = ficha.cp.veic[+botao.dataset.i];
    const melhoria = melhoriaDoCatalogo(($(`[data-famup="${botao.dataset.i}"]`) || {}).value || '');
    if (!item || !melhoria || !melhoriaServe(melhoria, item)) return;
    item.up.push(melhoria[0]);
    if (melhoria[0] === 'pesado') {
      item.max += 20;
      item.pde += 20;
    }
    cpSalva(ficha);
  },
  cpFamUpTira(botao) {
    if (RO) return;
    const ficha = F();
    const item = ficha.cp.veic[+botao.dataset.i];
    if (!item) return;
    const dependentes = item.up.filter(outra => precisaDeChassisPesado(outra, item.k));
    if (item.up[+botao.dataset.j] === 'pesado' && dependentes.length) {
      sesAvisoTxt('Tire antes as melhorias que precisam do chassis pesado.');
      return;
    }
    const [chave] = item.up.splice(+botao.dataset.j, 1);
    if (chave === 'pesado') {
      item.max = Math.max(1, item.max - 20);
      item.pde = Math.min(item.pde, item.max);
    }
    cpSalva(ficha);
  },
  cpVeicAdd() {
    if (RO) return;
    const ficha = F();
    const veiculo = veiculoDoCatalogo(($('#cpVeicSel') || {}).value || '');
    if (!veiculo) return;
    ficha.cp.veic.push({ k: veiculo[0], n: veiculo[1], pde: veiculo[3], max: veiculo[3], nt: '' });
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
    item.pde = Math.max(0, Math.min(item.max, item.pde + +botao.dataset.d));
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
    if (item && item.fam && cpFamiliaNaMesa()) {
      sesAvisoTxt('Só um veículo da família fica com você de cada vez: tire o outro do mapa primeiro.');
      return;
    }
    const armas = item ? armasInstaladasDe(item) : [];
    const dados = {
      veic: veiculo[0],
      cob: { m: 'aco' },
      hp: pde,
      max: item ? item.max : veiculo[3],
      ca: 0,
      mov: veiculo[5],
      ...(item && melhoriasDe(item).includes('blindado') ? { pb: 13 } : {}),
      ...(item && item.fam ? { fam: 1 } : {}),
      ...(armas.length ? { arm: armas } : {})
    };
    const criou = await mpNovoTok({ dono: SBuser.id, nome: item ? item.n : veiculo[1], cor: '#475569', tam: tamanho, dados });
    if (criou) closeModal();
  },
  /* recarregar as armas instaladas: só com o veículo parado (ninguém dirigindo) */
  cpVeicRecarrega(botao) {
    const veiculo = MP.toks.get(botao.dataset.v);
    if (!veiculo || !mpPode(veiculo) || !Array.isArray(veiculo.dados.arm)) return;
    if (cavDe(veiculo)) {
      sesAvisoTxt('As armas do veículo não recarregam com ele andando: saia do veículo primeiro.');
      return;
    }
    mpDadosSalva(veiculo, { arm: veiculo.dados.arm.map(instalada => ({ ...instalada, mun: instalada.cap })) });
  },
  cpVeicBate() {
    const fonte = cpAtqFonte();
    if (fonte && fonte.dados && fonte.dados.veic) cpVeicBater(fonte);
  }
});
