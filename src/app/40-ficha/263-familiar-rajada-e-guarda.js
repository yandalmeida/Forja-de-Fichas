/* ================= FAMILIAR QUE ATACA, RAJADA DA FERA E GUARDA DA ARMA PERFEITA =================
   Botões e contas; o que cada botão faz está em mod/ficha/263, pelo mesmo id. */

/* ---- na ação Atacar, troca um ataque por um do familiar ---- */
const familiarAtacaPorEle = ficha =>
  (nivelNaClasse(ficha, 'bruxo') > 0 && (pactoDe(ficha).has('corrente') || (ficha.inv || []).includes('wwlegiao'))) ||
  oficial('mago', 'au24_necromante24', 3)(ficha);

/* ---- Arma Viva (monge 17º), Tocado pela Fera: a Rajada de Golpes tem três ataques, com vantagem (pagaAtaqueBonus, mod/mesa/056) ---- */
const rajadaEDaFera = ficha => ficha.formaPerfeita === 'fera' && oficial('monge', 'exe_armaviva', 17)(ficha);

ACOES_DOS_LIVROS.push(
  {
    id: 'familiarataca',
    n: 'Familiar ataca',
    dica: 'Na ação Atacar, troca um ataque seu por um do familiar no alvo marcado, com a reação dele',
    quando: familiarAtacaPorEle
  },
  {
    id: 'ghaalguarda',
    n: 'Arma Perfeita: guarda',
    dica: 'Antes do primeiro ataque do turno: passa parte do bônus da arma para a CA até o seu próximo turno',
    quando: ficha => oficial('artifice', 'exe_forja', 15)(ficha) && !!ficha.armaGhaal
  }
);
