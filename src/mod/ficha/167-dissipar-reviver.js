/* ---------- Dissipar Magia e Revivificar na mesa ----------
   Chamadas por conjuraMagia (160-magias) ao conjurar, com os alvos marcados no mapa. */

/* Dissipar Magia: tira dos alvos marcados os efeitos de magia (efeitos com o nome de uma magia do catálogo).
   Magia de círculo até o do espaço usado sai sozinha; acima disso, teste de atributo de conjuração contra CD 10 + círculo. */
function dissiparMagia(ficha, contas, magia, nivel) {
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
  if (!alvos.length) return avisaNaMesa('Dissipar Magia: marque a criatura (🎯) antes de conjurar.');
  const modificador = contaDaMagia(ficha, contas, magia).md;
  const linhas = [];
  for (const alvo of alvos) {
    const sai = [];
    for (const efeito of efeitosDoToken(alvo)) {
      const magia = MAGIAS_DND.porNome[String(efeito.mag || efeito.n || '').toLowerCase()];
      if (!magia) continue;
      const circulo = +magia.nv || 0;
      if (circulo <= nivel) {
        sai.push(efeito.id);
        linhas.push(magia.n + ' em ' + nomeVisto(alvo));
        continue;
      }
      const d20 = sorteiaFace(20);
      const total = d20 + modificador;
      const cd = 10 + circulo;
      if (total >= cd) sai.push(efeito.id);
      linhas.push(`${magia.n} em ${nomeVisto(alvo)}: d20[${d20}] ${comSinal(modificador)} = ${total} contra CD ${cd} · ${total >= cd ? 'acabou' : 'resistiu'}`);
    }
    if (sai.length) tiraEfeito(alvo.id, sai);
  }
  avisaNaMesa('✨ Dissipar Magia: ' + (linhas.length ? linhas.map(esc).join(' · ') : 'nenhuma magia ativa nos alvos.'));
}

/* Revivificar: o alvo marcado volta com 1 PV (a cura com este nome passa pela trava de mortos, curaMorto) */
function revivificar(magia) {
  const eu = tokenDaFichaAberta();
  const alvos = [...MAPA.alvos].filter(id => MAPA.toks.has(id));
  if (alvos.length !== 1) return avisaNaMesa('Revivificar: marque (🎯) quem morreu há até 1 minuto.');
  aplicaDanoDe(eu ? eu.id : null, alvos[0], 1, '', magia.nome, true);
}
/* exported dissiparMagia, revivificar */
