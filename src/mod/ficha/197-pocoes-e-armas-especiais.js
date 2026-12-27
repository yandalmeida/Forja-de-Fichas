/* ---------- Poções com efeito e armas mágicas especiais ----------
   Poções que não curam: beber aplica o efeito na ficha (Força de Gigante) e, na mesa, no seu token (Invisibilidade, Velocidade...).
   Efeitos que duram ficam em ficha.pocoes [{ k, n }] até o descanso longo ou o "Encerrar" da faixa (faixaDosEfeitosAtivosHTML).
   Armas: Espada Flamejante (acesa: +2d6 de fogo), Ladra de Vidas e Espada Afiada (dados a mais no crítico), Matadoras (contra o tipo
   de criatura marcado). A arma do catálogo guarda a chave em arma.mk (ganhaArmaMagica); fichas antigas são achadas pelo nome. */

const TIPOS_DA_RESISTENCIA = [
  'ácido',
  'contundente',
  'cortante',
  'elétrico',
  'energia',
  'fogo',
  'frio',
  'necrótico',
  'perfurante',
  'psíquico',
  'radiante',
  'trovão',
  'veneno'
];

/* bebe a poção (act.itusar, mod/nucleo/900): aplica o efeito e gasta uma; devolve false se não é uma destas */
function bebePocao(ficha, indice, tipoEscolhido) {
  const item = ficha.itens[indice];
  const pocao = item && pocaoComEfeito(item.k);
  if (!pocao) return false;
  if (pocao.escolhe && !tipoEscolhido) {
    abreJanela(
      '<h3>✨ ' +
        esc(item.n) +
        '</h3><p>Resistência a qual tipo de dano?</p><div class="row">' +
        TIPOS_DA_RESISTENCIA.map(t => '<button class="btn sm" data-a="itusar" data-v="' + indice + '" data-t="' + t + '">' + t + '</button>').join('') +
        '</div>'
    );
    return true;
  }
  const nome = item.n;
  mudaFicha(f => {
    if (pocao.ficha || pocao.voo) f.pocoes = [...(f.pocoes || []).filter(p => p.k !== item.k), { k: item.k, n: nome }];
    if (pocao.temp) ganhaPvTemporario(f, pocao.temp, nome);
    const x = f.itens[indice];
    x.q = (+x.q || 1) - 1;
    if (x.q <= 0) f.itens.splice(indice, 1);
  });
  pocaoNaMesa(ficha, pocao, nome, tipoEscolhido);
  if (pocao.veneno) {
    const rolagem = rolaExpressao(pocao.veneno);
    mudaFicha(f => (f.pv.atual = Math.max(0, f.pv.atual - rolagem.total)));
    mostraRolagem({ label: '✨ ' + nome, total: '−' + rolagem.total, det: rolagem.det + ' de veneno (e envenenado por 1 hora)' });
    return true;
  }
  mostraAviso('✨ ' + nome + ': ' + (tipoEscolhido ? 'resistência a ' + tipoEscolhido + ' por 1 hora' : pocao.txt) + '.');
  return true;
}

/* na mesa, o efeito vai para o seu token */
function pocaoNaMesa(ficha, pocao, nome, tipoEscolhido) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return;
  if (pocao.cura) {
    const dados = eu.dados || {};
    salvaDadosDoToken(eu, { cond: (dados.cond || []).filter(c => c !== 'exausto' && c !== 'envenenado'), exa: undefined });
    return;
  }
  if (pocao.veneno) return pedeCondicoes([eu.id], ['envenenado'], nome, { src: eu.id, n: 600, q: 'ini', anc: 'src' });
  const molde = { ...(pocao.mesa || {}) };
  if (tipoEscolhido) molde.res = tipoEscolhido;
  if (pocao.voo) molde.vv = deslocamentoDe(eu).v || 9;
  if (!Object.keys(molde).length && !pocao.cond) return;
  pedeCondicoes([eu.id], pocao.cond || [], nome, { src: eu.id, ...molde, ...(pocao.rodadas ? { n: pocao.rodadas, q: 'ini', anc: 'src' } : {}) });
}
function escolheTipoDeResistencia(indice, tipo) {
  if (!tipo)
    return abreJanela(
      '<h3>Resistência a qual tipo?</h3><div class="row">' +
        TIPOS_DA_RESISTENCIA.map(t => `<button class="btn sm" data-a="itrestipo" data-v="${indice}" data-t="${t}">${t}</button>`).join('') +
        '</div>'
    );
  fechaJanela();
  mudaFicha(f => {
    const naDefesa = /^d/.test(String(indice)); // armadura vestida (40-ficha/229)
    const item = naDefesa ? f.defesa[+String(indice).slice(1)] : f.itens[+indice];
    if (item) item.obs = 'Resistência a ' + tipo + '.';
  });
}
Object.assign(act, {
  itrestipo(b) {
    escolheTipoDeResistencia(b.dataset.v, b.dataset.t);
  }
});
