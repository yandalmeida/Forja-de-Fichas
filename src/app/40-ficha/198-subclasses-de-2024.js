/* ---------- Características de subclasse que eram só texto (leva 3 da frente automacao-dnd) ----------
   Cada função diz onde é chamada. temSubclasse e recursoPorNome vêm de 40-ficha/192. */

/* Formas do Círculo (druida da Lua, 3º em 2024): na Forma Selvagem a CA é a maior entre a da fera e 13 + SAB.
   Chamada pela conta da CA da forma (forma selvagem, 40-ficha/070). */
function caDasFormasDoCirculo(ficha, contas, caDaFera) {
  if (ficha.sis === '2014' || !temSubclasse(ficha, 'druida', 'lua', 3, 3)) return caDaFera;
  return Math.max(+caDaFera || 0, 13 + (contas.m.sab || 0));
}

/* Lâminas Psíquicas (ladino Alma Cortante, 3º): ataques que aparecem sozinhos na lista. Lâmina principal 1d6 psíquico,
   a segunda (ação bônus, depois de atacar com a primeira) 1d4; acuidade, arremesso 18 m. Iguais em 2014 e 2024. */
function laminasPsiquicas(ficha) {
  if (!temSubclasse(ficha, 'ladino', 'alma', 3, 3)) return [];
  const [principal, segunda] = ['1d6', '1d4'];
  const lamina = (nome, dado) => ({
    nome,
    dado,
    tipo: 'psíquico',
    flag: 'f',
    attr: 'auto',
    prof: true,
    bonus: 0,
    props: ['leve', 'arremesso'],
    ativa: true,
    psi: 1
  });
  return [lamina('Lâmina Psíquica', principal), lamina('Lâmina Psíquica (ação bônus)', segunda)];
}

/* põe (ou tira) as Lâminas Psíquicas em ficha.armas, marcadas com psi: 1, conforme a subclasse; chamada por desenhaFicha */
function sincronizaLaminasPsiquicas(ficha) {
  const devia = laminasPsiquicas(ficha);
  const tem = (ficha.armas || []).filter(arma => arma.psi);
  if (devia.length === tem.length && devia.every((arma, i) => tem[i].dado === arma.dado)) return;
  ficha.armas = [...(ficha.armas || []).filter(arma => !arma.psi), ...devia];
  salvaFicha(ficha);
}

/* reações ao sofrer dano (reacaoFicha, 20-mesa/080):
   - Fuga Nebulosa (bruxo Arquifada, 6º): conjura Passo Nebuloso como reação (o uso grátis dos Passos Feéricos ou um espaço);
     o teleporte vem do toque no mapa (teleporteDaMagia, mod/ficha/161);
   - Campo Protetor (guerreiro Psíquico, 3º): gasta um dado de Energia Psiônica e reduz o dano em dado + INT. */
function reacoesDaSubclasse(ficha, contas) {
  const opcoes = [];
  if (temSubclasse(ficha, 'bruxo', 'arquifada', 6, 6)) {
    const passo = magiaMaisBarata(ficha, contas, 'passo nebuloso');
    if (passo)
      opcoes.push({ n: 'Fuga Nebulosa', d: 'sofre o dano e se teleporta até 9 m (Passo Nebuloso) · gasta ' + passo.tx, fx: y => y, mag: passo, cast: 1 });
  }
  const psi = temSubclasse(ficha, 'guerreiro', 'psiquico', 3, 3) && recursosDaFicha(ficha, contas).find(r => r.id === 'psi');
  if (psi && psi.max - (+(ficha.res || {}).psi || 0) > 0) {
    const reduz = () => Math.max(1, rolaExpressao(psi.roll).total + contas.m.int);
    opcoes.push({ n: 'Campo Protetor', d: 'reduz o dano em ' + psi.roll + ' + INT · gasta 1 dado psiônico', res: 'psi', fx: y => Math.max(0, y - reduz()) });
  }
  return opcoes;
}

/* botões destas características nos recursos (botoesExtrasDoRecurso, 40-ficha/192) */
function botoesDaSubclasseNoRecurso(ficha, recurso, desligado) {
  if ((recurso.id === 'ki' || recurso.id === 'foco') && temSubclasse(ficha, 'monge', 'sombra', 6, 6))
    return `<button class="btn sm" data-a="passosombras" title="Ação bônus: teletransporte de até 18 m e vantagem no próximo ataque">Passo das Sombras</button>`;
  if (recurso.id === 'canal_p' && ficha.sis !== '2014' && temSubclasse(ficha, 'paladino', 'gloria', 3, 3))
    return `<button class="btn sm" data-a="destinspira"${desligado} title="Depois da Destruição Divina: 2d8 + nível em PV temporários para o grupo">Destruição Inspiradora</button>`;
  if (recurso.id === 'foco' && ficha.sis !== '2014' && temSubclasse(ficha, 'monge', 'elementos', 99, 6))
    return `<button class="btn sm" data-a="explosaoel"${desligado} title="2 Focos: esfera de 6 m, DES ou 3 dados de Artes Marciais">Explosão Elemental</button>`;
  if (recurso.id === 'sb_zel')
    return `<button class="btn sm" data-a="presencazelosa"${desligado} title="Vantagem em ataques e salvaguardas para até 10 aliados">Usar</button>`;
  return (
    botoesDaEspecieNoRecurso(ficha, recurso, desligado) || // 40-ficha/199
    botoesDoArtifice(ficha, recurso, desligado) || // 40-ficha/204
    (typeof botoesDosLivrosExtras === 'function' ? botoesDosLivrosExtras(ficha, recurso, desligado) : '') // 40-ficha/208
  );
}

/* exported reacoesDaSubclasse, caDasFormasDoCirculo, sincronizaLaminasPsiquicas, botoesDaSubclasseNoRecurso */
