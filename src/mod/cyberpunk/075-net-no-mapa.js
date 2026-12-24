function cpNetCarnalNaRodada() {
  const chave = cpNetChaveDaRodada();
  return !!chave && cpNetCarnal === chave;
}
function cpNetComecaAPor(pedido) {
  cpNetPondo = pedido;
  fechaJanela();
  let aviso = $('#netpoe');
  if (!aviso) {
    aviso = document.createElement('div');
    aviso.id = 'netpoe';
    aviso.setAttribute('role', 'status');
    document.body.appendChild(aviso);
  }
  aviso.innerHTML =
    `<b>📌 Toque no mapa onde fica o ponto de acesso</b><span>` +
    (pedido.oculto ? 'Ele fica escondido: só aparece para quem passar do DV ' + pedido.dv + ' com o Scanner.' : 'Os jogadores vão ver o ponto no mapa.') +
    `</span><button class="btn sm ghost" data-a="cpNetPorCancela">Cancelar</button>`;
}

/* ---------- ataque de uma defesa controlada pela NET ---------- */
const CP_PERICIA_DO_TIPO = {
  pistola: 'armas_curtas',
  smg: 'armas_curtas',
  escopeta: 'fuzil',
  rifle: 'fuzil',
  sniper: 'fuzil',
  arco: 'arqueirismo',
  granada: 'armas_pesadas',
  missil: 'armas_pesadas',
  arremesso: 'atletismo',
  branca: 'armas_brancas',
  briga: 'briga',
  marcial: 'briga'
};

function cpPelaNet(fonte) {
  return !!(fonte && MAPA.cpFonte === fonte.id && SESSAO && !SESSAO.souMestre && !fonte.membro);
}
function cpBaseRede(ficha, tipo, rajada) {
  const pericia = rajada ? 'automatica' : CP_PERICIA_DO_TIPO[tipo] || 'armas_curtas';
  const calculo = cpCalcula(ficha);
  const nivel = +ficha.cp.per[pericia] || 0;
  const atributo = tipo === 'branca' || tipo === 'briga' || tipo === 'marcial' ? 'des' : 'ref';
  return {
    base: calculo.at[atributo] + nivel,
    mod: calculo.mod,
    termos: [
      [atributo.toUpperCase(), calculo.at[atributo]],
      [(cpPericiaDe(pericia) || [0, pericia])[1], nivel]
    ]
  };
}
/* munição gasta pela NET fica no estado do netrunner (o jogador não grava no token da torreta) */
function cpNetMunicaoUsada(idToken, indice) {
  const meu = meuTokenNaCena();
  return (((meu && meu.dados && meu.dados.net) || {}).mun || {})[idToken + '-' + indice] || 0;
}
function cpNetMunicaoGasta(idToken, indice, quantas) {
  const meu = meuTokenNaCena();
  const estado = meu && meu.dados && meu.dados.net;
  if (!estado) return;
  const chave = idToken + '-' + indice;
  salvaDadosDoToken(meu, { net: { ...estado, mun: { ...(estado.mun || {}), [chave]: ((estado.mun || {})[chave] || 0) + quantas } } });
}
function cpRedeArmasHTML(fonte, armas, escolhida, ficha) {
  if (!armas.length) return '<p class="mute">Esta defesa não tem arma cadastrada (o mestre põe no painel do PNJ).</p>';
  const opcoes = armas
    .map((arma, i) => {
      const conta = cpBaseRede(ficha, arma.tp);
      const sobra = arma.cap ? Math.max(0, (+arma.mun || 0) - cpNetMunicaoUsada(fonte.id, i)) + '/' + arma.cap : '';
      return (
        `<option value="${i}"${escolhida === arma ? ' selected' : ''}>${esc(arma.n)} · ${esc(arma.dano)} · sua base` +
        ` ${conta.base}${sobra ? ' · ' + sobra : ''}</option>`
      );
    })
    .join('');
  return (
    `<label class="cpatqw">Arma de ${esc(infoDoToken(fonte).nome)} ` +
    `<small>pela NET: você atira com as suas perícias</small>\n    <select id="cpq-w">${opcoes}</select></label>`
  );
}
function cpRedeResolve(fonte, rajada) {
  const ficha = minhaFicha();
  const indice = +($('#cpq-w') || {}).value;
  const arma = ((fonte.dados || {}).armas || [])[indice];
  if (!ficha || !ehCpr(ficha) || !arma) {
    avisaNaMesa('Escolha uma arma da defesa.');
    return null;
  }
  const sobra = arma.cap ? (+arma.mun || 0) - cpNetMunicaoUsada(fonte.id, indice) : null;
  if (arma.cap && sobra <= 0) {
    avisaNaMesa('Sem munição na ' + arma.n + '.');
    return null;
  }
  const conta = cpBaseRede(ficha, arma.tp, rajada);
  return {
    arma: {
      n: arma.n,
      tp: arma.tp,
      dano: arma.dano,
      meio: !!(CP_CORPO_A_CORPO[arma.tp] && CP_CORPO_A_CORPO[arma.tp][1]),
      cdt: +arma.cdt || 1,
      M: cpModosDeDisparo(arma, arma.tp)
    },
    base: conta.base + conta.mod,
    termos: [...conta.termos, ...(conta.mod ? [['ferimento', conta.mod]] : [])],
    gasta: arma.cap ? (quantas = 1) => cpNetMunicaoGasta(fonte.id, indice, quantas) : null,
    mun: sobra
  };
}

Object.assign(act, {
  cpNetPorCancela() {
    cpNetParaDePor();
  },
  /* Scanner: Ação Carnal, Interface + 1d10; o app do mestre revela os pontos escondidos com DV abaixo do resultado */
  async cpNetScanner() {
    const meu = meuTokenNaCena();
    const ficha = cpNetMinhaFicha();
    if (!meu || !cpNetEhNetrunner(ficha)) return;
    if (cpNetChaveDaRodada() && !(typeof ehAVezDoToken === 'function' && ehAVezDoToken(meu))) {
      avisaNaMesa('Espere a sua vez na iniciativa.');
      return;
    }
    if (!cpNetPodeCarnal()) return;
    const calculo = cpCalcula(ficha);
    const rolagem = cpRolaDado(+ficha.cp.hab + calculo.mod);
    const termos = [['Interface', +ficha.cp.hab], ...(calculo.mod ? [['ferimento', calculo.mod]] : [])];
    /* só o mestre sabe onde ficam os pontos escondidos: o app dele revela no mapa o que este resultado alcança */
    mostraRolagem({
      label: '🔎 Scanner (Ação Carnal)',
      total: rolagem.total,
      det: cpConta(rolagem, termos) + '<br>Se houver um ponto escondido ao alcance deste resultado, ele aparece no mapa.',
      mudo: true
    });
    publicaNaMesa({ label: '🔎 Scanner de ' + ficha.nome, total: rolagem.total, det: 'Procurando pontos de acesso da NET.', mudo: false });
    const marca = Date.now();
    await salvaDadosDoToken(meu, { scan: { t: marca, v: rolagem.total } });
    /* o mestre responde no registro; sem resposta, a mesa dele provavelmente está fechada */
    setTimeout(() => {
      const respondeu = (typeof rolagensDaMesa !== 'undefined' ? rolagensDaMesa : []).some(
        r => /Scanner de/.test(r.label || '') && /Achou|Nenhum ponto/.test(r.det || '') && (Date.parse(r.created_at || '') || marca) >= marca - 60000
      );
      if (!respondeu) avisaNaMesa('O Scanner precisa do mestre com a mesa aberta para revelar pontos escondidos. Peça para ele abrir a mesa.');
    }, 20000);
  },
  cpNetApagaFogo() {
    moduloCpr('net')
      .then(net => net.apagarFogo())
      .catch(() => {});
  },
  cpNetConectaMapa(botao) {
    moduloCpr('net')
      .then(net => {
        cpNetModulo = net;
        net.conectarPeloMapa(botao.dataset.id);
      })
      .catch(() => avisaNaMesa('Não deu para carregar a NET. Recarregue a página.'));
  }
});
