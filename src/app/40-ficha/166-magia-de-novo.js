/* ---------- "Usar de novo" enquanto concentra ----------
   Magias de concentração que se usam outra vez nos turnos seguintes sem gastar espaço (Arma Espiritual, Raio de Bruxa...).
   O botão fica na faixa "Concentrando em" (botaoDaMagiaAtivaHTML, 190-subclasses-mesa) e chama doCast no modo 'free' com
   CB.deNovo: doCast não repete o que só acontece ao conjurar (contramágica, invocar, zona, recomeçar a concentração).
   `acao`: o que gasta ('bo' ação bônus, 'ac' ação), por edição; `d`: o que muda na magia ao usar de novo. */
const MAGIA_DE_NOVO = {
  'arma espiritual': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'ataca de novo' },
  'raio de bruxa': { acao: { 2014: 'ac', 2024: 'bo' }, d: { kind: 'AUTO', dado: '1d12', up: '' }, txt: '1d12 elétrico no mesmo alvo' },
  'toque vampírico': { acao: { 2014: 'ac', 2024: 'ac' }, txt: 'outro toque' },
  'convocar relâmpagos': { acao: { 2014: 'ac', 2024: 'ac' }, txt: 'outro raio' },
  'esquentar metal': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'queima de novo' },
  'aura de vitalidade': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'cura alguém na aura' },
  'espírito curador': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'cura de novo' },
  'sopro do dragão': { acao: { 2014: 'ac', 2024: 'ac' }, txt: 'outro sopro' },
  'lâmina flamejante': { acao: { 2014: 'ac', 2024: 'ac' }, txt: 'outro golpe' }
};
const NOME_DA_ACAO = { bo: 'ação bônus', ac: 'ação' };

/* a entrada da tabela para a magia em que a ficha está concentrada (e que ela tem na lista), ou null */
function magiaDeNovoDe(f) {
  const nome = String((f && f.conc) || '');
  const entrada = MAGIA_DE_NOVO[nome.toLowerCase()];
  if (!entrada || !(f.magias || []).some(m => m.nome === nome)) return null;
  return { ...entrada, acao: entrada.acao[f.sis === '2014' ? 2014 : 2024] };
}
function botaoMagiaDeNovoHTML(f) {
  const x = magiaDeNovoDe(f);
  if (RO || !x) return '';
  return `<button class="btn sm" data-a="magiadenovo" title="${esc(x.txt)}, sem gastar espaço">Usar de novo (${NOME_DA_ACAO[x.acao]})</button>`;
}
function usarMagiaDeNovo() {
  const f = F();
  const x = magiaDeNovoDe(f);
  if (!x) return;
  const indice = f.magias.findIndex(m => m.nome === f.conc);
  const nivel = +f.concNv || +f.magias[indice].nv;
  ecoPede(x.acao, g => {
    CB.mag = g ? { i: indice, g } : null;
    CB.deNovo = { nome: f.conc, d: x.d || null };
    doCast(indice, 'free', nivel);
  });
}
/* exported botaoMagiaDeNovoHTML, usarMagiaDeNovo */
