/* ================= DRAGÃO DO CAVALEIRO, CORTE FRESCO E CIRURGIÃO DE CAMPO =================
   Botões; o que cada um faz está em mod/ficha/261, pelo mesmo id. */

/* ---- Cavaleiro do Dragão: o dragão ataca pelo botão do jogador ---- */
ACOES_DOS_LIVROS.push(
  {
    id: 'dragaoataca',
    n: 'Direção do Senhor',
    dica: 'O dragão no mapa faz um ataque no alvo marcado: com a sua ação bônus ou, no ataque de oportunidade dele, com a sua reação',
    quando: ficha => nivelDeCavDragao(ficha) >= 2
  },
  {
    id: 'dragaoassalta',
    n: 'Usar',
    dica: 'Ação bônus: o dragão ataca o alvo marcado e, neste turno, anda sem provocar ataques de oportunidade',
    quando: ficha => nivelDeCavDragao(ficha) >= 14,
    recurso: 'assaltodrag'
  },
  /* ---- Cozinheiro, Amassador de Monstros 6º ---- */
  {
    id: 'cortefresco',
    n: 'Usar',
    dica: 'Aliado marcado (ou você) recupera PV; inimigo marcado faz CON ou sofre ácido, metade se passar',
    quando: oficial('cozinheiro', 'cz_amassador', 6),
    recurso: 'cortefresco'
  }
);

/* ---- Acadêmico: manobras que curam ----
   [chave da manobra, nome, economia, alcance em metros, soma INT, PV temporários] */
const MANOBRAS_QUE_CURAM = [
  ['socorro', 'Prestar Socorro', 'ac', 1.5, true, false],
  ['dor', 'Amortecer a Dor', 'ac', 1.5, true, true],
  ['toxinas', 'Remover Toxinas', 'ac', 1.5, false, false],
  ['sais', 'Sais Aromáticos', 'bo', 1.5, false, false],
  ['reunir', 'Reunir', 'bo', 18, true, true]
];
MANOBRAS_QUE_CURAM.forEach(([chave, n, , , comInt, temporarios]) =>
  ACOES_DOS_LIVROS.push({
    id: 'cura' + chave,
    n,
    dica: 'Gasta dado de superioridade: ' + (temporarios ? 'PV temporários' : 'PV') + ' iguais ao dado' + (comInt ? ' + INT' : '') + ' no aliado marcado',
    quando: ficha => nivelNaClasse(ficha, 'academico') >= 1 && ((ficha.esc || {}).manAcad || []).includes(chave)
  })
);
