/* ================= FOTOS DOS PERFIS (hub) =================
   A foto que os outros veem fica em perfis.avatar (banco/2026-12-27_foto-do-perfil.sql). Cada uma é pedida uma vez por visita:
   a lista de amigos se renova a cada minuto, e as fotos são pesadas demais para ir junto. */
const fotosDosPerfis = new Map(); // user_id → imagem, ou '' (a pessoa não tem foto)

function fotoDoPerfil(userId) {
  if (usuarioLogado && userId === usuarioLogado.id) return minhaFoto();
  return fotosDosPerfis.get(userId) || '';
}
/* pede as que faltam; devolve quantas fotos novas chegaram */
async function pedeFotos(ids) {
  const faltam = [...new Set(ids)].filter(id => id && !fotosDosPerfis.has(id));
  if (!faltam.length) return 0;
  faltam.forEach(id => fotosDosPerfis.set(id, '')); // já pedida: não pede de novo enquanto espera, nem se der erro
  try {
    const { data } = await SUPABASE.from('perfis').select('user_id,avatar').in('user_id', faltam);
    const comFoto = (data || []).filter(perfil => perfil.avatar && imagemSegura(perfil.avatar));
    comFoto.forEach(perfil => fotosDosPerfis.set(perfil.user_id, imagemSegura(perfil.avatar)));
    return comFoto.length;
  } catch (e) {
    return 0;
  }
}
/* todas as pessoas que aparecem no hub, e a minha: se a do banco for diferente da minha foto, manda a certa */
async function buscaFotosDosPerfis() {
  const eu = usuarioLogado.id;
  const minhaEraNova = !fotosDosPerfis.has(eu);
  const pessoas = [...(amigos.lista || []), ...(conversa.lista || []), ...(vitrine.pedidos || [])];
  const chegaram = await pedeFotos([eu, ...pessoas.map(pessoa => pessoa.user_id)]);
  if (minhaEraNova && fotosDosPerfis.get(eu) !== minhaFoto()) publicaMinhaFoto();
  if (chegaram && view === 'hub' && !$('#modalroot .modal')) desenhaHub();
}
