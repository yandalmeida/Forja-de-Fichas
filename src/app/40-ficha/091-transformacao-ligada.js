/* ================= TRANSFORMAÇÃO LIGADA A UM PODER DA FICHA =================
   Uma transformação (ficha.tfs[]) pode ser ligada a algo que a ficha já tem: ao usar o poder, a forma entra sozinha (e muda o token);
   quando o efeito acaba, sai sozinha, se transformacao.volta não for false.
   transformacao.liga guarda a ligação em texto:
   - 'uso:<nome do recurso>'   gastar um uso (Revelação Celestial, Fúria, Forma Selvagem, poder de item...)
   - 'forma:<asas|brilho|mortalha>'   só essa forma da Revelação Celestial (40-ficha/199)
   - 'magia:<nome>'   conjurar a magia (avisado por conjuraMagia, mod/ficha/161)
   Quem percebe a mudança é salvaFicha (10-nucleo/040), que toda alteração da ficha atravessa: compara com o último estado visto.
   A troca em si é feita por entraNaTransformacao e saiDaTransformacao (mod/ficha/090). */
const temLigacao = ficha => !!ficha && !ehCpr(ficha) && (ficha.tfs || []).some(t => t.liga);
const estadosVistos = new Map(); // id da ficha → o que ela tinha na última vez
function veEstadoDaFicha(ficha) {
  if (!temLigacao(ficha)) return;
  estadosVistos.set(ficha.id, { res: { ...ficha.res }, dmgX: { ...ficha.dmgX }, conc: ficha.conc || '', revelacao: ficha.revelacao || '' });
}
aoIniciar(() => Object.values(fichas).forEach(veEstadoDaFicha));

/* recursos que ligam um efeito com fim próprio (marca em ficha.dmgX): a forma sai quando a marca desliga */
const MARCA_DO_EFEITO = {
  'Revelação Celestial': 'revelacao',
  'Alma Radiante': 'aasimar',
  'Consumo Radiante': 'aasimar',
  'Mortalha Necrótica': 'aasimar',
  'Forma do Pavor': 'pavor',
  Fúria: 'furia'
};
const nomeDoRecurso = recurso => String(recurso.n).replace(/ \(espécie\)$/, '');
const alvoDaLigacao = liga => String(liga || '').replace(/^\w+:/, '');

/* o efeito da ligação está valendo neste estado da ficha? null = não dá para saber (não tem marca) */
function efeitoVale(liga, estado) {
  const alvo = alvoDaLigacao(liga);
  if (liga.startsWith('forma:')) return !!estado.dmgX.revelacao && estado.revelacao === alvo;
  if (liga.startsWith('magia:')) return estado.conc === alvo;
  return MARCA_DO_EFEITO[alvo] ? !!estado.dmgX[MARCA_DO_EFEITO[alvo]] : null;
}
function gastouUso(ficha, liga, antes, agora) {
  if (!liga.startsWith('uso:')) return false;
  const recurso = recursosDaFicha(ficha, calcula(ficha)).find(r => nomeDoRecurso(r) === alvoDaLigacao(liga));
  return !!recurso && (+agora.res[recurso.id] || 0) > (+antes.res[recurso.id] || 0);
}
/* chamada por salvaFicha. Desfazer uma mudança (HISTORICO_DA_FICHA.mudo) não transforma ninguém */
function confereTransformacaoLigada(ficha) {
  const antes = temLigacao(ficha) && estadosVistos.get(ficha.id);
  veEstadoDaFicha(ficha);
  if (!antes || HISTORICO_DA_FICHA.mudo || soLeitura) return;
  const agora = estadosVistos.get(ficha.id);
  const ativa = transformacaoAtiva(ficha);
  const acabou = ativa && ativa.liga && ativa.volta !== false && efeitoVale(ativa.liga, antes) && !efeitoVale(ativa.liga, agora);
  if (acabou) return depoisDeSalvar(() => saiDaTransformacao(ficha.id, ativa.id));
  const comecou = t =>
    t.liga && (gastouUso(ficha, t.liga, antes, agora) || (t.liga.startsWith('forma:') && !efeitoVale(t.liga, antes) && efeitoVale(t.liga, agora)));
  const nova = ficha.tfs.find(comecou);
  if (nova && nova !== ativa) depoisDeSalvar(() => entraNaTransformacao(ficha.id, nova.id));
}
/* espera a ação que salvou a ficha terminar (ela ainda pode mudar outras coisas) */
const depoisDeSalvar = fn => setTimeout(fn, 0);

/* chamada por conjuraMagia, depois de pagar a magia */
function magiaLigaTransformacao(ficha, nome) {
  if (!temLigacao(ficha)) return;
  const nova = ficha.tfs.find(t => t.liga === 'magia:' + nome);
  if (nova && ficha.tfAtiva !== nova.id) depoisDeSalvar(() => entraNaTransformacao(ficha.id, nova.id));
}
/* fim do combate e descanso longo (fimDeCombateNaFicha, mod/ficha/195): a forma que veio de um uso e não tem marca própria também sai */
function formaAcabaComOCombate(ficha) {
  const ativa = transformacaoAtiva(ficha);
  if (!ativa || !ativa.liga || ativa.volta === false || ativa.liga.startsWith('magia:')) return;
  depoisDeSalvar(() => saiDaTransformacao(ficha.id, ativa.id));
}

/* a que a transformação está ligada, em palavras */
function nomeDaLigacao(liga) {
  const alvo = alvoDaLigacao(liga);
  if (!liga.startsWith('forma:')) return alvo;
  return 'Revelação Celestial: ' + ((FORMAS_CELESTIAIS[alvo] || {}).n || alvo);
}
/* exported veEstadoDaFicha, confereTransformacaoLigada, magiaLigaTransformacao, formaAcabaComOCombate, nomeDaLigacao, nomeDoRecurso */
