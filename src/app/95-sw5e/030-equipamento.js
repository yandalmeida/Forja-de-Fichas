/* ================= SW5e: EQUIPAMENTO NA FICHA =================
   Usa as mesmas armas, armaduras e inventário da ficha de D&D, com o equipamento do SW5e (registrado em 10-nucleo/025):
   - "Adicionar" da aba Combate oferece blasters, vibroarmas, sabres de luz, armaduras e escudos do SW5e (swEquipAdicionaHTML/swEquipamentoAdiciona);
   - a loja vende o equipamento do SW5e em créditos (swLojaItens; o dinheiro fica em f.moedas.po);
   - o assistente de criação escolhe armadura, escudo e armas do SW5e e os créditos iniciais (swWizardEquipHTML/swCriarEquip). */

const SW_GRUPO_ARMA = { blaster: 'Blasters', vibro: 'Vibroarmas', sabre: 'Sabres de luz', hb: 'Da Oficina' };

/* pesos e furtividade das armaduras do SW5e nas tabelas do motor (que só existem depois da pasta 40-ficha) */
function swRegistraPesos() {
  for (const [chave, a] of Object.entries(window.SW5E && window.SW5E.EQUIP ? window.SW5E.EQUIP.ARMADURAS : {})) {
    if (a.tipo === 'e') continue;
    PESO_DA_ARMADURA['sw_' + chave] = a.kg;
    if (a.furt && !ARMADURAS_BARULHENTAS.includes('sw_' + chave)) ARMADURAS_BARULHENTAS.push('sw_' + chave);
  }
  for (const a of Object.values(SW_ARMAS)) PESO_DA_ARMA[a.n] = a.kg;
}
swRegistraPesos();

/* ---------- o catálogo do SW5e só chega para quem usa o SW5e ----------
   No site publicado (construir.js), src/catalogos/sw5e.js vira um arquivo à parte (window.SW5E_URL). A página o baixa junto
   quando o perfil já está no modo SW5e; senão, carregaSw5e() baixa na hora (trocar para o modo SW5e, abrir uma ficha de SW5e)
   e registra o conteúdo no motor (o mesmo que acontece no carregamento quando ele vem junto). Até lá, norm() não mexe nas
   fichas de SW5e (sem as classes e talentos do catálogo, ela tiraria talentos que não reconhece). */
let sw5eCarregando = null;
function swBaixaCatalogo(url) {
  return new Promise((pronto, falhou) => {
    const elemento = document.createElement('script');
    elemento.src = url;
    elemento.onload = pronto;
    elemento.onerror = () => falhou(new Error('não deu para baixar o SW5e'));
    document.head.appendChild(elemento);
  });
}
/* baixa o que falta: o livro básico e, se alguma ficha usa (ou se pedirem), o conteúdo expandido */
function carregaSw5e(comExpandido = swPrecisaDoExpandido()) {
  const faltam = [!window.SW5E && window.SW5E_URL, comExpandido && !window.SW5E_EC && window.SW5E_EC_URL].filter(Boolean);
  if (!faltam.length) return Promise.resolve();
  if (sw5eCarregando) return sw5eCarregando.then(() => carregaSw5e(comExpandido));
  sw5eCarregando = Promise.all(faltam.map(swBaixaCatalogo)).then(
    () => {
      sw5eCarregando = null;
      swRegistraTudo();
    },
    erro => {
      sw5eCarregando = null;
      throw erro;
    }
  );
  return sw5eCarregando;
}
function swRegistraTudo() {
  const S = window.SW5E;
  if (!S) return;
  swJuntaExpandido();
  swRegistraConteudo(S);
  swRegistraIdiomas(S);
  swRegistraPoderes(S);
  swRegistraEquipamento(S);
  swRegistraOpcoesDeCombate();
  swRegistraPesos();
  for (const id in fichas)
    if (ehSw(fichas[id]))
      try {
        arrumaFicha(fichas[id]);
      } catch (e) {}
}
/* alguma ficha deste aparelho ou o rascunho da criação usa o conteúdo expandido? */
const swPrecisaDoExpandido = () =>
  Object.values(fichas).some(f => !f.deleted && swUsaExpandido(f)) || (typeof rascunho !== 'undefined' && !!rascunho && swUsaExpandido(rascunho));
/* falta o SW5e para mostrar isto? (modo SW5e ou ficha de SW5e, sem o catálogo ainda) */
const faltaSw5e = f => {
  if (f) return swEsperaCatalogo(f);
  if (modoDoSite() !== 'sw5e') return false;
  return (!window.SW5E && !!window.SW5E_URL) || (!window.SW5E_EC && !!window.SW5E_EC_URL && swPrecisaDoExpandido());
};

/* proficiência com uma arma do SW5e pela classe com que o personagem começou (as regras de cada classe vêm do gerador:
   "grupo:categoria[:condição]", ver ferramentas/sw5e/gera.py, PROF_ARMAS). Classes de multiclasse não somam armas aqui:
   no SW5e elas dão bem menos; quem tiver, marca a proficiência na própria arma. */
function swRegraServe(regra, a) {
  const [grupo, categoria, condicao] = regra.split(':');
  if (grupo !== a.grupo) return false;
  if (a.cat === 'exótica' || (categoria !== '*' && categoria !== a.cat)) return false;
  if (!condicao) return true;
  const props = a.pc || [];
  if (condicao[0] === '+')
    return condicao
      .slice(1)
      .split(',')
      .every(p => props.includes(p));
  return !condicao
    .slice(1)
    .split(',')
    .some(p => props.includes(p));
}
function swProficiente(f, a) {
  const classe = f && (f.classes || [])[0] && CLASSES[f.classes[0].c];
  if (a && a.hb) return true; // arma criada na Oficina: sem regra de classe
  if (f && a && f.escAp && 'arma:' + a.n in f.escAp) return true; // arma escolhida (espécie, talento, truque: 40-ficha/130)
  if (!classe || !classe.armasProf) return true; // sem a regra da classe (ficha antiga ou estranha): não tira a proficiência
  return classe.armasProf.some(regra => swRegraServe(regra, a)) || (!!a && swTreinaPorFora(f, a)); // 080
}
/* arma do SW5e no formato das armas da ficha */
function swArmaDaFicha(a, f) {
  const prof = swProficiente(f, a),
    obs = [a.cat[0].toUpperCase() + a.cat.slice(1), a.ptxt, a.alc && 'alcance ' + a.alc, !prof && 'sem proficiência', a.r].filter(Boolean).join(' · ');
  const swk = swChaveDaArma(a.n); // modelo do catálogo: vale mesmo se a pessoa mudar o nome
  return {
    ...(swk ? { swk } : {}),
    nome: a.n,
    dado: a.dado,
    tipo: a.tipo,
    flag: a.flag,
    props: a.props.slice(),
    prof,
    bonus: 0,
    ...(a.mcr ? { mcr: a.mcr } : {}),
    ...(a.contra && a.contra.length ? { contra: clone(a.contra) } : {}),
    attr: 'auto',
    kg: a.kg,
    obs,
    ativa: true
  };
}
/* arma modular (bo-rifle, bastão-sabre...): entra na ficha uma linha para cada modo, com o peso só na primeira */
function swArmasDaFicha(a, ficha) {
  const modos = (a.modos || []).map(k => SW_ARMAS[k]).filter(Boolean);
  if (!modos.length) return [swArmaDaFicha(a, ficha)];
  return modos.map((modo, i) => ({
    ...swArmaDaFicha({ ...modo, cat: a.cat, grupo: a.grupo, r: a.r, kg: i ? 0 : a.kg }, ficha),
    nome: a.n + ' (' + modo.n.toLowerCase() + ')',
    flag: modo.flag
  }));
}
const swDanoTxt = a => (a.dado ? a.dado + ' ' + a.tipo : a.modos ? 'modular' : 'dano da munição');
const swSemProfTxt = (f, a) => (swProficiente(f, a) ? '' : ' · sem proficiência');
function swEscudoDaFicha(ficha, e) {
  atualizaDefesas(ficha);
  const id = uid();
  ficha.defesa.push({ id, t: 'escudo', n: e.n, base: e.ca, bonus: 0, kg: e.kg });
  if (!ficha.defEsc) ficha.defEsc = id;
  sincronizaDefesa(ficha);
}

/* lista "Adicionar" da aba Combate (mesmo id e botão da de D&D) */
function swEquipAdicionaHTML(ficha) {
  const minhas = swArmasDe(ficha);
  const armas = Object.entries(SW_GRUPO_ARMA)
    .filter(([g]) => minhas.some(([, a]) => a.grupo === g)) // "Da Oficina" só aparece se houver arma criada
    .map(
      ([g, rot]) =>
        `<optgroup label="${rot}">` +
        minhas
          .filter(([, a]) => a.grupo === g)
          .sort((x, y) => x[1].n.localeCompare(y[1].n, 'pt'))
          .map(([k, a]) => `<option value="s${k}">${esc(a.n)} (${swDanoTxt(a)})${swSemProfTxt(ficha, a)}</option>`)
          .join('') +
        `</optgroup>`
    )
    .join('');
  const armaduras = armaduraDoModo(ficha)
    .map(([k, v]) => `<option value="a${k}">${esc(v[0])} (CA ${v[1]}${v[2] === 'l' ? ' + DES' : v[2] === 'm' ? ' + DES máx 2' : ''})</option>`)
    .join('');
  const escudos = swEscudosDe(ficha)
    .map(([k, e]) => `<option value="S${k}">${esc(e.n)} (+${e.ca} CA)</option>`)
    .join('');
  return (
    `<div class="expr" style="margin:8px 0 4px"><select id="eq-add" aria-label="Escolher arma, armadura ou escudo">${armas}` +
    `<option value="wcustom">Arma personalizada…</option>\n    <optgroup label="Armaduras">${armaduras}</optgroup>` +
    `<optgroup label="Escudos">${escudos}</optgroup></select><button class="btn" data-a="eqadd">Adicionar</button></div>`
  );
}
/* "s" = arma do SW5e, "S" = escudo do SW5e (as armaduras usam o caminho normal, "a" + chave) */
function swEquipamentoAdiciona(v) {
  const chave = v.slice(1);
  if (v[0] === 's') {
    const a = SW_ARMAS[chave];
    if (a) mudaFicha(f => f.armas.push(...swArmasDaFicha(a, f)));
    return;
  }
  const e = SW_ESCUDOS[chave];
  if (e) mudaFicha(f => swEscudoDaFicha(f, e));
}

/* ---------- loja ---------- */
let lojaSwAberta = null;
let SW_LOJA_DE = '';
function swLojaItens() {
  const ficha = fichaAberta();
  const pacotes = ((ficha && ficha.packs) || []).filter(pk => SW_PACOTES[pk]).join() + '|' + !!window.SW5E_EC;
  if (lojaSwAberta && SW_LOJA_DE === pacotes) return lojaSwAberta; // a lista muda com os pacotes que a ficha usa
  SW_LOJA_DE = pacotes;
  const lista = [];
  for (const [k, a] of swArmasDe(ficha))
    lista.push({ id: 's' + k, kind: 'sw', k, n: a.n, cat: 'armas', ic: '⚔', pr: a.preco, kg: a.kg, r: swDanoTxt(a) + (a.ptxt ? ' · ' + a.ptxt : '') });
  for (const [k, v] of armaduraDoModo(ficha && ehSw(ficha) ? ficha : { mundo: 'sw5e' }))
    lista.push({
      id: 'a' + k,
      kind: 'a',
      k,
      n: v[0],
      cat: 'armad',
      ic: '🛡',
      pr: (window.SW5E.EQUIP.ARMADURAS[k.slice(3)] || {}).preco || 0,
      kg: PESO_DA_ARMADURA[k] || 0,
      r:
        'CA ' + v[1] + (v[2] === 'l' ? ' + DES' : v[2] === 'm' ? ' + DES (máx. 2)' : '') + ' · armadura ' + ({ l: 'leve', m: 'média', p: 'pesada' }[v[2]] || '')
    });
  for (const [k, e] of swEscudosDe(ficha))
    lista.push({ id: 'S' + k, kind: 'swe', k, n: e.n, cat: 'armad', ic: '🛡', pr: e.preco, kg: e.kg, r: '+' + e.ca + ' na CA' });
  for (const [k, d] of Object.entries(TALENTOS_E_ITENS.I))
    if (d && ehPacoteSw(d.pk) && (!SW_PACOTES[d.pk] || pacotes.includes(d.pk)))
      lista.push(
        d.cat === 'Aprimorado' || d.cat === 'Modificação'
          ? { id: 'i' + k, kind: 'i', k, n: d.n, cat: d.cat === 'Aprimorado' ? 'aprim' : 'modif', ic: '✨', pr: 0, kg: 0, rar: d.rar, r: d.r }
          : { id: 'i' + k, kind: 'i', k, n: d.n, cat: 'equip', ic: '🎒', pr: d.preco || 0, kg: +d.kg || 0, r: d.r || '' }
      );
  return (lojaSwAberta = lista);
}
/* entrega de uma compra da loja que só o SW5e tem (armas e escudos); o resto segue o caminho normal da loja */
function swLojaLeva(ficha, x) {
  if (x.kind === 'sw') {
    const a = SW_ARMAS[x.k];
    if (a) ficha.armas.push(...swArmasDaFicha(a, ficha));
    return true;
  }
  if (x.kind === 'swe') {
    const e = SW_ESCUDOS[x.k];
    if (e) swEscudoDaFicha(ficha, e);
    return true;
  }
  return false;
}
const swCreditos = v => String(Math.round(v)).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.') + ' cr';

/* ---------- assistente de criação ---------- */
function swWizardEquipHTML(ficha) {
  const ar = armaduraDoModo(ficha);
  ficha.swArmas = ficha.swArmas || [];
  return (
    `<div class="f2"><div><label for="w-ar">Armadura</label><select id="w-ar" data-w="armadura" data-r>` +
    `<option value="nenhuma">Sem armadura (CA 10 + DES)</option>` +
    ar
      .map(
        ([k, v]) =>
          `<option value="${k}"${ficha.armadura === k ? ' selected' : ''}>${esc(v[0])} (CA` +
          ` ${v[1]}${v[2] === 'l' ? ' + DES' : v[2] === 'm' ? ' + DES máx 2' : ''})</option>`
      )
      .join('') +
    `</select></div>\n    <div><label for="w-esc">Escudo</label><select id="w-esc" data-w="swEscudo" data-r>` +
    `<option value="">Sem escudo</option>` +
    swEscudosDe(ficha)
      .map(([k, e]) => `<option value="${k}"${ficha.swEscudo === k ? ' selected' : ''}>${esc(e.n)} (+${e.ca})</option>`)
      .join('') +
    `</select></div></div>\n    <label>Armas (toque para adicionar)</label>` +
    Object.entries(SW_GRUPO_ARMA)
      .map(
        ([g, rot]) =>
          `<p class="mute" style="margin:10px 0 4px;font-size:13px">${rot}</p><div class="chips">` +
          swArmasDe(ficha)
            .filter(([, a]) => a.grupo === g && a.cat !== 'exótica')
            .map(
              ([k, a]) =>
                `<button class="chip ${ficha.swArmas.includes(k) ? 'on' : ''}" data-a="swwarma" data-v="${k}"` +
                (swProficiente({ classes: [{ c: ficha.classe }] }, a) ? '' : ' style="opacity:.55" title="Sem proficiência"') +
                `>${esc(a.n)} ` +
                `<span class="mute" style="font-size:13px;margin-left:4px;color:inherit;opacity:.75">${a.dado || 'munição'}` +
                (swProficiente({ classes: [{ c: ficha.classe }] }, a) ? '' : ' · sem prof.') +
                `</span></button>`
            )
            .join('') +
          `</div>`
      )
      .join('') +
    `\n    <div style="margin-top:14px;max-width:260px"><label for="w-cr">Créditos iniciais</label>` +
    `<input id="w-cr" type="number" min="0" inputmode="numeric" data-w="swCreditos" value="${+ficha.swCreditos || 0}">` +
    `</div>\n    ` +
    `<p class="mute" style="font-size:14px;margin:6px 0 0">Combine com o mestre quantos créditos o personagem começa; o` +
    ` resto do equipamento sai da loja da ficha.</p>`
  );
}
function swCriarEquip(ficha, d) {
  ficha.armadura = d.armadura && ARMADURAS[d.armadura] ? d.armadura : 'nenhuma';
  ficha.escudo = false;
  ficha.armas = (d.swArmas || [])
    .map(k => SW_ARMAS[k])
    .filter(Boolean)
    .flatMap(a => swArmasDaFicha(a, ficha));
  ficha.moedas = { ...(ficha.moedas || {}), po: Math.max(0, +d.swCreditos || 0) };
  atualizaDefesas(ficha);
  sincronizaDefesa(ficha);
  if (d.swEscudo && SW_ESCUDOS[d.swEscudo]) swEscudoDaFicha(ficha, SW_ESCUDOS[d.swEscudo]);
}

Object.assign(act, {
  swwarma(b) {
    const k = b.dataset.v;
    rascunho.swArmas = rascunho.swArmas || [];
    const i = rascunho.swArmas.indexOf(k);
    i < 0 ? rascunho.swArmas.push(k) : rascunho.swArmas.splice(i, 1);
    desenhaAssistente();
  }
});
