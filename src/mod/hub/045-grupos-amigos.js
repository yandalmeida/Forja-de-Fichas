/* ================= GRUPOS DE AMIGOS (hub) =================
   Cada pessoa organiza os próprios amigos em grupos (Família, Mesa de sábado...).
   Os grupos são só de quem os criou: ficam em PERFIL.gruposAmigos, que já vai para a conta (PFsalva → registros 'perfil').
   Formato: [{ id, nome, membros: [user_id], fechado }]. Um amigo fica em um grupo só; quem não está em nenhum
   aparece em "Outros amigos". "fechado" guarda se o grupo está minimizado. */

const GRUPO_MAX = 12;
const GRUPO_NOME_MAX = 30;

function gruposDeAmigos() {
  if (!Array.isArray(PERFIL.gruposAmigos)) PERFIL.gruposAmigos = [];
  return PERFIL.gruposAmigos;
}

const grupoDoAmigo = userId => gruposDeAmigos().find(g => (g.membros || []).includes(userId));

function poeNoGrupo(userId, grupoId) {
  for (const grupo of gruposDeAmigos()) grupo.membros = (grupo.membros || []).filter(id => id !== userId);
  const destino = gruposDeAmigos().find(g => g.id === grupoId);
  if (destino) destino.membros.push(userId);
}

/* a lista de amigos aceitos, separada em blocos que abrem e fecham */
function listaAgrupadaHTML(aceitos, linhaDoAmigo) {
  const grupos = gruposDeAmigos();
  if (!grupos.length) return aceitos.map(linhaDoAmigo).join('');
  const blocos = grupos.map(grupo => {
    const dele = aceitos.filter(a => (grupo.membros || []).includes(a.user_id));
    return blocoHTML(grupo.id, grupo.nome, dele, !!grupo.fechado, linhaDoAmigo);
  });
  const soltos = aceitos.filter(a => !grupoDoAmigo(a.user_id));
  if (soltos.length) blocos.push(blocoHTML('', 'Outros amigos', soltos, !!PERFIL.outrosFechado, linhaDoAmigo));
  return blocos.join('');
}

function blocoHTML(id, nome, pessoas, fechado, linhaDoAmigo) {
  const online = pessoas.filter(a => a.online).length;
  const conta = `${pessoas.length}${online ? ` · ${online} online` : ''}`;
  const corpo = pessoas.length ? pessoas.map(linhaDoAmigo).join('') : '<p class="hubNota">Ninguém neste grupo ainda.</p>';
  return (
    `<div class="hubGrupo"${fechado ? ' data-fechado' : ''}>` +
    `<button class="hubGrupoTopo" data-a="grupoabre" data-v="${esc(id)}" aria-expanded="${!fechado}">` +
    `<i aria-hidden="true">▶</i><b>${esc(nome)}</b><small>${conta}</small></button>` +
    `<div class="hubGrupoCorpo">${corpo}</div></div>`
  );
}

/* ---------- caixa "Organizar grupos" ---------- */
function organizaGruposHTML() {
  const grupos = gruposDeAmigos();
  const aceitos = (amigos.lista || []).filter(a => a.estado === 'aceito').sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  const opcoes = atual =>
    `<option value="">Sem grupo</option>` +
    grupos.map(g => `<option value="${esc(g.id)}"${g.id === atual ? ' selected' : ''}>${esc(g.nome)}</option>`).join('');
  const listaGrupos = grupos.length
    ? grupos
        .map(
          g =>
            `<div class="grupoLinha">` +
            `<input data-grupo="${esc(g.id)}" value="${esc(g.nome)}" maxlength="${GRUPO_NOME_MAX}" aria-label="Nome do grupo">` +
            `<button class="btn ghost" data-a="grupoapaga" data-v="${esc(g.id)}">Apagar</button></div>`
        )
        .join('')
    : '<p class="mute">Nenhum grupo ainda.</p>';
  const listaAmigos = aceitos.length
    ? aceitos
        .map(a => {
          const grupo = grupoDoAmigo(a.user_id);
          return (
            `<label class="grupoAmigo hubCheck">${avatarHTML(a)}<b>${esc(a.nome)}</b>` +
            `<select data-amigo="${a.user_id}" aria-label="Grupo de ${esc(a.nome)}">${opcoes(grupo && grupo.id)}</select></label>`
          );
        })
        .join('')
    : '<p class="mute">Quando alguém aceitar a sua amizade, dá para pôr a pessoa num grupo aqui.</p>';
  return (
    `<h3>Grupos de amigos</h3><p class="mute">Só você vê os seus grupos. Cada amigo fica em um grupo.</p>` +
    `<h4>Seus grupos</h4><div class="grupoLista">${listaGrupos}</div>` +
    (grupos.length < GRUPO_MAX
      ? `<div class="grupoLinha">` +
        `<input id="gr-novo" placeholder="Família, Mesa de sábado…" maxlength="${GRUPO_NOME_MAX}"` +
        ` aria-label="Nome do grupo novo"><button class="btn pri" data-a="grupocria">Criar grupo</button></div>`
      : '') +
    `<h4>Quem fica em qual grupo</h4><div class="grupoAmigos">${listaAmigos}</div>` +
    `<div class="row" style="justify-content:flex-end;margin-top:14px">` +
    `<button class="btn pri" data-a="gruposfecha">Pronto</button></div>`
  );
}

function abreOrganizaGrupos() {
  abreJanela(organizaGruposHTML());
  const raiz = $('#modalroot');
  raiz.querySelectorAll('select[data-amigo]').forEach(sel =>
    sel.addEventListener('change', () => {
      poeNoGrupo(sel.dataset.amigo, sel.value);
      guardaPerfil();
    })
  );
  raiz.querySelectorAll('input[data-grupo]').forEach(campo =>
    campo.addEventListener('change', () => {
      const grupo = gruposDeAmigos().find(g => g.id === campo.dataset.grupo);
      const nome = campo.value.trim().slice(0, GRUPO_NOME_MAX);
      if (!grupo || !nome) return (campo.value = grupo ? grupo.nome : '');
      grupo.nome = nome;
      guardaPerfil();
      abreOrganizaGrupos();
    })
  );
  const novo = $('#gr-novo');
  if (novo) novo.addEventListener('keydown', e => e.key === 'Enter' && act.grupocria());
}

Object.assign(act, {
  gruposorganiza() {
    abreOrganizaGrupos();
  },
  grupocria() {
    const campo = $('#gr-novo');
    const nome = campo && campo.value.trim().slice(0, GRUPO_NOME_MAX);
    if (!nome || gruposDeAmigos().length >= GRUPO_MAX) return;
    gruposDeAmigos().push({ id: 'g' + Date.now().toString(36), nome, membros: [], fechado: false });
    guardaPerfil();
    abreOrganizaGrupos();
    const proximo = $('#gr-novo');
    if (proximo) proximo.focus();
  },
  grupoapaga(b) {
    // apagar o grupo não desfaz amizade: as pessoas voltam para "Outros amigos"
    PERFIL.gruposAmigos = gruposDeAmigos().filter(g => g.id !== b.dataset.v);
    guardaPerfil();
    abreOrganizaGrupos();
  },
  gruposfecha() {
    fechaJanela();
    if (view === 'hub') desenhaHub();
  },
  grupoabre(botao) {
    const id = botao.dataset.v;
    const grupo = gruposDeAmigos().find(g => g.id === id);
    if (grupo) grupo.fechado = !grupo.fechado;
    else PERFIL.outrosFechado = !PERFIL.outrosFechado;
    guardaPerfil();
    // muda só o bloco, sem redesenhar a página (o foco fica no botão)
    const bloco = botao.closest('.hubGrupo');
    const fechado = grupo ? grupo.fechado : PERFIL.outrosFechado;
    bloco.toggleAttribute('data-fechado', fechado);
    botao.setAttribute('aria-expanded', String(!fechado));
  }
});
