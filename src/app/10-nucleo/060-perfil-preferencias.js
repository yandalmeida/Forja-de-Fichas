/* ================= PERFIL E PREFERÊNCIAS =================
   {tema:{modo,cor,hex,fundo,fonte}, texto, tam, ef:{brasas,fx,calmo}, foto, dono, updatedAt}
   Fica no aparelho e, com conta, num registro próprio de cada usuário (kind 'perfil'), lido só por ele. */
const PF_K = 'forja.perfil';
let PF = {};
try {
  PF = JSON.parse(localStorage.getItem(PF_K)) || {};
} catch (e) {}
if (typeof PF !== 'object' || Array.isArray(PF)) PF = {};
let pfT = 0;
const PF_TAM = [
  ['.9', 'Pequeno'],
  ['', 'Normal'],
  ['1.1', 'Grande'],
  ['1.2', 'Maior']
];
const brQuieto = () => brCalmo.matches || document.documentElement.classList.contains('calmo');
