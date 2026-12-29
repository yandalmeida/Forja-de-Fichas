/* ================= FAMILIAR QUE ATACA, RAJADA DA FERA E GUARDA DA ARMA PERFEITA: o que os botões de 40-ficha/263 fazem ================= */

/* ---- familiar ----
   É uma criatura da própria pessoa no mapa. O ataque sai do lugar de um dos dela (eco 'atk'); a reação dele volta no turno dele,
   então uma vez por turno da pessoa dá na mesma. */
const ataquesDoFamiliar = ({ eu, ficha }) => ataquesDasCriaturas(eu, criaturasDaPessoa(eu, ficha)); // 261
function faltaFamiliar(situacao) {
  const { eu, ficha } = situacao;
  if (!criaturasDaPessoa(eu, ficha).length) return 'ponha o familiar no mapa: acrescente-o em Montarias (aba Combate) e toque em ♞ No mapa.';
  if (marcadosSemMim(eu).length !== 1) return 'marque (🎯) o alvo do familiar, um só.';
  if (!ataquesDoFamiliar(situacao).length) return 'nenhum ataque dele chega nesse alvo.';
  return umaVezPorTurno('familiarataca')(situacao);
}

/* ---- Rajada da fera ----
   eco.rjf = [ações gastas, ataques que já sobravam] quando a Rajada começou. Cada ataque gasta 1 de eco.atq antes de rolar,
   então a Rajada acaba quando sobra menos do que havia, ou quando outra ação começa */
function comecaRajadaDaFera(ficha) {
  const eu = meuTokenNaCena();
  if (!eu || !rajadaEDaFera(ficha)) return;
  const { ac, atq } = economiaDe(eu);
  gravaEconomia(eu, { rjf: [+ac || 0, +atq || 0] });
}
function naRajadaDaFera(atacante) {
  if (!atacante || !idDoTurnoAtual(atacante) || !ehAVezDoToken(atacante)) return false;
  const { rjf, ac, atq } = economiaDe(atacante);
  return !!rjf && (+ac || 0) === rjf[0] && (+atq || 0) >= rjf[1];
}

/* ---- guarda da Arma Perfeita: enquanto o efeito durar, o bônus que foi para a CA sai do ataque e do dano (40-ficha/249) ---- */
const GUARDA_DO_GHAAL = 'Arma Perfeita (guarda)';
function bonusNaGuarda(ficha) {
  const eu = SESSAO && fichaAberta() === ficha && tokenDaFichaAberta();
  const guarda = eu && efeitosDoToken(eu).find(({ n }) => n === GUARDA_DO_GHAAL);
  return guarda ? +guarda.ca || 0 : 0;
}
function bonusDaArmaPerfeita(ficha) {
  const arma = (ficha.armas || []).find(({ nome }) => nome === ficha.armaGhaal) || {};
  return Math.max(3, +arma.bonus || 0);
}

Object.assign(PASSOS_DOS_LIVROS, {
  familiarataca: {
    eco: 'atk',
    mesa: true,
    impede: faltaFamiliar,
    escolhas: ataquesDoFamiliar,
    faz({ eu, escolha }) {
      situacaoMarca(eu, 'familiarataca');
      dragaoAtaca(escolha);
    }
  },
  ghaalguarda: {
    mesa: true,
    impede: ({ eu, ficha }) => {
      if (bonusNaGuarda(ficha)) return 'já está na CA até o seu próximo turno.';
      return economiaLigada(eu) && +economiaDe(eu).ac > 0 ? 'só antes do primeiro ataque do turno.' : '';
    },
    escolhas: ({ ficha }) => Array.from({ length: bonusDaArmaPerfeita(ficha) }, (_, i) => [String(i + 1), '+' + (i + 1) + ' na CA']),
    faz: ({ eu, escolha }) =>
      pedeCondicoes([eu.id], [], GUARDA_DO_GHAAL, { ...ateMeuProximoTurno(eu), ca: +escolha, nt: `−${escolha} no ataque e no dano da arma` })
  }
});
/* exported comecaRajadaDaFera, naRajadaDaFera, bonusNaGuarda */
