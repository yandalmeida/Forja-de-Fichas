/* ================= RECURSOS DE CLASSE ================= */
const TEXTO_DA_RECARGA = {
  curto: 'volta no descanso curto',
  curto1: '1 volta no curto, todos no longo',
  longo: 'volta no descanso longo',
  longo1d4: 'volta 1d4 no descanso longo',
  combate: 'zera ao fim do combate',
  nunca: 'não volta sozinho'
};
/* bolinhas, passo a passo ou campo, conforme o tamanho do recurso */
function controleDoRecurso(recurso, usados, left) {
  let ctl = '';
  if (recurso.pool)
    ctl =
      `<div class="pool">` +
      `<input type="number" inputmode="numeric" min="0" max="${recurso.max}" value="${left}" data-pool="${recurso.id}"` +
      ` data-max="${recurso.max}" aria-label="${esc(recurso.n)} restante"><span class="mute">/ ${recurso.max}</span>` +
      (recurso.id === 'maos' && !soLeitura ? `<button class="btn sm" data-a="maosUsar" ${left > 0 ? '' : 'disabled'}>Usar</button>` : '') +
      `</div>`;
  else if (recurso.max > 10)
    ctl =
      `<div class="step">` +
      `<button data-a="resq" data-k="${recurso.id}" data-v="1" aria-label="Gastar">−</button><b>${left}/${recurso.max}</b>` +
      `<button data-a="resq" data-k="${recurso.id}" data-v="-1" aria-label="Recuperar">+</button></div>`;
  else if (recurso.max > 0)
    ctl =
      `<div class="pips">` +
      Array.from(
        { length: recurso.max },
        (_, j) =>
          `<button class="pip ${j < usados ? 'used' : ''}" data-a="res" data-k="${recurso.id}" data-v="${j}"` +
          ` aria-label="${esc(recurso.n)} ${j + 1}"></button>`
      ).join('') +
      `</div>`;
  return ctl;
}
/* botões que só um recurso tem. Vale quando "se" deixa (ou sempre); sem usos fica desligado, menos nos que têm semUso */
const BOTOES_DE_RECURSO = {
  interv: [{ a: 'interv14', n: 'Pedir', t: 'Role d100: funciona se tirar até o seu nível de clérigo', se: ficha => ficha.sis === '2014' }],
  pontos: [{ a: 'fonte', n: 'Converter', t: 'Fonte de Magia: pontos ↔ espaços', semUso: true }],
  insp: [{ a: 'bidar', n: 'Dar a um aliado', t: 'Ação bônus: um aliado a até 18 m ganha o dado' }],
  canal_c: [
    { a: 'centelha', n: 'Centelha', t: 'Ação: cura ou dano a alguém a até 9 m', se: ficha => ficha.sis !== '2014' },
    { a: 'expulsar', n: 'Expulsar', t: 'Ação: mortos-vivos a até 9 m fazem SAB' },
    {
      a: 'radiancia',
      n: 'Radiância da Aurora',
      t: 'Ação: quem você escolher a até 9 m faz CON ou sofre dano radiante',
      se: ficha => ficha.sis !== '2014' && subclasseDe(ficha, 'clerigo') === 'luz'
    }
  ],
  canal_p: [
    {
      a: 'sentido',
      n: 'Sentido Divino',
      t: 'Ação bônus: celestiais, corruptores e mortos-vivos a até 18 m',
      se: ficha => ficha.sis !== '2014' && nivelNaClasse(ficha, 'paladino') >= 3
    },
    {
      a: 'iranat',
      n: 'Ira da Natureza',
      t: 'Ação: alvos a até 4,5 m fazem FOR ou ficam contidos',
      se: ficha => ficha.sis !== '2014' && subclasseDe(ficha, 'paladino') === 'ancioes'
    },
    {
      a: 'abjurar',
      n: 'Abjurar Inimigos',
      t: 'Ação: SAB ou amedrontado por 1 minuto',
      se: ficha => ficha.sis !== '2014' && ficha.classes.some(x => x.c === 'paladino' && +x.n >= 9)
    }
  ],
  sentido: [{ a: 'sentido', n: 'Usar', t: 'Ação: celestiais, corruptores e mortos-vivos a até 18 m', se: ficha => ficha.sis === '2014' }]
};
/* Feitiçaria Inata liga e desliga */
function botaoDaInataHTML(ficha, restam) {
  const ligada = ficha.inataOn;
  return (
    `<button class="btn sm${ligada ? ' pri' : ''}" data-a="inata"${ligada || restam > 0 || (typeof encarnadaPode === 'function' && encarnadaPode(ficha)) ? '' : ' disabled'}` +
    ` title="1 minuto: +1 na CD e vantagem nos ataques das suas magias de` +
    ` feiticeiro">${ligada ? 'Ligada · desligar' : 'Ativar'}</button>`
  );
}
function botoesDoRecursoHTML(ficha, recurso, restam) {
  if (soLeitura) return botoesDeSubclasseHTML(ficha, recurso, restam);
  const desliga = restam > 0 ? '' : ' disabled';
  const dono = `data-r="${esc(recurso.id)}"${desliga}`;
  const golpeAtordoante = (recurso.id === 'foco' || recurso.id === 'ki') && nivelNaClasse(ficha, 'monge') >= 5;
  const proprios = (BOTOES_DE_RECURSO[recurso.id] || [])
    .filter(b => !b.se || b.se(ficha))
    .map(b => `<button class="btn sm" data-a="${b.a}"${b.semUso ? '' : desliga} title="${b.t}">${b.n}</button>`);
  return (
    (recurso.id === 'inata' && ficha.sis !== '2014' ? botaoDaInataHTML(ficha, restam) : '') +
    (recargaDe(ficha, recurso) ? `<button class="btn sm" data-a="recupera" ${dono}>Recuperar</button>` : '') +
    (golpeAtordoante ? `<button class="btn sm" data-a="atordoar" ${dono} title="Depois de acertar: CON ou atordoado">Golpe Atordoante</button>` : '') +
    botoesDeSubclasseHTML(ficha, recurso, restam) +
    botoesDosLivrosExtras(ficha, recurso, desliga) + // 40-ficha/208 a 212: somam-se aos outros
    proprios.join('')
  );
}
function recursosHTML(ficha, c) {
  const recursos = recursosDaFicha(ficha, c),
    fora = soLeitura && ficha.id === ID_SO_LEITURA ? [] : Object.keys(ficha.rsx || {}).filter(k => ficha.rsx[k].off),
    remH = fora.length
      ? `<div style="margin-top:10px"><small class="mute">Removidos (toque para trazer de volta)</small>` +
        `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:4px">` +
        fora.map(k => caracteristicaTagR('resvolta', k, ficha.rsx[k].off)).join('') +
        `</div></div>`
      : '';
  if (!recursos.length && !remH) return '';
  return (
    `<div class="card"><h3>Recursos de classe e espécie</h3>` +
    recursos
      .map(recurso => {
        const u = Math.min(recurso.max, +(ficha.res[recurso.id] || 0)),
          left = recurso.max - u;
        const ctl = controleDoRecurso(recurso, u, left);
        return (
          `<div class="rs"><div><b>${esc(recurso.n)}</b><small>` +
          [recurso.info, recurso.rest ? TEXTO_DA_RECARGA[recurso.rest] : ''].filter(Boolean).map(esc).join(' · ') +
          `</small></div><div class="ctl">${ctl}${botoesExtrasDoRecurso(ficha, recurso, left)}` +
          (recurso.roll
            ? `<button class="btn sm" data-a="resroll" data-k="${esc(recurso.roll)}" data-l="${esc(recurso.n)}"` +
              ` data-r="${esc(recurso.id)}"${RECURSOS_DE_USAR[recurso.id] && left <= 0 ? ' disabled' : ''}>${esc(recurso.roll)}` +
              `</button>`
            : '') +
          botoesDoRecursoHTML(ficha, recurso, left) +
          (recurso.ipw
            ? `<button class="btn sm" data-a="ipuse" data-v="${esc(recurso.ipw)}"${!recurso.max || left > 0 ? '' : ' disabled'}>Usar</button>`
            : '') +
          (recurso.ipw || (soLeitura && ficha.id === ID_SO_LEITURA)
            ? ''
            : `<button class="x" data-a="resed" data-v="${esc(recurso.id)}" aria-label="Editar ${esc(recurso.n)}" title="Editar nome e usos">✎</button>`) +
          `</div></div>`
        );
      })
      .join('') +
    `${remH}</div>`
  );
}
