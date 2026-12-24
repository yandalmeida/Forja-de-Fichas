/* ================= RECURSOS DE CLASSE ================= */
const TEXTO_DA_RECARGA = {
  curto: 'volta no descanso curto',
  curto1: '1 volta no curto, todos no longo',
  longo: 'volta no descanso longo',
  combate: 'zera ao fim do combate',
  nunca: 'não volta sozinho'
};
/* bolinhas, passo a passo ou campo, conforme o tamanho do recurso */
function controleDoRecurso(r, u, left) {
  let ctl = '';
  if (r.pool)
    ctl =
      `<div class="pool"><input type="number" inputmode="numeric" min="0" max="${r.max}" value="${left}" data-pool="${r.id}" data-max="${r.max}"` +
      ` aria-label="${esc(r.n)} restante">` +
      (`<span class="mute">/ ${r.max}</span>` +
        (r.id === 'maos' && !soLeitura ? `<button class="btn sm" data-a="maosUsar" ${left > 0 ? '' : 'disabled'}>Usar</button>` : '') +
        `</div>`);
  else if (r.max > 10)
    ctl =
      `<div class="step"><button data-a="resq" data-k="${r.id}" data-v="1" aria-label="Gastar">−</button><b>${left}/${r.max}</b>` +
      `<button data-a="resq" data-k="${r.id}" data-v="-1" aria-label="Recuperar">+</button></div>`;
  else if (r.max > 0)
    ctl =
      `<div class="pips">` +
      Array.from(
        { length: r.max },
        (_, j) => `<button class="pip ${j < u ? 'used' : ''}" data-a="res" data-k="${r.id}" data-v="${j}" aria-label="${esc(r.n)} ${j + 1}"></button>`
      ).join('') +
      `</div>`;
  return ctl;
}
function recursosHTML(ficha, c) {
  const recursos = recursosDaFicha(ficha, c),
    fora = soLeitura && ficha.id === ID_SO_LEITURA ? [] : Object.keys(ficha.rsx || {}).filter(k => ficha.rsx[k].off),
    remH = fora.length
      ? `<div style="margin-top:10px"><small class="mute">Removidos (toque para trazer de volta)</small><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">` +
        `${fora.map(k => caracteristicaTagR('resvolta', k, ficha.rsx[k].off)).join('')}</div>` +
        `</div>`
      : '';
  if (!recursos.length && !remH) return '';
  return (
    `<div class="card"><h3>Recursos de classe e espécie</h3>` +
    recursos
      .map(r => {
        const u = Math.min(r.max, +(ficha.res[r.id] || 0)),
          left = r.max - u;
        const ctl = controleDoRecurso(r, u, left);
        return (
          `<div class="rs"><div><b>${esc(r.n)}</b><small>${[r.info, r.rest ? TEXTO_DA_RECARGA[r.rest] : ''].filter(Boolean).map(esc).join(' · ')}</small>` +
          (`</div><div class="ctl">${ctl}${botoesExtrasDoRecurso(ficha, r, left)}` +
            (r.roll
              ? `<button class="btn sm" data-a="resroll" data-k="${esc(r.roll)}" data-l="${esc(r.n)}" data-r="${esc(r.id)}"` +
                `${RECURSOS_DE_USAR[r.id] && left <= 0 ? ' disabled' : ''}>${esc(r.roll)}</button>`
              : '') +
            (r.id === 'interv' && ficha.sis === '2014' && !soLeitura
              ? `<button class="btn sm" data-a="interv14"${left > 0 ? '' : ' disabled'} title="Role d100: funciona se tirar até o seu nível de clérigo">Pedir</button>`
              : '') +
            (r.id === 'pontos' && !soLeitura ? `<button class="btn sm" data-a="fonte" title="Fonte de Magia: pontos ↔ espaços">Converter</button>` : '') +
            (r.id === 'insp' && !soLeitura
              ? `<button class="btn sm" data-a="bidar"${left > 0 ? '' : ' disabled'} title="Ação bônus: um aliado a até 18 m ganha o dado">Dar a um aliado</button>`
              : '') +
            (r.id === 'inata' && ficha.sis !== '2014' && !soLeitura
              ? `<button class="btn sm${ficha.inataOn ? ' pri' : ''}" data-a="inata"${ficha.inataOn || left > 0 ? '' : ' disabled'} title="1 minuto: +1 na CD` +
                ` e vantagem nos ataques das suas magias de feiticeiro">${ficha.inataOn ? 'Ligada · desligar' : 'Ativar'}</button>`
              : '') +
            (recargaDe(ficha, r) && !soLeitura
              ? `<button class="btn sm" data-a="recupera" data-r="${esc(r.id)}"${left > 0 ? '' : ' disabled'}>Recuperar</button>`
              : '') +
            ((r.id === 'foco' || r.id === 'ki') && nivelNaClasse(ficha, 'monge') >= 5 && !soLeitura
              ? `<button class="btn sm" data-a="atordoar" data-r="${r.id}"${left > 0 ? '' : ' disabled'} title="Depois de acertar: CON ou atordoado">Golpe Atordoante</button>`
              : '') +
            `${botoesDeSubclasseHTML(ficha, r, left)}` +
            (r.id === 'canal_c' && !soLeitura
              ? (ficha.sis !== '2014'
                  ? `<button class="btn sm" data-a="centelha"${left > 0 ? '' : ' disabled'} title="Ação: cura ou dano a alguém a até 9 m">Centelha</button>`
                  : '') +
                `<button` +
                (` class="btn sm" data-a="expulsar"${left > 0 ? '' : ' disabled'} title="Ação: mortos-vivos a até 9 m fazem SAB">Expulsar</button>` +
                  (ficha.sis !== '2014' && subclasseDe(ficha, 'clerigo') === 'luz'
                    ? `<button class="btn sm" data-a="radiancia"${left > 0 ? '' : ' disabled'} title="Ação: quem você escolher a até 9 m faz CON ou sofre dano` +
                      ` radiante">Radiância da Aurora</button>`
                    : ''))
              : '') +
            (r.id === 'canal_p' && ficha.sis !== '2014' && nivelNaClasse(ficha, 'paladino') >= 3 && !soLeitura
              ? `<button class="btn sm" data-a="sentido"${left > 0 ? '' : ' disabled'} title="Ação bônus: celestiais, corruptores e mortos-vivos a até` +
                ` 18 m">Sentido Divino</button>`
              : '') +
            (r.id === 'canal_p' && ficha.sis !== '2014' && subclasseDe(ficha, 'paladino') === 'ancioes' && !soLeitura
              ? `<button class="btn sm" data-a="iranat"${left > 0 ? '' : ' disabled'} title="Ação: alvos a até 4,5 m fazem FOR ou ficam contidos">Ira da Natureza</button>`
              : '') +
            (r.id === 'sentido' && ficha.sis === '2014' && !soLeitura
              ? `<button class="btn sm" data-a="sentido"${left > 0 ? '' : ' disabled'} title="Ação: celestiais, corruptores e mortos-vivos a até 18 m">Usar</button>`
              : '') +
            (r.id === 'canal_p' && ficha.sis !== '2014' && ficha.classes.some(x => x.c === 'paladino' && +x.n >= 9) && !soLeitura
              ? `<button class="btn sm" data-a="abjurar"${left > 0 ? '' : ' disabled'} title="Ação: SAB ou amedrontado por 1 minuto">Abjurar Inimigos</button>`
              : '') +
            (r.ipw ? `<button class="btn sm" data-a="ipuse" data-v="${esc(r.ipw)}"${!r.max || left > 0 ? '' : ' disabled'}>Usar</button>` : '') +
            (r.ipw || (soLeitura && ficha.id === ID_SO_LEITURA)
              ? ''
              : `<button class="x" data-a="resed" data-v="${esc(r.id)}" aria-label="Editar ${esc(r.n)}" title="Editar nome e usos">✎</button>`) +
            `</div>`) +
          `</div>`
        );
      })
      .join('') +
    `${remH}</div>`
  );
}
