/* ================= FIM DO COMBATE NA FICHA =================
   O que acaba sozinho quando o combate termina (o mestre encerra a iniciativa), num descanso curto ou num descanso longo:
   - recursos marcados "zera ao fim do combate" (ex.: Ritmo da Lâmina Wuju) voltam;
   - Fúria, Arma Sagrada e Voto de Inimizade desligam (duram no máximo 1 a 10 minutos e não passam de um combate para outro).
   Cada aparelho cuida da própria ficha: desenhaIniciativa (20-mesa) chama combateAcabouNaMinhaFicha quando vê a iniciativa sumir. */
const EFEITOS_QUE_ACABAM_COM_O_COMBATE = [
  'furia',
  'armasag',
  'bordao',
  'votoini',
  'falcao',
  'unicornio',
  'aasimar',
  'revelacao',
  'pavor',
  'bestial',
  'gigante',
  'cancao',
  'bracos',
  'perspicaz',
  'soloprof' // Profanar o Solo: 1 minuto
];

function fimDeCombateNaFicha(ficha) {
  let mudou = false;
  ficha.res = ficha.res || {};
  recursosDaFicha(ficha, calcula(ficha)).forEach(r => {
    if (r.rest === 'combate' && +ficha.res[r.id]) {
      ficha.res[r.id] = 0;
      mudou = true;
    }
  });
  // Arma Espiritual de 2014 dura 1 minuto: no fim do combate deixa de estar ativa (40-ficha/166)
  if (ficha.magiaAtiva) {
    delete ficha.magiaAtiva;
    delete ficha.magiaAtivaNv;
    mudou = true;
  }
  // Feitiçaria Inata (1 minuto) também não passa do combate
  if (ficha.inataOn) {
    ficha.inataOn = false;
    mudou = true;
  }
  if (ashlaNaFicha(ficha, 0) | venenoSeca(ficha)) mudou = true; // SW5e (mod/ficha/224 e 225): duram 1 minuto
  formaAcabaComOCombate(ficha); // transformação ligada a um uso (40-ficha/091)
  const dx = ficha.dmgX || {};
  EFEITOS_QUE_ACABAM_COM_O_COMBATE.forEach(k => {
    if (dx[k]) {
      dx[k] = false;
      mudou = true;
    }
  });
  return mudou;
}

// chamado a cada desenho da iniciativa: guarda se havia combate e, quando ele some, limpa a ficha deste aparelho
let combateEmCurso = false;
function combateAcabouNaMinhaFicha() {
  if (!SESSAO || MAPA.v2 === false) return;
  const agora = iniciativaLigada();
  if (agora) {
    combateEmCurso = true;
    ashlaPassaOTempo(minhaFicha()); // mod/ficha/225
    return;
  }
  if (!combateEmCurso) return;
  combateEmCurso = false;
  if (!soLeitura) descontaOPoco(); // Cruzado: o que ficou guardado sai agora (251)
  const ficha = minhaFicha();
  if (!ficha || ehCpr(ficha) || soLeitura) return;
  ofereceRecolher(ficha); // mod/ficha/228
  if (fimDeCombateNaFicha(ficha)) {
    salvaFicha(ficha);
    if (view === 'ficha' && fichaAberta() && fichaAberta().id === ficha.id) desenhaFicha();
    avisaNaMesa('🏁 Combate encerrado: Fúria e recursos de "fim do combate" da sua ficha foram renovados.');
  }
}

// descanso longo na mesa: a exaustão do seu token cai 1 nível
function exaustaoAposDescansoLongo() {
  const t = SESSAO && typeof tokenDaFichaAberta === 'function' ? tokenDaFichaAberta() : null;
  if (!t || !podeMexerNoToken(t) || !(condicoesDe(t) || []).includes('exausto')) return;
  const nivel = Math.max(1, +(t.dados || {}).exa || 1);
  if (nivel > 1) salvaDadosDoToken(t, { exa: nivel - 1 });
  else salvaDadosDoToken(t, { exa: undefined, cond: condicoesDe(t).filter(c => c !== 'exausto') });
  avisaNaMesa('✨ Descanso longo: exaustão ' + (nivel > 1 ? 'agora no nível ' + (nivel - 1) : 'acabou') + '.');
}
