/* ================= CYBERWARE: caixas por parte do corpo =================
   O que o resto do site usa (combate, ações da aba): as caixas, o estado da aba e em que caixa fica cada peça.
   O desenho da aba (esqueleto e caixas) fica no módulo src/mod/cpr-abas, baixado quando a ficha de Cyberpunk abre. */

/* [id, título, parte, lado, peça base do catálogo] */
const CP_SLOTS = [
  ['audio', 'Ciberáudio', 'Ciberáudio', '', 'cyberaudio'],
  ['olho_e', 'Ciberóptico esquerdo', 'Ciberóptico', 'esq', 'cyberolho'],
  ['braco_e', 'Ciberbraço esquerdo', 'Ciberbraço', 'esq', 'cyberbraco'],
  ['perna_e', 'Ciberperna esquerda', 'Ciberperna', 'esq', 'cyberperna'],
  ['neural', 'Equipamento neural', 'Neural', '', 'link_neural'],
  ['olho_d', 'Ciberóptico direito', 'Ciberóptico', 'dir', 'cyberolho'],
  ['braco_d', 'Ciberbraço direito', 'Ciberbraço', 'dir', 'cyberbraco'],
  ['perna_d', 'Ciberperna direita', 'Ciberperna', 'dir', 'cyberperna'],
  ['interno', 'Cyberware interno', 'Interno', ''],
  ['externo', 'Cyberware externo', 'Externo', ''],
  ['moda', 'Cibermoda', 'Cibermoda', ''],
  ['borg', 'Borgware', 'Borgware', ''],
  ['outro', 'Outros', 'Outro', '']
];
/* estado da aba: peça aberta para editar (ab) e caixa com a escolha de catálogo aberta (add) */
const CPY = { ab: -1, add: '' };

function cpSlotDe(peca) {
  const caixas = CP_SLOTS.filter(slot => slot[2] === peca.parte);
  if (!caixas.length) return 'outro';
  return (caixas.find(slot => slot[3] === peca.lado) || caixas[0])[0];
}
/* a peça é a base da caixa? (o Neuroport também conta como base do neural) */
function cpEhBase(slot, peca) {
  if (!slot[4]) return false;
  const base = ((window.CPR && CPR.CYBER.find(c => c[0] === slot[4])) || [])[1];
  return peca.n === base || (slot[4] === 'link_neural' && /^Neuroport$/.test(peca.n));
}
