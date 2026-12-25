/* danos extras que valem em qualquer ataque, também os de magia (Rajada Mística com Bruxaria é o caso mais comum).
   Os outros (Furtivo, Destruição Divina, Fúria...) pedem arma e ficam em extrasDoAtaque (080).
   Devolve as partes [expressão, tipo] e os nomes, para ataqueDaMagia (mod/ficha/161) somar ao dano. */
function extrasDoAtaqueMagico(ficha, contas, token) {
  const v14 = ficha.sis === '2014';
  const valem = {
    bruxaria: true, // "ao acertar com um ataque", nas duas edições
    marca: !v14, // 2014: só ataque com arma; 2024: qualquer ataque
    hexblade: true, // Maldição da Lâmina: rolagens de dano contra o amaldiçoado
    genio: true, // Ira do Gênio: 1×/turno, qualquer ataque
    revelacao: true, // aasimar de 2024 (40-ficha/199)
    aasimar: true, // aasimar de Volo (40-ficha/208)
    angelical: true // Poder Angelical (40-ficha/208)
  };
  const umaPorTurno = ['genio', 'revelacao', 'aasimar', 'angelical'];
  const partes = [];
  const nomes = [];
  const umaVez = []; // os que só valem 1×/turno: marcados quando o dano é rolado (rolaDanoNosAlvos, mod/nucleo)
  danosExtras(ficha, contas).forEach(dano => {
    if (!valem[dano.id]) return;
    const porTurno = umaPorTurno.includes(dano.id);
    if (!porTurno && !danoExtraLigado(ficha, dano)) return;
    if (porTurno && token && situacaoUsou(token, dano.id)) return; // já entrou neste turno
    const contraOutro = dano.id === 'marca' && SESSAO && ficha.marcaAlvo && MAPA.alvos.size && ![...MAPA.alvos].includes(ficha.marcaAlvo);
    if (contraOutro) return;
    partes.push([String(dano.e), tiposDe(dano.tp || dano.q)[0] || '']);
    nomes.push(dano.n + (porTurno ? ' (1×/turno)' : ''));
    if (porTurno) umaVez.push(dano.id);
  });
  return { partes, nomes, umaVez };
}
