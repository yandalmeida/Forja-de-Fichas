/* exported cpVeiculoHTML, cpArmasDoVeiculo, cpVeiculoGastaMunicao, cpNomadeHTML */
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

/* bloco do modal "Novo token" da mesa: os veículos da ficha (com os PDE atuais) e os do catálogo viram tokens com PDE e servem de cobertura */
function cpVeiculoJanelaHTML() {
  const ficha = typeof minhaFicha === 'function' ? minhaFicha() : null;
  const daFicha =
    ficha && ehCpr(ficha)
      ? ficha.cp.veic
          .map(
            (item, i) =>
              `<button class="chip on" data-a="cpVeicToken" data-v="${esc(item.k)}" data-f="${i}">${esc(item.n)} ` +
              `<span class="mute">seu · ${item.pde}/${item.max} PDE</span></button>`
          )
          .join('')
      : '';
  const chips =
    daFicha +
    (SESSAO && SESSAO.souMestre
      ? (CPR.VEICULOS || [])
          .map(v => `<button class="chip" data-a="cpVeicToken" data-v="${v[0]}">${esc(v[1])} <span class="mute">${v[3]} PDE</span></button>`)
          .join('')
      : '');
  if (!chips) return '';
  return (
    `<details class="cpcobm"><summary>Veículo (com PDE, serve de cobertura)</summary>\n    ` +
    `<div class="row cpcobx">${chips}</div>\n    ` +
    `<p class="mute cpcobt">Não esquiva. Mire num ponto fraco (−8) para dobrar o dano. Com 0 PDE fica destruído e deixa de` +
    ` proteger.\n    Para dirigir, ponha o seu token ao lado e toque em Entrar no veículo.</p></details>`
  );
}

/* painel do token selecionado: entrar e sair de veículos usa o vínculo de montaria da mesa (dados.mont no motorista) */
function cpVeiculoPainel(token, pode) {
  return cpVeiculoPainelVeiculo(token, pode) + cpNetPainelHTML(token) + cpInimigoPainelHTML(token);
}
function cpVeiculoPainelVeiculo(token, pode) {
  if (MAPA.v2 === false) return '';
  const veiculo = montariaDe(token);
  const motorista = cavaleiroDe(token);
  if (veiculo) {
    const sair = pode ? `<button class="btn sm" data-a="desmontar" data-v="${esc(token.id)}">Sair do veículo</button>` : '';
    return (
      `<div class="mpmont">Dirigindo <b>${esc(nomeVisto(veiculo))}</b> (MOV ${+veiculo.dados.mov || 20})${sair}\n      ` +
      `<button class="btn sm ghost" data-a="montsel" data-v="${esc(veiculo.id)}">Selecionar veículo</button>` +
      `</div>${pode ? cpPerseguicaoHTML(token, veiculo) : ''}`
    );
  }
  const armas = Array.isArray((token.dados || {}).arm) ? token.dados.arm.filter(instalada => instalada.cap) : [];
  const recarregar =
    pode && armas.length && !motorista
      ? `<div class="mpmont">Armas instaladas: ` +
        armas.map(instalada => instalada.mun + '/' + instalada.cap).join(', ') +
        `\n      <button class="btn sm ghost" data-a="cpVeicRecarrega" data-v="${esc(token.id)}">↺ Recarregar</button></div>`
      : '';
  if (motorista) {
    return (
      `<div class="mpmont">Com <b>${esc(nomeVisto(motorista))}</b> no volante\n      ` +
      `<button class="btn sm ghost" data-a="montsel" data-v="${esc(motorista.id)}">Selecionar motorista</button></div>`
    );
  }
  if (!pode) return '';
  const perto = [...MAPA.toks.values()].filter(x => (!x.oculto || SESSAO.souMestre) && podeMontar(token, x));
  return (
    recarregar +
    (perto.length
      ? `<div class="mpmont">` +
        perto
          .map(x => `<button class="btn sm" data-a="montar" data-v="${esc(token.id)}" data-m="${esc(x.id)}">Entrar em ${esc(nomeVisto(x))}</button>`)
          .join('') +
        `\n    <small class="mute">Entrar custa uma Ação; sair é só movimento.</small></div>`
      : '')
  );
}
