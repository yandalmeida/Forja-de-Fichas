// Confere a regra que decide se os testes podem deixar de ser repetidos (ferramentas/publicar.js). Uso: node testes/publicar.js
const { naoMudaNada, ferramentasUsadas, soConteudoDosOutros } = require('../ferramentas/publicar');
const usadas = ferramentasUsadas();
const PODE_PULAR = ['docs/registro/x.md', 'docs/frentes/sw5e.md', 'CLAUDE.md', 'README.md', 'src/README.md', 'testes/tempos.json', 'ferramentas/medir.py', 'ferramentas/modernizacao.js'];
const TEM_DE_TESTAR = [
  'src/app/10-nucleo/001-inicio.js', 'src/pagina.html', 'src/estilo/10-base.css', 'src/catalogos/magias.js', 'src/mod/mesa/010-sessao.js',
  'novidades/2026.12.27-u.json', 'construir.js', 'vercel.json', 'package.json', 'config.js', 'banco/estrutura.sql', 'lib/supabase.js', 'imagens/x.webp',
  'testes/mesa.py', 'testes/roda.py', 'testes/banco_falso.js', '.github/workflows/testes.yml',
  'ferramentas/montar.js', 'ferramentas/compacta.js', 'ferramentas/terceiros/terser.cjs', 'ferramentas/publicar.js', 'arquivo-novo.js', 'src/dados.md'
];
const erros = [...PODE_PULAR.filter(a => !naoMudaNada(a, usadas)).map(a => 'devia poder pular: ' + a), ...TEM_DE_TESTAR.filter(a => naoMudaNada(a, usadas)).map(a => 'devia testar: ' + a)];
// conteúdo de outra conta depois do verde: [arquivos que mudaram, arquivos deste branch, basta o teste rápido?]
const MEUS = ['src/mod/mesa/056-filtro-de-acoes.js', 'src/catalogos/magias.js', 'novidades/2026.12.31-m.json'];
const CASOS = [
  [['src/catalogos/itens_oficiais.js', 'src/mod/ingles/011-racas.js', 'testes/itens_oficiais.py', 'docs/registro/x.md'], true],
  [['novidades/2026.12.31-m.json', 'novidades/2026.12.31-n.json'], true],
  [['src/catalogos/magias.js'], false], // os dois mexeram no mesmo catálogo
  [['src/catalogos/itens_oficiais.js', 'src/app/10-nucleo/010-inicio-app.js'], false],
  [['testes/roda.py'], false],
  [['testes/banco_falso.js'], false],
  [['src/mod/mesa/010-sessao.js'], false]
];
for (const [mudou, esperado] of CASOS) if (soConteudoDosOutros(mudou, MEUS, usadas) !== esperado) erros.push('conteúdo de outra conta: esperava ' + esperado + ' em ' + mudou);
console.log(erros.length ? erros.join('\n') : `regra de repetir os testes ok (ferramentas que contam: ${[...usadas].sort().join(', ')})`);
process.exit(erros.length ? 1 : 0);
