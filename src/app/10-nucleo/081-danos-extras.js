/* ================= DANO EXTRA NAS ARMAS (Ataque Furtivo, Fúria, Destruição Divina...) ================= */
function danosDoLadino({ ficha, v14 }, add) {
  const n = nivelNaClasse(ficha, 'ladino');
  if (n)
    add({
      id: 'furtivo',
      n: 'Ataque Furtivo',
      e:
        Math.ceil(n / 2) +
        'd6' +
        (!v14 && n >= 3 && /assassino$/.test(subclasseDe(ficha, 'ladino')) && SESSAO && typeof rodada1 === 'function' && rodada1() ? '+' + n : ''),
      w: W => W.acui || W.dist,
      q: '1×/turno, com vantagem ou aliado perto do alvo · arma de acuidade ou à distância'
    });
}

function danosDoBarbaro({ ficha, v14 }, add) {
  const nivel = nivelNaClasse(ficha, 'barbaro');
  if (!nivel) return;
  const base = nivel >= 16 ? 4 : nivel >= 9 ? 3 : 2;
  const bonus = typeof danoDaFuriaDosLivros === 'function' ? danoDaFuriaDosLivros(ficha, base) : base; // Ira Sangrenta, Fúria Elemental (208)
  const subclasse = subclasseDe(ficha, 'barbaro');
  add({
    id: 'furia',
    n: 'Fúria',
    e: String(bonus),
    w: W => W.forca,
    liga: 'furia',
    q: 'enquanto estiver em fúria · ataques com Força · gasta 1 Fúria ao ligar'
  });
  if (nivel >= 2)
    add({
      id: 'descuid',
      n: 'Ataque Descuidado',
      e: '',
      adv: true,
      w: W => W.forca,
      q: 'no seu turno · vantagem nos ataques com Força; ataques contra você têm vantagem até o seu próximo turno'
    });
  if (!v14 && subclasse === 'furioso' && nivel >= 3)
    add({ id: 'frenesi', n: 'Frenesi', e: bonus + 'd6', w: W => W.forca, q: '1×/turno, em fúria e usando Ataque Descuidado' });
  if (subclasse === 'fanatico' && nivel >= 3)
    add({ id: 'fanatico', n: 'Fúria Divina', e: '1d6+' + Math.floor(nivel / 2), q: 'primeiro acerto do turno em fúria · necrótico ou radiante' });
  if (!v14 && nivel >= 9)
    add({
      id: 'brutal',
      n: 'Golpe Brutal',
      e: (nivel >= 17 ? 2 : 1) + 'd10',
      w: W => W.forca,
      q: 'abrindo mão da vantagem do Ataque Descuidado, 1×/turno',
      ...(typeof efeitosDoGolpeBrutal === 'function' ? { efx: efeitosDoGolpeBrutal(nivel) } : {})
    }); // efeitos: 40-ficha/201
}

function danosDoPaladino({ ficha, v14, tem }, add) {
  const n = nivelNaClasse(ficha, 'paladino');
  if (n >= 2 || tem('Destruição Divina'))
    add({
      id: 'smite',
      n: 'Destruição Divina',
      slot: true,
      e: lv => (v14 ? Math.min(5, 1 + lv) : 1 + lv) + 'd8',
      w: W => W.corpo,
      q: 'gasta o espaço escolhido ao rolar o dano e desliga sozinha · radiante · corpo a corpo'
    });
  if (n >= 11)
    add({
      id: 'radiante',
      n: v14 ? 'Destruição Divina Aprimorada' : 'Golpes Radiantes',
      e: '1d8',
      w: W => W.corpo,
      sempre: true,
      q: 'sempre ativo em ataques corpo a corpo · radiante'
    });
}

/* magias que somam dano a cada acerto */
function danosDeConcentracao({ ficha, v14, tem }, add) {
  if (tem('Marca do Caçador') || (!v14 && nivelNaClasse(ficha, 'patrulheiro')))
    add({
      id: 'marca',
      n: 'Marca do Caçador',
      e: !v14 && nivelNaClasse(ficha, 'patrulheiro') >= 20 ? '1d10' : '1d6',
      conc: 'Marca do Caçador',
      q: 'contra o alvo marcado · liga ao conjurar e desliga com a concentração · energia'
    });
  if (tem('Bruxaria'))
    add({
      id: 'bruxaria',
      n: 'Bruxaria',
      e: '1d6',
      conc: 'Bruxaria',
      q: 'contra o alvo amaldiçoado · liga ao conjurar e desliga com a concentração · necrótico'
    });
  // Favor Divino: concentração só em 2014 (em 2024 dura 1 minuto sem concentração)
  if (tem('Favor Divino')) add({ id: 'favor', n: 'Favor Divino', e: '1d4', ...(v14 ? { conc: 'Favor Divino' } : {}), q: 'enquanto a magia durar · radiante' });
}

function danosDoClerigoEDoDruida({ ficha, v14 }, add) {
  const n = nivelNaClasse(ficha, 'clerigo');
  const s = subclasseDe(ficha, 'clerigo');
  if (v14 && n >= 8 && temOpcionalDeClasse(ficha, 'clerigo', 'golpesabenc')) add({ id: 'golpecl', n: 'Golpes Abençoados', e: '1d8', q: '1×/turno · radiante' });
  else if (v14 ? n >= 8 && ['vida', 'guerra', 'natureza', 'tempestade', 'enganacao', 'forja', 'ordem', 'crepusculo', 'morte'].includes(s) : n >= 7)
    add({ id: 'golpecl', n: 'Golpe Divino', e: (n >= 14 ? 2 : 1) + 'd8', q: '1×/turno' + (v14 ? '' : ' · se escolheu Golpe Divino em Golpes Abençoados') });
  const druida = nivelNaClasse(ficha, 'druida');
  if (!v14 && druida >= 7)
    add({ id: 'primal', n: 'Golpe Primitivo', e: (druida >= 15 ? 2 : 1) + 'd8', q: '1×/turno · se escolheu Golpe Primitivo na Fúria Elemental' });
}

function danosDoPatrulheiro({ ficha, v14 }, add) {
  const nivel = nivelNaClasse(ficha, 'patrulheiro');
  const subclasse = subclasseDe(ficha, 'patrulheiro');
  if (nivel && temOpcionalDeClasse(ficha, 'patrulheiro', 'inimfav'))
    add({
      id: 'inimfav',
      n: 'Inimigo Favorecido',
      e: nivel >= 14 ? '1d8' : nivel >= 6 ? '1d6' : '1d4',
      q: '1×/turno contra o alvo marcado · gaste um uso em Recursos ao marcar'
    });
  if (nivel < 3) return;
  if (subclasse === 'cacador' && (!v14 || ((ficha.esc || {}).cacador14 || []).includes('colossos')))
    add({ id: 'colosso', n: 'Matador de Colossos', e: '1d8', q: '1×/turno, alvo já ferido' });
  if (subclasse === 'sombrio')
    add(
      v14
        ? { id: 'terrivel', n: 'Golpe Terrível', e: nivel >= 11 ? '2d8' : '2d6', q: '1×/turno · psíquico · gaste um uso em Recursos' }
        : {
            id: 'terrivel',
            n: 'Golpe Terrível',
            e: nivel >= 11 ? '2d8' : '2d6',
            gasta: 'sb_terr',
            efx: nivel >= 11 ? 'rajada' : '', // Rajada do Perseguidor (11º): Golpe Súbito ou Medo em Massa
            q: '1×/turno · psíquico · gasta 1 uso ao rolar o dano e desliga sozinho'
          }
    );
  if (!v14 && subclasse === 'feerico')
    add({ id: 'temiveis', n: 'Golpes Temíveis', e: nivel >= 11 ? '1d6' : '1d4', q: '1×/turno, ao acertar com arma · psíquico' });
  if (subclasse === 'exterminador') add({ id: 'presa', n: 'Presa do Exterminador', e: '1d6', q: '1×/turno contra a presa' });
  if (subclasse === 'horizonte') add({ id: 'planar', n: 'Guerreiro Planar', e: (nivel >= 11 ? 2 : 1) + 'd8', q: '1×/turno · energia' });
}

/* Mão do Dano do Guerreiro da Misericórdia (monge 3º; 2014 no Tasha): 1 ponto, dado de Artes Marciais + SAB necrótico.
     No 6º, o Toque do Médico deixa o alvo envenenado (situacaoAplica) */
function maoDoDano({ ficha, contas }, add) {
  if (!ehMonjeMisericordia(ficha)) return;
  const medico = nivelNaClasse(ficha, 'monge') >= 6;
  add({
    id: 'maodano',
    n: 'Mão do Dano',
    e: dadoArtesMarciais(ficha) + comSinal(contas.m.sab),
    gasta: pontoDoMonge(ficha),
    medico,
    w: W => W.corpo,
    q:
      '1×/turno, golpe desarmado · necrótico · gasta 1 ponto de ' +
      (ficha.sis === '2014' ? 'ki' : 'Foco') +
      (medico ? ' · Toque do Médico: alvo envenenado até o fim do seu próximo turno' : '')
  });
}

/* dados de superioridade, psiônicos e Inspiração de Bardo gastos no dano */
function danosComDadosDeClasse({ ficha, contas, res }, add) {
  const superioridade = res('sup');
  if (superioridade && superioridade.roll)
    add({ id: 'manobra', n: 'Manobra', e: superioridade.roll, gasta: 'sup', q: 'gasta 1 dado de superioridade ao rolar o dano e desliga sozinha' });
  const psiquico = nivelNaClasse(ficha, 'guerreiro') && subclasseDe(ficha, 'guerreiro') === 'psiquico';
  const energia = psiquico && (res('psi') || res('sub_guerreiro_tce14_psiquico_0'));
  if (energia && energia.roll)
    add({
      id: 'psiq',
      n: 'Golpe Psiônico',
      e: energia.roll + comSinal(contas.m.int),
      gasta: energia.id,
      q: 'gasta 1 dado psiônico ao rolar o dano e desliga sozinho · energia'
    });
  const inspiracao = subclasseDe(ficha, 'bardo') === 'espadas' && res('insp');
  if (inspiracao && inspiracao.roll)
    add({ id: 'floreio', n: 'Floreio de Lâmina', e: inspiracao.roll, gasta: 'insp', q: 'gasta 1 Inspiração de Bardo ao rolar o dano e desliga sozinho' });
}

function danosDoBruxo({ ficha, contas, inv }, add) {
  if (subclasseDe(ficha, 'bruxo') === 'laminamaldita') add({ id: 'hexblade', n: 'Maldição da Lâmina', e: String(contas.pb), q: 'contra o alvo amaldiçoado' });
  // Ira do Gênio (bruxo Gênio, Tasha): 1×/turno ao acertar um ataque, + proficiência do tipo do gênio escolhido (escolhas.js, grupo genio)
  if (/(^|_)genio$/.test(subclasseDe(ficha, 'bruxo') || '')) {
    const tipo = { dao: 'concussão', djinni: 'trovejante', efreeti: 'fogo', marid: 'frio' }[((ficha.esc || {}).genio || [])[0]];
    if (tipo) add({ id: 'genio', n: 'Ira do Gênio', e: String(contas.pb), tp: tipo, q: '1×/turno, ao acertar · ' + tipo });
  }
  if ((inv('golpe24') || inv('golpe')) && contas.pact)
    add({
      id: 'sobren',
      n: 'Golpe Sobrenatural',
      e: (inv('golpe') ? 1 + contas.pact.lv : contas.pact.lv) + 'd8',
      gasta: 'pacto',
      q: 'gasta 1 espaço de pacto ao rolar o dano e desliga sozinho · energia'
    });
  if (inv('bebvida24')) add({ id: 'bebvida', n: 'Bebedor de Vida', e: '1d6', q: 'arma do pacto' });
  else if (inv('bebvida')) add({ id: 'bebvida', n: 'Bebedor de Vida', e: String(Math.max(1, contas.m.car)), q: 'arma do pacto · necrótico' });
}

function danosDeTalentos({ contas, feat }, add) {
  if (feat('armasgrandes'))
    add({ id: 'gwm', n: 'Mestre de Armas Grandes', e: String(contas.pb), w: W => W.pes, q: 'arma pesada, como parte da ação de Ataque' });
  if (feat('armasgrandes14'))
    add({ id: 'gwm14', n: 'Mestre de Armas Grandes (−5/+10)', e: '10', hit: -5, w: W => W.pes && W.corpo, q: 'arma pesada corpo a corpo' });
  if (feat('atirador14')) add({ id: 'ss14', n: 'Atirador de Elite (−5/+10)', e: '10', hit: -5, w: W => W.dist, q: 'ataque à distância' });
}

/* bônus no ataque / vantagem (Canalizar Divindade e afins) */
function bonusDeAtaqueDeClasse({ ficha, contas, v14 }, add) {
  const nivel = nivelNaClasse(ficha, 'paladino');
  const subclasse = subclasseDe(ficha, 'paladino');
  if (nivel >= 3 && subclasse === 'devocao')
    add({
      id: 'armasag',
      n: 'Arma Sagrada',
      e: '',
      hit: Math.max(1, contas.m.car),
      liga: 'canal_p',
      w: v14 ? null : W => W.corpo,
      q:
        (v14 ? '1 minuto · ataques com arma' : '10 minutos · ataques com arma corpo a corpo') +
        ' · soma CAR (' +
        comSinal(Math.max(1, contas.m.car)) +
        ') no acerto · gasta 1 Canalizar Divindade ao ligar · a arma pode causar dano radiante'
    });
  if (nivel >= 3 && subclasse === 'vinganca')
    add({
      id: 'votoini',
      n: 'Voto de Inimizade',
      e: '',
      adv: true,
      liga: 'canal_p',
      q: '1 minuto · vantagem nos ataques contra o alvo do voto · gasta 1 Canalizar Divindade ao ligar'
    });
  if (nivel >= 3 && subclasse === 'conquista')
    add({
      id: 'golpecq',
      n: 'Golpe Guiado',
      e: '',
      hit: 10,
      gastaAtk: 'canal_p',
      q: '+10 em um ataque · gasta 1 Canalizar Divindade ao rolar e desliga sozinho'
    });
  if (subclasseDe(ficha, 'clerigo') === 'guerra' && nivelNaClasse(ficha, 'clerigo') >= (v14 ? 2 : 3))
    add({
      id: 'golpeg',
      n: 'Golpe Guiado',
      e: '',
      hit: 10,
      gastaAtk: 'canal_c',
      q: '+10 em um ataque · gasta 1 Canalizar Divindade ao rolar e desliga sozinho'
    });
  if (nivelNaClasse(ficha, 'monge') >= 5 && temOpcionalDeClasse(ficha, 'monge', 'mirafocada'))
    add({ id: 'mirafoc', n: 'Mira Focada', e: '', hit: 2, gastaAtk: 'ki', q: '+2 em um ataque · gasta 1 ponto de ki ao rolar e desliga sozinho' });
}

function bonusDeAtaqueDeDados({ ficha, tem, res }, add) {
  // Bênção fora da mesa (na mesa, o efeito da magia no token já soma o 1d4: com os dois, somava duas vezes)
  if (tem('Bênção') && !SESSAO)
    add({ id: 'bencao', n: 'Bênção', e: '', hitD: '1d4', mag: true, conc: 'Bênção', q: 'enquanto a magia durar · +1d4 nos ataques (e salvaguardas)' });
  const superioridade = res('sup');
  if (superioridade && superioridade.roll && /^(phb14_)?mestre$/.test(subclasseDe(ficha, 'guerreiro')))
    add({
      id: 'preciso',
      n: 'Ataque Preciso',
      e: '',
      hitD: superioridade.roll,
      gastaAtk: 'sup',
      q: 'soma 1 dado de superioridade ao ataque · gasta ao rolar e desliga sozinho'
    });
}

function danosCriados({ ficha }, add) {
  (ficha.dmgCustom || []).forEach(d =>
    add({ id: d.id, n: d.n, e: d.e, cust: true, q: d.q || 'criado por você', w: d.so === 'corpo' ? W => W.corpo : d.so === 'dist' ? W => W.dist : null })
  );
}

/* tudo o que pode somar no dano ou no ataque de uma arma, na ordem em que aparece na tela.
   e: dado ou conta · w: em que armas vale · q: explicação · gasta/liga: recurso usado · conc: magia de concentração */
const FONTES_DE_DANO_EXTRA = [
  danosDoLadino,
  danosDoBarbaro,
  danosDoPaladino,
  danosDeConcentracao,
  danosDoClerigoEDoDruida,
  danosDoPatrulheiro,
  maoDoDano,
  danosComDadosDeClasse,
  danosDoBruxo,
  danosDeTalentos,
  bonusDeAtaqueDeClasse,
  bonusDeAtaqueDeDados,
  danosCriados,
  (conta, add) => typeof danosDosLivrosExtras === 'function' && danosDosLivrosExtras(conta, add), // bloco K (40-ficha/208)
  (conta, add) => typeof danosDeSubclasses14b === 'function' && danosDeSubclasses14b(conta, add) // subclasses de 2014, bloco B (40-ficha/203)
];
function danosExtras(ficha, contas) {
  const conta = {
    ficha,
    contas,
    v14: ficha.sis === '2014',
    tem: magia => (ficha.magias || []).some(m => m.nome === magia),
    feat: talento => (ficha.tl || []).some(t => t.k === talento),
    inv: invocacao => (ficha.inv || []).some(x => x.split('#')[0] === invocacao),
    res: id => recursosDaFicha(ficha, contas).find(r => r.id === id)
  };
  const lista = [];
  for (const fonte of FONTES_DE_DANO_EXTRA) fonte(conta, dano => lista.push(dano));
  return lista;
}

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
/* exported extrasDoAtaqueMagico */
