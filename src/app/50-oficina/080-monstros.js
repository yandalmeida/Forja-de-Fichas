/* ---------- Monstros (Oficina) ---------- */
const MONX = {};
const NIVEIS_DE_DESAFIO = ['0', '1/8', '1/4', '1/2', ...Array.from({ length: 30 }, (_, i) => String(i + 1))];
const ND_XP = {
  0: 10,
  '1/8': 25,
  '1/4': 50,
  '1/2': 100,
  1: 200,
  2: 450,
  3: 700,
  4: 1100,
  5: 1800,
  6: 2300,
  7: 2900,
  8: 3900,
  9: 5000,
  10: 5900,
  11: 7200,
  12: 8400,
  13: 10000,
  14: 11500,
  15: 13000,
  16: 15000,
  17: 18000,
  18: 20000,
  19: 22000,
  20: 25000,
  21: 33000,
  22: 41000,
  23: 50000,
  24: 62000,
  25: 75000,
  26: 90000,
  27: 105000,
  28: 120000,
  29: 135000,
  30: 155000
};
const ndNum = nd => (String(nd).includes('/') ? 0 : +nd || 0),
  ndPB = nd => {
    const n = ndNum(nd);
    return n < 5 ? 2 : n < 9 ? 3 : n < 13 ? 4 : n < 17 ? 5 : n < 21 ? 6 : n < 25 ? 7 : n < 29 ? 8 : 9;
  };
const GRUPOS_DE_MONSTRO = [
  ['tr', 'Traços', 'Traço'],
  ['ac', 'Ações', 'Ação'],
  ['bo', 'Ações bônus', 'Ação bônus'],
  ['re', 'Reações', 'Reação'],
  ['le', 'Ações lendárias', 'Ação lendária']
];
const MON_TIPOS = [
  'Aberração',
  'Besta',
  'Celestial',
  'Constructo',
  'Corruptor',
  'Dragão',
  'Elemental',
  'Fada',
  'Gigante',
  'Gosma',
  'Humanoide',
  'Monstruosidade',
  'Morto-vivo',
  'Planta'
];
const TAMANHOS_DE_MONSTRO = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'];
function MON0() {
  return {
    tam: 'Médio',
    tipoM: 'Humanoide',
    ali: '',
    ca: 12,
    caN: '',
    pvD: '2d8+2',
    pv: '',
    desl: '9 m',
    at: { for: 10, des: 10, con: 10, int: 10, sab: 10, car: 10 },
    svP: [],
    skP: [],
    skE: [],
    res: '',
    imu: '',
    vul: '',
    imuC: '',
    sent: '',
    idi: '',
    nd: '1',
    ini: '',
    tr: [],
    ac: [{ n: '', atk: 'auto', a: 'for', al: '1,5 m', dano: '', td: '', t: '' }],
    bo: [],
    re: [],
    le: [],
    leN: 3,
    r: ''
  };
}
/* Bestiário do modo: os monstros do SRD no D&D e os inimigos do SW5e no SW5e (mesmo formato).
   O do SW5e é um módulo (src/mod/bestiario-sw5e/, gerado por ferramentas/sw5e/gera.py), baixado na primeira vez que o modo SW5e
   precisa dele (carregaBestiarioSw); até chegar, a lista fica vazia. */
const monstrosDoSrdCache = {};
let bestiarioSw = null;
let bestiarioSwPedido = null;
function carregaBestiarioSw() {
  if (bestiarioSw || bestiarioSwPedido) return bestiarioSwPedido || Promise.resolve();
  bestiarioSwPedido = modulo('bestiario-sw5e')
    .then(m => {
      bestiarioSw = m.INIMIGOS;
      delete monstrosDoSrdCache.sw5e;
    })
    .catch(() => (bestiarioSwPedido = null));
  return bestiarioSwPedido;
}
const ehBestiarioSw = () => modoSis() === 'sw5e';
const srdm = () => {
  const modo = ehBestiarioSw() ? 'sw5e' : 'dnd';
  if (monstrosDoSrdCache[modo]) return monstrosDoSrdCache[modo];
  let lista;
  if (modo === 'sw5e') {
    if (!bestiarioSw) {
      carregaBestiarioSw();
      return {};
    }
    lista = bestiarioSw;
  } else if (typeof SRDMON !== 'undefined') lista = SRDMON;
  else return {};
  const o = {};
  lista.forEach(m => (o[m.id] = m));
  return (monstrosDoSrdCache[modo] = o);
};
const nomeDoBestiario = () => (ehBestiarioSw() ? 'Bestiário do SW5e' : 'Monstros do SRD 5.2');
const creditoDoBestiario = () =>
  ehBestiarioSw()
    ? '<p class="mute" style="font-size:11px;margin:6px 0 0">Inimigos do SW5e (sw5e.com, adaptação de fãs): números do sistema para Foundry ' +
      '(GPL-3.0), textos resumidos em português.</p>'
    : SRD_CRED;
function monstroDoSrd(id) {
  const m = srdm()[id];
  if (!m) return null;
  const h = { ...MON0(), ...clone(m), at: { ...MON0().at, ...m.at } };
  MONX[id] = h;
  return h;
}
function srdListaHTML(acao) {
  const L = Object.values(srdm()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  return L.map(
    m =>
      `<div class="row srdl" data-n="${esc(semAc(m.nome + ' ' + m.en + ' ' + m.tipoM + ' nd' + m.nd))}" style="gap:6px;justify-content:space-between;padding:4px` +
      ` 0;border-bottom:1px solid var(--line)">` +
      `<span style="min-width:0"><b>${esc(m.nome)}</b> <span class="mute" style="font-size:12px">ND ${esc(m.nd)} · ${esc(m.tam)} · ${esc(m.tipoM)}</span>` +
      (`</span><span class="row" style="gap:4px;flex:none"><button class="btn sm ghost" data-a="srdver" data-id="${m.id}" aria-label="Ver ficha` +
        ` de ${esc(m.nome)}">Ver</button>${acao === 'tok' ? `<button class="btn sm" data-a="mptoksrd" data-id="${m.id}">+ Token</button>` : `<button class="btn sm" data-a="srdcopia" data-id="${m.id}">Copiar</button>`}</span>`) +
      `</div>`
  ).join('');
}
function srdFiltra(inp, box) {
  const q = semAc(inp.value).trim().split(/\s+/).filter(Boolean);
  let n = 0;
  box.querySelectorAll('.srdl').forEach(r => {
    const ok = q.every(w => r.dataset.n.includes(w));
    r.hidden = !ok;
    if (ok) n++;
  });
  const c = inp.parentNode.querySelector('.srdc');
  if (c) c.textContent = n + ' monstro(s)';
}
const SRD_CRED =
  '<p class="mute" style="font-size:11px;margin:6px 0 0">Monstros do SRD 5.2.1 (Wizards ' + 'of the Coast, CC-BY-4.0), traduzidos e adaptados.</p>';
const monM = (h, a) => Math.floor(((+(h.at || {})[a] || 10) - 10) / 2);
function monPV(h) {
  if (String(h.pv).trim() !== '') return +h.pv || 1;
  try {
    const t = parse(h.pvD || '1');
    return Math.max(
      1,
      t.reduce((s, x) => s + (x.k !== undefined ? x.sgn * x.k : x.sgn * Math.floor((x.n * (x.f + 1)) / 2)), 0)
    );
  } catch (e) {
    return 1;
  }
}
const monSv = (h, a) => monM(h, a) + ((h.svP || []).includes(a) ? ndPB(h.nd) : 0);
const monSk = (h, k) => {
  const a = (SK.find(x => x[0] === k) || [])[2] || 'sab';
  return monM(h, a) + ((h.skE || []).includes(k) ? 2 * ndPB(h.nd) : (h.skP || []).includes(k) ? ndPB(h.nd) : 0);
};
const monIni = h => (String(h.ini).trim() !== '' ? +h.ini || 0 : monM(h, 'des'));
function monAtk(h, x) {
  if (x.atk === 'auto') return monM(h, x.a || 'for') + ndPB(h.nd);
  if (x.atk === '' || x.atk == null) {
    const m = String(x.t || '').match(/^\s*Ataque [^:.]*: ?\+(\d+)/i);
    return m ? +m[1] : null;
  }
  return +x.atk || 0;
}
/* ataques com dois tipos vêm só no texto: "12 (2d6 + 5) de dano Cortante mais 7 (2d6) de dano Elétrico" */
function partesDoAtaqueTexto(x) {
  const t = String(x.t || '').replace(/−/g, '-'),
    i = t.search(/Acerto:/i);
  if (i < 0 && x.dano) return [];
  const z = t.slice(i < 0 ? 0 : i).split(/\.(?=\s|$)/)[0],
    o = [];
  z.replace(/(\d+)(?: \(([^)]+)\))? (?:pontos )?de dano (?:de )?([A-Za-zÀ-ú]+)/g, (_, a, b, n) => {
    const q = tiposDe(n)[0];
    if (q && !o.some(y => y[1] === q)) o.push([String(b || a).replace(/\s+/g, ''), q]);
  });
  return o;
}
function monPartes(h, x) {
  const P = partesDoAtaqueTexto(x),
    d = monDano(h, x);
  if (!String(x.dano || '').trim()) return P;
  const base = partesDe(d, x.td),
    ja = base.flatMap(p => tiposDe(p[1]));
  return [...base, ...P.slice(1).filter(p => !ja.includes(p[1]))];
}
function monDano(h, x) {
  const d = String(x.dano || '').trim();
  if (!d) {
    const P = monAtk(h, x) != null ? partesDoAtaqueTexto(x) : [];
    return P.map(p => p[0])
      .join('+')
      .replace(/\+-/g, '-');
  }
  return d.replace(/mod/gi, String(monM(h, x.a || 'for'))).replace(/\+-/g, '-');
}
function monEdHTML(h, inp, tog) {
  const sl = (k, lab, L) =>
    `<div><label for="hb-${k}">${lab}</label><select id="hb-${k}" data-hb="${k}">${L.map(v => `<option${String(h[k]) === v ? ' selected' : ''}>${v}</option>`).join('')}</select>` +
    `</div>`;
  const pb = ndPB(h.nd);
  let x =
    `<div class="row" style="gap:10px;align-items:center;margin-bottom:4px">${h.img ? `<img src="${okImg(h.img)}" alt="" style="width:48px;height:48px;border-radius:50%;object-fit:cover">` : ''}<label` +
    ` class="btn sm" style="cursor:pointer">${h.img ? 'Trocar imagem do token' : 'Imagem do token (opcional)'}<input type="file" id="hb-img"` +
    ` accept="image/*" hidden>` +
    `</label>${h.img ? '<button class="btn sm ghost" data-a="hbset" data-k="img" data-v="">Tirar imagem</button>' : ''}</div>` +
    (`<div class="mini">${sl('tam', 'Tamanho', TAMANHOS_DE_MONSTRO)}${(() => {
      const out = h.tipoOutro || (h.tipoM && !MON_TIPOS.includes(h.tipoM));
      return (
        `<div><label for="hb-tipoS">Tipo</label><select id="hb-tipoS" data-hbtipo>${MON_TIPOS.map(t => `<option${!out && h.tipoM === t ? ' selected' : ''}>${t}</option>`).join('')}<option` +
        ` value="__outro"${out ? ' selected' : ''}>Outro…</option>` +
        `</select>${out ? `<input data-hb="tipoM" value="${esc(h.tipoM || '')}" placeholder="Digite o tipo" aria-label="Tipo personalizado" style="margin-top:6px">` : ''}</div>`
      );
    })()}${inp('ali', 'Alinhamento', { ph: 'Neutro e mau' })}${sl('nd', 'Nível de desafio', NIVEIS_DE_DESAFIO)}</div>
` +
      ` <p class="mute" style="font-size:13px;margin:-4px 0 0">ND ${esc(h.nd)}: bônus de proficiência +${pb} · ${(ND_XP[h.nd] || 0).toLocaleString('pt-BR')} XP</p>
` +
      ` <div class="mini">${inp('ca', 'CA', { n: 1 })}${inp('caN', 'Origem da CA', { ph: 'armadura natural' })}${inp('pvD', 'Dados de vida', { ph: '8d10+16' })}${inp('pv', 'PV fixo (opcional)', { n: 1, ph: String(monPV({ ...h, pv: '' })) })}${inp('desl', 'Deslocamento', { ph: '9 m, voo 18 m' })}${inp('ini', 'Iniciativa (opcional)', { ph: sg(monM(h, 'des')) })}</div>
` +
      ` <label>Atributos</label>`) +
    (`<div class="mini" style="grid-template-columns:repeat(6,minmax(0,1fr))">${A.map(a => `<div><label for="hb-at-${a}" style="text-align:center">${AB[a]} <span class="mute">${sg(monM(h, a))}</span>` + `</label><input id="hb-at-${a}" data-hbat="${a}" type="number" inputmode="numeric" value="${esc(h.at[a])}">` + `</div>`).join('')}</div>
` +
      ` <div>`) +
    `<label>Salvaguardas proficientes</label><div class="chips">${A.map(a => tog('svP', a, AN[a] + ' ' + sg(monM(h, a) + ((h.svP || []).includes(a) ? pb : 0)), (h.svP || []).includes(a))).join('')}</div>` +
    `</div>
 <div><label>Perícias <span class="mute" style="font-weight:500">(toque 1× proficiente, 2× especialista, 3× tira)</span>` +
    `</label><div class="chips">${SK.map(([k, n]) => {
      const e = (h.skE || []).includes(k),
        p = (h.skP || []).includes(k);
      return `<button class="chip ${p || e ? 'on' : ''}" data-a="monsk" data-v="${k}">${e ? '◉ ' : p ? '● ' : ''}${n}${p || e ? ' ' + sg(monSk(h, k)) : ''}</button>`;
    }).join('')}</div>` +
    `</div>
 <div class="mini">${inp('vul', 'Vulnerabilidades', { ph: 'fogo' })}${inp('res', 'Resistências', { ph: 'frio; concussão não mágica' })}${inp('imu', 'Imunidades a dano', { ph: 'veneno' })}${inp('imuC', 'Imunidades a condição', { ph: 'envenenado, amedrontado' })}${inp('sent', 'Sentidos', { ph: 'visão no escuro 18 m' })}${inp('idi', 'Idiomas', { ph: 'Comum, Dracônico' })}</div>`;
  GRUPOS_DE_MONSTRO.forEach(([g, n, n1]) => {
    x +=
      `<label style="margin-top:6px">${n}${g === 'le' ? ` <span class="mute" style="font-weight:500">(usos por rodada)</span> <input data-hb="leN" type="number" min="0" max="9" value="${esc(h.leN)}"` + ` style="width:64px;display:inline-block;min-height:34px" aria-label="Ações lendárias por rodada">` : ''}</label>` +
      (h[g] || [])
        .map((t, i) => {
          const ata = g !== 'tr';
          return (
            `<div class="card" style="padding:10px;display:grid;gap:8px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0">` +
            (`<input data-hbl="${g}.${i}.n" value="${esc(t.n)}" placeholder="Nome (ex.: ${g === 'tr' ? 'Faro Aguçado' : g === 're' ? 'Aparar' : 'Mordida'})"` +
              ` aria-label="Nome">`) +
            (`<button class="x" data-a="hbrm" data-k="${g}" data-v="${i}" aria-label="Remover">×</button></div>
  ${
    ata
      ? `<div class="mini"><div><label>Ataque</label><select data-hbl="${g}.${i}.atk">${[
          ['', 'Sem rolagem de ataque'],
          ['auto', 'Automático (mod + prof.)'],
          ['fixo', 'Bônus fixo']
        ]
          .map(
            ([k, nn]) =>
              `<option value="${k}"${(k === 'fixo' ? t.atk !== '' && t.atk !== 'auto' && t.atk != null : String(t.atk ?? '') === k) ? ' selected' : ''}>${nn}</option>`
          )
          .join('')}</select>` +
        `</div>${t.atk !== '' && t.atk !== 'auto' && t.atk != null ? `<div><label>Bônus</label><input type="number" data-hbl="${g}.${i}.atk" value="${esc(t.atk === 'fixo' ? '' : t.atk)}"></div>` : ''}<div>` +
        `<label>Atributo</label><select data-hbl="${g}.${i}.a">${A.map(a => `<option value="${a}"${(t.a || 'for') === a ? ' selected' : ''}>${AB[a]}</option>`).join('')}</select>` +
        `</div><div><label>Alcance</label><input data-hbl="${g}.${i}.al" value="${esc(t.al || '')}" placeholder="1,5 m ou 24/96 m">` +
        `</div><div><label>Dano</label><input data-hbl="${g}.${i}.dano" value="${esc(t.dano || '')}" placeholder="2d6+mod">` +
        `</div><div><label>Tipo de dano</label><input data-hbl="${g}.${i}.td" value="${esc(t.td || '')}" placeholder="cortante">` +
        `</div><div><label>CD de salvaguarda</label><input data-hbl="${g}.${i}.cd" value="${esc(t.cd || '')}" placeholder="13">` +
        `</div><div><label>Salvaguarda de</label><select data-hbl="${g}.${i}.sv"><option value="">—</option>${A.map(a => `<option value="${a}"${t.sv === a ? ' selected' : ''}>${AB[a]}</option>`).join('')}</select>` +
        `</div></div>`
      : ''
  }
` +
              `  <textarea data-hbl="${g}.${i}.t" style="min-height:56px" placeholder="O que faz" aria-label="Descrição">${esc(t.t || '')}</textarea>`) +
            `</div>`
          );
        })
        .join('') +
      `<button class="btn sm" data-a="hbadd" data-k="${g}">+ ${n1}</button>`;
  });
  x +=
    `<p class="mute" style="font-size:13px;margin:0">No dano, <b>mod</b> vira o modificador do atributo escolhido (ex.: 2d6+mod). O ataque` +
    ` automático soma esse modificador e o bônus de proficiência do ND.</p>` +
    `<div><label for="hb-r">Notas e história</label><textarea id="hb-r" data-hb="r">${esc(h.r || '')}</textarea>` +
    `</div>`;
  return x;
}
function monHTML(h) {
  const pb = ndPB(h.nd),
    b = (k, lab, val) => `<button class="chip" data-a="monrol" data-id="${esc(h.id)}" data-k="${k}">${lab} ${sg(val)}</button>`;
  const linha = (n, v) => (v ? `<p style="margin:2px 0"><b>${n}</b> ${esc(v)}</p>` : '');
  const sks = SK.filter(([k]) => (h.skP || []).includes(k) || (h.skE || []).includes(k));
  const pas = 10 + monSk(h, 'perc');
  let x =
    `<div class="statb">${h.img ? `<img src="${okImg(h.img)}" alt="" style="float:right;width:64px;height:64px;border-radius:50%;object-fit:cover;margin-left:10px">` : ''}<h2` +
    ` style="margin:0">${esc(h.nome)}</h2>` +
    `<p class="mute" style="margin:2px 0 8px;font-style:italic">${esc([h.tam, h.tipoM].filter(Boolean).join(' '))}${h.ali ? ', ' + esc(h.ali) : ''}</p>` +
    (`<hr>
 <p style="margin:2px 0"><b>CA</b> ${esc(h.ca)}${h.caN ? ' (' + esc(h.caN) + ')' : ''} &nbsp; <b>Iniciativa</b> <button class="chip"` +
      ` data-a="monrol" data-id="${esc(h.id)}" data-k="ini">${sg(monIni(h))}</button>`) +
    (`</p>
 <p style="margin:2px 0"><b>PV</b> ${monPV(h)}${h.pvD ? ' (' + esc(h.pvD) + ')' : ''}</p>${linha('Deslocamento', h.desl)}<hr>
` +
      ` <div class="mini" style="grid-template-columns:repeat(6,minmax(0,1fr));text-align:center;gap:4px">${A.map(a => `<div><b style="font-size:12px">${AB[a]}</b><div>${esc(h.at[a])}</div>${b('chk:' + a, '', monM(h, a))}${b('sv:' + a, 'Salv.', monSv(h, a))}</div>`).join('')}</div>`) +
    (`<hr>
 ${sks.length ? `<p style="margin:2px 0"><b>Perícias</b> ${sks.map(([k, n]) => b('sk:' + k, n, monSk(h, k))).join(' ')}</p>` : ''}
` +
      ` ${linha('Vulnerabilidades', h.vul)}${linha('Resistências', h.res)}${linha('Imunidades', [h.imu, h.imuC].filter(Boolean).join('; '))}
` +
      ` <p style="margin:2px 0">`) +
    `<b>Sentidos</b> ${esc([h.sent, 'Percepção passiva ' + pas].filter(Boolean).join(', '))}</p>${linha('Idiomas', h.idi || '—')}
 <p style="margin:2px 0">` +
    `<b>ND</b> ${esc(h.nd)} (${(ND_XP[h.nd] || 0).toLocaleString('pt-BR')} XP; BP +${pb})</p>`;
  GRUPOS_DE_MONSTRO.forEach(([g, n]) => {
    const L = (h[g] || []).filter(t => t.n);
    if (!L.length) return;
    x +=
      `<h3 style="margin:14px 0 4px;border-bottom:1px solid var(--line)">${n}</h3>` +
      (g === 'le'
        ? `<p class="mute" style="margin:2px 0 6px;font-size:13px">Pode usar ${esc(h.leN)} ações lendárias por rodada, no fim do turno de outra criatura.</p>`
        : '') +
      L.map(t => {
        const i = h[g].indexOf(t),
          at = g !== 'tr' ? monAtk(h, t) : null,
          dn = g !== 'tr' ? monDano(h, t) : '';
        return `<div style="margin:6px 0"><b><i>${esc(t.n)}.</i></b> ${monSelo(h, g, i)}${at != null ? `<i>Ataque${t.al ? ' (' + esc(t.al) + ')' : ''}:</i> <button class="chip" data-a="monatk" data-id="${esc(h.id)}" data-g="${g}" data-i="${i}">${sg(at)} para` + ` acertar</button> ` : ''}${t.cd && t.sv ? `<button class="chip" data-a="monsv" data-id="${esc(h.id)}" data-g="${g}" data-i="${i}" title="Pede a salvaguarda aos alvos marcados` + ` no mapa">🛡 ${AN[t.sv]} CD ${esc(t.cd)}</button> ` : ''}${dn ? `<button class="chip" data-a="mondmg" data-id="${esc(h.id)}" data-g="${g}" data-i="${i}">${esc(dn)}${t.td ? ' ' + esc(t.td) : ''}</button> ` : ''}${esc(t.t || '')}${/conjura/i.test(t.n || '') ? monMgHTML(h) : ''}</div>`;
      }).join('');
  });
  if (h.r) x += `<h3 style="margin:14px 0 4px">Notas</h3><p style="white-space:pre-wrap;margin:0">${esc(h.r)}</p>`;
  return x + `</div>`;
}
