function petiscoEscolhe() {
  const ficha = fichaAberta(),
    petiscos = contaDosPetiscos(ficha);
  if (!petiscos) return;
  const tem = new Set(ficha.pet || []);
  const lista = window.COZ.PET.filter(x => x[1] <= petiscos.n && (!x[2] || x[2] === petiscos.sk) && !tem.has(x[0]));
  abreJanela(
    `<h3>Petiscos disponíveis</h3><p class="mute" style="margin-top:0;font-size:14px">Nível ${petiscos.n}` +
      (petiscos.sk ? ' · ' + esc(window.COZ.CLASSES.cozinheiro.sub[petiscos.sk].n) : '') +
      `.` +
      ` Conhecidos ${tem.size}/${petiscos.known}.</p>` +
      (`<div class="grid">` +
        lista
          .map(
            x =>
              `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">` +
              (`<div><b>${esc(x[0])}</b> <span class="mute" style="font-size:13px">${x[1] > 1 ? x[1] + 'º' : ''}` +
                (x[2] ? ' · ' + esc(window.COZ.CLASSES.cozinheiro.sub[x[2]].n) : '') +
                `</span>`) +
              `<div class="mute" style="font-size:14px">${esc(x[3])}</div></div><button class="btn sm pri" data-a="petadd" data-v="${esc(x[0])}">Aprender</button>` +
              `</div>`
          )
          .join('') +
        `</div>`) +
      `<div class="row" style="margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
function usaPetisco(nome) {
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    petiscos = contaDosPetiscos(ficha),
    x = window.COZ.PET.find(y => y[0] === nome);
  if (!x || !petiscos) return;
  const r = recursosDaFicha(ficha, contas).find(y => y.id === 'petiscos');
  if (!r || (+ficha.res.petiscos || 0) >= r.max) {
    mostraRolagem({ label: x[0], total: '—', det: 'A bolsa está vazia. Cozinhe num descanso curto ou longo.' });
    return;
  }
  ficha.res.petiscos = (+ficha.res.petiscos || 0) + 1;
  salvaFicha(ficha);
  desenhaFicha();
  const dc = 8 + contas.pb + contas.m.con,
    det = esc(x[3]) + (x[5] ? ' · ' + NOME_DO_ATRIBUTO[x[5]] + ' CD ' + dc : '');
  if (x[4]) {
    const rr = rolaExpressao(window.COZ.roll(x[4], petiscos.n));
    mostraRolagem({ label: x[0], total: rr.total, det: rr.det + ' · ' + det });
  } else mostraRolagem({ label: x[0], total: '🍲', det });
}
