/* ================= PERFIL E PREFERÊNCIAS =================
   {tema:{modo,cor,hex,fundo,fonte}, texto, tam, ef:{brasas,fx,calmo}, foto, dono, updatedAt}
   Fica no aparelho e, com conta, num registro próprio de cada usuário (kind 'perfil'), lido só por ele. */
const CHAVE_DO_PERFIL = 'forja.perfil';
let PERFIL = {};
try {
  PERFIL = JSON.parse(localStorage.getItem(CHAVE_DO_PERFIL)) || {};
} catch (e) {}
if (typeof PERFIL !== 'object' || Array.isArray(PERFIL)) PERFIL = {};
let relogioDoPerfil = 0;
const TAMANHOS_DE_LETRA = [
  ['.9', 'Pequeno'],
  ['', 'Normal'],
  ['1.1', 'Grande'],
  ['1.2', 'Maior']
];
const semAnimacao = () => brasasCalmo.matches || document.documentElement.classList.contains('calmo');
