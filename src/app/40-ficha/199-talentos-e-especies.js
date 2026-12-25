/* ---------- Talentos e traços de espécie do D&D (bloco 5 da frente automacao-dnd) ----------
   Cada função diz onde é chamada. Os recursos de espécie vêm de REGRAS_DND.recursos (catalogos/regras.js) com o nome do traço
   e " (espécie)" no fim, a partir de TRACOS[...].rs (catalogos/tracos.js). */

/* o recurso de espécie com esse nome (sem o " (espécie)"), ou null */
function recursoDaEspecie(ficha, contas, nome) {
  return recursosDaFicha(ficha, contas || calcula(ficha)).find(r => r.n === nome + ' (espécie)') || null;
}
const restaUso = (ficha, recurso) => !!recurso && recurso.max - (+(ficha.res || {})[recurso.id] || 0) > 0;

/* o traço está nos traços da espécie da ficha e não foi removido por quem joga */
function tracoDaEspecieVale(ficha, nome) {
  const tracos = ficha && !ehCpr(ficha) && tracosDe(ficha);
  if (!tracos || !(tracos.tr || []).some(traco => traco[0] === nome)) return false;
  return !edicaoDaCaracteristica(ficha, 'e:' + ficha.especie + ':' + nome).off;
}

/* tipo de dano do ancestral escolhido (draconato: o elemento do dragão) */
function tipoDoAncestral(ficha) {
  const tracos = tracosDe(ficha);
  const opcao = tracos && tracos.esc && tracos.esc.op[ficha.espEsc];
  return opcao ? opcao[1] : '';
}

/* criaturas marcadas (🎯) no mapa, menos o próprio token */
const alvosMarcados = eu => [...MAPA.alvos].filter(id => id !== eu.id && MAPA.toks.get(id));

/* faz `acao` gastando o tipo de ação na mesa (ou direto, fora dela) */
function comAcao(tipo, acao) {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return acao(null);
  pedeAcao(tipo, gasto => {
    gastaAcao(gasto, eu);
    acao(eu);
  });
}

/* ================= Sorte do Halfling: um 1 natural no d20 rola de novo (e vale o novo) =================
   As salvaguardas pedidas na mesa já fazem isso (mod/mesa/903). Aqui: testes e ataques rolados pela ficha (rolaDados20, 10-nucleo/092)
   e os testes contra a morte (morteRola, 20-mesa/080, e act.rmorte, mod/ficha/900). */
const temSorteDoHalfling = ficha => tracoDaEspecieVale(ficha, 'Sortudo');

/* um d20 da ficha, já com a sorte; `notas` (lista) recebe o texto quando a sorte entra */
function d20DaFicha(ficha, notas) {
  const primeiro = sorteiaFace(20);
  if (primeiro !== 1 || !temSorteDoHalfling(ficha)) return primeiro;
  const novo = sorteiaFace(20);
  if (notas) notas.push('Sortudo (halfling): o 1 virou ' + novo);
  return novo;
}

/* para rolaDados20: quem rola (atacante, token do teste ou a ficha aberta) e a função que rola o d20 com a sorte */
function sorteDoHalfling(extra, src) {
  const token = src || (extra.presDe && MAPA.toks && MAPA.toks.get(extra.presDe));
  const ficha = token ? infoDoToken(token).f : extra.ataque ? null : fichaAberta();
  if (!ficha || !temSorteDoHalfling(ficha)) return null;
  const notas = [];
  return { rola: () => d20DaFicha(ficha, notas), texto: () => notas.join(' · ') };
}

/* ================= Arma de Sopro (draconato) =================
   2024: no lugar de um ataque da ação Atacar; cone de 4,5 m ou linha de 9 m, sempre DES; 1d10 que sobe no 5º, 11º e 17º.
   2014: uma ação; a área e a salvaguarda dependem do ancestral; 2d6 que sobe no 6º, 11º e 16º. CD 8 + CON + proficiência.
   Os alvos são os marcados no mapa (a área fica com quem joga), como na Explosão Elemental. */
const SOPRO_DE_CON_2014 = ['verde', 'prata', 'branco'];
const SOPRO_EM_CONE_2014 = ['ouro', 'vermelho', 'verde', 'prata', 'branco'];
function areaDoSopro(ficha) {
  if (ficha.sis !== '2014') return 'cone de 4,5 m ou linha de 9 m';
  return SOPRO_EM_CONE_2014.includes(ficha.espEsc) ? 'cone de 4,5 m' : 'linha de 1,5 × 9 m';
}
function armaDeSopro() {
  const ficha = fichaAberta();
  if (!ficha) return;
  const contas = calcula(ficha);
  const recurso = recursoDaEspecie(ficha, contas, 'Arma de Sopro');
  if (!restaUso(ficha, recurso)) return mostraAviso('Arma de Sopro: sem usos agora.');
  const tipo = tipoDoAncestral(ficha);
  if (!tipo) return mostraAviso('Arma de Sopro: escolha o ancestral dracônico nos traços da espécie.');
  const v14 = ficha.sis === '2014';
  const atributo = v14 && SOPRO_DE_CON_2014.includes(ficha.espEsc) ? 'con' : 'des';
  const cd = 8 + contas.pb + contas.m.con;
  const area = areaDoSopro(ficha);
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? alvosMarcados(eu) : [];
  if (eu && !alvos.length) return mostraAviso('Arma de Sopro: marque (🎯) as criaturas dentro do ' + area + '.');
  comAcao(v14 ? 'ac' : 'atk', token => {
    gastaRecurso(recurso.id);
    if (token) {
      pedeSalvaguarda({ alvos, at: atributo, cd, nome: 'Arma de Sopro', dano: { expr: recurso.roll, tipo, metade: true }, cond: [], src: token.id });
      return;
    }
    const rolagem = rolaExpressao(recurso.roll);
    const regra = SIGLA_DO_ATRIBUTO[atributo] + ' CD ' + cd + ' (metade se passar)';
    mostraRolagem({ label: '🔥 Arma de Sopro', total: rolagem.total, det: esc(rolagem.det + ' de ' + tipo + ' · ' + area + ' · ' + regra) });
  });
}

/* Medo do Dragão (Xanathar) e Rugido Aterrador (Meio-Dragão): gasta o sopro; criaturas a até 9 m fazem SAB ou ficam amedrontadas
   por 1 minuto. CD 8 + proficiência + CAR. Alvos: os marcados no mapa. */
function rugidoDoDragao() {
  const ficha = fichaAberta();
  if (!ficha) return;
  const contas = calcula(ficha);
  const recurso = recursoDaEspecie(ficha, contas, 'Arma de Sopro');
  if (!restaUso(ficha, recurso)) return mostraAviso('Medo do Dragão: sem usos da Arma de Sopro.');
  const cd = 8 + contas.pb + contas.m.car;
  const eu = SESSAO && tokenDaFichaAberta();
  const alvos = eu ? alvosMarcados(eu) : [];
  if (eu && !alvos.length) return mostraAviso('Medo do Dragão: marque (🎯) as criaturas a até 9 m que vão ouvir o rugido.');
  comAcao('ac', token => {
    gastaRecurso(recurso.id);
    if (!token) return mostraAviso('Medo do Dragão: criaturas a até 9 m fazem SAB CD ' + cd + ' ou ficam amedrontadas por 1 minuto.');
    pedeSalvaguarda({ alvos, at: 'sab', cd, nome: 'Medo do Dragão', cond: ['amedrontado'], src: token.id, ef: { src: token.id, n: 10, q: 'fim', anc: 'src' } });
  });
}

/* Voo Dracônico (draconato de 2024, 5º): ação bônus; voo igual ao deslocamento por 10 minutos */
function vooDraconico() {
  const ficha = fichaAberta();
  const recurso = ficha && recursoDaEspecie(ficha, null, 'Voo Dracônico');
  if (!restaUso(ficha, recurso)) return mostraAviso('Voo Dracônico: já usado (volta no descanso longo).');
  comAcao('bo', token => {
    gastaRecurso(recurso.id);
    if (token) pedeCondicoes([token.id], [], 'Voo Dracônico', { src: token.id, vv: deslocamentoDe(token).v || 9, n: 100, q: 'ini', anc: 'src' });
    mostraAviso('✨ Voo Dracônico: asas por 10 minutos, voo igual ao seu deslocamento.');
  });
}

/* ================= Orc, Golias, Eladrin, Aasimar ================= */

/* Explosão de Adrenalina (orc de 2024): ação bônus; Disparada e PV temporários iguais à proficiência */
function explosaoDeAdrenalina() {
  const ficha = fichaAberta();
  if (!ficha) return;
  const contas = calcula(ficha);
  const recurso = recursoDaEspecie(ficha, contas, 'Explosão de Adrenalina');
  if (!restaUso(ficha, recurso)) return mostraAviso('Explosão de Adrenalina: sem usos agora.');
  comAcao('bo', token => {
    gastaRecurso(recurso.id);
    if (!token) {
      ganhaPvTemporario(fichaAberta(), contas.pb, 'Explosão de Adrenalina');
      salvaFicha(fichaAberta());
      return mostraAviso('⚡ Explosão de Adrenalina: Disparada e ' + contas.pb + ' PV temporários.');
    }
    gravaEconomia(token, { dx: (+economiaDe(token).dx || 0) + 1 }); // Disparada, como o botão do painel (mod/mesa/900)
    aplicaDanoDe(token.id, token.id, contas.pb, 'temp', 'Explosão de Adrenalina', true);
    avisaNaMesa('⚡ ' + esc(nomeVisto(token)) + ': Explosão de Adrenalina (Disparada e ' + contas.pb + ' PV temporários).');
  });
}

/* teleporte de ação bônus com um recurso de espécie: Passo Feérico (eladrin) e Ancestral Gigante da Nuvem (golias), 9 m */
function passoDaEspecie(nomeDoRecurso, nome) {
  const ficha = fichaAberta();
  const recurso = ficha && recursoDaEspecie(ficha, null, nomeDoRecurso);
  if (!restaUso(ficha, recurso)) return mostraAviso(nome + ': sem usos agora.');
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    gastaRecurso(recurso.id);
    return mostraAviso('🌀 ' + nome + ': teletransporte de até 9 m para um espaço que você veja.');
  }
  comAcao('bo', token => {
    gastaRecurso(recurso.id);
    comecaTeleporte(token, 9, nome); // mod/mesa/155-teleporte
    if (nomeDoRecurso === 'Passo Feérico') avisaNaMesa('🌀 Passo Feérico: o efeito da estação (se o nível permitir) fica com quem joga.');
  });
}

/* Forma Grande (golias de 2024, 5º): ação bônus por 10 minutos; Grande, vantagem em testes de FOR e +3 m de deslocamento */
function formaGrande() {
  const ficha = fichaAberta();
  const recurso = ficha && recursoDaEspecie(ficha, null, 'Forma Grande');
  if (!restaUso(ficha, recurso)) return mostraAviso('Forma Grande: já usada (volta no descanso longo).');
  comAcao('bo', token => {
    gastaRecurso(recurso.id);
    if (token) pedeCondicoes([token.id], [], 'Forma Grande', { src: token.id, tk: 'for', vp: 3, n: 100, q: 'ini', anc: 'src' });
    mostraAviso('⚔ Forma Grande: Grande por 10 minutos, vantagem em testes de Força e +3 m de deslocamento (mude o tamanho do token se o espaço importar).');
  });
}

/* Mãos Curativas (aasimar): ação; toca uma criatura e cura. 2024: nd4 (n = proficiência); 2014 (Volo): o nível.
   Na mesa: o aliado marcado a até 1,5 m, ou você. Fora dela: você. */
function maosCurativas() {
  const ficha = fichaAberta();
  if (!ficha) return;
  const contas = calcula(ficha);
  const recurso = recursoDaEspecie(ficha, contas, 'Mãos Curativas');
  if (!restaUso(ficha, recurso)) return mostraAviso('Mãos Curativas: já usadas (voltam no descanso longo).');
  comAcao('ac', token => {
    gastaRecurso(recurso.id);
    const rolagem = recurso.roll ? rolaExpressao(recurso.roll) : { total: contas.lvl, det: 'nível ' + contas.lvl };
    const tocado =
      token &&
      alvosMarcados(token)
        .map(id => MAPA.toks.get(id))
        .find(t => metrosEntre(token, t) <= 1.6);
    if (token) aplicaDanoDe(token.id, (tocado || token).id, rolagem.total, '', 'Mãos Curativas', true);
    else mudaFicha(f => (f.pv.atual = Math.min(contas.pv, (+f.pv.atual || 0) + rolagem.total)));
    const quem = tocado ? nomeVisto(tocado) : 'você';
    mostraRolagem({ label: '✨ Mãos Curativas', total: rolagem.total, det: esc(rolagem.det + ' PV para ' + quem), mudo: true });
  });
}

/* Revelação Celestial (aasimar de 2024, 3º) e as transformações dos aasimares de 2014 (Volo): ação bônus por 1 minuto.
   Liga o dano extra (proficiência em 2024, nível em 2014; 1×/turno) e faz o efeito da forma:
   asas (voo), mortalha (CAR ou amedrontado para quem está a até 3 m) ou brilho (dano em quem está perto: botão Brilho Interior, 40-ficha/208). */
const FORMAS_CELESTIAIS = {
  asas: { n: 'Asas Celestiais', tipo: 'radiante', txt: 'voo igual ao deslocamento' },
  brilho: {
    n: 'Brilho Interior',
    tipo: 'radiante',
    txt: 'no fim de cada turno seu, quem estiver a até 3 m sofre dano radiante igual à proficiência (botão em Combate)'
  },
  mortalha: { n: 'Mortalha Necrótica', tipo: 'necrótico', txt: 'quem estiver a até 3 m faz CAR ou fica amedrontado até o fim do seu próximo turno' }
};
/* recurso da transformação e as formas que ela permite */
function transformacaoCelestial(ficha) {
  const de2014 = [
    ['Alma Radiante', 'asas'],
    ['Consumo Radiante', 'brilho'],
    ['Mortalha Necrótica', 'mortalha']
  ];
  const contas = calcula(ficha);
  const revelacao = recursoDaEspecie(ficha, contas, 'Revelação Celestial');
  if (revelacao) return { recurso: revelacao, formas: ['asas', 'brilho', 'mortalha'] };
  const achada = de2014.map(([nome, forma]) => [recursoDaEspecie(ficha, contas, nome), forma]).find(([r]) => r);
  return achada ? { recurso: achada[0], formas: [achada[1]] } : null;
}
function revelacaoCelestial(forma) {
  const ficha = fichaAberta();
  const transformacao = ficha && transformacaoCelestial(ficha);
  if (!transformacao || !restaUso(ficha, transformacao.recurso)) return mostraAviso('Revelação Celestial: já usada (volta no descanso longo).');
  if (!forma && transformacao.formas.length > 1)
    return abreJanela(
      '<h3>✨ Revelação Celestial</h3><p>Qual forma?</p><div style="display:grid;gap:8px">' +
        transformacao.formas
          .map(k => `<button class="btn" data-a="revelacao" data-v="${k}">${FORMAS_CELESTIAIS[k].n}: ${esc(FORMAS_CELESTIAIS[k].txt)}</button>`)
          .join('') +
        '</div>'
    );
  fechaJanela();
  forma = forma || transformacao.formas[0];
  comAcao('bo', token => {
    gastaRecurso(transformacao.recurso.id);
    mudaFicha(f => {
      f.revelacao = forma;
      f.dmgX = { ...(f.dmgX || {}), revelacao: true };
    });
    if (token) efeitoDaFormaCelestial(token, forma);
    mostraAviso('✨ ' + FORMAS_CELESTIAIS[forma].n + ' por 1 minuto: ' + FORMAS_CELESTIAIS[forma].txt + '; dano extra 1×/turno ligado.');
  });
}
function efeitoDaFormaCelestial(token, forma) {
  const ficha = fichaAberta();
  const contas = calcula(ficha);
  if (forma === 'asas') pedeCondicoes([token.id], [], 'Asas Celestiais', { src: token.id, vv: deslocamentoDe(token).v || 9, n: 10, q: 'ini', anc: 'src' });
  if (forma !== 'mortalha') return;
  const perto = [...MAPA.toks.values()].filter(t => t.id !== token.id && opostos(t, token) && metrosEntre(token, t) <= 3.01).map(t => t.id);
  if (!perto.length) return;
  const cd = 8 + contas.pb + contas.m.car;
  const ef = { src: token.id, n: 1, q: 'fim', anc: 'src' };
  pedeSalvaguarda({ alvos: perto, at: 'car', cd, nome: 'Mortalha Necrótica', cond: ['amedrontado'], src: token.id, ef });
}

/* ================= danos extras (FONTES_DE_DANO_EXTRA, 10-nucleo/081) e o efeito deles no acerto ================= */
function danosDaEspecie({ ficha, contas, v14 }, add) {
  if (ficha.revelacao && (ficha.dmgX || {}).revelacao) {
    const forma = FORMAS_CELESTIAIS[ficha.revelacao] || FORMAS_CELESTIAIS.asas;
    const valor = v14 ? contas.lvl : contas.pb;
    add({ id: 'revelacao', n: 'Revelação Celestial', e: String(valor), tp: forma.tipo, q: '1×/turno, enquanto a transformação durar · ' + forma.tipo });
  }
  const furia = recursoDaEspecie(ficha, contas, 'Fúria dos Pequenos');
  if (furia)
    add({ id: 'furiapeq', n: 'Fúria dos Pequenos', e: String(contas.pb), gasta: furia.id, q: '1×/turno, contra criatura maior que você · gasta 1 uso' });
  const gigante = recursoDaEspecie(ficha, contas, 'Ancestral Gigante');
  if (!gigante) return;
  const poderes = {
    fogo: { id: 'gigfogo', n: 'Ancestral Gigante (Fogo)', e: '1d10', tp: 'fogo', q: 'ao acertar · fogo · gasta 1 uso' },
    gelo: { id: 'giggelo', n: 'Ancestral Gigante (Gelo)', e: '1d6', tp: 'frio', q: 'ao acertar · frio e −3 m de deslocamento · gasta 1 uso' },
    colina: { id: 'gigcolina', n: 'Ancestral Gigante (Colina)', e: '', q: 'ao acertar · derruba criatura Grande ou menor · gasta 1 uso' }
  };
  const poder = poderes[ficha.espEsc];
  if (poder) add({ ...poder, gasta: gigante.id });
}
FONTES_DE_DANO_EXTRA.push(danosDaEspecie);
Object.assign(OPORTUNIDADES_DE_DANO, { revelacao: { t: 1 }, furiapeq: { t: 1 }, gigfogo: {}, giggelo: {}, gigcolina: {} });

/* efeito além do dano, quando a oportunidade é usada (situacaoAplica, mod/nucleo/080) */
function efeitoDaEspecieNoAcerto(extra, src, pendente) {
  if (!src || !pendente.alvos || !pendente.alvos.length) return;
  const alvos = pendente.alvos.slice();
  if (extra.id === 'giggelo') pedeCondicoes(alvos, [], 'Ancestral Gigante (Gelo)', { src: src.id, vp: -3, n: 1, q: 'ini', anc: 'src' });
  if (extra.id === 'gigcolina') {
    const ate_grande = alvos.filter(id => (+(MAPA.toks.get(id) || {}).tam || 1) <= 2);
    pedeCondicoes(ate_grande, ['caido'], 'Ancestral Gigante (Colina)', { src: src.id });
  }
}

/* ================= reações ao sofrer dano (reacaoFicha, 20-mesa/080) =================
   Resistência da Pedra (golias de 2014) e Ancestral Gigante da Pedra (2024): reduz 1d12 + CON.
   Ancestral Gigante da Tempestade (2024): quem causou o dano, a até 18 m, sofre 1d8 trovejante. */
function reacoesDaEspecie(ficha, contas, ataque) {
  const opcoes = [];
  const reduzComPedra = (nome, recurso) => ({
    n: nome,
    d: 'reduz o dano em 1d12 + CON · gasta 1 uso',
    res: recurso.id,
    fx: dano => {
      const rolagem = rolaExpressao('1d12' + comSinal(contas.m.con));
      return { v: Math.max(0, dano - rolagem.total), tx: 'reduziu ' + rolagem.total + ' · ' + rolagem.det };
    }
  });
  const pedra = recursoDaEspecie(ficha, contas, 'Resistência da Pedra');
  if (restaUso(ficha, pedra)) opcoes.push(reduzComPedra('Resistência da Pedra', pedra));
  const gigante = recursoDaEspecie(ficha, contas, 'Ancestral Gigante');
  if (!restaUso(ficha, gigante)) return opcoes;
  if (ficha.espEsc === 'pedra') opcoes.push(reduzComPedra('Ancestral Gigante (Pedra)', gigante));
  const fonte = ataque && ataque.s && MAPA.toks.get(ataque.s);
  const eu = tokenDaFichaAberta();
  if (ficha.espEsc === 'tempestade' && fonte && eu && metrosEntre(eu, fonte) <= 18.01)
    opcoes.push({
      n: 'Ancestral Gigante (Tempestade)',
      d: '1d8 trovejante em ' + nomeVisto(fonte) + ' · sofre o dano · gasta 1 uso',
      res: gigante.id,
      fx: dano => dano,
      apos: () => aplicaDanoDe(eu.id, fonte.id, rolaExpressao('1d8').total, 'trovejante', 'Ancestral Gigante (Tempestade)')
    });
  return opcoes;
}

/* ================= talentos ================= */

/* Durável (2014): cada dado de vida gasto cura no mínimo 2 × CON (mínimo 2). Chamada por act.hd (mod/ficha/900). */
function curaMinimaDoDuravel(ficha, contas, cura) {
  if (!temTalento(ficha, ['duravel14'])) return cura;
  return Math.max(cura, 2 * Math.max(1, contas.m.con));
}

/* Durável (2024): ação bônus; gasta um dado de vida, rola e recupera o resultado do dado (sem somar CON) */
function duravelCura() {
  const ficha = fichaAberta();
  if (!ficha) return;
  const i = ficha.classes.findIndex((classe, k) => (+(ficha.hd || [])[k] || 0) < +classe.n);
  if (i < 0) return mostraAviso('Durável: sem dados de vida sobrando.');
  comAcao('bo', token => {
    const contas = calcula(ficha);
    const rolagem = rolaExpressao('1d' + CLASSES[ficha.classes[i].c].d);
    mudaFicha(f => {
      f.hd = f.hd || [];
      f.hd[i] = (+f.hd[i] || 0) + 1;
      if (!token) f.pv.atual = Math.min(contas.pv, (+f.pv.atual || 0) + rolagem.total);
    });
    if (token) aplicaDanoDe(token.id, token.id, rolagem.total, '', 'Durável', true);
    mostraRolagem({ label: '🎲 Durável', total: rolagem.total, det: esc(rolagem.det + ' PV (um dado de vida gasto)'), mudo: true });
  });
}

/* Telecinético: ação bônus; alguém a até 9 m faz FOR (CD 8 + atributo do talento + proficiência) ou é movido 1,5 m.
   Aqui o movimento é para longe (empurrão); puxar fica com quem joga. Alvo: o marcado no mapa. */
function telecineticoEmpurra(talento) {
  const ficha = fichaAberta();
  if (!ficha) return;
  const contas = calcula(ficha);
  const cd = 8 + contas.pb + (contas.m[talento.a] || Math.max(contas.m.int, contas.m.sab, contas.m.car));
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return mostraAviso('Telecinético: o alvo faz FOR CD ' + cd + ' ou é movido 1,5 m para perto ou para longe de você.');
  const alvos = alvosMarcados(eu).slice(0, 1);
  if (!alvos.length) return mostraAviso('Telecinético: marque (🎯) a criatura a até 9 m.');
  comAcao('bo', token => {
    pedeSalvaguarda({ alvos, at: 'for', cd, nome: 'Telecinético', cond: [], src: token.id, ef: { src: token.id, emp: 1, mt: 1.5 } });
  });
}

/* Envenenador (2024): dose aplicada na arma; ao acertar, o alvo faz CON (CD 8 + atributo do talento + proficiência) ou sofre 2d8 de
   veneno e fica envenenado até o fim do seu próximo turno. Botão para usar logo depois de acertar o alvo marcado. */
function envenenadorDose(talento) {
  const ficha = fichaAberta();
  if (!ficha) return;
  const contas = calcula(ficha);
  const cd = 8 + contas.pb + (contas.m[talento.a] || Math.max(contas.m.des, contas.m.int));
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return mostraAviso('Envenenador: o alvo faz CON CD ' + cd + ' ou sofre 2d8 de veneno e fica envenenado até o fim do seu próximo turno.');
  const alvos = alvosMarcados(eu).slice(0, 1);
  if (!alvos.length) return mostraAviso('Envenenador: marque (🎯) quem a arma envenenada acertou.');
  const ef = { src: eu.id, n: 1, q: 'fim', anc: 'src' };
  pedeSalvaguarda({ alvos, at: 'con', cd, nome: 'Envenenador', dano: { expr: '2d8', tipo: 'veneno' }, cond: ['envenenado'], src: eu.id, ef });
}

/* Líder Inspirador (2014): discurso de 10 minutos; até 6 criaturas a até 9 m (você incluído) ganham nível + CAR em PV temporários.
   Uma vez por descanso curto ou longo por criatura (fica com quem joga). */
function liderInspirador2014() {
  const ficha = fichaAberta();
  if (!ficha) return;
  const contas = calcula(ficha);
  const valor = Math.max(1, contas.lvl + contas.m.car);
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) {
    ganhaPvTemporario(ficha, valor, 'Líder Inspirador');
    salvaFicha(ficha);
    return mostraAviso('✨ Líder Inspirador: ' + valor + ' PV temporários (para você e até 5 aliados).');
  }
  const grupo = aliadosPerto(9).slice(0, 6);
  grupo.forEach(t => aplicaDanoDe(eu.id, t.id, valor, 'temp', 'Líder Inspirador', true));
  avisaNaMesa('✨ Líder Inspirador: ' + valor + ' PV temporários para ' + grupo.length + ' criatura(s).');
}

/* Curandeiro (2014): ação e um uso do kit; a criatura volta 1d6 + 4 + o número de dados de vida dela (uma vez por descanso).
   Na mesa: o aliado marcado a até 1,5 m (o número de dados dele vem da ficha dele, se der), ou você. */
function curandeiro2014() {
  const ficha = fichaAberta();
  if (!ficha) return;
  comAcao('ac', token => {
    const tocado =
      token &&
      alvosMarcados(token)
        .map(id => MAPA.toks.get(id))
        .find(t => metrosEntre(token, t) <= 1.6);
    const fichaDoAlvo = tocado ? infoDoToken(tocado).f : ficha;
    const dados = fichaDoAlvo ? nivelDaFicha(fichaDoAlvo) : 0;
    const rolagem = rolaExpressao('1d6+4' + (dados ? '+' + dados : ''));
    if (token) aplicaDanoDe(token.id, (tocado || token).id, rolagem.total, '', 'Curandeiro', true);
    else mudaFicha(f => (f.pv.atual = Math.min(calcula(f).pv, (+f.pv.atual || 0) + rolagem.total)));
    const quem = tocado ? nomeVisto(tocado) : 'você';
    mostraRolagem({ label: '✨ Curandeiro', total: rolagem.total, det: esc(rolagem.det + ' PV para ' + quem + ' · gaste um uso do kit'), mudo: true });
  });
}

/* Dádiva do Espírito da Noite (épica de 2024): ação bônus na penumbra ou no escuro; invisível até usar uma ação, ação bônus ou
   reação, e resistência a todo dano menos psíquico e radiante. A luz e o fim da invisibilidade ficam com quem joga. */
const DANOS_MENOS_PSIQUICO_E_RADIANTE = 'todo dano exceto psíquico e radiante';
function espiritoDaNoite() {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return mostraAviso('Espírito da Noite: na penumbra ou no escuro, fique invisível e com resistência a todo dano menos psíquico e radiante.');
  comAcao('bo', token => {
    pedeCondicoes([token.id], ['invisivel'], 'Espírito da Noite', { src: token.id, res: DANOS_MENOS_PSIQUICO_E_RADIANTE });
    avisaNaMesa('👻 Espírito da Noite: invisível até usar uma ação, ação bônus ou reação (tire o efeito quando isso acontecer).');
  });
}

/* Dádiva da Viagem Dimensional (épica de 2024): logo depois de Atacar ou conjurar com uma ação, teleporte de até 9 m */
function viagemDimensional() {
  const eu = SESSAO && tokenDaFichaAberta();
  if (!eu) return mostraAviso('Viagem Dimensional: depois de Atacar ou conjurar com uma ação, teletransporte de até 9 m.');
  comecaTeleporte(eu, 9, 'Viagem Dimensional');
}

/* ================= botões ================= */

/* botões nos recursos de espécie (botoesDaSubclasseNoRecurso, 40-ficha/198) */
function botoesDaEspecieNoRecurso(ficha, recurso, desligado) {
  const nome = String(recurso.n || '').replace(/ \(espécie\)$/, '');
  if (nome === recurso.n) return '';
  const botao = (acao, texto, titulo, extra) =>
    `<button class="btn sm" data-a="${acao}"${extra || ''}${desligado} title="${esc(titulo)}">${esc(texto)}</button>`;
  if (nome === 'Arma de Sopro')
    return (
      botao('soprousa', 'Soprar', 'Salvaguarda nos alvos marcados, dano do ancestral') +
      (temTalento(ficha, ['x_medo_dragao', 'md_rugido']) ? botao('rugidodragao', 'Rugir', 'Gasta o sopro: SAB ou amedrontado por 1 minuto') : '')
    );
  if (nome === 'Voo Dracônico') return botao('voodrac', 'Voar', 'Ação bônus: voo igual ao deslocamento por 10 minutos');
  if (nome === 'Explosão de Adrenalina') return botao('adrenalina', 'Usar', 'Ação bônus: Disparada e PV temporários');
  if (nome === 'Passo Feérico') return botao('passoesp', 'Teleportar', 'Ação bônus: teletransporte de até 9 m', ' data-v="Passo Feérico"');
  if (nome === 'Ancestral Gigante' && ficha.espEsc === 'nuvem')
    return botao('passoesp', 'Teleportar', 'Ação bônus: teletransporte de até 9 m', ' data-v="Ancestral Gigante"');
  if (nome === 'Forma Grande') return botao('formagrande', 'Crescer', 'Ação bônus: Grande por 10 minutos');
  if (nome === 'Mãos Curativas') return botao('maoscurativas', 'Curar', 'Ação: cura quem você tocar (o aliado marcado ou você)');
  if (['Revelação Celestial', 'Alma Radiante', 'Consumo Radiante', 'Mortalha Necrótica'].includes(nome))
    return botao('revelacao', 'Transformar', 'Ação bônus por 1 minuto: forma celestial e dano extra');
  return '';
}

/* botões na linha do talento (talentosHTML, 40-ficha/060) */
const BOTOES_DE_TALENTO = {
  duravel: ['duravelcura', '🎲 Dado de vida', 'Ação bônus: gasta um dado de vida e recupera o resultado'],
  telecinetico: ['telempurra', 'Empurrão', 'Ação bônus: FOR ou é movido 1,5 m'],
  envenenador: ['envdose', 'Dose de veneno', 'Depois de acertar com a arma envenenada: CON ou 2d8 de veneno e envenenado'],
  lider14: ['lider14', 'Discurso', 'PV temporários (nível + CAR) para até 6 criaturas a até 9 m'],
  curandeiro14: ['curand14', 'Kit de curandeiro', 'Ação: cura 1d6 + 4 + dados de vida de quem você tocar'],
  e_noite: ['espnoite', 'Sumir', 'Ação bônus: invisível e resistente na penumbra ou no escuro'],
  e_dimensao: ['viagemdim', 'Teleportar', 'Depois de Atacar ou conjurar: teletransporte de até 9 m']
};
function botaoDoTalentoHTML(ficha, talento, indice) {
  const botao = !soLeitura && BOTOES_DE_TALENTO[talento.k];
  if (!botao) return '';
  return `<button class="btn sm" data-a="${botao[0]}" data-v="${indice}" title="${esc(botao[2])}">${esc(botao[1])}</button> `;
}

const talentoDoBotao = b => (fichaAberta().tl || [])[+b.dataset.v] || {};
Object.assign(act, {
  soprousa() {
    armaDeSopro();
  },
  rugidodragao() {
    rugidoDoDragao();
  },
  voodrac() {
    vooDraconico();
  },
  adrenalina() {
    explosaoDeAdrenalina();
  },
  passoesp(b) {
    passoDaEspecie(b.dataset.v, b.dataset.v === 'Passo Feérico' ? 'Passo Feérico' : 'Ancestral Gigante (Nuvem)');
  },
  formagrande() {
    formaGrande();
  },
  maoscurativas() {
    maosCurativas();
  },
  revelacao(b) {
    revelacaoCelestial(b.dataset.v);
  },
  duravelcura() {
    duravelCura();
  },
  telempurra(b) {
    telecineticoEmpurra(talentoDoBotao(b));
  },
  envdose(b) {
    envenenadorDose(talentoDoBotao(b));
  },
  lider14() {
    liderInspirador2014();
  },
  curand14() {
    curandeiro2014();
  },
  espnoite() {
    espiritoDaNoite();
  },
  viagemdim() {
    viagemDimensional();
  }
});

/* exported sorteDoHalfling, d20DaFicha, reacoesDaEspecie, efeitoDaEspecieNoAcerto, curaMinimaDoDuravel, botoesDaEspecieNoRecurso, botaoDoTalentoHTML */
