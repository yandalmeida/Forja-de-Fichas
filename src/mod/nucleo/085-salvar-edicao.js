/* ================= JANELA "EDITAR" (característica, talento, item): o que o botão Salvar grava =================
   "e" é caracteristicaEditada: { tipo, i ou k, orig (texto de antes), hb (é criação da Oficina) ... } */

const textoDoCampo = seletor => ($(seletor) ? $(seletor).value : '');

/* característica do livro: nome, texto e usos próprios; os campos vazios voltam ao que o livro diz */
function salvaCaracteristicaDoLivro(e) {
  const nome = $('#ed-n').value.trim();
  const texto = $('#ed-t').value;
  const escolha = $('#ed-us').value; // 'novo' = usos próprios, 'nao' = sem usos, 'r:<id>' = usa um recurso que já existe
  const usos = escolha === 'nao' ? {} : leUsos();
  if (!usos) return;
  fechaJanela();
  mudaFicha(f => {
    f.txt = f.txt || {};
    if (texto === e.orig) delete f.txt[e.k];
    else f.txt[e.k] = texto;
    f.fe = f.fe || {};
    const antes = f.fe[e.k] || {};
    const mudanca = {};
    if (nome && nome !== e.nome) mudanca.n = nome;
    const recursoPadrao = e.B.find(r => tiraAcentos(r.n) === tiraAcentos(e.nome));
    if (escolha === 'novo') mudanca.u = { ...usos, id: (antes.u && antes.u.id) || 'fe_' + uid() };
    else if (escolha === 'nao') {
      if (recursoPadrao) mudanca.rid = '';
    } else {
      const recurso = e.B.find(z => 'r:' + z.id === escolha);
      if (recurso) {
        const mesmo = recursoPadrao && recursoPadrao.id === recurso.id;
        if (!mesmo) mudanca.rid = recurso.id;
        const nomeDeOutro = ((f.rsx || {})[recurso.id] || {}).n || recurso.n;
        const nomeDoMesmo = (nome || e.nome) === e.nome ? recurso.n : nome;
        gravaResumoEditado(f, recurso, mesmo ? nomeDoMesmo : nomeDeOutro, usos);
      }
    }
    if (Object.keys(mudanca).length) f.fe[e.k] = mudanca;
    else delete f.fe[e.k];
  });
}

/* característica criada pelo jogador */
function salvaCaracteristicaCriada(e) {
  const nome = $('#ed-n').value.trim();
  if (!nome) {
    $('#ed-n').style.borderColor = 'var(--acc)';
    $('#ed-n').focus();
    return;
  }
  const grupo = $('#ed-g').value;
  const origem = grupo ? '' : $('#ed-o').value.trim();
  const usos = $('#ed-fu').checked ? leUsos() : undefined;
  if (usos === null) return;
  const texto = $('#ed-t').value;
  const nivel = +textoDoCampo('#ed-l') || '';
  const ca = +textoDoCampo('#ed-ca') || 0;
  fechaJanela();
  mudaFicha(f => {
    const caracteristica = e.i < 0 ? {} : f.feats[e.i];
    if (e.i < 0) f.feats.push(caracteristica);
    const poe = (campo, valor) => {
      if (valor) caracteristica[campo] = valor;
      else delete caracteristica[campo];
    };
    caracteristica.n = nome;
    caracteristica.t = texto;
    caracteristica.nv = nivel;
    poe('g', grupo);
    poe('de', origem);
    poe('ca', ca);
    poe('u', usos && { ...usos, id: (caracteristica.u && caracteristica.u.id) || 'fe_' + uid() });
    f.feats.sort((a, b) => (+a.nv || 0) - (+b.nv || 0));
  });
}

/* o texto de uma criação da Oficina muda na própria criação (e em todas as fichas que a usam) */
function mudaCriacao(id, dados) {
  const criacao = CRIACOES[id];
  Object.assign(criacao, dados, { updatedAt: Date.now() });
  gravaCriacoes();
  registraCriacoes();
  if (typeof enviaCriacao === 'function') enviaCriacao(criacao.id);
}

function salvaTalentoEditado(e) {
  const nome = textoDoCampo('#ed-n').trim();
  const texto = $('#ed-t').value;
  fechaJanela();
  if (!e.hb) {
    mudaFicha(f => {
      if (texto === e.orig) delete f.tl[e.i].rx;
      else f.tl[e.i].rx = texto;
    });
    return;
  }
  const ficha = fichaAberta();
  const talento = ficha.tl[e.i];
  mudaCriacao(talento.k.slice(3), { r: texto, ...(nome ? { nome } : {}) });
  if (nome) talento.n = nome;
  delete talento.rx;
  salvaFicha(ficha);
  desenhaFicha();
}

/* peso, cargas, sintonia, efeitos e poderes do item; null quando a janela não mostra esses campos */
function leDetalhesDoItem() {
  if (!$('#ed-kg')) return null;
  return {
    kg: Math.max(0, +$('#ed-kg').value || 0),
    cargas: Math.max(0, +$('#ed-cg').value || 0),
    sintonia: $('#ed-sr').checked,
    efeitos: lePreferenciaDeEfeitos('itx', null),
    poderes: lePoderes()
  };
}
/* efeitos que a janela edita; os outros que o item já tinha ficam como estavam */
const EFEITOS_NA_JANELA = ['ca', 'sv', 'chk', 'atkMag', 'cd', 'set', 'mcl', 'res', 'imu'];
function poeDetalhesNoItem(item, detalhes) {
  const antes = efeitosDoItem(item);
  const mantidos = Object.fromEntries(Object.entries(antes || {}).filter(([k]) => !EFEITOS_NA_JANELA.includes(k)));
  const efeitos = { ...mantidos, ...(detalhes.efeitos || {}) };
  item.kg = detalhes.kg;
  item.sintReq = detalhes.sintonia;
  if (!item.sintReq) item.sint = false;
  item.fx = Object.keys(efeitos).length ? efeitos : null;
  const tinhaPoderes = poderesDoItem(item).length;
  if (detalhes.poderes.length || tinhaPoderes || item.pw) item.pw = detalhes.poderes;
  /* item que passou a ter efeito ou poder já fica equipado */
  if ((detalhes.poderes.length && !tinhaPoderes) || (item.fx && !antes)) item.eq = true;
  if (detalhes.cargas !== (+item.max || 0)) {
    item.max = detalhes.cargas;
    item.cg = Math.min(+item.cg || 0, detalhes.cargas) || detalhes.cargas;
  }
}
function salvaItemEditado(e) {
  const detalhes = leDetalhesDoItem();
  if (detalhes && !detalhes.poderes) return;
  const nome = textoDoCampo('#ed-n').trim();
  const texto = $('#ed-t').value;
  fechaJanela();
  const ficha = fichaAberta();
  const item = ficha.itens[e.i];
  if (e.hb) mudaCriacao(item.k.slice(3), { r: texto });
  else item.obs = texto;
  if (nome) item.n = nome;
  if (detalhes) poeDetalhesNoItem(item, detalhes);
  salvaFicha(ficha);
  desenhaFicha();
}

const SALVA_EDICAO = { txt: salvaCaracteristicaDoLivro, feat: salvaCaracteristicaCriada, tal: salvaTalentoEditado, item: salvaItemEditado };
