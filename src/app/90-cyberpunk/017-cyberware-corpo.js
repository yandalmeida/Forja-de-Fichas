/* ================= CYBERWARE: caixas por parte do corpo =================
   O que o resto do site usa (combate, ações da aba): as caixas, o estado da aba e em que caixa fica cada peça.
   O desenho da aba (esqueleto e caixas) fica no módulo src/mod/cpr-abas, baixado quando a ficha de Cyberpunk abre. */

/* [id, título, parte, lado, peça base do catálogo] */
const CP_CAIXAS_DO_CORPO = [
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
const telaDoCyberware = { ab: -1, add: '' };
