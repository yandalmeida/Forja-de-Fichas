/* ================= SAÚDE E MENTE (C7–C9 da análise) =================
   Cartão da aba Combate: Humanidade e ciberpsicose, terapia, descanso (cura natural e passagem do tempo), fármacos do Medtech
   e drogas de rua. As regras seguem o livro básico (Trauma Team), com palavras nossas:
   - Humanidade abaixo de zero: ciberpsicose; terapia de Perda Padrão (DV15, recupera 2d6) ou Extrema (DV17, 4d6), sem passar do
     máximo, que cai 2 por peça de cyberware que tirou Humanidade (4 por borgware); terapia de Dependência tira um vício.
   - Descanso: estabilizado (1 PV ou mais), cura PV igual à TCO por dia; Anticorpos Reforçados dobram; antibiótico soma 2 por dia
     durante uma semana; armadura subdérmica recupera 1 PB por dia.
   - Drogas de rua: o efeito primário vale até acabar; quando acaba, VON + Resistência à Tortura/Drogas + 1d10 contra o DV do
     efeito secundário; falhou, vicia (e o vício pesa enquanto o efeito primário não está ativo).
   Os efeitos ficam em f.cp.efx (o cpCalcula já aplica atributo); vícios em f.cp.vicio (lista de chaves). */

const TERAPIAS = [
  ['padrao', 'Perda Padrão de Humanidade', 15, '2d6', '500 eb (material 100 eb)'],
  ['extrema', 'Perda Extrema de Humanidade', 17, '4d6', '1.000 eb (material 500 eb)'],
  ['vicio', 'Dependência de drogas', 15, '', '1.000 eb (material 500 eb)']
];
const rolarDados = (quantos, lados) => Array.from({ length: quantos }, () => 1 + Math.floor(Math.random() * lados));
const somaDe = lista => lista.reduce((a, b) => a + b, 0);

/* máximo de Humanidade depois da terapia: EMP × 10, menos 2 por peça que tirou Humanidade (4 se for borgware) */
function humanidadeMaxima(ficha) {
  const pecas = (ficha.cp.cyber || []).filter(item => +item.hum > 0);
  return ficha.cp.at.emp * 10 - pecas.reduce((s, item) => s + (/borg/i.test(item.parte) ? 4 : 2), 0);
}
const efeitos = ficha => ficha.cp.efx || [];

function cpSaudeHTML(ficha, contas) {
  const cp = ficha.cp;
  const maxima = humanidadeMaxima(ficha);
  const ciberpsicose =
    contas.hum < 0
      ? `<div class="cpres crit"><span>` +
        `<b>Ciberpsicose.</b> A Humanidade está abaixo de zero: o personagem perdeu a vida emocional. O mestre decide como isso` +
        ` aparece; só a terapia (abaixo) ou tirar cyberware trazem de volta.</span></div>`
      : '';
  const ativos = efeitos(ficha).filter(e => e.droga || e.farmaco);
  const linhaAtiva = e =>
    `<div class="cpl" style="flex-wrap:wrap;gap:4px 8px">` +
    `<span class="cpn" style="flex:0 0 auto;min-width:7em">${esc(e.n)}</span>` +
    `<small class="mute" style="flex:1 1 12em">${esc(e.tx || '')}</small>` +
    (soLeitura
      ? ''
      : e.droga
        ? cpBotaoHTML('cpsFimDroga', 'Acabou o efeito', `data-k="${e.droga}"`, 'btn sm')
        : cpBotaoHTML('cpsFimEfeito', '✕', `data-k="${esc(e.n)}" aria-label="Tirar ${esc(e.n)}"`, 'btn sm ghost')) +
    `</div>`;
  const vicios = (cp.vicio || []).map(k => CP_DROGAS_RUA[k] && CP_DROGAS_RUA[k].n).filter(Boolean);
  const botaoDroga = ([k, d]) => cpBotaoHTML('cpsDroga', esc(d.n), `data-k="${k}" title="${esc(d.tx)} · efeito secundário DV ${d.dv}"`, 'btn sm');
  const farmacos = (CP_DROGAS || []).map(([k, n, tx]) => cpBotaoHTML('cpsFarmaco', esc(n), `data-k="${k}" title="${esc(tx)}"`, 'btn sm ghost')).join('');
  return (
    `<div class="card cpbox cpsaude"><h3>Saúde e mente</h3>${ciberpsicose}` +
    `<div class="cpl"><span class="cpn">Humanidade</span><b class="cpb">${contas.hum}</b>` +
    `<span class="mute">/ ${cp.at.emp * 10} · máximo com terapia ${maxima}</span></div>` +
    (soLeitura
      ? ''
      : `<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">` +
        cpBotaoHTML('cpsDescanso', '🌙 Um dia de descanso', '', 'btn sm pri') +
        TERAPIAS.map(([k, n, dv]) =>
          cpBotaoHTML('cpsTerapia', 'Terapia: ' + n, `data-k="${k}" title="O Medtech passou no DV ${dv} de Tecnologia Médica"`, 'btn sm')
        ).join('') +
        `</div>`) +
    `<p class="mute" style="margin:0 0 8px;font-size:13px">Descanso: com 1 PV ou mais, cura PV igual à TCO por dia. Terapia` +
    ` leva uma semana; use o botão depois que o Medtech passar no DV.</p>` +
    (ativos.length ? `<h4 class="cpsub">Fazendo efeito</h4>${ativos.map(linhaAtiva).join('')}` : '') +
    (vicios.length ? `<p style="margin:6px 0"><b>Vícios:</b> ${esc(vicios.join(', '))}</p>` : '') +
    (soLeitura
      ? ''
      : `<h4 class="cpsub">Tomar uma dose</h4>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap">${Object.entries(CP_DROGAS_RUA).map(botaoDroga).join('')}</div>` +
        `<h4 class="cpsub">Fármacos do Medtech</h4><div class="row" style="gap:6px;flex-wrap:wrap">${farmacos}</div>`) +
    `</div>`
  );
}

function salvaEMostra(ficha, rotulo, total, detalhe) {
  cpSalvaFicha(ficha);
  mostraRolagem({ label: rotulo + ' · ' + (ficha.nome || ''), total, det: detalhe });
}
function guardaEfeito(ficha, efeito) {
  ficha.cp.efx = [...efeitos(ficha).filter(e => e.n !== efeito.n), efeito];
}

Object.assign(act, {
  cpsDescanso() {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      contas = cpCalcula(ficha),
      cp = ficha.cp;
    const atual = +ficha.pv.atual || 0;
    if (atual < 1) {
      mostraRolagem({
        label: 'Descanso',
        total: '—',
        det: 'Sem estabilizar não há cura natural: alguém precisa estabilizar antes (Primeiros Socorros ou Medicamentos).'
      });
      return;
    }
    const anticorpos = (cp.cyber || []).some(item => cpCyberChaveDoNome(item.n) === 'anticorpos');
    const antibiotico = efeitos(ficha).find(e => e.antib > 0);
    const cura = contas.at.tco * (anticorpos ? 2 : 1) + (antibiotico ? 2 : 0);
    const partes = ['TCO ' + contas.at.tco + (anticorpos ? ' × 2 (Anticorpos Reforçados)' : ''), ...(antibiotico ? ['antibiótico +2'] : [])];
    ficha.pv.atual = Math.min(contas.pv, atual + cura);
    if (antibiotico) {
      antibiotico.antib--;
      if (antibiotico.antib <= 0) cp.efx = efeitos(ficha).filter(e => e !== antibiotico);
    }
    ['cabeca', 'corpo'].forEach(local => {
      const a = cp.armad[local];
      if (a && /_sub$/.test(a.k) && a.pbAt < a.pb) {
        a.pbAt++;
        partes.push('armadura subdérmica +1 PB (' + local + ')');
      }
    });
    salvaEMostra(ficha, 'Um dia de descanso', '+' + (ficha.pv.atual - atual), esc(partes.join(' · ') + ' → ' + ficha.pv.atual + '/' + contas.pv + ' PV'));
  },
  cpsTerapia(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      cp = ficha.cp;
    const [k, nome, dv, dados] = TERAPIAS.find(t => t[0] === botao.dataset.k) || [];
    if (!k) return;
    if (k === 'vicio') {
      const tirado = (cp.vicio || [])[0];
      if (!tirado) {
        mostraRolagem({ label: 'Terapia', total: '—', det: 'Nenhum vício para tratar.' });
        return;
      }
      cp.vicio = cp.vicio.slice(1);
      salvaEMostra(
        ficha,
        'Terapia: ' + nome,
        '✓',
        esc(CP_DROGAS_RUA[tirado].n + ': vício tratado. Por um ano, o teste do efeito secundário dessa droga falha sozinho.')
      );
      return;
    }
    const contas = cpCalcula(ficha);
    const lances = rolarDados(+dados[0], 6);
    const maxima = humanidadeMaxima(ficha);
    const nova = Math.min(maxima, contas.hum + somaDe(lances));
    const ganho = Math.max(0, nova - contas.hum);
    cp.humOutro = (+cp.humOutro || 0) - ganho;
    salvaEMostra(
      ficha,
      'Terapia: ' + nome,
      '+' + ganho,
      `${dados} (${lances.join(' + ')}) = ${somaDe(lances)} de Humanidade (DV ${dv})` +
        (ganho < somaDe(lances) ? ` · parou no máximo de ${maxima}` : '') +
        ` → ${nova}`
    );
  },
  cpsDroga(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      chave = botao.dataset.k,
      droga = CP_DROGAS_RUA[chave];
    if (!droga) return;
    const efeito = { n: droga.n, droga: chave, tx: droga.tx, ...droga.efx };
    let extra = '';
    if (droga.hum) {
      const lances = rolarDados(2, 6);
      efeito.humDose = somaDe(lances);
      ficha.cp.humOutro = (+ficha.cp.humOutro || 0) + efeito.humDose;
      extra = ` · perdeu ${efeito.humDose} de Humanidade (${lances.join(' + ')}); volta se não viciar`;
    }
    const jaAtiva = cpDrogaAtiva(ficha, chave);
    if (jaAtiva) {
      const anterior = efeitos(ficha).find(e => e.droga === chave);
      if (anterior && anterior.humDose) efeito.humDose = (efeito.humDose || 0) + anterior.humDose;
    }
    guardaEfeito(ficha, efeito);
    salvaEMostra(
      ficha,
      'Dose de ' + droga.n,
      '✓',
      esc(
        (jaAtiva ? 'Mais uma dose: o efeito dura mais. ' : '') +
          droga.tx +
          extra +
          `. Quando acabar, toque em "Acabou o efeito" para o teste do secundário (DV ${droga.dv}).`
      )
    );
  },
  cpsFimDroga(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      cp = ficha.cp,
      chave = botao.dataset.k,
      droga = CP_DROGAS_RUA[chave];
    const efeito = efeitos(ficha).find(e => e.droga === chave);
    if (!droga || !efeito) return;
    cp.efx = efeitos(ficha).filter(e => e !== efeito);
    const contas = cpCalcula(ficha);
    const nivel = +cp.per.res_tortura || 0;
    const rolagem = cpRolaDado(contas.at.fvo + nivel + contas.mod);
    const termos = [['VON', contas.at.fvo], ['Resistência à Tortura/Drogas', nivel], ...(contas.mod ? [['ferimento', contas.mod]] : [])];
    const passou = rolagem.total >= droga.dv;
    let resultado;
    if (passou) {
      if (efeito.humDose) cp.humOutro = (+cp.humOutro || 0) - efeito.humDose;
      resultado = `<b>resistiu</b>: nada de vício` + (efeito.humDose ? `, e os ${efeito.humDose} de Humanidade voltaram` : '') + `.`;
    } else {
      cp.vicio = [...new Set([...(cp.vicio || []), chave])];
      resultado = `<b>viciou em ${esc(droga.n)}</b>` + (efeito.humDose ? `, e os ${efeito.humDose} de Humanidade não voltam` : '') + `.`;
    }
    cpSalvaFicha(ficha);
    mostraRolagem({ label: 'Efeito secundário · ' + droga.n, total: rolagem.total, det: cpConta(rolagem, termos) + `<br>DV ${droga.dv}: ${resultado}` });
  },
  cpsFimEfeito(botao) {
    if (soLeitura) return;
    const f = fichaAberta();
    f.cp.efx = efeitos(f).filter(e => e.n !== botao.dataset.k);
    cpSalvaFicha(f);
  },
  cpsFarmaco(botao) {
    if (soLeitura) return;
    const ficha = fichaAberta(),
      cp = ficha.cp,
      chave = botao.dataset.k;
    const nome = ((CP_DROGAS || []).find(d => d[0] === chave) || [chave, chave])[1];
    const contas = cpCalcula(ficha);
    let detalhe;
    if (chave === 'speedheal') {
      if (contas.ferido === 'mortal') {
        mostraRolagem({ label: nome, total: '—', det: 'Não funciona em quem está mortalmente ferido.' });
        return;
      }
      const antes = +ficha.pv.atual || 0;
      ficha.pv.atual = Math.min(contas.pv, antes + contas.at.tco + contas.at.fvo);
      detalhe = `Curou TCO + VON = ${contas.at.tco + contas.at.fvo} → ${ficha.pv.atual}/${contas.pv} PV. Uma dose por dia.`;
    } else if (chave === 'stim') {
      guardaEfeito(ficha, { n: nome, farmaco: chave, semGrave: 1, tx: 'ignora as penalidades de Gravemente Ferido por uma hora' });
      detalhe = 'Ignora as penalidades de Gravemente Ferido por uma hora (tire do cartão quando passar). Uma dose por dia.';
    } else if (chave === 'surge') {
      guardaEfeito(ficha, { n: nome, farmaco: chave, tx: '24 horas sem dormir' });
      detalhe = 'Funciona 24 horas sem dormir. Uma dose por semana.';
    } else if (chave === 'rapidetox') {
      const tirados = efeitos(ficha).filter(e => e.droga);
      cp.efx = efeitos(ficha).filter(e => !e.droga);
      detalhe = tirados.length ? 'Limpou na hora: ' + tirados.map(e => e.n).join(', ') + '.' : 'Nenhuma droga fazendo efeito.';
    } else if (chave === 'antibiotico') {
      guardaEfeito(ficha, { n: nome, farmaco: chave, antib: 7, tx: '+2 PV por dia de descanso durante uma semana' });
      detalhe = 'Quem já está se curando recupera 2 PV a mais por dia de descanso, durante uma semana.';
    } else return;
    salvaEMostra(ficha, nome, '✓', esc(detalhe));
  }
});
