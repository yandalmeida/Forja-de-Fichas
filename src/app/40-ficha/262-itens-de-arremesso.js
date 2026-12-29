/* ================= FRASCOS, BOMBAS E OUTROS ITENS GASTOS EM COMBATE =================
   Aqui só a lista de quem ganha o botão "Usar" (inventário, 10-nucleo/050, e filtro da mesa, mod/mesa/056).
   O que cada um faz está em ITENS_EM_COMBATE (mod/ficha/262), pela mesma chave do catálogo. */
/* na regra de 2024 estes trocam um ataque da ação de Atacar */
const FRASCOS_DO_LIVRO = ['acido', 'aguabenta', 'fogoalq'];
const ITENS_COM_BOTAO_DE_COMBATE = new Set([
  ...FRASCOS_DO_LIVRO,
  'antitoxina',
  'estrepes',
  'esferas',
  'srd_veneno',
  'a_antidoto',
  'a_papel_eletr',
  'a_papel_fogo',
  'a_energetica'
]);
const itemTemBotaoDeCombate = ({ k: chave }) => ITENS_COM_BOTAO_DE_COMBATE.has(chave);
