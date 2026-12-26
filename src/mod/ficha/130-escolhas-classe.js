/* opção que a regra deixa pegar mais de uma vez (SW5e: "Pode ser escolhida várias vezes") */
const podeRepetir = (opcao, escolhidas) => !!(opcao[4] && opcao[4].repete) && escolhidas.filter(k => k === opcao[0]).length < opcao[4].repete;
/* por que uma opção não pode ser escolhida agora, ou '' */
function motivoDaEscolha(ficha, grupo, opcao, escolhidas) {
  if (opcao[4] && opcao[4].impede && opcao[4].impede(ficha)) return opcao[4].impede(ficha);
  // a mesma lista em dois grupos (dois estilos de luta, por exemplo): não vale repetir
  const outro =
    grupo.familia && escGrupos(ficha).find(({ g }) => g !== grupo && g.familia === grupo.familia && ((ficha.esc || {})[g.id] || []).includes(opcao[0]));
  if (outro) return 'já tem em ' + outro.g.n;
  return grupo.impede ? grupo.impede(ficha, opcao, escolhidas) : '';
}
function abreEscolha(gid) {
  const ficha = fichaAberta(),
    it = escGrupos(ficha).find(x => x.g.id === gid);
  if (!it) return;
  const { g: grupo, n, max } = it,
    tem = (ficha.esc || {})[gid] || [];
  const tiers = new Set(tem.map(k => (grupo.o.find(x => x[0] === k) || [])[2]));
  const lista = grupo.o
    .filter(o => escolhaServe(ficha, o))
    .map(o => {
      let why;
      if (tem.includes(o[0]) && !podeRepetir(o, tem)) why = 'já escolhida';
      else if (o[2] > n) why = 'nível ' + o[2];
      else if (grupo.umPor && tiers.has(o[2])) why = 'já escolheu neste patamar';
      else why = motivoDaEscolha(ficha, grupo, o, tem);
      return [o, why];
    })
    .sort((a, b) => !!a[1] - !!b[1] || a[0][2] - b[0][2]);
  abreJanela(
    `<h3>${esc(grupo.n)}</h3><p class="mute" style="margin-top:0;font-size:14px">` +
      (grupo.opc ? 'Só as que o mestre permitir. ' + tem.length + ' em uso' : tem.length + '/' + max + ' escolhidas') +
      `${grupo.umPor ? ' · uma por patamar de nível' : ''}.</p><div class="grid">` +
      lista
        .map(
          ([o, why]) =>
            `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr)` +
            ` auto;gap:8px;align-items:center${why ? ';opacity:.55' : ''}">` +
            `<div><b>${esc(o[1])}</b> ` +
            `<span class="mute" style="font-size:13px">${o[2] > 1 ? o[2] + 'º' : ''}${o[5] ? ' · ' + esc(NOME_DOS_PACOTES[o[5]] || o[5]) : ''}` +
            `</span><div class="mute" style="font-size:14px">${esc(o[3])}</div>` +
            (grupo.sw && avisoNoCombateSw(grupo, o) ? `<div style="font-size:13px;margin-top:4px">${esc(avisoNoCombateSw(grupo, o))}</div>` : '') +
            (why ? `<div style="font-size:13px;color:var(--acc)">${esc(why)}</div>` : '') +
            `</div>` +
            (why ? '' : `<button class="btn sm pri" data-a="escadd" data-g="${gid}" data-v="${o[0]}">Escolher</button>`) +
            `</div>`
        )
        .join('') +
      `</div><div class="row" style="margin-top:12px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
