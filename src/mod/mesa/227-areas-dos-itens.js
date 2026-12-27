/* ---------- Áreas que um item põe no mapa (poder.area = { r: metros, n: nome, rodadas }) ----------
   Chamado por usaPoder (10-nucleo/050) quando o poder do item é ef:'mesa' e tem área. Ex.: Cajado do Enxame de Insetos.
   A área é uma zona sem gatilho: fica no lugar, some sozinha depois das rodadas e, se o nome estiver em MAGIAS_QUE_TAPAM
   (mod/mesa/060), ninguém enxerga através dela. */
function criaAreaDoPoder(token, poder) {
  const { r: metros, n: nome, rodadas } = poder.area;
  const raio = Math.round((metros / (+gradeDoMapa().m || 1.5)) * tamanhoDaCelula());
  gravaObjeto({
    id: 'ar' + uid(),
    tipo: 'area',
    dono: usuarioLogado.id,
    dados: {
      f: 'circ',
      a: { x: Math.round(token.x), y: Math.round(token.y) },
      b: { x: Math.round(token.x) + raio, y: Math.round(token.y) },
      cor: '#84cc16',
      n: nome,
      z: { n: nome, src: token.id, anc: token.id, L: raio, rest: +rodadas || 10, q: 'ini', tr: [] }
    }
  });
  avisaNaMesa('🪲 ' + esc(nome) + ': ' + String(metros).replace('.', ',') + ' m' + ' em volta de ' + esc(infoDoToken(token).nome || '?') + '.');
}
