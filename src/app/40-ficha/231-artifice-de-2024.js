/* ================= ARTÍFICE DE 2024 (Eberron: Forja do Artífice) =================
   Quem usa a versão nova: window.ARTIF.novo (catalogos/artifice.js). O texto dos níveis e as listas também estão lá; as subclasses, em conteudo.js (ef24).
   Aqui: os planos de Replicar Item Mágico, o cartão deles e os botões da classe. O que os botões fazem: mod/ficha/231.
   Os canhões, o defensor, os elixires e a armadura são os do 204, com os números de cada versão.
   Na ficha: planosArt = chaves dos itens (TALENTOS.I) cujo plano conhece · artFeitos = quantos itens criou desde o último descanso longo.
   Item criado: art = { k: plano, id, ts }, igual na arma, na defesa e no item da mochila. Objeto da Magia do Funileiro: artTemp. */
const NIVEIS_DOS_PLANOS = [2, 6, 10, 14, 18];
const degrauDoArtifice = ficha => NIVEIS_DOS_PLANOS.filter(nivel => nivelDeArtifice(ficha) >= nivel).length; // 0 antes do 2º, 5 no 18º
const armeiroAprimorado = ficha => ehArtifice(ficha, 'ef24_armeiro', 9);
const planosConhecidos = ficha => (degrauDoArtifice(ficha) ? 3 + degrauDoArtifice(ficha) + (armeiroAprimorado(ficha) ? 1 : 0) : 0);
const itensAoMesmoTempo = ficha => (degrauDoArtifice(ficha) ? 1 + degrauDoArtifice(ficha) + (armeiroAprimorado(ficha) ? 1 : 0) : 0);

/* as versões +1 e +2 de armadura e escudo não têm raridade no catálogo */
const RARIDADE_DOS_BASICOS = { arm1: 'raro', arm2: 'muito raro', esc1: 'incomum', esc2: 'raro' };
const raridadeDoItem = chave => RARIDADE_DOS_BASICOS[chave] || (TALENTOS_E_ITENS.I[chave] || {}).rar || '';
const tudoDaFicha = ficha => [...(ficha.itens || []), ...(ficha.armas || []), ...(ficha.defesa || [])];
/* os itens criados, do mais antigo ao mais novo; a arma que também é item da mochila conta uma vez */
const itensCriados = ficha =>
  [
    ...new Map(
      tudoDaFicha(ficha)
        .filter(x => x.art)
        .map(x => [x.art.id, x.art])
    ).values()
  ].sort((a, b) => a.ts - b.ts);

function planosDoArtificeHTML(ficha) {
  if (!window.ARTIF.novo(ficha) || !degrauDoArtifice(ficha)) return '';
  const planos = ficha.planosArt || [],
    criados = itensCriados(ficha),
    vagas = planosConhecidos(ficha);
  const linha = chave => {
    const item = TALENTOS_E_ITENS.I[chave];
    if (!item) return '';
    const feito = criados.find(art => art.k === chave);
    const botao = feito
      ? `<button class="btn sm" data-a="planodesfaz" data-v="${esc(chave)}">Desfazer</button>`
      : `<button class="btn sm pri" data-a="planocria" data-v="${esc(chave)}">Criar</button>`;
    return (
      `<div class="wp"><div><b>${esc(item.n)}</b>${feito ? ' <span class="mute">· criado</span>' : ''}` +
      `<small class="mute" style="display:block">${esc([raridadeDoItem(chave), item.sint ? 'sintonização' : '', item.r].filter(Boolean).join(' · '))}</small></div>` +
      (soLeitura
        ? ''
        : `<div class="row" style="gap:6px">${botao}<button class="btn sm" data-a="planotira" data-v="${esc(chave)}" aria-label="Esquecer ${esc(item.n)}">✕</button></div>`) +
      `</div>`
    );
  };
  const ajustes =
    nivelDeArtifice(ficha) >= 6 && criados.length && !soLeitura
      ? `<div class="row" style="flex-wrap:wrap;gap:8px;margin-top:10px">` +
        [
          ['carregar', 'Carregar', 'Ação bônus: gasta um espaço e devolve cargas'],
          ['drenar', 'Drenar', 'Ação bônus, 1×/descanso longo: o item some e vira um espaço de magia'],
          ['transmutar', 'Transmutar', 'Ação, 1×/descanso longo: vira o item de outro plano']
        ]
          .map(([modo, nome, dica]) => `<button class="btn sm" data-a="planoajusta" data-v="${modo}" title="${dica}">${nome}</button>`)
          .join('') +
        `</div>`
      : '';
  return (
    `<div class="card" id="planosArt"><h3>Replicar Item Mágico</h3>` +
    `<p class="mute" style="font-size:13px;margin:0 0 8px">Planos <b>${planos.length}/${vagas}</b> · itens criados <b>${criados.length}/${itensAoMesmoTempo(ficha)}</b>. ` +
    `Crie até dois por descanso longo; passando do limite, some o mais antigo.</p>` +
    planos.map(linha).join('') +
    (planos.length < vagas && !soLeitura ? `<button class="btn sm" style="margin-top:6px" data-a="planoabre">+ Aprender plano</button>` : '') +
    (planos.length > vagas ? `<p style="color:var(--acc);font-size:14px;margin:6px 0 0">Mais planos do que o nível permite.</p>` : '') +
    ajustes +
    `</div>`
  );
}

/* o descanso longo leva os objetos do Funileiro e libera criar itens de novo */
embrulhaAcao('longo', original => {
  const ficha = fichaAberta();
  if (ficha && window.ARTIF.novo(ficha)) {
    ficha.itens = (ficha.itens || []).filter(item => !item.artTemp);
    delete ficha.artFeitos;
  }
  return original();
});

/* ---- botões (ACOES_DOS_LIVROS, 40-ficha/208) ---- */
const modeloNovo = (ficha, modelo, nivel = 3) => ehArtifice(ficha, 'ef24_armeiro', nivel) && modeloDaArmadura(ficha) === modelo;
ACOES_DOS_LIVROS.push(
  {
    id: 'funileiro',
    n: 'Criar objeto',
    dica: 'Ação: cria um objeto simples, que some no próximo descanso longo',
    quando: ficha => window.ARTIF.novo(ficha),
    recurso: 'Magia do Funileiro'
  },
  {
    id: 'erupcao',
    n: 'Erupção Alquímica',
    dica: '1×/turno, quando a sua magia causa dano ácido, de fogo ou de veneno: mais 2d8 de energia na criatura marcada',
    quando: ficha => ehArtifice(ficha, 'ef24_alquimista', 15)
  },
  {
    id: 'campo24',
    n: 'Campo Defensivo',
    dica: 'Ação bônus, com metade dos PV ou menos: PV temporários iguais ao nível de artífice',
    quando: ficha => modeloNovo(ficha, 'guardiao')
  },
  {
    id: 'gigante',
    n: 'Crescer',
    dica: 'Ação bônus, 1 minuto: fica Grande e com mais alcance',
    quando: ficha => modeloNovo(ficha, 'encouracado'),
    recurso: 'Estatura Gigante'
  },
  {
    id: 'desgigante',
    n: 'Voltar ao tamanho normal',
    dica: 'Encerra a Estatura Gigante',
    quando: ficha => !!ficha.artGigante
  },
  {
    id: 'vooinfiltrador',
    n: 'Voar',
    dica: 'Ação bônus: voa o dobro do deslocamento até o fim do turno',
    quando: ficha => modeloNovo(ficha, 'infiltrador', 15),
    recurso: 'Voo do Infiltrador'
  }
);

/* exported planosDoArtificeHTML */
