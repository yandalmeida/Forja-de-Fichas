/* ================= AVISOS AO VIVO CONFERIDOS NO BANCO =================
   Os avisos "mv" (token andando) e "dd" (dados do token) chegam direto da tela de outra pessoa, para o mapa responder na hora. Quem garante quem pode
   mexer em quê é o banco, que não vê esses avisos. Por isso todo aviso é provisório: se a gravação não aparecer no banco em alguns segundos, vale o que
   está lá, e novos avisos sobre aquele token são ignorados até haver uma gravação de verdade. */
const ESPERA_DA_CONFIRMACAO = 3000;
const LIMITE_SEM_CONFIRMAR = 15000; // avisos seguidos não podem adiar a conferência para sempre
const avisosSemConfirmar = new Map(); // id do token → { desde, ultimo, disse: { x, y, dados } }
const tokensSuspeitos = new Set();
let relogioDosAvisos = 0;

/* disse = o que o aviso afirma: { x, y } ou { dados: chaves mudadas }. false = este token já teve um aviso que o banco desmentiu */
function aceitaAviso(id, disse) {
  if (tokensSuspeitos.has(id)) return false;
  const agora = Date.now();
  const aviso = avisosSemConfirmar.get(id) || { desde: agora, disse: {} };
  aviso.ultimo = agora;
  aviso.segura = !!disse.segura; // quem segura manda sinal a cada segundo (030)
  aviso.disse = { ...aviso.disse, ...disse, dados: { ...aviso.disse.dados, ...disse.dados } };
  avisosSemConfirmar.set(id, aviso);
  agendaConferencia();
  return true;
}
/* chegou a gravação do banco: o aviso era verdadeiro */
function avisoConfirmado(id) {
  avisosSemConfirmar.delete(id);
  tokensSuspeitos.delete(id);
}
function agendaConferencia() {
  if (relogioDosAvisos || !avisosSemConfirmar.size) return;
  relogioDosAvisos = setTimeout(() => {
    relogioDosAvisos = 0;
    confereAvisos()
      .catch(() => {})
      .then(agendaConferencia);
  }, 1000);
}
/* compara com o que o aviso dizia, e não com a tela: a atualização de rotina pode já ter posto o token no lugar */
function foiDesmentido(disse, linha) {
  if (disse.x !== undefined && Math.hypot(disse.x - linha.x, disse.y - linha.y) > 1) return true;
  const gravados = linha.dados || {};
  return linha.dados !== undefined && Object.keys(disse.dados).some(k => !iguaisEmJson(disse.dados[k], gravados[k]));
}
/* o banco devolve as chaves em outra ordem: compara sem depender dela */
function ordenaChaves(valor) {
  if (!valor || typeof valor !== 'object') return valor;
  if (Array.isArray(valor)) return valor.map(ordenaChaves);
  return Object.fromEntries(
    Object.keys(valor)
      .sort()
      .map(chave => [chave, ordenaChaves(valor[chave])])
  );
}
async function confereAvisos() {
  const agora = Date.now();
  // enquanto quem segura ainda manda sinal, o aviso não envelhece: a posição do banco só vem ao soltar
  const seguraAgora = aviso => aviso.segura && agora - aviso.ultimo < 2500;
  const venceu = aviso => !seguraAgora(aviso) && (agora - aviso.ultimo >= ESPERA_DA_CONFIRMACAO || agora - aviso.desde >= LIMITE_SEM_CONFIRMAR);
  const vencidos = [...avisosSemConfirmar].filter(([, aviso]) => venceu(aviso));
  if (!vencidos.length || !SESSAO) return;
  const { data, error } = await SUPABASE.from('sessao_tokens')
    .select('id,x,y' + (MAPA.v2 === false ? '' : ',dados'))
    .in(
      'id',
      vencidos.map(([id]) => id)
    );
  const disseram = new Map(vencidos.map(([id, aviso]) => [id, aviso.disse]));
  vencidos.forEach(([id, aviso]) => avisosSemConfirmar.get(id) === aviso && avisosSemConfirmar.delete(id));
  if (error || !data) return;
  let mudou = false;
  for (const linha of data) {
    const token = MAPA.toks.get(linha.id);
    if (!token || (MAPA.drag && MAPA.drag.id === linha.id) || !foiDesmentido(disseram.get(linha.id), linha)) continue;
    // só desconfia de quem anda na mão de outra pessoa; uma gravação minha ainda a caminho não conta
    const pendente = GRAVACOES_PENDENTES.get(linha.id);
    if (pendente && [...Object.values(pendente.c), ...Object.values(pendente.d)].some(gravacao => gravacao.n > 0)) continue;
    tokensSuspeitos.add(linha.id);
    GRAVACOES_PENDENTES.delete(linha.id);
    tokenRecebe(linha);
    mudou = true;
  }
  if (mudou) desenhaMapaTokens();
}
