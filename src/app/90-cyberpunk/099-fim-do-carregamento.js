/* O que o carregamento das pastas anteriores deixou para quando o Cyberpunk existisse: catálogo com as criações da Oficina e as
   fichas guardadas arrumadas. Fica no último arquivo da pasta porque cpNorm usa constantes de quase todos os outros. */
cpCriacaoInject();
for (const id in fichas) {
  if (!ehCpr(fichas[id])) continue;
  try {
    cpNorm(fichas[id]);
  } catch (erro) {
    console.error('Ficha de Cyberpunk que não deu para arrumar:', id, erro); // uma ficha estragada não impede as outras
  }
}
