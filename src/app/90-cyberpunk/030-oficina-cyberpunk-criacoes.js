function cpRegistraPnj(criacao, k, n) {
  if (criacao.tipo === 'cpr_pnj' && window.CPR_INI) {
    const entre = (v, a, b, d) => {
      v = Math.round(+v);
      return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
    };
    window.CPR_INI.push({
      k,
      n,
      nivel: ['capanga', 'tenente', 'mini', 'chefe'].includes(criacao.nivel) ? criacao.nivel : 'capanga',
      pv: entre(criacao.pv, 1, 999, 20),
      pb: { cab: entre(criacao.pbc, 0, 30, 0), corpo: entre(criacao.pb, 0, 30, 0) },
      at: { ref: entre(criacao.ref, 0, 20, 6), mov: entre(criacao.mov, 0, 20, 4) },
      esq: entre(criacao.esq, 0, 40, 0),
      ...(+criacao.aut > 0 ? { aut: entre(criacao.aut, 0, 40, 0) } : {}),
      armas: (Array.isArray(criacao.armas) ? criacao.armas : []).slice(0, 4).map(w => ({
        n: String(w.n || 'Arma').slice(0, 60),
        tp: String(w.tp || 'pistola'),
        dano: String(w.dano || '2d6').slice(0, 20),
        base: entre(w.base, 0, 40, 10),
        cdt: entre(w.cdt, 1, 9, 1),
        ...(+w.cap > 0 ? { cap: entre(w.cap, 1, 999, 1), mun: entre(w.cap, 1, 999, 1) } : {}),
        ...(w.tags
          ? {
              tags: String(w.tags)
                .split(',')
                .map(x => x.trim())
                .filter(Boolean)
                .slice(0, 6)
            }
          : {})
      })),
      cyber: [],
      equip: [],
      nota: String(criacao.tx || '').slice(0, 300),
      hb: 1
    });
  }
}
/* ---------- Oficina de Cyberpunk: criações guardadas em CRIACOES (tipos cpr_*), injetadas no catálogo CPR com chave hb_<id> ---------- */
function cpRegistraCriacoes() {
  if (!window.CPR) return;
  /* roda no carregamento, antes das constantes desta seção: só listas locais aqui */ const PER = [
      'armas_curtas',
      'fuzil',
      'automatica',
      'armas_pesadas',
      'arqueirismo',
      'armas_brancas',
      'briga',
      'artes_marciais'
    ],
    PARTES = ['Neural', 'Ciberóptico', 'Ciberáudio', 'Interno', 'Externo', 'Cibermoda', 'Ciberbraço', 'Ciberperna', 'Borgware', 'Outro'];
  ['ARMAS', 'ARMAD', 'CYBER'].forEach(k => {
    CPR[k] = CPR[k].filter(x => !String(x[0]).startsWith('hb_'));
  });
  if (window.CPR_INI) window.CPR_INI = window.CPR_INI.filter(x => !String(x.k).startsWith('hb_'));
  CPR.ITENS = (CPR.ITENS0 || []).slice();
  if (!CPR.QH0) CPR.QH0 = (CPR.QUICKHACKS || []).slice();
  CPR.QUICKHACKS = CPR.QH0.slice();
  Object.values(CRIACOES).forEach(criacao => {
    if (!criacao || criacao.deleted || !String(criacao.tipo).startsWith('cpr_')) return;
    const chave = 'hb_' + criacao.id,
      nome = (criacao.nome || 'Sem nome').trim() + ' ✦';
    if (criacao.tipo === 'cpr_arma')
      CPR.ARMAS.push([
        chave,
        nome,
        criacao.dano || '2d6',
        +criacao.cap ? String(+criacao.cap) : '',
        Math.max(1, +criacao.cdt || 1),
        +criacao.maos === 2 ? 2 : 1,
        criacao.oc ? 1 : 0,
        Math.max(0, +criacao.custo || 0),
        PER.includes(criacao.per) ? criacao.per : 'armas_curtas',
        criacao.esp || ''
      ]);
    if (criacao.tipo === 'cpr_armd')
      CPR.ARMAD.push([chave, nome, Math.max(0, Math.min(30, +criacao.pb || 0)), -Math.abs(+criacao.pen || 0), Math.max(0, +criacao.custo || 0)]);
    if (criacao.tipo === 'cpr_cyber')
      CPR.CYBER.push([
        chave,
        nome,
        PARTES.includes(criacao.parte) ? criacao.parte : 'Outro',
        criacao.inst || 'Clínica',
        Math.max(0, +criacao.custo || 0),
        Math.max(0, +criacao.hum || 0),
        criacao.dado || '',
        criacao.tx || ''
      ]);
    if (criacao.tipo === 'cpr_item') CPR.ITENS.push([chave, nome, Math.max(0, +criacao.custo || 0), criacao.tx || '']);
    if (criacao.tipo === 'cpr_qh') CPR.QUICKHACKS.push([nome, [6, 8, 10, 12].includes(+criacao.dv) ? +criacao.dv : 6, criacao.tx || '', chave]);
    cpRegistraPnj(criacao, chave, nome);
  });
  if (typeof cpDataPoolInvalida === 'function') cpDataPoolInvalida();
}
/* a tela da Oficina fica no módulo src/mod/cpr-oficina (baixado na primeira vez que ela abre no modo Cyberpunk) */
let cpOficinaMod = null;
function cpOficina() {
  if (cpOficinaMod) {
    cpOficinaMod.cpOficina();
    return;
  }
  const el = $('#v-oficina');
  if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Abrindo a bancada…</p>';
  moduloCpr('cpr-oficina')
    .then(m => {
      cpOficinaMod = m;
      if (view === 'oficina' && modoDoSite() === 'cpr') m.cpOficina();
    })
    .catch(() => {
      if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Não deu para abrir a Oficina. Confira a internet.</p>';
    });
}
/* importar PDF de Cyberpunk: o leitor fica no módulo src/mod/cpr-importar, baixado só quando alguém importa */
async function cpPdfAbre(arq) {
  try {
    const m = await moduloCpr('cpr-importar');
    return m.cpPdfAbre(arq);
  } catch (e) {
    mostraRolagem({ label: 'Importar', total: '!', det: 'Não deu para abrir o leitor de PDF. Confira a internet e tente de novo.' });
  }
}
