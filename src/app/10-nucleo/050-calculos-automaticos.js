/* ================= CÁLCULOS AUTOMÁTICOS ================= */
/* ---------- Armas, armaduras e escudos que o personagem possui ---------- */
// Escudo +1 a +3 e Armadura +1 a +3: chave antiga (talentos.js) ou a do catálogo dos livros (m_arm1), que é a que a loja mostra
const EH_ESCUDO_ANTIGO = /^(m_)?esc[123]$/,
  EH_ARMADURA_ANTIGA = /^(m_)?arm[123]$/;
const bonusDeDanoDe = a => (a.bdano !== undefined && a.bdano !== '' ? +a.bdano || 0 : +a.bonus || 0);
const bonusDoEscudo = x => (x.base === undefined || x.base === '' ? 2 : +x.base || 0);
const itemFunciona = x => !(x.sintReq && !x.sint);
const escTotal = x => bonusDoEscudo(x) + (itemFunciona(x) ? +x.bonus || 0 : 0);
function atualizaDefesas(ficha) {
  ficha.armas = ficha.armas || [];
  ficha.armas.forEach(a => {
    if (a.ativa === undefined) a.ativa = true;
    if (ehSw(ficha)) swReconheceArma(a);
  });
  juntaArmasIguais(ficha); // 052
  if (typeof itensPegamDoCatalogo === 'function') itensPegamDoCatalogo(ficha); // poderes e cargas novos do catálogo (40-ficha/229)
  if (ficha.defesa) {
    defesaItens(ficha);
    return;
  }
  ficha.defesa = [];
  ficha.defArm = '';
  ficha.defEsc = '';
  if (ficha.armadura && ficha.armadura !== 'nenhuma' && ARMADURAS[ficha.armadura]) {
    const id = uid();
    ficha.defesa.push({ id, t: 'armadura', k: ficha.armadura, n: ARMADURAS[ficha.armadura][0], bonus: 0, kg: PESO_DA_ARMADURA[ficha.armadura] || 0 });
    ficha.defArm = id;
  }
  if (ficha.escudo) {
    const id = uid();
    ficha.defesa.push({ id, t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
    ficha.defEsc = id;
  }
  defesaItens(ficha);
}
/* escudo ou armadura mágica no inventário vira (ou melhora) o da defesa: "Escudo +1" = escudo de +2 com +1 */
function defesaItens(ficha) {
  if (typeof defesasDoCatalogo === 'function') defesasDoCatalogo(ficha); // armadura e escudo mágicos da lista de itens vão para as defesas (40-ficha/229)
  (ficha.itens || []).slice().forEach(item => {
    const doCatalogo = TALENTOS_E_ITENS.I[item.k] || {},
      efeito = item.fx || doCatalogo.fx;
    if (!efeito || !+efeito.ca || !item.eq) return;
    const nome = String(item.n || doCatalogo.n || ''),
      hb = !!(item.k && item.k.startsWith('hb_'));
    const ehEsc = EH_ESCUDO_ANTIGO.test(item.k) || (hb && /escudo/i.test(nome)),
      ehArm = !ehEsc && (EH_ARMADURA_ANTIGA.test(item.k) || (hb && /armadura|cota|couro|placa|brunea|gib[aã]o|camis[aã]o|meia/i.test(nome)));
    if (ehEsc && !ficha.defesa.find(y => y.id === ficha.defEsc)) {
      const id = uid();
      ficha.defesa.push({ id, t: 'escudo', n: 'Escudo', base: 2, bonus: 0, kg: 3 });
      ficha.defEsc = id;
      ficha.escudo = true;
    }
    const alvo = ehEsc ? ficha.defesa.find(y => y.id === ficha.defEsc) : ehArm ? ficha.defesa.find(y => y.id === ficha.defArm) : null;
    if (!alvo) return;
    alvo.bonus = (+alvo.bonus || 0) + +efeito.ca;
    alvo.n = EH_ARMADURA_ANTIGA.test(item.k) ? alvo.n + ' +' + efeito.ca : nome;
    const rest = { ...efeito };
    delete rest.ca;
    if (Object.keys(rest).length) alvo.fx = rest;
    if (doCatalogo.sint) {
      alvo.sintReq = true;
      alvo.sint = !!item.sint;
    }
    const ob = item.obs || (hb ? doCatalogo.r : '') || '';
    if (ob) alvo.obs = ob;
    ficha.itens.splice(ficha.itens.indexOf(item), 1);
  });
}
function sincronizaDefesa(ficha) {
  const defesa = ficha.defesa.find(x => x.id === ficha.defArm && x.t === 'armadura'),
    e = ficha.defesa.find(x => x.id === ficha.defEsc && x.t === 'escudo');
  ficha.armadura = defesa && ARMADURAS[defesa.k] ? defesa.k : 'nenhuma';
  ficha.escudo = !!e;
  if (!defesa) ficha.defArm = '';
  if (!e) ficha.defEsc = '';
}
const defesasEmUso = f => (f.defesa || []).filter(x => x.id === f.defArm || x.id === f.defEsc);
function defesaCA(ficha) {
  let s = 0;
  const a = (ficha.defesa || []).find(x => x.id === ficha.defArm),
    e = (ficha.defesa || []).find(x => x.id === ficha.defEsc);
  if (a && ARMADURAS[a.k] && itemFunciona(a)) s += +a.bonus || 0;
  if (e) s += escTotal(e);
  return s;
}
/* com quantos itens dá para se sintonizar: 3; artífice 4 no 10º, 5 no 14º e 6 no 18º; ladrão de 2024 (Usar Dispositivo Mágico, 13º) 4 */
function limiteDeSintonia(ficha) {
  const nivel = c => +((ficha.classes || []).find(x => x.c === c) || {}).n || 0,
    artifice = nivel('artifice'),
    ladrao = ficha.sis !== '2014' && nivel('ladino') >= 13 && /(^|_)(ladrao|gatuno)$/.test((ficha.classes.find(x => x.c === 'ladino') || {}).sk || '');
  return Math.max(artifice >= 18 ? 6 : artifice >= 14 ? 5 : artifice >= 10 ? 4 : 3, ladrao ? 4 : 3);
}
/* a versão das regras de uma classe: '2014', '2024' ou, para o Artífice da Forja do Artífice, '2024ef' (REGRAS_DND.doNivel) */
function edicaoDaClasse(ficha, classe, subclasse) {
  if (classe !== 'artifice') return ficha.sis;
  const vista = subclasse === undefined && ficha.classes.some(c => c.c === classe) ? ficha : { ...ficha, classes: [{ c: classe, n: 1, sk: subclasse }] };
  return window.ARTIF.novo(vista) ? '2024ef' : ficha.sis;
}
const itensSintonizados = f =>
  (f.itens || []).filter(x => x.sint).length + (f.armas || []).filter(x => x.sint).length + (f.defesa || []).filter(x => x.sint).length;
const pedeSintonia = x => {
  const d = TALENTOS_E_ITENS.I[x.k] || {};
  return x.sintReq !== undefined ? !!x.sintReq : !!d.sint;
};
const efeitosDoItem = x => {
  const d = TALENTOS_E_ITENS.I[x.k] || {};
  return x.fx !== undefined ? x.fx : d.fx;
};
/* ---------- habilidades de item ----------
   x.pw = [{id, n, ac:'ac'|'bo'|'re'|'', ef:''|'slot'|'cura'|'temp'|'rola', v:dado, nv:círculo máximo, max:usos (0 = à vontade), rest}] · usos gastos em f.res['ip_'+id] */
const PODER_ACAO = [
    ['ac', 'Ação'],
    ['bo', 'Ação bônus'],
    ['re', 'Reação'],
    ['', 'Sem ação']
  ],
  PODER_EFEITO = [
    ['', 'Só marcar o uso'],
    ['slot', 'Recupera espaço de magia'],
    ['cura', 'Cura PV'],
    ['temp', 'Dá PV temporários'],
    ['rola', 'Rola um dado']
  ],
  PODER_RE = [
    ['longo', 'Descanso longo'],
    ['curto', 'Descanso curto ou longo'],
    ['longo1d4', '1d4 por descanso longo'],
    ['nunca', 'Não volta sozinho']
  ];
const itemDefesa = x => {
  const d = TALENTOS_E_ITENS.I[x.k] || {};
  return !d.uso && !/^Poção/i.test(x.n || '') && defesasNoTexto([x.obs, d.r].filter(Boolean).join('. ')).length > 0;
};
const poderesDoItem = x => {
  const doCatalogo = TALENTOS_E_ITENS.I[x.k] || {};
  // pwFixo: a regra do item foi corrigida no catálogo e vale também para quem já o tinha na ficha
  const L = x.pw !== undefined && !doCatalogo.pwFixo ? x.pw : doCatalogo.pw;
  return Array.isArray(L) ? L : [];
};
const copiaPoderes = L => (L || []).map(p => ({ ...p, id: uid() }));
/* todas as habilidades da ficha: {p, x:item, nome, on:em uso, falta} */
function poderesDosItens(ficha) {
  const o = [],
    add = (x, nome, usa, tx, rq, arr) =>
      arr.forEach(p => o.push({ p, x, nome, on: usa && !(rq && !x.sint), falta: !usa ? tx : rq && !x.sint ? 'sintonize' : '' }));
  (ficha.itens || []).forEach(x => add(x, x.n, !!x.eq, 'equipe', pedeSintonia(x), poderesDoItem(x)));
  // arma mágica do catálogo (mk): usa as habilidades do catálogo se não tiver as próprias. Com cargas, a linha do inventário do mesmo
  // item (k = mk) já mostra os botões e guarda as cargas: a arma não repete
  const temLinha = x => !!x.mk && (ficha.itens || []).some(item => item.k === x.mk);
  const doCatalogoSemLinha = x => (temLinha(x) ? [] : (TALENTOS_E_ITENS.I[x.mk] || {}).pw || []);
  const daArma = x => x.pw || doCatalogoSemLinha(x);
  (ficha.armas || []).forEach(x => add(x, x.nome, x.ativa !== false, 'ative', !!x.sintReq, daArma(x)));
  const U = defesasEmUso(ficha);
  // escudo do catálogo (Escudo de Repulsão): o editor grava uma lista vazia, que não apaga as habilidades dele
  const daDefesa = x => ((x.pw || []).length ? x.pw : doCatalogoSemLinha(x));
  (ficha.defesa || []).forEach(x => add(x, x.n, U.includes(x), 'vista ou empunhe', !!x.sintReq, daDefesa(x)));
  return o;
}
const poderEfeitoTexto = p =>
  p.ef === 'slot'
    ? 'recupera 1 espaço de magia' + (+p.nv ? ' até o ' + p.nv + 'º círculo' : '')
    : p.ef === 'cura'
      ? 'cura ' + p.v
      : p.ef === 'temp'
        ? p.v + ' PV temporários'
        : p.ef === 'rola'
          ? p.v
          : p.ef === 'magia'
            ? 'conjura' +
              (p.mg.cd ? ' com CD ' + p.mg.cd : p.mg.atk ? ' com ' + comSinal(p.mg.atk) : '') +
              (p.cg ? ', ' + p.cg + (p.cg > 1 ? ' cargas' : ' carga') : '')
            : p.ef === 'repele'
              ? 'joga o atacante a até 4,5 m'
              : p.ef === 'sv'
                ? 'CD ' +
                  p.sv.cd +
                  ' de ' +
                  NOME_DO_ATRIBUTO[p.sv.at] +
                  (p.sv.dano ? ', ' + p.sv.dano + ' ' + (p.sv.tipo === 'sopro' ? 'do tipo do sopro' : p.sv.tipo) : '')
                : p.cg
                  ? p.cg + (p.cg > 1 ? ' cargas' : ' carga')
                  : p.txt || '';
/* nome do botão; a magia guardada no item aparece junto (Arma Encantada: "Conjurar a magia guardada: Bola de Fogo") */
const nomeDoPoder = (p, item, nome) => (p.n || nome) + (p.mg && p.mg.guarda && item && item.mag ? ': ' + item.mag : '');
const poderAcaoTexto = p => (PODER_ACAO.find(a => a[0] === (p.ac || '')) || PODER_ACAO[3])[1];
const recursosDosPoderesDoItem = f =>
  poderesDosItens(f)
    .filter(o => o.on)
    .map(({ p, nome, x }) => ({
      id: 'ip_' + p.id,
      n: nomeDoPoder(p, x, nome),
      max: +p.max || 0,
      rest: +p.max ? p.rest || 'longo' : '',
      info: [p.n && p.n !== nome ? nome : '', poderAcaoTexto(p), poderEfeitoTexto(p)].filter(Boolean).join(' · '),
      ipw: p.id
    }));
function poderLinhas(ficha, x) {
  const L = poderesDosItens(ficha).filter(o => o.x === x);
  return L.map(({ p, nome, on, falta }) => {
    const r = +p.max || 0,
      left = r - Math.min(r, +(ficha.res || {})['ip_' + p.id] || 0),
      semCarga = +p.cg > (+x.cg || 0);
    return (
      `<div class="itpw"><span><b>✦ ${esc(nomeDoPoder(p, x, nome))}</b> <small>` +
      esc(
        [poderAcaoTexto(p), poderEfeitoTexto(p), r ? left + '/' + r + ' · ' + TEXTO_DA_RECARGA[p.rest || 'longo'] : p.cg ? '' : 'à vontade']
          .filter(Boolean)
          .join(' · ')
      ) +
      `</small></span>` +
      `<button class="btn sm" data-a="ipuse"` +
      ` data-v="${esc(p.id)}"${on && (!r || left > 0) && !semCarga ? '' : ' disabled'}` +
      `>${!on ? '⚠ ' + falta : r && left <= 0 ? 'Usada' : semCarga ? 'Sem carga' : 'Usar'}</button>` +
      (p.mg && p.mg.guarda && x.mag ? `<button class="btn sm ghost" data-a="ipmagtroca" data-v="${esc(p.id)}">Trocar magia</button>` : '') +
      `</div>`
    );
  }).join('');
}
/* editor */
let poderesEditados = [];
function poderForm(L, ref) {
  poderesEditados = ref || clone(L || []);
  return `<div class="pwbox"><label style="margin-top:10px">Habilidades do item</label><div id="pwbox">${poderEditorHTML()}</div></div>`;
}
function poderEditorHTML() {
  const op = (L, v) => L.map(([k, n]) => `<option value="${k}"${(v || '') === k ? ' selected' : ''}>${n}</option>`).join('');
  return (
    poderesEditados
      .map(
        (poder, i) =>
          `<div class="card" style="padding:10px;margin-bottom:8px">` +
          `<div class="cr" style="grid-template-columns:minmax(0,1fr) 32px;margin:0 0 8px">` +
          `<input data-pw="${i}.n" value="${esc(poder.n || '')}" maxlength="60" placeholder="Nome. Ex.: Recuperar espaço"` +
          ` aria-label="Nome da habilidade">` +
          `<button class="x" data-a="pwrm" data-v="${i}" aria-label="Remover habilidade">×</button></div>\n <div class="mini">` +
          `<div><label>O que faz</label><select data-pw="${i}.ef">${op(PODER_EFEITO, poder.ef)}</select></div>` +
          `<div><label>Custa</label><select data-pw="${i}.ac">${op(PODER_ACAO, poder.ac)}</select></div></div>\n <div class="mini">` +
          (poder.ef === 'slot'
            ? `<div><label>Até o círculo</label><select data-pw="${i}.nv"><option value="0">Qualquer</option>` +
              [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option value="${n}"${+poder.nv === n ? ' selected' : ''}>${n}º</option>`).join('') +
              `</select></div>`
            : poder.ef
              ? `<div><label>Dado</label><input data-pw="${i}.v" value="${esc(poder.v || '')}" placeholder="Ex.: 2d4+2"></div>`
              : '') +
          `<div><label>Usos (0 = à vontade)</label>` +
          `<input type="number" min="0" max="99" inputmode="numeric" data-pw="${i}.max" value="${+poder.max || 0}"></div>` +
          `<div><label>Recupera em</label>` +
          `<select data-pw="${i}.rest">${op(PODER_RE, poder.rest || 'longo')}</select></div></div></div>`
      )
      .join('') + `<button class="btn sm" data-a="pwadd">+ Habilidade</button>`
  );
}
const redesenhaPoderes = () => {
  const b = $('#pwbox');
  if (b) b.innerHTML = poderEditorHTML();
  previaDoItem();
};
/* confere e devolve a lista; null = dado inválido, já apontado na tela */
{
  const aoMudar = e => {
    const k = e.target && e.target.dataset && e.target.dataset.pw;
    if (k === undefined) return;
    e.stopPropagation();
    const [i, q] = k.split('.'),
      p = poderesEditados[+i];
    if (!p) return;
    p[q] = e.target.value;
    if (q === 'ef' && e.type === 'change') redesenhaPoderes();
    previaDoItem();
  };
  document.addEventListener('input', aoMudar, true);
  document.addEventListener('change', aoMudar, true);
}
/* uso: confere vez e ação, escolhe o espaço e só então gasta */
function usaPoder(id, esp) {
  const ficha = fichaAberta(),
    O = ficha && poderesDosItens(ficha).find(o => o.p.id === id);
  if (!O) return;
  const poder = O.p,
    nome = poder.n || O.nome,
    recurso = 'ip_' + id,
    nada = d => mostraRolagem({ label: nome, total: '—', det: d });
  if (!O.on) return nada('Para usar, ' + O.falta + ' o item ' + esc(O.nome) + '.');
  if (+poder.max && (+(ficha.res || {})[recurso] || 0) >= +poder.max) return nada('Sem usos: ' + TEXTO_DA_RECARGA[poder.rest || 'longo'] + '.');
  if (poder.ef === 'slot' && esp === undefined) {
    const contas = calcula(ficha),
      lista = [];
    (contas.slots || []).forEach((q, j) => {
      const u = Math.min(q, +ficha.slots[j + 1] || 0);
      if (u > 0 && (!+poder.nv || j + 1 <= +poder.nv)) lista.push([String(j + 1), j + 1 + 'º círculo', u]);
    });
    if (contas.pact && Math.min(contas.pact.q, +ficha.pactUsed || 0) > 0 && (!+poder.nv || contas.pact.lv <= +poder.nv))
      lista.push(['p', 'Pacto, ' + contas.pact.lv + 'º círculo', Math.min(contas.pact.q, +ficha.pactUsed)]);
    if (!lista.length) return nada('Nenhum espaço de magia gasto para recuperar.');
    if (lista.length > 1) {
      abreJanela(
        `<h3>✦ ${esc(nome)}</h3><p>Qual espaço você recupera?</p><div style="display:grid;gap:8px">` +
          lista
            .map(
              ([v, n, u]) =>
                `<button class="btn pri" data-a="ipslot" data-v="${esc(id)}" data-k="${v}">${n} ` +
                `<span style="opacity:.8">(${u} gasto${u > 1 ? 's' : ''})</span></button>`
            )
            .join('') +
          `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
      );
      return;
    }
    esp = lista[0][0];
  }
  if (['magia', 'invoca', 'repele', 'feiticaria', 'dissipa'].includes(poder.ef)) return poderDoItem(id); // mod/ficha/227
  if (+poder.cg && (+O.x.cg || 0) < +poder.cg) return nada('Faltam cargas no item.');
  const token = tokenDaFichaAberta();
  if (poder.ef === 'sv' && esp !== 'mirado' && SESSAO && token) return escolheAlvosDoPoder(id); // mira da área ou alvos marcados (mod/ficha/253)
  if (token && iniciativaLigada() && poder.ac && poder.ac !== 're' && !podeAgir(() => usaPoder(id, esp))) return;
  const vai = g => {
    if (g) gastaAcao(g, token);
    let total = '✓',
      det = '';
    mudaFicha(ficha => {
      ficha.res = ficha.res || {};
      if (+poder.max) ficha.res[recurso] = (+ficha.res[recurso] || 0) + 1;
      if (+poder.cg) poderesDosItens(ficha).find(o => o.p.id === id).x.cg -= +poder.cg;
      if (poder.ef === 'slot') {
        if (esp === 'p') {
          ficha.pactUsed = Math.max(0, (+ficha.pactUsed || 0) - 1);
          det = 'Espaço de pacto recuperado';
        } else {
          ficha.slots[esp] = Math.max(0, (+ficha.slots[esp] || 0) - 1);
          det = 'Espaço de ' + esp + 'º círculo recuperado';
        }
      } else if (poder.ef === 'cura') {
        const rolagem = rolaExpressao(poder.v);
        ganhaPv(ficha, calcula(ficha).pv, Math.max(0, rolagem.total));
        if (ficha.pv.atual > 0) ficha.morte = { s: 0, f: 0 };
        total = '+' + rolagem.total;
        det = rolagem.det + ' · PV aplicados';
      } else if (poder.ef === 'temp') {
        const rolagem = rolaExpressao(poder.v),
          q = ganhaPvTemporario(ficha, Math.max(0, rolagem.total), nome);
        total = q.ok ? '+' + rolagem.total : '=' + q.a;
        det = rolagem.det + ' · ' + q.txt;
      } else if (poder.ef === 'mesa') {
        // efeito no seu token da mesa (Botas da Velocidade): poder.m no formato dos efeitos (vel, ac, n...)
        if (token) pedeCondicoes([token.id], poder.cond || [], nome, { src: token.id, q: 'ini', anc: 'src', ...(poder.m || {}) });
        if (token && poder.area && window.criaAreaDoPoder) window.criaAreaDoPoder(token, poder); // Cajado dos Insetos (mod/mesa/227)
        det = poder.txt || (token ? 'efeito no seu token' : 'use na mesa para o efeito valer');
      } else if (poder.ef === 'sv') {
        salvaguardaDoItem(poder, nome, token, O.x); // mod/ficha/214
        det = 'salvaguarda pedida aos alvos marcados';
      } else if (poder.ef === 'rola') {
        const r = rolaExpressao(poder.v);
        total = r.total;
        det = r.det;
      }
      if (+poder.max) det += (det ? ' · ' : '') + 'Restam ' + Math.max(0, +poder.max - ficha.res[recurso]) + ' de ' + poder.max;
    });
    mostraRolagem({ label: nome, total, det });
  };
  if (token && poder.ac && economiaLigada(token)) pedeAcao(poder.ac, vai, { src: token, nome });
  else vai(null);
}
function fontesFx(ficha) {
  const o = [];
  (ficha.itens || []).forEach(x => {
    const e = efeitosDoItem(x);
    if (e && x.eq && !(pedeSintonia(x) && !x.sint) && !(typeof itemNaMontaria === 'function' && itemNaMontaria(ficha, x))) o.push([x.n, e]);
  });
  (ficha.armas || []).forEach(a => {
    if (a.fx && a.ativa !== false && itemFunciona(a)) o.push([a.nome, a.fx]);
  });
  defesasEmUso(ficha).forEach(d => {
    if (d.fx && itemFunciona(d)) o.push([d.n, d.fx]);
  });
  o.push(...swFontesDasModificacoes(ficha));
  if (typeof fontesDasPocoes === 'function') o.push(...fontesDasPocoes(ficha)); // poções (40-ficha/197)
  if (typeof fontesDoArtifice === 'function') o.push(...fontesDoArtifice(ficha)); // Armeiro Infiltrador (40-ficha/204)
  if (typeof fontesDosMutagenicos === 'function') o.push(...fontesDosMutagenicos(ficha)); // Ordem do Mutante (40-ficha/209)
  if (typeof fontesDosArquetipos === 'function')
    o.push(
      ...fontesDosArquetipos(ficha),
      ...fontesDoBardoDosArquetipos(ficha),
      ...fontesDosPatronos(ficha),
      ...fontesDosCirculos(ficha),
      ...fontesDasOrigens(ficha),
      ...fontesDosGuerreiros(ficha),
      ...fontesDosLadinos(ficha),
      ...fontesDosMonges(ficha),
      ...fontesDosPatrulheiros(ficha),
      ...fontesDosTracos(ficha),
      ...fontesDosOficiais(ficha),
      ...fontesDaPedra24(ficha),
      ...fontesDosFas(ficha),
      ...fontesDaFormaAlterada(ficha),
      ...fontesDasClassesDeFas(ficha),
      ...fontesDoJogador(ficha),
      ...fontesDoJogador14(ficha)
    ); // 40-ficha/230 a 260
  return o;
}
function textoDosEfeitos(efeito) {
  if (!efeito) return '';
  const partes = [];
  if (efeito.ca) partes.push(comSinal(+efeito.ca) + ' CA');
  if (efeito.sv) partes.push(comSinal(+efeito.sv) + ' salvaguardas');
  if (efeito.chk) partes.push(comSinal(+efeito.chk) + ' testes');
  if (efeito.imgd) partes.push('ataques contra você com desvantagem até sofrer dano'); // mod/mesa/238
  {
    const de = efeito.mcl ? ' (' + ((CLASSES[efeito.mcl] || {}).n || efeito.mcl) + ')' : '';
    if (efeito.atkMag) partes.push(comSinal(+efeito.atkMag) + ' ataque mágico' + de);
    if (efeito.cd) partes.push(comSinal(+efeito.cd) + ' CD de magia' + de);
  }
  if (efeito.sk) for (const k in efeito.sk) partes.push(comSinal(+efeito.sk[k]) + ' ' + (PERICIAS.find(x => x[0] === k) || [k, k])[1]);
  if (efeito.set) for (const a in efeito.set) partes.push(SIGLA_DO_ATRIBUTO[a] + ' ' + efeito.set[a]);
  if (efeito.desl) partes.push(comSinal(+efeito.desl) + ' m de deslocamento');
  if (efeito.deslMin) partes.push('deslocamento ' + efeito.deslMin + ' m');
  const MOVIMENTOS = { voo: 'voo', nado: 'natação', escal: 'escalada' };
  for (const q in MOVIMENTOS) if (efeito[q]) partes.push(MOVIMENTOS[q] + ' ' + (efeito[q] === 'desl' ? 'igual ao deslocamento' : efeito[q] + ' m'));
  if (efeito.skv)
    partes.push(
      'vantagem em ' +
        Object.keys(efeito.skv)
          .map(k => NOME_DA_PERICIA[k] || k)
          .join(' e ')
    );
  if (efeito.iniVant) partes.push('vantagem na iniciativa');
  if (efeito.pb) partes.push(comSinal(+efeito.pb) + ' de proficiência');
  if (efeito.mais) for (const a in efeito.mais) partes.push(comSinal(efeito.mais[a][0]) + ' ' + SIGLA_DO_ATRIBUTO[a]);
  ['res', 'imu'].forEach(k => {
    if (efeito[k]) partes.push(NOME_DA_DEFESA[k].toLowerCase() + ' a ' + textoDosTiposDeDano({ t: tiposDe(efeito[k]) }));
  });
  return partes.join(', ');
}
/* os do SW5e que não existem no D&D */
const TIPOS_DO_SW = ['cinético', 'íon', 'sônico'];
/* opções de tipo de dano para qualquer editor: tipo escrito à mão não casa com resistência nem com o combate automático.
   Um valor de antes que não esteja na lista continua aparecendo. */
function opcoesDeTipoDeDano(atual, vazio = 'Escolha…') {
  const tipos = [...TIPOS_DE_DANO, ...(modoDoSite() === 'sw5e' ? TIPOS_DO_SW : [])];
  const valor = String(atual || '').trim();
  const daLista = tipos.find(tipo => tipo === valor.toLowerCase());
  return (
    `<option value="">${vazio}</option>` +
    tipos.map(tipo => `<option${tipo === daLista ? ' selected' : ''}>${tipo}</option>`).join('') +
    (valor && !daLista ? `<option selected>${esc(valor)}</option>` : '')
  );
}
const defesaOpcoes = v =>
  `<option value="">—</option>` +
  TIPOS_DE_DANO.map(n => `<option${v === n ? ' selected' : ''}>${n}</option>`).join('') +
  `<option value="físico"${v === 'físico' ? ' selected' : ''}>dano físico</option>` +
  `<option value="todos"${v === 'todos' ? ' selected' : ''}>todo dano</option>` +
  (v && !TIPOS_DE_DANO.includes(v) && v !== 'físico' && v !== 'todos' ? `<option selected>${esc(v)}</option>` : '');
/* as classes do D&D, sem as do SW5e (a Oficina e os itens mágicos são do D&D) */
const classesDnd = () => Object.fromEntries(Object.entries(CLASSES).filter(([, classe]) => !ehPacoteSw(classe.pk)));
const maestriaOpcoes = v =>
  `<option value="">Todas as magias</option>` +
  Object.entries(classesDnd())
    .sort((a, b) => a[1].n.localeCompare(b[1].n, 'pt'))
    .map(([k, x]) => `<option value="${k}"${v === k ? ' selected' : ''}>Só de ${esc(x.n)}</option>`)
    .join('');
function fxForm(prefixo, e, noCa) {
  e = e || {};
  const sa = e.set ? Object.keys(e.set)[0] : '',
    sv = sa ? e.set[sa] : 0,
    n = (id, l, v) =>
      `<div><label for="${prefixo}-${id}">${l}</label><input id="${prefixo}-${id}" type="number" min="0" max="30" inputmode="numeric" value="${+v || 0}"></div>`;
  return (
    `<label style="margin-top:8px">Outros bônus automáticos (enquanto em uso/sintonizado)</label>` +
    `<div class="mini">${noCa ? '' : n('ca', '+ CA', e.ca)}${n('sv', '+ salvaguardas', e.sv)}${n('chk', '+ testes de atributo', e.chk)}${n('am', '+ ataque mágico', e.atkMag)}${n('cd', '+ CD de magia', e.cd)}` +
    `<div><label for="${prefixo}-mcl">Ataque e CD valem para</label><select id="${prefixo}-mcl">${maestriaOpcoes(e.mcl)}</select></div>` +
    `<div><label for="${prefixo}-res">Resistência a</label><select id="${prefixo}-res">${defesaOpcoes(e.res)}</select></div>` +
    `<div><label for="${prefixo}-imu">Imunidade a</label><select id="${prefixo}-imu">${defesaOpcoes(e.imu)}</select></div>` +
    `<div><label for="${prefixo}-sa">Fixa atributo em</label><select id="${prefixo}-sa"><option value="">—</option>` +
    ATRIBUTOS.map(a => `<option value="${a}"${a === sa ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
    `</select></div>${n('sv2', 'Valor do atributo', sv)}</div>`
  );
}
function equipamentoDeCriacao(ficha, criacao) {
  const fx = {};
  if (+criacao.sv) fx.sv = +criacao.sv;
  if (+criacao.chk) fx.chk = +criacao.chk;
  if (+criacao.atkMag) fx.atkMag = +criacao.atkMag;
  if (+criacao.cdM) fx.cd = +criacao.cdM;
  if (criacao.mcl && (fx.cd || fx.atkMag)) fx.mcl = criacao.mcl;
  if (criacao.dres) fx.res = criacao.dres;
  if (criacao.dimu) fx.imu = criacao.dimu;
  if (criacao.setA && +criacao.setV) fx.set = { [criacao.setA]: +criacao.setV };
  const sr = !!criacao.sint,
    sint = sr && itensSintonizados(ficha) < limiteDeSintonia(ficha),
    ob = criacao.r || '',
    id = uid();
  if (criacao.sub === 'arma') {
    const arma = ARMAS_DND[+criacao.wb] || ARMAS_DND[0],
      m = String(criacao.ex || '').match(/^(\d*d\d+)\s*(.*)$/);
    if (+criacao.ca) fx.ca = +criacao.ca;
    ficha.armas.push({
      base: arma[0],
      props: propriedadesDaArma(arma[0]),
      nome: criacao.nome,
      dado: arma[1] + (m ? '+' + m[1] : ''),
      tipo: arma[2] + (m && m[2] ? ' + ' + m[2] : ''),
      flag: arma[3],
      prof: true,
      bonus: +criacao.bt || 0,
      bdano: criacao.bd !== undefined ? +criacao.bd || 0 : +criacao.bt || 0,
      mcr: +criacao.mc || 0,
      contra: clone(criacao.contra || []),
      attr: 'auto',
      kg: PESO_DA_ARMA[arma[0]] || 0,
      ativa: true,
      fx: Object.keys(fx).length ? fx : null,
      pw: copiaPoderes(criacao.pw),
      sintReq: sr,
      sint,
      obs: ob
    });
    return;
  }
  const efeitos = Object.keys(fx).length ? fx : null;
  if (criacao.sub === 'armadura') {
    const k = ARMADURAS[criacao.ab] && criacao.ab !== 'nenhuma' ? criacao.ab : 'couro';
    ficha.defesa.push({
      id,
      t: 'armadura',
      k,
      n: criacao.nome,
      bonus: +criacao.ca || 0,
      kg: PESO_DA_ARMADURA[k] || 0,
      fx: efeitos,
      pw: copiaPoderes(criacao.pw),
      sintReq: sr,
      sint,
      obs: ob
    });
    ficha.defArm = id;
  } else {
    ficha.defesa.push({
      id,
      t: 'escudo',
      n: criacao.nome,
      base: criacao.eb !== undefined && criacao.eb !== '' ? +criacao.eb || 0 : 2,
      bonus: +criacao.ca || 0,
      kg: 3,
      fx: efeitos,
      pw: copiaPoderes(criacao.pw),
      sintReq: sr,
      sint,
      obs: ob
    });
    ficha.defEsc = id;
  }
  sincronizaDefesa(ficha);
}
/* descrição do item: linha própria, com “Ler mais” quando passa de 3 linhas */
const itemDescricao = (...L) => {
  const T = [...new Set(L.map(t => String(t || '').trim()).filter(Boolean))];
  return T.length ? `<div class="itd"><p class="clampme">${esc(T.join('\n'))}</p></div>` : '';
};
/* o nome em inglês embaixo do nome no inventário (itens, armaduras e armas do livro); some quando é igual ao português */
function nomeEmInglesNoInventario(ingles, nome) {
  const principal = String(ingles || '').split(' / ')[0];
  if (!principal || tiraAcentos(principal.toLowerCase()) === tiraAcentos(String(nome || '').toLowerCase())) return '';
  return `<i class="mute fen" lang="en" style="display:block;font-size:12.5px">${esc(principal)}</i>`;
}
function itemLinhaHTML(ficha, item, i) {
  const doCatalogo = TALENTOS_E_ITENS.I[item.k] || {},
    fxI = efeitosDoItem(item),
    rq = pedeSintonia(item);
  return (
    `<div class="rs"><div><b>${esc(item.n)}</b>${+item.q > 1 ? ` <span class="mute">×${item.q}</span>` : ''}` +
    nomeEmInglesNoInventario(typeof nomeEmIngles === 'function' ? nomeEmIngles('item', item.k) : '', item.n) +
    `<small>` +
    [
      doCatalogo.rar
        ? ({ Aprimorado: 'aprimorado, ', Modificação: 'modificação, ' }[doCatalogo.cat] || 'mágico ') + doCatalogo.rar + (rq ? ', sintonização' : '')
        : rq
          ? 'requer sintonização'
          : doCatalogo.cat,
      textoDosEfeitos(fxI),
      fxI && ((rq && !item.sint) || !item.eq) ? '⚠ bônus inativos: ' + (rq && !item.sint ? 'sintonize' : 'equipe') + ' para valer' : '',
      item.kg ? String(item.kg).replace('.', ',') + ' kg' : ''
    ]
      .filter(Boolean)
      .map(esc)
      .join(' · ') +
    `</small></div>\n   <div class="ctl">` +
    grupoSelecionadoHTML(ficha, item.grupo, `data-igrp="${i}"`, item.n) +
    (typeof botaoDoTipoDeResistenciaHTML === 'function' ? botaoDoTipoDeResistenciaHTML(item, i) : '') + // 40-ficha/197
    botaoDoExplosivoHTML(ficha, item, i) + // SW5e (40-ficha/223)
    (typeof botaoDaMontariaNoItemHTML === 'function' ? botaoDaMontariaNoItemHTML(ficha, item, i) : '') + // 40-ficha/194
    (typeof botaoDoPergaminhoHTML === 'function' ? botaoDoPergaminhoHTML(item, i) : '') + // 40-ficha/220
    (fxI || poderesDoItem(item).length || itemDefesa(item)
      ? `<button class="chip ${item.eq ? 'on' : ''}" data-a="iteq" data-v="${i}">${item.eq ? 'Equipado' : 'Guardado'}</button>`
      : '') +
    (rq ? `<button class="chip ${item.sint ? 'on' : ''}" data-a="itsint" data-v="${i}">${item.sint ? 'Sintonizado' : 'Sintonizar'}</button>` : '') +
    (doCatalogo.uso || (typeof pocaoComEfeito === 'function' && pocaoComEfeito(item.k))
      ? `<button class="btn sm" data-a="itusar" data-v="${i}">${doCatalogo.come ? 'Comer' : 'Beber'}</button>`
      : doCatalogo.dano || doCatalogo.cd || itemTemBotaoDeCombate(item) // 40-ficha/262
        ? `<button class="btn sm" data-a="italq" data-v="${i}">Usar</button>`
        : '') +
    (item.max
      ? `<div class="step">` +
        `<button data-a="itcg" data-v="${i}" data-d="-1" aria-label="Gastar carga">−</button><b>${item.cg}/${item.max}</b>` +
        `<button data-a="itcg" data-v="${i}" data-d="1" aria-label="Recuperar carga">+</button></div>`
      : `<div class="step"><button data-a="itq" data-v="${i}" data-d="-1" aria-label="Menos">−</button><b>${item.q}</b>` +
        `<button data-a="itq" data-v="${i}" data-d="1" aria-label="Mais">+</button></div>`) +
    `<button class="x" data-a="edtx" data-t="item" data-v="${i}" aria-label="Editar ${esc(item.n)}"` +
    ` title="Editar item">✎</button>` +
    `<button class="x" data-a="itrm" data-v="${i}" aria-label="Remover">×</button>` +
    `</div>${poderLinhas(ficha, item)}${itemDescricao(item.obs, doCatalogo.r)}</div>`
  );
}
const TIPOS_INVOCACAO = [
  ['arma', 'Armas'],
  ['armadura', 'Armaduras'],
  ['escudo', 'Escudos'],
  ['municao', 'Munição e acessórios'],
  ['magico', 'Itens mágicos'],
  ['consumivel', 'Consumíveis (poções, rações…)'],
  ['ferramenta', 'Ferramentas e kits'],
  ['equip', 'Equipamento de aventura'],
  ['outro', 'Outros']
];
const AUTO2T = {
  'Armas e munição': 'municao',
  Mágicos: 'magico',
  Consumíveis: 'consumivel',
  'Ferramentas e kits': 'ferramenta',
  Equipamento: 'equip',
  Outros: 'outro'
};
function atualizaGruposDoInventario(ficha) {
  if (!Array.isArray(ficha.invGrupos)) ficha.invGrupos = [];
  if (ficha.invGrupos.some(g => typeof g === 'string')) {
    const map = {};
    ficha.invGrupos = ficha.invGrupos.map(g => {
      if (typeof g !== 'string') return g;
      const o = { id: uid(), n: g, pai: '', tipos: [] };
      map[g] = o.id;
      return o;
    });
    (ficha.itens || []).forEach(x => {
      if (x.grupo && map[x.grupo]) x.grupo = map[x.grupo];
    });
    if (!ficha.invModo) ficha.invModo = 'manual';
  }
  if (!ficha.invModo) ficha.invModo = 'auto';
}
function entradasDoInventario(ficha) {
  const e = [];
  (ficha.defesa || []).forEach((x, i) => e.push({ k: 'd', i, t: x.t === 'armadura' ? 'armadura' : 'escudo', o: x, kg: +x.kg || 0 }));
  (ficha.armas || []).forEach((x, i) => e.push({ k: 'w', i, t: 'arma', o: x, kg: pesoDaPilha(x) }));
  (ficha.itens || []).forEach((x, i) => e.push({ k: 'i', i, t: AUTO2T[grupoAuto(x)] || 'outro', o: x, kg: (+x.kg || 0) * (+x.q || 1) }));
  return e;
}
function gProficiencia(ficha, g) {
  let d = 0,
    p = g;
  while (p && p.pai && d < 20) {
    p = ficha.invGrupos.find(y => y.id === p.pai);
    d++;
  }
  return d;
}
function caminhoDoGrupo(ficha, g) {
  const n = [];
  let p = g,
    d = 0;
  while (p && d < 20) {
    n.unshift(p.n);
    p = p.pai ? ficha.invGrupos.find(y => y.id === p.pai) : null;
    d++;
  }
  return n.join(' › ');
}
function grupoDe(ficha, en) {
  const G = ficha.invGrupos;
  if (en.o.grupo && G.some(g => g.id === en.o.grupo)) return en.o.grupo;
  let best = '',
    bd = -1;
  G.forEach(g => {
    if ((g.tipos || []).includes(en.t)) {
      const d = gProficiencia(ficha, g);
      if (d > bd) {
        bd = d;
        best = g.id;
      }
    }
  });
  return best;
}
function grupoSelecionadoHTML(ficha, cur, attr, nome) {
  if (ficha.invModo !== 'manual') return '';
  const ok = cur && ficha.invGrupos.some(g => g.id === cur);
  return (
    `<select ${attr} aria-label="Grupo de ${esc(nome)}" title="Mover para outro grupo"` +
    ` style="width:auto;max-width:140px;min-height:34px;font-size:13px;padding:2px 6px">` +
    `<option value=""${ok ? '' : ' selected'}>Pelo tipo (auto)</option>` +
    ficha.invGrupos.map(g => `<option value="${g.id}"${g.id === cur ? ' selected' : ''}>${esc(caminhoDoGrupo(ficha, g))}</option>`).join('') +
    `<option value="__novo">+ Novo grupo…</option></select>`
  );
}
const kgTxt = v => String(Math.round((+v || 0) * 10) / 10).replace('.', ',') + ' kg';
function cabecalhoDoGrupo(id, titulo, quantos, kg, fech, extra) {
  return (
    `<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center;margin:12px 0 4px">` +
    `<button class="btn sm ghost" data-a="gtoggle" data-v="inv:${esc(id)}" aria-expanded="${!fech}"` +
    ` aria-label="${fech ? 'Abrir' : 'Fechar'} ${esc(titulo)}"` +
    ` style="width:34px;padding:0;flex:none">${fech ? '▸' : '▾'}</button>` +
    `<h4 style="margin:0;flex:1;min-width:0;overflow-wrap:anywhere">${esc(titulo)} ` +
    `<span class="mute" style="font-size:13px;font-weight:600">${quantos} · ${kgTxt(kg)}</span></h4>${extra || ''}</div>`
  );
}
function invocacaoAutoHTML(ficha) {
  if (!ficha.itens.length) return '<p class="mute">Nenhum item ainda.</p>';
  const G = {};
  ficha.itens.forEach((x, i) => {
    const g = grupoAuto(x);
    (G[g] = G[g] || []).push(i);
  });
  return ['Armas e munição', 'Mágicos', 'Aprimorados', 'Modificações', 'Consumíveis', 'Ferramentas e kits', 'Equipamento', 'Outros']
    .filter(g => G[g])
    .map(g => {
      const ids = G[g],
        fech = gruposFechados.has('inv:' + g),
        kg = ids.reduce((s2, i) => s2 + (+ficha.itens[i].kg || 0) * (+ficha.itens[i].q || 1), 0);
      return (
        `<div class="invg">${cabecalhoDoGrupo(g, g, ids.length, kg, fech)}` +
        (fech ? '' : ids.map(i => itemLinhaHTML(ficha, ficha.itens[i], i)).join('')) +
        `</div>`
      );
    })
    .join('');
}
function invocacaoManualHTML(ficha, contas) {
  atualizaGruposDoInventario(ficha);
  const en = entradasDoInventario(ficha),
    por = {};
  en.forEach(x => {
    const g = grupoDe(ficha, x);
    (por[g] = por[g] || []).push(x);
  });
  const row = x => (x.k === 'i' ? itemLinhaHTML(ficha, x.o, x.i) : x.k === 'w' ? armaduraLinhaHTML(ficha, x.o, x.i, contas) : defesaLinhaHTML(ficha, x.o, x.i));
  const G = ficha.invGrupos,
    filhos = pid => G.filter(g => (pid ? g.pai === pid : !g.pai || !G.some(y => y.id === g.pai)));
  const tot = (g, d) => {
    const L = por[g.id] || [];
    let quantos = L.length,
      kg = L.reduce((s2, x) => s2 + x.kg, 0);
    if (d < 20)
      filhos(g.id).forEach(h => {
        const t = tot(h, d + 1);
        quantos += t[0];
        kg += t[1];
      });
    return [quantos, kg];
  };
  const bloco = (grupo, nivel) => {
    const fech = gruposFechados.has('inv:' + grupo.id),
      [n, kg] = tot(grupo, 0),
      tipo = (grupo.tipos || []).map(t => (TIPOS_INVOCACAO.find(y => y[0] === t) || [0, t])[1]);
    return (
      `<div class="invg"` +
      (nivel ? ' style="margin-left:10px;padding-left:10px;border-left:2px solid var(--line)"' : '') +
      `>` +
      cabecalhoDoGrupo(
        grupo.id,
        grupo.n,
        n,
        kg,
        fech,
        `<button class="x" data-a="invgedit" data-v="${grupo.id}" aria-label="Editar grupo ${esc(grupo.n)}"` +
          ` title="Editar grupo">✎</button>` +
          `<button class="x" data-a="invgrm" data-v="${grupo.id}" aria-label="Remover grupo ${esc(grupo.n)}"` +
          ` title="Remover grupo">×</button>`
      ) +
      (tipo.length ? `<p class="mute" style="font-size:12px;margin:-2px 0 4px 42px">Entra sozinho: ${esc(tipo.join(', '))}</p>` : '') +
      (fech
        ? ''
        : (por[grupo.id] || []).map(row).join('') +
          (nivel < 6
            ? filhos(grupo.id)
                .map(h => bloco(h, nivel + 1))
                .join('')
            : '')) +
      `</div>`
    );
  };
  const raiz = filhos('')
      .map(g => bloco(g, 0))
      .join(''),
    sem = por[''] || [],
    fs = gruposFechados.has('inv:__sem');
  return (
    (raiz || '<p class="mute">Nenhum grupo ainda. Crie grupos e escolha que tipos de item entram em cada um.</p>') +
    (sem.length
      ? `<div class="invg">` +
        cabecalhoDoGrupo(
          '__sem',
          'Sem grupo',
          sem.length,
          sem.reduce((s2, x) => s2 + x.kg, 0),
          fs
        ) +
        `${fs ? '' : sem.map(row).join('')}</div>`
      : '')
  );
}
function gruposDentro(ficha, id) {
  const o = new Set([id]);
  let mud = true;
  while (mud) {
    mud = false;
    ficha.invGrupos.forEach(g => {
      if (g.pai && o.has(g.pai) && !o.has(g.id)) {
        o.add(g.id);
        mud = true;
      }
    });
  }
  return o;
}
function janelaDoGrupo(ficha, grupo, mover) {
  const proib = grupo ? gruposDentro(ficha, grupo.id) : new Set();
  abreJanela(
    `<h3>${grupo ? 'Editar grupo' : 'Novo grupo'}</h3><div><label for="ig-n">Nome do grupo</label>` +
      `<input id="ig-n" placeholder="Ex.: Armas, Mochila do cavalo, Tesouro" value="${grupo ? esc(grupo.n) : ''}"></div>\n ` +
      `<div><label for="ig-p">Dentro de</label><select id="ig-p"><option value="">Nenhum (grupo principal)</option>` +
      ficha.invGrupos
        .filter(x => !proib.has(x.id))
        .map(x => `<option value="${x.id}"${grupo && grupo.pai === x.id ? ' selected' : ''}>${esc(caminhoDoGrupo(ficha, x))}</option>`)
        .join('') +
      `</select></div>\n <label style="margin-top:8px">Que tipos de item entram sozinhos neste grupo</label>` +
      `<div class="chips">` +
      TIPOS_INVOCACAO.map(
        ([k, n]) =>
          `<label class="chip${grupo && (grupo.tipos || []).includes(k) ? ' on' : ''}" style="cursor:pointer">` +
          `<input type="checkbox" class="igt" value="${k}"${grupo && (grupo.tipos || []).includes(k) ? ' checked' : ''}` +
          ` style="width:16px;min-height:16px;margin:0 6px 0 0">${n}</label>`
      ).join('') +
      `</div>\n ` +
      `<p class="mute" style="font-size:13px;margin:6px 0 0">Itens desses tipos, inclusive os que você adicionar depois,` +
      ` entram aqui automaticamente. Se um tipo estiver em mais de um grupo, vale o subgrupo mais específico. Você ainda pode` +
      ` mover um item à mão pelo seletor dele.</p>\n <div class="row" style="justify-content:flex-end;margin-top:12px">` +
      `<button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="invgok" data-g="${grupo ? grupo.id : ''}"` +
      ` data-m="${mover || ''}">${grupo ? 'Salvar' : mover ? 'Criar e mover' : 'Criar'}</button></div>`
  );
  setTimeout(() => {
    const e = $('#ig-n');
    if (e && !grupo) e.focus();
  }, 50);
}
function novoGrupoInvocacao(mv) {
  janelaDoGrupo(fichaAberta(), null, mv);
}
function defesaLinhaHTML(ficha, defesa, i) {
  const arm = defesa.t === 'armadura',
    uso = arm ? defesa.id === ficha.defArm : defesa.id === ficha.defEsc;
  return (
    `<div class="rs"><div><b>${esc(defesa.n)}</b>` +
    nomeEmInglesNoInventario(typeof nomeEmIngles === 'function' ? nomeEmIngles('armadura', defesa.k) : '', defesa.n) +
    `<small>` +
    [
      arm
        ? `Armadura · CA ${(ARMADURAS[defesa.k] || [0, 0])[1]}${+defesa.bonus ? ' +' + defesa.bonus + ' mágico' : ''}`
        : `Escudo · +${bonusDoEscudo(defesa)} CA${+defesa.bonus ? ' +' + defesa.bonus + ' mágico = +' + (bonusDoEscudo(defesa) + (+defesa.bonus || 0)) : ''}`,
      textoDosEfeitos(defesa.fx),
      defesa.sintReq && !defesa.sint ? '⚠ sintonize para valer o bônus' : '',
      kgTxt(defesa.kg)
    ]
      .filter(Boolean)
      .map(esc)
      .join(' · ') +
    `</small></div><div class="ctl">` +
    grupoSelecionadoHTML(ficha, defesa.grupo, `data-egrp="d:${i}"`, defesa.n) +
    swBotaoModificar(ficha, defesa, 'd', i) +
    (typeof botaoDoTipoDeResistenciaHTML === 'function' ? botaoDoTipoDeResistenciaHTML(defesa, 'd' + i) : '') + // Armadura de Resistência (40-ficha/197)
    `<button class="chip ${uso ? 'on' : ''}" data-a="defuso" data-v="${i}">` +
    (uso ? (arm ? 'Vestida' : 'Empunhado') : arm ? 'Vestir' : 'Empunhar') +
    `</button>` +
    (defesa.sintReq
      ? `<button class="chip ${defesa.sint ? 'on' : ''}" data-a="eqsint" data-t="d" data-v="${i}">${defesa.sint ? 'Sintonizado' : 'Sintonizar'}</button>`
      : '') +
    `<button class="x" data-a="defedit" data-v="${i}" aria-label="Editar ${esc(defesa.n)}" title="Editar">✎</button>` +
    `<button class="x" data-a="defrm" data-v="${i}" aria-label="Remover ${esc(defesa.n)}">×</button>` +
    `</div>${poderLinhas(ficha, defesa)}${itemDescricao(defesa.obs)}</div>`
  );
}
function armaduraLinhaHTML(ficha, arma, i, c) {
  const on = arma.ativa !== false,
    ataque = contaDoAtaque(ficha, arma, c),
    quantas = quantasArmas(arma);
  return (
    `<div class="rs"><div><b>${esc(nomeDaPilha(arma))}</b>` +
    nomeEmInglesNoInventario(typeof nomeEmIngles === 'function' ? nomeEmIngles('arma', arma.base || arma.nome) : '', arma.nome) +
    `<small>` +
    [
      `Arma · ${arma.dado || ''} ${arma.tipo || ''} · acerto ${comSinal(ataque.hit)} · dano ${ataque.dmg}`,
      +arma.bonus || bonusDeDanoDe(arma) ? `mágica: +${+arma.bonus || 0} acerto, +${bonusDeDanoDe(arma)} dano` : '',
      ataque.crit < 20 && margemDaArma(arma) ? `crítico com ${textoDoCritico(ataque.crit)}` : '',
      textoDosEfeitos(arma.fx),
      arma.sintReq && !arma.sint ? '⚠ sintonize para valer o bônus' : '',
      kgTxt(pesoDaPilha(arma)) + (quantas > 1 ? ` (${kgTxt(pesoDaArma(arma))} cada)` : '')
    ]
      .filter(Boolean)
      .map(esc)
      .join(' · ') +
    `</small>${noChaoHTML(ficha, arma, i)}</div><div class="ctl">` +
    grupoSelecionadoHTML(ficha, arma.grupo, `data-egrp="w:${i}"`, arma.nome) +
    swBotaoModificar(ficha, arma, 'w', i) +
    `<button class="chip ${on ? 'on' : ''}" data-a="armativa" data-v="${i}"` +
    ` title="Armas ativas aparecem em Combate">${on ? 'Ativa' : 'Guardada'}</button>` +
    (arma.sintReq
      ? `<button class="chip ${arma.sint ? 'on' : ''}" data-a="eqsint" data-t="w" data-v="${i}">${arma.sint ? 'Sintonizado' : 'Sintonizar'}</button>`
      : '') +
    quantidadeDaArmaHTML(arma, i) +
    `<button class="x" data-a="armedit" data-v="${i}" aria-label="Editar ${esc(arma.nome)}" title="Editar">✎</button>` +
    `<button class="x" data-a="rmarma" data-v="${i}" aria-label="Remover ${esc(nomeDaPilha(arma))}">×</button>` +
    `</div>${poderLinhas(ficha, arma)}${itemDescricao(arma.obs)}</div>`
  );
}
function equipamentoRowsHTML(f, c) {
  const r = [...f.defesa.map((x, i) => defesaLinhaHTML(f, x, i)), ...f.armas.map((a, i) => armaduraLinhaHTML(f, a, i, c))];
  return r.length ? r.join('') : '<p class="mute">Nenhuma arma, armadura ou escudo ainda.</p>';
}
const TIPOS_DE_ITEM_MAGICO = [
  ['maravilhoso', 'Item maravilhoso'],
  ['arma', 'Arma'],
  ['armadura', 'Armadura'],
  ['escudo', 'Escudo'],
  ['anel', 'Anel'],
  ['varinha', 'Varinha, cajado ou bastão'],
  ['pocao', 'Poção'],
  ['pergaminho', 'Pergaminho']
];
const RARS = ['comum', 'incomum', 'raro', 'muito raro', 'lendário', 'artefato'];
/* Editor único de item: usado na ficha (hbe._f) e na Oficina. Trabalha em cima de hbe, um registro tipo 'item'. */
const EFEITO_DE_ITEM_ICONES = {
  maravilhoso: '<path d="M6 4h12l3 5-9 12L3 9Z"/><path d="M3 9h18M9 9l3 12 3-12-2-5h-2Z"/>',
  arma: '<path d="M20 4l-1 5-9 9-3-3 9-9Z"/><path d="M4 14l6 6M7 17l-3 3"/>',
  armadura: '<path d="M8 4 4 7l1 5 2-1v9h10v-9l2 1 1-5-4-3c-1 3-7 3-8 0Z"/><path d="M12 10v10"/>',
  escudo: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6Z"/><path d="M12 7v10M8 11h8"/>',
  anel: '<circle cx="12" cy="15.500" r="5.500"/><path d="M9.500 3h5L17 5.500 12 10 7 5.500ZM7 5.500h10"/>',
  varinha: '<path d="M4 20 14.500 9.500"/><path d="M18 3v5M15.500 5.500h5M20 12v3M11 4v2"/>',
  pocao: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.500 14h9"/>',
  pergaminho: '<path d="M8 4h11v4h-4M15 8V4M15 8v10a2 2 0 0 1-2 2H5v-4h4M8 4a2 2 0 0 0-2 2v10"/><path d="M9 9h3M9 12h3"/>'
};
const EFEITO_DE_ITEM_TN = { varinha: 'Varinha ou cajado', maravilhoso: 'Maravilhoso' };
const EFEITO_DE_ITEM_BONUS = [
  ['ca', 'CA', 'Classe de Armadura'],
  ['sv', 'Salvaguardas', 'Soma em todas'],
  ['chk', 'Testes de atributo', 'Inclui perícias e iniciativa'],
  ['atkMag', 'Ataque mágico', 'Acerto das suas magias'],
  ['cdM', 'CD de magia', 'Dificuldade das suas magias'],
  ['dres', 'Resistência', 'Metade do dano desse tipo'],
  ['dimu', 'Imunidade', 'Nenhum dano desse tipo'],
  ['setA', 'Atributo fixo', 'Se o seu for menor, vira este valor']
];
let bonusAbertos = new Set(),
  refDoEditor = null;
const efeitoDeItemEquipamento = h => ['arma', 'armadura', 'escudo'].includes(h.tp),
  efeitoDeItemSvg = t => `<svg class="iesv" viewBox="0 0 24 24" aria-hidden="true">${EFEITO_DE_ITEM_ICONES[t] || EFEITO_DE_ITEM_ICONES.maravilhoso}</svg>`;
const bonusDoTipo = h => EFEITO_DE_ITEM_BONUS.filter(([k]) => !(k === 'ca' && (h.tp === 'armadura' || h.tp === 'escudo')));
function efeitoDeItemAbre(item, naFicha) {
  criacaoAberta = item;
  item._f = !!naFicha;
  item.tp = EFEITO_DE_ITEM_ICONES[item.tp] ? item.tp : item.sub || (item.uso ? 'pocao' : 'maravilhoso');
  item.rar = item.rar || 'incomum';
  item.pw = item.pw || [];
  item.wb = +item.wb || 0;
  item.contra = item.contra || [];
  item.ab = ARMADURAS[item.ab] && item.ab !== 'nenhuma' ? item.ab : 'couro';
  if (item.eb === undefined || item.eb === '') item.eb = 2;
  if (item.bd === undefined) item.bd = +item.bt || 0;
  const m = String(item.ex || '').match(/^(\S+)\s*(.*)$/);
  item._xd = m ? m[1] : '';
  item._xt = (m && m[2]) || 'fogo';
  bonusAbertos = new Set(
    EFEITO_DE_ITEM_BONUS.map(x => x[0]).filter(k => (k === 'setA' ? item.setA && +item.setV : ['dres', 'dimu'].includes(k) ? item[k] : +item[k]))
  );
  poderesEditados = item.pw;
  abreJanela(efeitoDeItemHTML());
  const M = $('#modalroot .modal');
  M.removeAttribute('data-a');
  if (matchMedia('(pointer:coarse)').matches) document.activeElement.blur();
  previaDoItem();
}
/* redesenha sem perder a rolagem nem o foco */
function redesenhaEditor(foco) {
  const el = document.activeElement,
    dadosDoBotao = (el && el.dataset) || {},
    st = ($('#modalroot .ieb') || {}).scrollTop || 0,
    sel =
      foco ||
      (el && el.id
        ? '#' + el.id
        : dadosDoBotao.a
          ? `[data-a="${dadosDoBotao.a}"]` +
            ['k', 'v', 'd']
              .filter(k => dadosDoBotao[k] !== undefined)
              .map(k => `[data-${k}="${dadosDoBotao[k]}"]`)
              .join('')
          : '');
  $('#modalroot .modal>div').innerHTML = efeitoDeItemHTML();
  $('#modalroot .ieb').scrollTop = st;
  let elemento = null;
  try {
    elemento = sel && $('#modalroot ' + sel);
  } catch (e) {}
  if (elemento) elemento.focus({ preventScroll: !foco });
  previaDoItem();
}
const campoComBotoes = (k, rot, min, max) =>
  `<span class="iest"><button data-a="iemais" data-k="${k}" data-d="-1" aria-label="Diminuir: ${rot}">−</button>` +
  `<input id="ie-${k}" data-ien="${k}" type="number" inputmode="numeric" min="${min}" max="${max}"` +
  ` value="${+criacaoAberta[k] || 0}" aria-label="${rot}">` +
  `<button data-a="iemais" data-k="${k}" data-d="1" aria-label="Aumentar: ${rot}">+</button></span>`;
function efeitoDeItemBonusSec(item, eq) {
  const B = bonusDoTipo(item),
    on = B.filter(x => bonusAbertos.has(x[0])),
    off = B.filter(x => !bonusAbertos.has(x[0]));
  const linha = ([k, n, d]) =>
    `<div class="iebo${k === 'setA' ? ' dois' : ''}"><span>${n}<small>${d}</small></span>` +
    (k === 'dres' || k === 'dimu'
      ? `<select id="ie-${k}" data-ie="${k}" aria-label="${n} a qual dano">${defesaOpcoes(item[k]).replace('>—<', '>Escolha o dano<')}</select>`
      : k === 'setA'
        ? `<select id="ie-setA" data-ie="setA" aria-label="Qual atributo" style="min-width:0">` +
          ATRIBUTOS.map(a => `<option value="${a}"${item.setA === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
          `</select>${campoComBotoes('setV', 'Valor do atributo', 1, 30)}`
        : campoComBotoes(k, n, -5, 10)) +
    `<button class="x" data-a="iebrm" data-k="${k}" aria-label="Remover ${n}">×</button></div>`;
  return (
    `<section class="ies"><h4>${eq ? 'Outros bônus' : 'Bônus'}</h4>` +
    `<p>Entram sozinhos na ficha enquanto o item estiver em uso. Adicione só os que ele tiver.</p>` +
    (on.length
      ? `<div class="iel">${on.map(linha).join('')}` +
        (bonusAbertos.has('atkMag') || bonusAbertos.has('cdM')
          ? `<div class="iebo"><span>Ataque mágico e CD valem para</span>` +
            `<select id="ie-mcl" data-ie="mcl" aria-label="Ataque mágico e CD valem para">${maestriaOpcoes(item.mcl)}</select></div>`
          : '') +
        `</div>`
      : '') +
    (off.length ? `<div class="iead">${off.map(([k, n]) => `<button data-a="iebadd" data-k="${k}">+ ${n}</button>`).join('')}</div>` : '') +
    `</section>`
  );
}
const efeitoDeItemMagia = (k, v, rot) =>
  `<div class="tudo"><label>${rot}</label><div class="seg" role="group" aria-label="${rot}">` +
  [0, 1, 2, 3]
    .map(
      n => `<button data-a="iemag" data-k="${k}" data-v="${n}" class="${v === n ? 'on' : ''}"` + ` aria-pressed="${v === n}">${n ? '+' + n : 'Nenhum'}</button>`
    )
    .join('') +
  `</div></div>`;
const seletorDoEditor = (k, rot, L, v) =>
  `<div><label for="ie-${k}">${rot}</label><select id="ie-${k}" data-ie="${k}">` +
  L.map(([a, n]) => `<option value="${esc(a)}"${String(v) === String(a) ? ' selected' : ''}>${esc(n)}</option>`).join('') +
  `</select></div>`;
const efeitoDeItemVantagem = h =>
  h._sep || +h.bt !== +h.bd || +h.bt > 3 || +h.bt < 0
    ? `<div class="iel"><div class="iebo"><span>Acerto</span>${campoComBotoes('bt', 'Bônus de acerto', -5, 10)}</div>` +
      `<div class="iebo"><span>Dano</span>${campoComBotoes('bd', 'Bônus de dano', -5, 10)}</div></div>`
    : `<button class="lermais" data-a="iesep" style="justify-self:start">Usar valores diferentes para acerto e dano</button>`;
function propriedadesDoItemHTML(item, arma, sel, mag) {
  return arma
    ? `<div class="ie2">` +
        sel(
          'wb',
          'Arma base',
          ARMAS_DND.map((x, i) => [i, x[0] + ' (' + x[1] + ')']),
          item.wb
        ) +
        `<div class="ie2 par"><div><label for="ie-xd">Dano extra</label>` +
        `<input id="ie-xd" data-ie="_xd" value="${esc(item._xd || '')}" placeholder="1d6" autocomplete="off"></div>` +
        sel(
          '_xt',
          'Tipo',
          [...TIPOS_DE_DANO, ...(TIPOS_DE_DANO.includes(item._xt) ? [] : [item._xt])].map(t => [t, t]),
          item._xt
        ) +
        `</div>` +
        campoDaMargemHTML(item) +
        mag('bt', +item.bt === +item.bd ? +item.bt || 0 : -1, 'Bônus mágico no acerto e no dano') +
        `</div>${efeitoDeItemVantagem(item)}`
    : item.tp === 'armadura'
      ? `<div class="ie2">` +
        sel(
          'ab',
          'Armadura base',
          armaduraDoModo(null)
            .filter(([k]) => k !== 'nenhuma')
            .map(([k, v]) => [k, v[0] + ' (CA ' + v[1] + ')']),
          item.ab
        ) +
        `${mag('ca', +item.ca || 0, 'Bônus mágico na CA')}</div>`
      : item.tp === 'escudo'
        ? `<div class="iel">` +
          `<div class="iebo">` +
          `<span>CA do escudo<small>Sem contar o bônus mágico</small></span>${campoComBotoes('eb', 'CA do escudo', 0, 10)}</div>` +
          `</div><div class="ie2">${mag('ca', +item.ca || 0, 'Bônus mágico na CA')}</div>`
        : item.tp === 'pocao'
          ? `<div><label for="ie-uso">Cura ao beber</label>` +
            `<input id="ie-uso" data-ie="uso" value="${esc(item.uso || '')}" placeholder="Ex.: 4d4+4" autocomplete="off"></div>`
          : '';
}
function efeitoDeItemHTML() {
  if (criacaoAberta.tipo === 'eq') return equipamentoHTML();
  const item = criacaoAberta,
    novo = !CRIACOES[item.id],
    eq = efeitoDeItemEquipamento(item),
    arma = item.tp === 'arma',
    sel = seletorDoEditor,
    mag = efeitoDeItemMagia;
  const prop = propriedadesDoItemHTML(item, arma, sel, mag);
  return (
    `<div class="ie" data-rar="${esc(item.rar)}"><div class="ieh"><h3>${novo ? 'Criar item mágico' : 'Editar item'}</h3>` +
    `<button class="x" data-a="iefecha" aria-label="Fechar">×</button></div>\n <div class="ieb">` +
    `<div class="ief">\n <fieldset class="ies"><legend>O que é?</legend><div class="iet">` +
    TIPOS_DE_ITEM_MAGICO.map(
      ([k, n]) =>
        `<button data-a="ietipo" data-v="${k}" class="${item.tp === k ? 'on' : ''}"` +
        ` aria-pressed="${item.tp === k}">${efeitoDeItemSvg(k)}${EFEITO_DE_ITEM_TN[k] || n}</button>`
    ).join('') +
    `</div>\n <div><label for="ie-nome">Nome</label>` +
    `<input id="ie-nome" data-ie="nome" value="${esc(item.nome || '')}" maxlength="80" placeholder="Ex.: Amuleto do Corvo"` +
    ` autocomplete="off"></div>\n <div><label>Raridade</label><div class="ier" role="group" aria-label="Raridade">` +
    RARS.map(
      r =>
        `<button class="ie${item.rar === r ? ' on' : ''}" style="display:inline-flex;height:auto" data-rar="${r}" data-a="ierar"` +
        ` data-v="${r}" aria-pressed="${item.rar === r}"><i></i>${r[0].toUpperCase() + r.slice(1)}</button>`
    ).join('') +
    `</div></div></fieldset>\n ` +
    (prop
      ? `<section class="ies"><h4>${{ arma: 'A arma', armadura: 'A armadura', escudo: 'O escudo', pocao: 'A poção' }[item.tp]}</h4>${prop}</section>`
      : '') +
    (arma ? danoContraNoEditorHTML(item) : '') + // 40-ficha/226
    `\n ${efeitoDeItemBonusSec(item, eq)}\n <section class="ies"><h4>Habilidades</h4>` +
    `<p>O que o item faz quando você o ativa. Cada uma ganha um botão Usar na ficha.</p>${poderForm(null, item.pw)}` +
    (eq
      ? ''
      : `<div class="iel">` +
        `<div class="iebo">` +
        `<span>Cargas<small>Contador solto no inventário, para você gastar à mão</small>` +
        `</span>${campoComBotoes('cargas', 'Cargas', 0, 99)}</div></div>`) +
    `</section>\n <section class="ies"><h4>Detalhes</h4>` +
    `<label class="iesw"><span>Requer sintonização<small>Os bônus só valem com o item sintonizado</small></span>` +
    `<input type="checkbox" id="ie-sint" data-ie="sint"${item.sint ? ' checked' : ''}></label>\n ` +
    (eq
      ? ''
      : `<div style="max-width:160px"><label for="ie-kg">Peso (kg)</label>` +
        `<input id="ie-kg" data-ie="kg" type="number" min="0" step="0.1" inputmode="decimal" value="${esc(item.kg ?? 0)}"></div>`) +
    `\n <div><label for="ie-r">Descrição</label>` +
    `<textarea id="ie-r" data-ie="r" style="min-height:110px"` +
    ` placeholder="Aparência, história e o que mais ele faz">${esc(item.r || '')}</textarea></div></section>\n </div>` +
    `<aside class="iep" aria-label="Como o item fica"><div class="iepc" id="iePrev"></div></aside></div>\n ` +
    `<div class="iefo"><p id="hberr" role="alert"></p>` +
    (novo ? '' : '<button class="btn ghost" data-a="hbdel" style="color:var(--acc)">Apagar</button>') +
    `<button class="btn" data-a="iefecha">Cancelar</button><button class="btn pri" data-a="iesalva">` +
    (novo ? (item._f ? 'Criar e adicionar' : 'Criar item') : 'Salvar') +
    `</button></div></div>`
  );
}
function efeitoDeItemPreviaBonus(item, linhas) {
  const numero = k => +item[k] || 0,
    ok = k => bonusAbertos.has(k) && bonusDoTipo(item).some(x => x[0] === k);
  const de = item.mcl ? ' (' + esc((CLASSES[item.mcl] || {}).n || item.mcl) + ')' : '';
  [
    ['ca', 'CA'],
    ['sv', 'nas salvaguardas'],
    ['chk', 'nos testes de atributo'],
    ['atkMag', 'no ataque mágico' + de],
    ['cdM', 'na CD de magia' + de]
  ].forEach(([k, t]) => {
    if (ok(k) && numero(k)) linhas.push(`<b>${comSinal(numero(k))}</b> ${t}`);
  });
  if (ok('dres') && item.dres) linhas.push('<b>Resistência</b> a ' + esc(item.dres));
  if (ok('dimu') && item.dimu) linhas.push('<b>Imunidade</b> a ' + esc(item.dimu));
  if (ok('setA') && item.setA && numero('setV')) linhas.push(`<b>${NOME_DO_ATRIBUTO[item.setA]}</b> passa a ser ${numero('setV')}`);
  (item.pw || []).forEach(p =>
    linhas.push(
      `<b>${esc(p.n || 'Habilidade')}</b> ` +
        esc(
          [
            poderAcaoTexto(p).toLowerCase(),
            p.ef && p.ef !== 'slot' && !p.v ? '' : poderEfeitoTexto(p),
            +p.max ? p.max + '×, volta em ' + String((PODER_RE.find(r => r[0] === (p.rest || 'longo')) || [])[1]).toLowerCase() : 'à vontade'
          ]
            .filter(Boolean)
            .join(', ')
            .replace('volta em não volta sozinho', 'não volta sozinho')
        )
    )
  );
}
/* mostra o item como ele vai ficar */
function previaDoItem() {
  if (criacaoAberta && criacaoAberta.tipo === 'eq') return equipamentoPrevia();
  const el = $('#iePrev'),
    item = criacaoAberta;
  if (!el || !item || item.tipo !== 'item') return;
  if (item._f && !CRIACOES[item.id]) refDoEditor = item;
  const lista = [],
    nt = (TIPOS_DE_ITEM_MAGICO.find(x => x[0] === item.tp) || [])[1],
    numero = k => +item[k] || 0;
  let base = '';
  if (item.tp === 'arma') {
    const x = ARMAS_DND[item.wb] || ARMAS_DND[0];
    base = x[0];
    lista.push(
      `<b>Dano</b> ${esc(x[1])}${numero('bd') ? comSinal(numero('bd')) : ''} ${esc(x[2])}${item._xd ? ' + ' + esc(item._xd) + ' ' + esc(item._xt) : ''}`
    );
    if (numero('bt')) lista.push(`<b>Acerto</b> ${comSinal(numero('bt'))}`);
    if (numero('mc')) lista.push(previaDaMargem(item));
    danoContraNaPrevia(item, lista);
  } else if (item.tp === 'armadura') {
    const a = ARMADURAS[item.ab] || ARMADURAS.couro;
    base = a[0];
    lista.push(
      `<b>CA</b> ${a[1] + numero('ca')}` +
        (a[2] === 'l' ? ' + DES' : a[2] === 'm' ? ' + DES (até 2)' : '') +
        (numero('ca') ? ` <span class="mute">(${comSinal(numero('ca'))} mágico)</span>` : '')
    );
  } else if (item.tp === 'escudo')
    lista.push(`<b>CA</b> ${comSinal(numero('eb') + numero('ca'))}${numero('ca') ? ` <span class="mute">(${comSinal(numero('ca'))} mágico)</span>` : ''}`);
  else if (item.tp === 'pocao' && item.uso) lista.push(`<b>Ao beber</b> cura ${esc(item.uso)}`);
  efeitoDeItemPreviaBonus(item, lista);
  if (!efeitoDeItemEquipamento(item) && numero('cargas')) lista.push(`<b>${numero('cargas')}</b> carga${numero('cargas') > 1 ? 's' : ''}`);
  const onde =
    item.tp === 'arma'
      ? 'Entra em Combate, já ativa.'
      : item.tp === 'armadura'
        ? 'Entra no inventário, já vestida.'
        : item.tp === 'escudo'
          ? 'Entra no inventário, já empunhado.'
          : 'Entra no inventário da ficha.';
  el.innerHTML =
    `<div class="iept"><span class="ieic">${efeitoDeItemSvg(item.tp)}</span>` +
    `<div><b>${esc(String(item.nome || '').trim() || 'Item sem nome')}</b><small>` +
    esc([EFEITO_DE_ITEM_TN[item.tp] || nt, base.toLowerCase(), item.rar, item.sint ? 'sintonização' : ''].filter(Boolean).join(', ')) +
    `</small></div></div>` +
    (lista.length ? `<ul class="iepl">${lista.map(x => `<li>${x}</li>`).join('')}</ul>` : '') +
    (String(item.r || '').trim() ? `<p class="iepd">${esc(item.r)}</p>` : '') +
    `<p class="iepo">` +
    (item._f && !CRIACOES[item.id]
      ? onde + ' Também fica salvo na Oficina, para usar em outras fichas.'
      : 'Fica na Oficina. Adicione a uma ficha pelo inventário, em Homebrew.') +
    `</p>`;
}
let itemNoEditor = null;
const FORMAS_DE_ATACAR = [
    ['', 'Corpo a corpo', 'Usa FOR'],
    ['f', 'Acuidade', 'FOR ou DES'],
    ['r', 'À distância', 'Usa DES']
  ],
  EQUIPAMENTO_CATALOGO = [
    ['l', 'Leve', 'CA + DES'],
    ['m', 'Média', 'CA + DES até 2'],
    ['p', 'Pesada', 'CA fixa'],
    ['e', 'Escudo', 'Soma na CA']
  ];
function equipamentoArma(arma, modo, i) {
  arma = arma || {};
  // na Oficina, "tipo" é o tipo da criação ('arma') e o dano fica em tipo2: troca antes de ler o tipo de dano
  if (modo === 'hb') arma = { ...arma, tipo: arma.tipo2 };
  const edicao = modo !== 'add',
    tipo = arma.tipo || arma.tipo2 || 'cortante',
    base = arma.base || (edicao ? armaBase(arma) || '' : '');
  return {
    tipo: 'eq',
    tp: 'arma',
    modo,
    i,
    id: modo === 'hb' ? arma.id : '',
    nome: arma.nome || '',
    base: base,
    dado: arma.dado || '1d8',
    td: TIPOS_DE_DANO.includes(tipo) ? tipo : 'outro',
    tdo: TIPOS_DE_DANO.includes(tipo) ? '' : tipo,
    flag: arma.flag || '',
    attr: arma.attr || 'auto',
    bt: +arma.bonus || 0,
    bd: edicao ? bonusDeDanoDe(modo === 'hb' ? { bonus: arma.bonus, bdano: arma.bdano } : arma) : 0,
    mc: +arma.mcr || 0,
    contra: clone(arma.contra || []),
    props: arma.props ? arma.props.slice() : propriedadesDaArma(base),
    pm: arma.profMan === true ? '1' : arma.profMan === false || ((arma.profMan === undefined || arma.profMan === '') && arma.prof === false) ? '0' : '',
    sint: !!arma.sintReq,
    quantas: modo === 'edit' ? quantasArmas(arma) : 1,
    quais: 'todas',
    kg: modo === 'edit' ? pesoDaArma(arma) : (arma.kg ?? 1),
    r: (modo === 'hb' ? arma.r : arma.obs) || '',
    pw: clone(arma.pw || []),
    ...equipamentoDeEfeitoVisual(arma.fx)
  };
}
const equipamentoArmd = h => ({
  tipo: 'eq',
  tp: h.cat === 'e' ? 'escudo' : 'armadura',
  modo: 'hb',
  id: h.id,
  nome: h.nome || '',
  cat: h.cat || 'm',
  cab: +h.ca || 0,
  kg: +h.kg || 0,
  r: h.r || '',
  pw: []
});
function equipamentoDeEfeitoVisual(efeito) {
  efeito = efeito || {};
  const a = efeito.set ? Object.keys(efeito.set)[0] : '';
  return {
    ca: +efeito.ca || 0,
    sv: +efeito.sv || 0,
    chk: +efeito.chk || 0,
    atkMag: +efeito.atkMag || 0,
    cdM: +efeito.cd || 0,
    mcl: efeito.mcl || '',
    dres: efeito.res || '',
    dimu: efeito.imu || '',
    setA: a,
    setV: a ? +efeito.set[a] : 0
  };
}
function equipamentoEfeitoVisual(item, old) {
  const efeito = {},
    aberto = k => bonusAbertos.has(k) && bonusDoTipo(item).some(x => x[0] === k);
  for (const k in old || {}) if (!['ca', 'sv', 'chk', 'atkMag', 'cd', 'set', 'mcl', 'res', 'imu'].includes(k)) efeito[k] = old[k];
  [
    ['ca', 'ca'],
    ['sv', 'sv'],
    ['chk', 'chk'],
    ['atkMag', 'atkMag'],
    ['cdM', 'cd']
  ].forEach(([a, b]) => {
    if (aberto(a) && +item[a]) efeito[b] = +item[a];
  });
  if (item.mcl && (efeito.cd || efeito.atkMag)) efeito.mcl = item.mcl;
  if (aberto('dres') && item.dres) efeito.res = item.dres;
  if (aberto('dimu') && item.dimu) efeito.imu = item.dimu;
  if (aberto('setA') && item.setA && +item.setV) efeito.set = { [item.setA]: +item.setV };
  return Object.keys(efeito).length ? efeito : null;
}
function abreEditorDeItem(h) {
  criacaoAberta = h;
  bonusAbertos = new Set(
    bonusDoTipo(h)
      .map(x => x[0])
      .filter(k => (k === 'setA' ? h.setA && +h.setV : ['dres', 'dimu'].includes(k) ? h[k] : +h[k]))
  );
  if (h.modo === 'hb') bonusAbertos.clear();
  poderesEditados = h.pw;
  abreJanela(efeitoDeItemHTML());
  $('#modalroot .modal').removeAttribute('data-a');
  if (matchMedia('(pointer:coarse)').matches) document.activeElement.blur();
  previaDoItem();
}
const equipamentoCelula = h => (h.td === 'outro' ? String(h.tdo || '').trim() || 'outro' : h.td);
/* a arma como ela vai para a ficha */
const equipamentoMonta = (arma, old) => ({
  base: arma.base,
  nome: String(arma.nome || '').trim() || arma.base || 'Arma',
  dado: String(arma.dado || '').trim(),
  tipo: equipamentoCelula(arma),
  flag: arma.flag,
  props: arma.props.slice(),
  profMan: arma.pm === '' ? '' : arma.pm === '1',
  prof: undefined,
  bonus: +arma.bt || 0,
  bdano: +arma.bd || 0,
  mcr: +arma.mc || 0,
  contra: danosContraProntos(arma),
  attr: arma.attr,
  kg: Math.max(0, +arma.kg || 0),
  sintReq: !!arma.sint,
  fx: equipamentoEfeitoVisual(arma, old && old.fx),
  pw: arma.pw,
  obs: arma.r || ''
});
function detalhesDoEquipamentoHTML(item, arma, hb, segs) {
  return (
    `<section class="ies"><h4>Detalhes</h4>` +
    (arma && !hb
      ? `<div class="ie2">` +
        segs(
          'pm',
          [
            ['', 'Automática'],
            ['1', 'Sim'],
            ['0', 'Não']
          ],
          item.pm,
          'Sou proficiente com ela?'
        ) +
        seletorDoEditor('attr', 'Atributo do ataque', [['auto', 'Pelo tipo de ataque'], ...ATRIBUTOS.map(a => [a, NOME_DO_ATRIBUTO[a]])], item.attr) +
        `<div><label for="ie-kg">Peso (kg)</label>` +
        `<input id="ie-kg" data-ie="kg" type="number" min="0" step="0.1" inputmode="decimal" value="${esc(item.kg)}"></div></div>`
      : `<div style="max-width:160px"><label for="ie-kg">Peso (kg)</label>` +
        `<input id="ie-kg" data-ie="kg" type="number" min="0" step="0.1" inputmode="decimal" value="${esc(item.kg)}"></div>`) +
    `\n ` +
    (hb && !arma
      ? ''
      : `<label class="iesw">` +
        `<span>Requer sintonização<small>O bônus mágico e os outros só valem com ela sintonizada</small></span>` +
        `<input type="checkbox" id="ie-sint" data-ie="sint"${item.sint ? ' checked' : ''}></label>`) +
    `\n`
  );
}
/* modelo, dano, alcance, bônus mágico e propriedades */
function camposDaArmaHTML(arma, segs, nome) {
  return (
    (arma.quantas > 1
      ? `<section class="ies"><div class="ie2">` +
        segs(
          'quais',
          [
            ['todas', `Todas as ${arma.quantas}`],
            ['uma', 'Só uma', 'Ela sai da pilha']
          ],
          arma.quais,
          'O que você quer mudar?'
        ) +
        `</div></section>`
      : '') +
    `<section class="ies"><div><label for="ie-base">Arma modelo</label>` +
    `<select id="ie-base" data-ie="base">${armaOpcoes(arma.base)}</select>` +
    `<p class="mute" id="ie-bi" style="font-size:14px;line-height:1.5;margin:8px 0 0">` +
    (arma.base
      ? 'Dano, tipo, propriedades e peso vieram do modelo. Mude o que for diferente.'
      : 'Escolha uma arma parecida para preencher quase tudo sozinho, ou monte do zero.') +
    `</p></div>${nome}</section>\n <section class="ies"><h4>Ataque</h4>` +
    `<div class="ie2">${segs('flag', FORMAS_DE_ATACAR, arma.flag, 'Como ela ataca')}<div><label for="ie-dado">Dano</label>` +
    `<input id="ie-dado" data-ie="dado" value="${esc(arma.dado)}" placeholder="1d8" autocomplete="off"></div>` +
    seletorDoEditor('td', 'Tipo de dano', [...TIPOS_DE_DANO.map(t => [t, t]), ['outro', 'outro…']], arma.td) +
    (arma.td === 'outro'
      ? `<div class="tudo"><label for="ie-tdo">Qual tipo?</label>` +
        `<input id="ie-tdo" data-ie="tdo" value="${esc(arma.tdo || '')}" placeholder="Ex.: sangue, ou cortante + fogo"` +
        ` autocomplete="off"></div>`
      : '') +
    campoDaMargemHTML(arma) +
    efeitoDeItemMagia('bt', +arma.bt === +arma.bd ? +arma.bt || 0 : -1, 'Bônus mágico no acerto e no dano') +
    `</div>${efeitoDeItemVantagem(arma)}\n <div><label>Propriedades</label>` +
    `<div class="iepr" role="group" aria-label="Propriedades">` +
    PROPRIEDADES_DA_ARMA.map(
      ([k, n]) => `<button data-a="eqprop" data-v="${k}" class="${arma.props.includes(k) ? 'on' : ''}" aria-pressed="${arma.props.includes(k)}">${n}</button>`
    ).join('') +
    `</div></div></section>` +
    danoContraNoEditorHTML(arma)
  );
}
function equipamentoHTML() {
  const item = criacaoAberta,
    arma = item.tp === 'arma',
    hb = item.modo === 'hb',
    novo = item.modo === 'add' || (hb && !CRIACOES[item.id]),
    segs = (k, L, v, rot) =>
      `<div class="tudo"><label>${rot}</label><div class="seg ieal" role="group" aria-label="${rot}">` +
      L.map(
        ([a, n, d]) =>
          `<button data-a="eqset" data-k="${k}" data-v="${a}" class="${v === a ? 'on' : ''}"` +
          ` aria-pressed="${v === a}">${n}${d ? `<small>${d}</small>` : ''}</button>`
      ).join('') +
      `</div></div>`;
  const tit = arma
    ? novo
      ? hb
        ? 'Criar arma'
        : 'Arma personalizada'
      : 'Editar arma'
    : hb
      ? novo
        ? 'Criar armadura ou escudo'
        : 'Editar armadura ou escudo'
      : item.tp === 'armadura'
        ? 'Editar armadura'
        : 'Editar escudo';
  const nome =
    `<div><label for="ie-nome">Nome</label>` +
    `<input id="ie-nome" data-ie="nome" value="${esc(item.nome)}" maxlength="80" placeholder="` +
    (arma ? 'Ex.: Lâmina Wuju' : item.tp === 'escudo' ? 'Ex.: Broquel do Javali' : 'Ex.: Cota de Escamas Negras') +
    `" autocomplete="off"></div>`;
  const corpo = arma
    ? camposDaArmaHTML(item, segs, nome)
    : hb
      ? `<section class="ies">${nome}<div class="ie2">${segs('cat', EQUIPAMENTO_CATALOGO, item.cat, 'Tipo')}</div>` +
        `<div class="iel"><div class="iebo"><span>${item.cat === 'e' ? 'Bônus de CA' : 'CA base'}<small>` +
        (item.cat === 'e' ? 'Um escudo comum dá +2' : 'Couro é 11, cota de malha é 16') +
        `</small></span>` +
        campoComBotoes('cab', item.cat === 'e' ? 'Bônus de CA' : 'CA base', 0, 30) +
        `</div></div></section>`
      : `<section class="ies">${nome}` +
        (item.tp === 'escudo'
          ? `<div class="iel">` +
            `<div class="iebo">` +
            `<span>CA do escudo<small>Sem contar o bônus mágico</small></span>${campoComBotoes('eb', 'CA do escudo', 0, 10)}</div>` +
            `</div>`
          : '') +
        `<div class="ie2">` +
        (item.tp === 'armadura'
          ? seletorDoEditor(
              'ab',
              'Armadura base',
              armaduraDoModo(null)
                .filter(([k]) => k !== 'nenhuma')
                .map(([k, v]) => [k, v[0] + ' (CA ' + v[1] + ')']),
              item.ab
            )
          : '') +
        `${efeitoDeItemMagia('ca', +item.ca || 0, 'Bônus mágico na CA')}</div></section>`;
  const det =
    `${detalhesDoEquipamentoHTML(item, arma, hb, segs)} <div><label for="ie-r">${hb ? 'Descrição' : 'Anotação'}</label>` +
    `<textarea id="ie-r" data-ie="r" style="min-height:90px"` +
    ` placeholder="Aparência, história e o que mais ela faz">${esc(item.r)}</textarea></div>` +
    (hb ? `<p>Para ter raridade, bônus e habilidades, crie na aba Itens, escolhendo o tipo ${arma ? 'Arma' : 'Armadura ou Escudo'}.</p>` : '') +
    `</section>`;
  return (
    `<div class="ie"><div class="ieh"><h3>${tit}</h3>` +
    `<button class="x" data-a="iefecha" aria-label="Fechar">×</button></div><div class="ieb"><div class="ief">${corpo}` +
    (hb
      ? ''
      : `${efeitoDeItemBonusSec(item, true)}<section class="ies"><h4>Habilidades</h4>` +
        `<p>O que ela faz quando você a ativa. Cada uma ganha um botão Usar na ficha.</p>${poderForm(null, item.pw)}</section>`) +
    `${det}</div><aside class="iep" aria-label="Como fica"><div class="iepc" id="iePrev"></div></aside></div>\n ` +
    `<div class="iefo"><p id="hberr" role="alert"></p>` +
    (hb && !novo ? '<button class="btn ghost" data-a="hbdel" style="color:var(--acc)">Apagar</button>' : '') +
    `<button class="btn" data-a="iefecha">Cancelar</button>` +
    `<button class="btn pri" data-a="eqsalva">${novo ? (hb ? 'Criar' : 'Adicionar') : 'Salvar'}</button></div></div>`
  );
}
function equipamentoPrevia() {
  const el = $('#iePrev'),
    item = criacaoAberta;
  if (!el) return;
  if (item.modo === 'add') itemNoEditor = item;
  const lista = [],
    numero = k => +item[k] || 0;
  let sub,
    ic = item.tp,
    pe = '';
  if (item.tp === 'arma') {
    sub = ['Arma', item.base ? item.base.toLowerCase() : ''].filter(Boolean).join(', ');
    lista.push(`<b>Dano</b> ${esc(item.dado || '?')}${numero('bd') ? comSinal(numero('bd')) : ''} ${esc(equipamentoCelula(item))}`);
    if (numero('bt')) lista.push(`<b>Acerto</b> ${comSinal(numero('bt'))}`);
    if (numero('mc')) lista.push(previaDaMargem(item));
    danoContraNaPrevia(item, lista);
    const ficha = item.modo !== 'hb' && fichaAberta();
    if (ficha) {
      try {
        leExpressao(String(item.dado));
        const a = equipamentoMonta(item),
          k = contaDoAtaque(ficha, { ...a, ativa: true, sint: true }, calcula(ficha));
        lista.push(`<b>Com ${esc(ficha.nome || 'esta ficha')}</b> ${comSinal(k.hit)} para acertar, ${esc(k.dmg)} de dano`);
      } catch (e) {}
    }
    const pr = [...(item.flag === 'f' ? ['Acuidade'] : []), ...item.props.map(k => (PROPRIEDADES_DA_ARMA.find(x => x[0] === k) || [undefined, k])[1])];
    if (pr.length) lista.push(`<b>Propriedades</b> ${esc(pr.join(', ').toLowerCase())}`);
    if (item.base) {
      const inf = armaInfoHTML(item.base, ficha || null)
        .split('<br>')
        .filter(x => !/^<b>Propriedades/.test(x));
      inf.forEach(x => lista.push(x.replace(/:<\/b>/, '</b>')));
    }
    pe =
      item.modo === 'add'
        ? 'Entra em Combate, já ativa.'
        : item.modo === 'hb'
          ? 'Aparece em qualquer ficha, no inventário, em Adicionar, no grupo Homebrew.'
          : '';
  } else if (item.modo === 'hb') {
    const e = item.cat === 'e';
    ic = e ? 'escudo' : 'armadura';
    sub = e ? 'Escudo' : 'Armadura ' + (EQUIPAMENTO_CATALOGO.find(x => x[0] === item.cat) || [undefined, ''])[1].toLowerCase();
    lista.push(`<b>CA</b> ${e ? comSinal(numero('cab')) : numero('cab') + (item.cat === 'l' ? ' + DES' : item.cat === 'm' ? ' + DES (até 2)' : '')}`);
    pe = 'Aparece em qualquer ficha, no inventário, em Adicionar.';
  } else if (item.tp === 'armadura') {
    const a = ARMADURAS[item.ab] || ARMADURAS.couro;
    sub = 'Armadura, ' + a[0].toLowerCase();
    lista.push(
      `<b>CA</b> ${a[1] + numero('ca')}` +
        (a[2] === 'l' ? ' + DES' : a[2] === 'm' ? ' + DES (até 2)' : '') +
        (numero('ca') ? ` <span class="mute">(${comSinal(numero('ca'))} mágico)</span>` : '')
    );
  } else {
    sub = 'Escudo';
    lista.push(`<b>CA</b> ${comSinal(numero('eb') + numero('ca'))}${numero('ca') ? ` <span class="mute">(${comSinal(numero('ca'))} mágico)</span>` : ''}`);
  }
  if (item.modo !== 'hb') efeitoDeItemPreviaBonus(item, lista);
  if (numero('kg')) lista.push(`<b>Peso</b> ${String(numero('kg')).replace('.', ',')} kg`);
  el.innerHTML =
    `<div class="iept"><span class="ieic">${efeitoDeItemSvg(ic)}</span>` +
    `<div><b>${esc(String(item.nome || '').trim() || item.base || 'Sem nome')}</b>` +
    `<small>${esc(sub + (item.sint ? ', sintonização' : ''))}</small></div></div>` +
    `<ul class="iepl">${lista.map(x => `<li>${x}</li>`).join('')}</ul>` +
    (String(item.r || '').trim() ? `<p class="iepd">${esc(item.r)}</p>` : '') +
    `${pe ? `<p class="iepo">${pe}</p>` : ''}`;
}
/* confere o que é comum; false = problema já apontado na tela */
const TIPOS_DE_DANO = [
  'cortante',
  'perfurante',
  'concussão',
  'ácido',
  'elétrico',
  'fogo',
  'frio',
  'energia',
  'necrótico',
  'psíquico',
  'radiante',
  'trovejante',
  'veneno'
];
const PROPRIEDADES_DA_ARMA = [
  ['leve', 'Leve'],
  ['pesada', 'Pesada'],
  ['duas', 'Duas mãos'],
  ['versatil', 'Versátil'],
  ['alcance', 'Alcance'],
  ['arremesso', 'Arremesso'],
  ['municao', 'Munição'],
  ['recarga', 'Recarga']
];
/* o que cada propriedade faz (verbete da arma no Tomo e "Ler tudo" da loja) */
const TEXTO_DA_PROPRIEDADE = {
  acuidade: 'Pode usar FOR ou DES no ataque e no dano, o mesmo para os dois.',
  leve: 'Serve para lutar com duas armas: depois de atacar com uma arma leve, pode atacar com outra usando a ação bônus.',
  pesada: 'Desajeitada para quem não tem porte: criaturas Pequenas (2014), ou com menos de 13 em FOR ou DES (2024), atacam com desvantagem.',
  duas: 'Precisa das duas mãos para atacar.',
  versatil: 'Pode ser usada com uma ou duas mãos; com duas, o dado de dano aumenta.',
  alcance: 'Alcança 1,5 m a mais.',
  arremesso: 'Pode ser arremessada, com o mesmo atributo do ataque corpo a corpo.',
  municao: 'Gasta munição a cada ataque. Depois da luta, dá para recuperar metade.',
  recarga: 'Só um disparo por ação, ação bônus ou reação, mesmo com Ataque Extra.'
};
/* propriedades da arma da tabela, com Acuidade, como [chave, nome] */
const propriedadesComNome = arma =>
  [...propriedadesDaArma(arma[0]), ...(arma[3] === 'f' ? ['acuidade'] : [])]
    .filter((chave, i, todas) => todas.indexOf(chave) === i)
    .map(chave => [chave, (PROPRIEDADES_DA_ARMA.find(([k]) => k === chave) || [chave, 'Acuidade'])[1]]);
const ferramentaExpAuto = f => !window.ARTIF.novo(f) && f.classes.some(x => x.c === 'artifice' && +x.n >= 6); // só o da Tasha dobra ferramentas
/* ---------- Tema por ficha ---------- */
const CORES = [
  ['', 'Padrão', '#b0172d'],
  ['vinho', 'Vinho', '#7a1e3a'],
  ['azul', 'Azul', '#2563c9'],
  ['ciano', 'Ciano', '#0e8a9a'],
  ['verde', 'Verde', '#2f8a3e'],
  ['esmeralda', 'Esmeralda', '#0f766e'],
  ['roxo', 'Roxo', '#7c3aed'],
  ['rosa', 'Rosa', '#c0267a'],
  ['laranja', 'Laranja', '#d4621a'],
  ['dourado', 'Dourado', '#a87f0f'],
  ['cinza', 'Cinza', '#55606e'],
  ['obsidiana', 'Obsidiana', '#2b2b33']
];
/* [chave, nome, famílias, família no Google Fonts (baixada só quando usada)] */
const FONTES = [
  ['', 'Cinzel (épica)', "'Cinzel',Georgia,serif"],
  ['classica', 'Clássica', "Georgia,'Times New Roman',serif"],
  ['moderna', 'Moderna', 'Manrope,system-ui,sans-serif'],
  ['medieval', 'Medieval', "'MedievalSharp',Georgia,serif", 'MedievalSharp'],
  ['pena', 'Pena e tinta', "'IM Fell English',Georgia,serif", 'IM+Fell+English'],
  ['contos', 'Contos', "'Almendra',Georgia,serif", 'Almendra:wght@700'],
  ['gotica', 'Gótica', "'UnifrakturCook','Old English Text MT',Georgia,serif", 'UnifrakturCook:wght@700'],
  ['maquina', 'Máquina de escrever', "'Courier New',Courier,monospace"]
];
const TEXTOS = [
  ['', 'Manrope (padrão)', 'Manrope,system-ui,sans-serif'],
  ['sistema', 'Do aparelho', 'system-ui'],
  ['livro', 'Livro', "'Lora',Georgia,serif", 'Lora:wght@400;600;700'],
  ['legivel', 'Alta legibilidade', "'Atkinson Hyperlegible',Verdana,sans-serif", 'Atkinson+Hyperlegible:wght@400;700']
];
const carregaFonte = x => {
  if (!x || !x[3] || document.querySelector(`link[data-fam="${x[3]}"]`)) return;
  const elemento = document.createElement('link');
  elemento.rel = 'stylesheet';
  elemento.dataset.fam = x[3];
  elemento.href = 'https://fonts.googleapis.com/css2?family=' + x[3] + '&display=swap';
  document.head.append(elemento);
};
const FUNDOS = [
  ['', 'Padrão'],
  ['tinge', 'Tingido pela cor'],
  ['pergaminho', 'Pergaminho'],
  ['noite', 'Noite estrelada'],
  ['floresta', 'Floresta']
];
function corDoAnel(f) {
  const T = (f && f.tema) || {};
  if (!T.anel) return '';
  return T.anel === 'custom' ? T.anelHex : (CORES.find(x => x[0] === T.anel) || [])[2] || '';
}
const ehGluglu = n => /(glu.?){3,}/i.test(String(n || ''));
function corDoTema(f) {
  const T = (f && f.tema) || {};
  if (!T.cor) return '';
  return T.cor === 'custom' ? T.hex : (CORES.find(x => x[0] === T.cor) || [])[2] || '';
}
/* clareia a cor até dar para ler no fundo escuro (contraste 4,6) e diz se o texto em cima dela deve ser claro ou escuro */
const luminosidadeDaCor = h => {
  const v = [1, 3, 5].map(i => {
    const x = parseInt(String(h).slice(i, i + 2), 16) / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
};
function corEscura(h) {
  if (!/^#[0-9a-f]{6}$/i.test(h || '')) return h;
  const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    f = luminosidadeDaCor('#211a1d') + 0.05;
  for (let k = 0.12; k < 1; k += 0.04) {
    const x =
      '#' +
      v
        .map(a =>
          Math.round(a + (255 - a) * k)
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
    if ((luminosidadeDaCor(x) + 0.05) / f >= 4.6) return x;
  }
  return '#ffffff';
}
const corTinta = h => (/^#[0-9a-f]{6}$/i.test(h || '') && luminosidadeDaCor(h) > 0.25 ? '#17110f' : '#ffffff');
const corPoe = (st, cor) => {
  const e = corEscura(cor);
  st.setProperty('--acc', `light-dark(${cor},${e})`);
  st.setProperty('--accInk', `light-dark(${corTinta(cor)},${corTinta(e)})`);
};
