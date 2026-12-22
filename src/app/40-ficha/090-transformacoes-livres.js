/* ================= TRANSFORMAÇÕES LIVRES ================= */
function tfAtiva(f) {
  return (f && f.tfAtiva && (f.tfs || []).find(x => x.id === f.tfAtiva)) || null;
}
function movDe(f) {
  const mv = { ...(spOf(f).mov || {}) },
    TF = tfAtiva(f);
  {
    const L = (f.tl || []).map(t => (TL.T[t.k] || {}).fx || {});
    if (L.some(e => e.nado)) mv.nado = Math.max(+mv.nado || 0, (+spOf(f).m || 9) + L.reduce((a, e) => a + (+e.desl || 0), 0));
  }
  if (TF)
    MOVN.forEach(([q]) => {
      if (+TF[q] > 0) mv[q] = Math.max(+mv[q] || 0, +TF[q]);
    });
  if (TF && TF.paira && mv.voo) mv.paira = true;
  if (!TF && explHab(f) >= 6) {
    const b = (+spOf(f).m || 9) + 1.5;
    mv.nado = Math.max(+mv.nado || 0, b);
    mv.escal = Math.max(+mv.escal || 0, b);
  }
  return mv;
}
const TF_CA = [
  ['nao', 'Não muda'],
  ['bonus', 'Bônus'],
  ['fixo', 'Fixa'],
  ['fixodes', 'Base + DES']
];
function tfHTML(f, c) {
  const L = f.tfs || [],
    A_ = tfAtiva(f);
  return (
    `<div class="card"><h3>Transformações ${A_ ? `<span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">em forma de ${esc(A_.n)}</span>` : ''}</h3>${L.length ? '' : '<p class="mute dica" style="font-size:14px;margin-top:0">Para formas que não vêm ' + 'da classe nem da raça: fruta do diabo, licantropia, maldições, dádivas do mestre…</p>'}
` +
    ` ${L.map((x, i) => {
      const on = f.tfAtiva === x.id,
        rid = 'tf_' + x.id,
        us = +x.usos > 0 ? Math.max(0, +x.usos - (+(f.res || {})[rid] || 0)) : null;
      return (
        `<div class="wp" style="grid-template-columns:auto minmax(0,1fr) auto;gap:10px;${on ? 'background:rgb(245 197 66/.12);border-radius:10px;padding:8px' : ''}">${tokPrevHTML(f, 44, x.img || undefined)}<div>` +
        `<b>${esc(x.n || 'Forma')}</b><small class="mute" style="display:block">${esc(tfResumo(x))}${us != null ? ` · ${us}/${x.usos} uso${+x.usos > 1 ? 's' : ''}` : ''}</small>` +
        (`</div><div class="row" style="gap:6px;flex-wrap:nowrap">${on ? `<button class="btn sm" data-a="tfsai">↩ Voltar</button>` : `<button class="btn sm pri" data-a="tfentra" data-v="${i}"${us === 0 ? ' disabled title="Sem usos até o descanso"' : ''}>Transformar</button>`}<button` +
          ` class="x" data-a="tfed" data-v="${i}" aria-label="Editar ${esc(x.n)}" title="Editar">✎</button>`) +
        `</div></div>`
      );
    }).join('')}
` +
    ` ${
      A_ && (A_.atq || []).filter(a => a.n && a.dado).length
        ? `<div style="margin-top:8px"><b style="font-size:14px">Ataques da forma</b>${A_.atq
            .filter(a => a.n && a.dado)
            .map((a, j) => {
              const k = atkOf(f, tfArma(a), c);
              return (
                `<div class="wp"><div><b>${esc(a.n)}</b><small>${esc(a.dado)} ${esc(a.tipo || '')} · ${AB[k.a]}</small>` +
                `</div><button class="btn sm pri" data-a="tfatk" data-v="${j}">${sg(k.hit)}</button><button class="btn sm" data-a="tfdmg" data-v="${j}">${esc(k.dmg)}</button>` +
                `</div>`
              );
            })
            .join('')}</div>`
        : ''
    }
` +
    ` ${A_ && A_.efx ? `<p style="font-size:14px;margin:8px 0 0;white-space:pre-wrap">${esc(A_.efx)}</p>` : ''}
 <button class="btn sm" style="margin-top:10px"` +
    ` data-a="tfnova">+ Nova transformação</button>` +
    `</div>`
  );
}
function tfResumo(x) {
  const mv = MOVN.filter(([q]) => +x[q] > 0).map(([q, n]) => n.toLowerCase() + ' ' + String(+x[q]).replace('.', ',') + ' m');
  return [
    x.acao || 'Ação',
    x.dur || '',
    +x.desl > 0 ? 'a pé ' + String(+x.desl).replace('.', ',') + ' m' : '',
    ...mv,
    x.caM && x.caM !== 'nao' ? 'CA ' + (x.caM === 'bonus' ? sg(+x.ca || 0) : x.caM === 'fixo' ? +x.ca || 0 : (+x.ca || 10) + '+DES') : '',
    x.tam ? (+x.tam === 1 ? 'Médio' : tamNome(x.tam)) : ''
  ]
    .filter(Boolean)
    .join(' · ');
}
const tfArma = a => ({
  nome: a.n,
  dado: a.dado,
  tipo: a.tipo || 'concussão',
  flag: a.attr === 'f' ? 'f' : '',
  prof: true,
  profMan: true,
  bonus: 0,
  attr: a.attr === 'des' ? 'des' : a.attr === 'f' ? 'auto' : a.attr === 'car' ? 'car' : 'for'
});
let TFE = null;
function tfeNova() {
  return {
    id: uid(),
    n: '',
    orig: '',
    acao: 'Ação bônus',
    dur: '',
    usos: 0,
    rest: 'longo',
    pvt: '',
    img: '',
    tam: '',
    caM: 'nao',
    ca: '',
    desl: '',
    voo: '',
    paira: false,
    nado: '',
    escal: '',
    cav: '',
    dv: '',
    vcega: '',
    res: [],
    imu: [],
    atq: [],
    efx: ''
  };
}
function tfEdHTML() {
  const x = TFE,
    f = F(),
    num = (k, lab, ph) =>
      `<div><label for="tfe-${k}">${lab}</label><input id="tfe-${k}" data-tfe="${k}" type="number" inputmode="decimal" step="0.5" min="0" value="${esc(x[k] ?? '')}"${ph ? ` placeholder="${esc(ph)}"` : ''}>` +
      `</div>`,
    txt = (k, lab, ph) =>
      `<div><label for="tfe-${k}">${lab}</label><input id="tfe-${k}" data-tfe="${k}" value="${esc(x[k] ?? '')}"${ph ? ` placeholder="${esc(ph)}"` : ''}></div>`,
    chip = (k, v) => `<button class="chip ${(x[k] || []).includes(v) ? 'on' : ''}" data-a="tfetog" data-k="${k}" data-v="${v}">${v}</button>`;
  return (
    `<div id="tfEd"><h3>${(f.tfs || []).some(y => y.id === x.id) ? 'Editar' : 'Nova'} transformação</h3>
 <div class="mini">${txt('n', 'Nome da forma', 'Ex.: Forma Morcego')}${txt('orig', 'Origem', 'Ex.: Fruta Komori Komori (Zoan)')}</div>
` +
    ` <label>Aparência do token nesta forma</label>` +
    (`<div class="row" style="gap:12px;align-items:center;flex-wrap:wrap;padding:10px;border-radius:12px;background:repeating-conic-gradient(#d6d3cd` +
      ` 0 25%,#e7e5e0 0 50%) 0 0/20px 20px">${tokPrevHTML(f, 72, x.img || undefined)}<div class="row" style="gap:6px;flex-wrap:wrap">`) +
    `<label class="btn sm" style="cursor:pointer">🖼 ${x.img ? 'Trocar imagem' : 'Enviar imagem'}<input type="file" accept="image/*" hidden data-tfeimg="1">` +
    `</label><button class="btn sm ghost" data-a="tfegen">🧩 Genérico</button>${x.img ? '<button class="btn sm ghost" data-a="tfesemimg">Usar a imagem normal</button>' : ''}</div>` +
    (`</div>
 <div class="mini" style="margin-top:8px"><div class="tamg"><label for="tfe-tam">Tamanho do token</label>${tamSel('id="tfe-tam" data-tfe="tam"', x.tam, ['', 'Não muda'], 'tf')}${tamCx(x.tam, 'tf')}</div>
` +
      `  <div>`) +
    `<label for="tfe-acao">Para transformar</label><select id="tfe-acao" data-tfe="acao">${['Ação', 'Ação bônus', 'Reação', 'Sem ação'].map(v => `<option${x.acao === v ? ' selected' : ''}>${v}</option>`).join('')}</select>` +
    `</div>${txt('dur', 'Duração', 'Ex.: até desfazer, 1 hora')}</div>
 <div class="mini">${num('usos', 'Usos (0 = à vontade)', '0')}<div>` +
    `<label for="tfe-rest">Recupera</label><select id="tfe-rest" data-tfe="rest">${[
      ['curto', 'Descanso curto'],
      ['longo', 'Descanso longo']
    ]
      .map(([v, n]) => `<option value="${v}"${x.rest === v ? ' selected' : ''}>${n}</option>`)
      .join('')}</select>` +
    (`</div>${txt('pvt', 'PV temporários ao transformar', 'Ex.: 2d8+5 ou 10')}</div>
 <label style="margin-top:6px">Corpo na forma <span class="mute"` +
      ` style="font-weight:500">(em branco = igual ao normal)</span>`) +
    `</label>
 <div class="mini"><div><label for="tfe-caM">CA</label><select id="tfe-caM" data-tfe="caM">${TF_CA.map(([v, n]) => `<option value="${v}"${(x.caM || 'nao') === v ? ' selected' : ''}>${n}</option>`).join('')}</select>` +
    (`</div>${x.caM && x.caM !== 'nao' ? num('ca', x.caM === 'bonus' ? 'Bônus de CA' : x.caM === 'fixo' ? 'CA fixa' : 'Base (soma DES)', x.caM === 'fixodes' ? '13' : '2') : ''}${num('desl', 'Deslocamento a pé (m)', 'igual')}</div>
` +
      ` <div class="mini">${MOVN.map(([k, n]) => num(k, n + ' (m)', '0')).join('')}</div>
 <div class="chips" style="margin:6px 0">`) +
    (`<button class="chip ${x.paira ? 'on' : ''}" data-a="tfetog" data-k="paira">🪶 Pode pairar</button></div>
 <div class="mini">${num('dv', 'Visão no escuro (m)', '0')}${num('vcega', 'Percepção às cegas / ecolocalização (m)', '0')}</div>
` +
      ` <label>Resistências na forma</label>`) +
    `<div class="chips">${DTIPOS.map(v => chip('res', v)).join('')}</div>
 <label>Imunidades na forma</label>` +
    (`<div class="chips">${DTIPOS.map(v => chip('imu', v)).join('')}</div>
 <label>Ataques da forma</label>${(x.atq || [])
   .map(
     (a, i) =>
       `<div class="card" style="padding:10px"><div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0 0 8px">` +
       `<input data-tfea="${i}.n" value="${esc(a.n)}" placeholder="Ex.: Mordida" aria-label="Nome do ataque">` +
       `<button class="x" data-a="tferm" data-v="${i}" aria-label="Remover">×</button></div><div class="mini">` +
       `<div><label>Dano</label><input data-tfea="${i}.dado" value="${esc(a.dado)}" placeholder="1d6"></div><div>` +
       `<label>Tipo</label><select data-tfea="${i}.tipo">${DTIPOS.map(d => `<option${a.tipo === d ? ' selected' : ''}>${d}</option>`).join('')}</select>` +
       `</div><div><label>Atributo</label><select data-tfea="${i}.attr">${[
         ['for', 'Força'],
         ['des', 'Destreza'],
         ['f', 'Maior entre FOR e DES'],
         ['car', 'Carisma']
       ]
         .map(([k, n]) => `<option value="${k}"${a.attr === k ? ' selected' : ''}>${n}</option>`)
         .join('')}</select>` +
       `</div></div></div>`
   )
   .join('')}
` +
      ` <button class="btn sm" data-a="tfeadd">+ Ataque</button>
 <div>`) +
    (`<label for="tfe-efx">Outros efeitos e lembretes</label><textarea id="tfe-efx" data-tfe="efx" style="min-height:70px" placeholder="Ex.:` +
      ` vantagem em Percepção pela audição; não pode nadar (usuário de fruta).">${esc(x.efx || '')}</textarea>`) +
    (`</div>
 <p id="tfeerr" style="color:var(--acc);margin:6px 0 0"></p>
 <div class="row" style="justify-content:space-between;margin-top:10px;gap:8px">${(f.tfs || []).some(y => y.id === x.id) ? '<button class="btn ghost" data-a="tfedel" style="color:var(--acc)">Apagar</button>' : '<span></span>'}<span` +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="tfesalva">Salvar</button>` +
    `</span></div></div>`
  );
}
function tfeRender() {
  modal(tfEdHTML());
}
async function tfToken(f, on, x) {
  if (!SES || typeof aoeMeuTok !== 'function') return;
  const t = aoeMeuTok();
  if (!t) return;
  const d = t.dados || {};
  if (on) {
    const patch = { forma: 1, tf: x.id, nome2: x.n };
    if (d.tf === undefined && d.nome2 !== undefined) patch.nome2o = d.nome2;
    if (x.tam && +x.tam !== +t.tam) {
      patch.tamo = d.tamo || +t.tam || 1;
      t.tam = +x.tam;
      mpSnap(t);
      await tokCols(t.id, { tam: t.tam, x: t.x, y: t.y });
    }
    if (x.img) MP.imgs2[t.id] = x.img;
    await mpDadosSalva(t, patch, x.img ? { i2: x.img } : undefined);
    t.tam = +x.tam || t.tam;
    mpToksRender();
  } else {
    const patch = { forma: undefined, tf: undefined, nome2: d.nome2o, nome2o: undefined, tamo: undefined };
    if (d.tamo) {
      t.tam = +d.tamo;
      mpSnap(t);
      await tokCols(t.id, { tam: t.tam, x: t.x, y: t.y });
    }
    await mpDadosSalva(t, patch);
  }
}
