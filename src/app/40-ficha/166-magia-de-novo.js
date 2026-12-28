/* ---------- "Usar de novo" enquanto concentra ----------
   Magias de concentração que se usam outra vez nos turnos seguintes sem gastar espaço (Arma Espiritual, Raio de Bruxa...).
   O botão fica na faixa "Concentrando em" (botaoDaMagiaAtivaHTML, 190-subclasses-mesa) e chama conjuraMagia no modo 'free' com
   COMBATE.deNovo: conjuraMagia não repete o que só acontece ao conjurar (contramágica, invocar, zona, recomeçar a concentração).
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
  'lâmina flamejante': { acao: { 2014: 'ac', 2024: 'ac' }, txt: 'outro golpe' },
  'lufada de vento': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'sopra de novo na direção que escolher' },
  'meteoros minúsculos de melf': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'lança mais um ou dois meteoros' },
  // magias que faltavam (20-mesa/061)
  'lâmina sombria': { acao: { 2014: 'ac', 2024: 'ac' }, txt: 'ataca com a lâmina de sombra' },
  'vinha agarradora': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'a vinha ataca de novo' },
  'espada arcana': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'a espada ataca de novo' },
  'lâmina do desastre': { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'a fenda ataca de novo (até dois ataques)' },
  // últimas magias (mod/ficha/219). pergunta: escolhe o efeito outra vez; ef: o efeito de quando se usa de novo
  'mão arcana': { acao: { 2014: 'bo', 2024: 'bo' }, pergunta: 1, txt: 'move a mão e escolhe o que ela faz' },
  enervação: { acao: { 2014: 'ac', 2024: 'ac' }, d: { kind: 'AUTO' }, ef: {}, txt: '4d8 necrótico no mesmo alvo; você recupera metade' },
  'garra terrestre de maximilian': { acao: { 2014: 'ac', 2024: 'ac' }, d: { met: true }, ef: {}, txt: 'esmaga quem está preso: 2d6, metade se passar' },
  'investidura de vento': { acao: { 2014: 'ac', 2024: 'ac' }, ef: { emp: 1, mt: 3 }, txt: 'redemoinho: CON, 2d10 e empurra 3 m' },
  // World of Warcraft (40-ficha/222)
  'raio ocular': { acao: { 2014: 'ac', 2024: 'ac' }, txt: 'dispara o raio outra vez' },
  tranquilidade: { acao: { 2014: 'bo', 2024: 'bo' }, txt: 'cura os aliados marcados outra vez' },
  'erupção do vazio': { acao: { 2014: 'bo', 2024: 'bo' }, d: { kind: 'ATQ', dado: '2d6', up: '' }, ef: {}, txt: 'ataque com um raio do vazio' }
};
const NOME_DA_ACAO = { bo: 'ação bônus', ac: 'ação' };

/* a entrada da tabela para a magia em que a ficha está concentrada, ou que está ativa sem concentração (ficha.magiaAtiva: a Arma
   Espiritual de 2014), e que ela tem na lista; ou null. nome: o nome da magia como está na ficha */
function magiaDeNovoDe(ficha) {
  const nome = String((ficha && (ficha.conc || ficha.magiaAtiva)) || '');
  const entrada = MAGIA_DE_NOVO[nome.toLowerCase()];
  if (!entrada || !(ficha.magias || []).some(m => m.nome === nome)) return null;
  return { ...entrada, nome, acao: entrada.acao[ficha.sis === '2014' ? 2014 : 2024] };
}
function botaoMagiaDeNovoHTML(f) {
  const x = magiaDeNovoDe(f);
  if (soLeitura || !x) return '';
  return `<button class="btn sm" data-a="magiadenovo" title="${esc(x.txt)}, sem gastar espaço">Usar de novo (${NOME_DA_ACAO[x.acao]})</button>`;
}
