/* ---------- Oficina de Cyberpunk: criações guardadas em HB (tipos cpr_*), injetadas no catálogo CPR com chave hb_<id> ---------- */
function cpHbInject() {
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
  Object.values(HB).forEach(o => {
    if (!o || o.deleted || !String(o.tipo).startsWith('cpr_')) return;
    const k = 'hb_' + o.id,
      n = (o.nome || 'Sem nome').trim() + ' ✦';
    if (o.tipo === 'cpr_arma')
      CPR.ARMAS.push([
        k,
        n,
        o.dano || '2d6',
        +o.cap ? String(+o.cap) : '',
        Math.max(1, +o.cdt || 1),
        +o.maos === 2 ? 2 : 1,
        o.oc ? 1 : 0,
        Math.max(0, +o.custo || 0),
        PER.includes(o.per) ? o.per : 'armas_curtas',
        o.esp || ''
      ]);
    if (o.tipo === 'cpr_armd') CPR.ARMAD.push([k, n, Math.max(0, Math.min(30, +o.pb || 0)), -Math.abs(+o.pen || 0), Math.max(0, +o.custo || 0)]);
    if (o.tipo === 'cpr_cyber')
      CPR.CYBER.push([
        k,
        n,
        PARTES.includes(o.parte) ? o.parte : 'Outro',
        o.inst || 'Clínica',
        Math.max(0, +o.custo || 0),
        Math.max(0, +o.hum || 0),
        o.dado || '',
        o.tx || ''
      ]);
    if (o.tipo === 'cpr_item') CPR.ITENS.push([k, n, Math.max(0, +o.custo || 0), o.tx || '']);
    if (o.tipo === 'cpr_qh') CPR.QUICKHACKS.push([n, [6, 8, 10, 12].includes(+o.dv) ? +o.dv : 6, o.tx || '', k]);
    if (o.tipo === 'cpr_pnj' && window.CPR_INI) {
      const N = (v, a, b, d) => {
        v = Math.round(+v);
        return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
      };
      window.CPR_INI.push({
        k,
        n,
        nivel: ['capanga', 'tenente', 'mini', 'chefe'].includes(o.nivel) ? o.nivel : 'capanga',
        pv: N(o.pv, 1, 999, 20),
        pb: { cab: N(o.pbc, 0, 30, 0), corpo: N(o.pb, 0, 30, 0) },
        at: { ref: N(o.ref, 0, 20, 6), mov: N(o.mov, 0, 20, 4) },
        esq: N(o.esq, 0, 40, 0),
        ...(+o.aut > 0 ? { aut: N(o.aut, 0, 40, 0) } : {}),
        armas: (Array.isArray(o.armas) ? o.armas : []).slice(0, 4).map(w => ({
          n: String(w.n || 'Arma').slice(0, 60),
          tp: String(w.tp || 'pistola'),
          dano: String(w.dano || '2d6').slice(0, 20),
          base: N(w.base, 0, 40, 10),
          cdt: N(w.cdt, 1, 9, 1),
          ...(+w.cap > 0 ? { cap: N(w.cap, 1, 999, 1), mun: N(w.cap, 1, 999, 1) } : {}),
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
        nota: String(o.tx || '').slice(0, 300),
        hb: 1
      });
    }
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
      if (view === 'oficina' && modoSis() === 'cpr') m.cpOficina();
    })
    .catch(() => {
      if (el) el.innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Não deu para abrir a Oficina. ' + 'Confira a internet.</p>';
    });
}
const cpiN = s => semAc(String(s || '').toLowerCase());
/* importar PDF de Cyberpunk: o leitor fica no módulo src/mod/cpr-importar, baixado só quando alguém importa */
async function cpPdfAbre(arq) {
  try {
    const m = await moduloCpr('cpr-importar');
    return m.cpPdfAbre(arq);
  } catch (e) {
    show({ label: 'Importar', total: '!', det: 'Não deu para abrir o leitor de PDF. Confira a internet e tente de novo.' });
  }
}
