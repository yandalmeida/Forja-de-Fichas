/* ================= CRIAÇÃO QUE FUNCIONA NO COMBATE AUTOMÁTICO =================
   O combate lê as ações de monstro num português regrado ("Salvaguarda de Destreza: CD 15, cada criatura num Cone de 9 m. Falha: ...",
   mod/mesa/161 e 162). Quem cria não precisa saber essa língua: escolhe os campos (acao.k e companhia) e aqui eles viram esse texto,
   ao salvar. Assim há um leitor só, para o bestiário e para a Oficina, e a ficha mostra a mesma coisa que o combate faz.
   - acaoPronta(monstro, acao, grupo): a ação com o texto escrito. Ação sem `k` é texto de antes ou de livro e fica como está.
   - monstroPronto(monstro): todas as ações, a lista de magias e o covil.
   - leituraDoCombate(monstro, acao, grupo): { faz, falta }, o que o combate entendeu e o que falta preencher.
   Campos: k ('atk', 'sv', 'mg', 'ata', 'aura', 'zona', 'tx') · alT/alN/alD alcance · arF/arM/arW área · ate (metros até o alvo) · quem ·
   met (quem passa sofre metade) · dano2/td2 · cond e mais (listas com vírgula) · dur · rep · fuga · emp · mag/magLv · rAt/rN ataque repetido ·
   auQ/imune aura · zona ('dif' ou 'escuro') · nt o texto de quem criou. */
const separaPorVirgula = texto =>
  String(texto || '')
    .split(',')
    .map(x => x.trim())
    .filter(Boolean);
const metrosEscritos = metros => String(metros).replace('.', ',') + ' m';
const numeroDoCampo = valor => +String(valor || '').replace(',', '.') || 0;
const comVirgulas = partes => (partes.length > 1 ? partes.slice(0, -1).join(', ') + ' e ' + partes[partes.length - 1] : partes[0] || '');

const PRAZOS_DO_EFEITO = {
  '': ['Até ser tirado', ''],
  fimAlvo: ['Até o fim do próximo turno do alvo', 'até o fim do próximo turno dele'],
  iniMonstro: ['Até o começo do próximo turno do monstro', 'até o início do próximo turno do monstro'],
  '1min': ['1 minuto', 'por 1 minuto'],
  '1h': ['1 hora', 'por 1 hora']
};
const OUTROS_EFEITOS = {
  semReacao: ['Sem reações', 'não pode usar Reações'],
  semCura: ['Não recupera PV', 'não pode recuperar Pontos de Vida'],
  desvAtaque: ['Desvantagem no próximo ataque', 'tem Desvantagem na próxima jogada de ataque'],
  lento: ['−3 m de deslocamento', 'seu Deslocamento diminui em 3 m'],
  metade: ['Metade do deslocamento', 'seu Deslocamento cai pela metade'],
  parado: ['Deslocamento 0', 'seu Deslocamento vira 0']
};
/* condição do site → como o texto de monstro escreve (mod/mesa/161) */
const CONDICOES_ESCRITAS = {
  agarrado: 'Agarrado',
  amedrontado: 'Amedrontado',
  atordoado: 'Atordoado',
  caido: 'Caído',
  cego: 'Cego',
  contido: 'Contido',
  enfeiticado: 'Enfeitiçado',
  envenenado: 'Envenenado',
  exausto: 'Exausto',
  incapacitado: 'Incapacitado',
  inconsciente: 'Inconsciente',
  paralisado: 'Paralisado',
  petrificado: 'Petrificado',
  surdo: 'Surdo'
};
const AREAS_ESCRITAS = {
  cone: m => `num Cone de ${m}`,
  linha: (m, w) => `numa Linha de ${m} de comprimento e ${w} de largura`,
  esfera: m => `numa Esfera de ${m} de raio`,
  cilindro: m => `num Cilindro de ${m} de raio`,
  cubo: m => `num Cubo de ${m}`,
  emanacao: m => `numa Emanação de ${m} a partir do monstro`,
  quadrado: m => `num quadrado de ${m}`
};
const areaEscrita = ({ arF, arM, arW }) =>
  arF && numeroDoCampo(arM) ? AREAS_ESCRITAS[arF](metrosEscritos(numeroDoCampo(arM)), metrosEscritos(numeroDoCampo(arW) || 1.5)) : '';

/* "7 (2d6) de dano de Fogo" */
function danoPorExtenso(expressao, tipo) {
  const limpa = String(expressao || '').replace(/\s/g, '');
  const media = pvDoMonstro({ pv: '', pvD: limpa }); // a mesma conta de média dos dados de vida
  const nome = String(tipo || '').toLowerCase();
  const comDe = /^(fogo|frio|veneno|energia|concussão)$/.test(nome) ? 'de ' : '';
  const numero = /d/i.test(limpa) ? `${media} (${limpa.replace(/([+-])/g, ' $1 ')})` : limpa;
  return `${numero} de dano ${comDe}${nome.charAt(0).toUpperCase() + nome.slice(1)}`;
}
/* o que o alvo sofre além do dano, uma frase por efeito */
function efeitosPorExtenso(acao) {
  const condicoes = separaPorVirgula(acao.cond);
  const presas = condicoes.filter(c => c !== 'caido' && c !== 'exausto').map(c => CONDICOES_ESCRITAS[c] || c);
  const fuga = condicoes.includes('agarrado') && +acao.fuga ? ` (fuga CD ${+acao.fuga})` : '';
  const partes = [
    ...(presas.length ? [`fica com ${presas.length > 1 ? 'as condições' : 'a condição'} ${comVirgulas(presas)}${fuga}`] : []),
    ...separaPorVirgula(acao.mais).map(k => (OUTROS_EFEITOS[k] || [])[1])
  ].filter(Boolean);
  const prazo = (PRAZOS_DO_EFEITO[acao.dur || ''] || ['', ''])[1];
  const empurra = numeroDoCampo(acao.emp);
  return [
    partes.length ? `O alvo ${comVirgulas(partes)}${prazo ? ' ' + prazo : ''}.` : '',
    partes.length && acao.rep && acao.sv ? 'O alvo repete a salvaguarda no fim de cada turno dele, encerrando o efeito com um sucesso.' : '',
    condicoes.includes('caido') ? 'O alvo fica com a condição Caído.' : '',
    condicoes.includes('exausto') ? 'O alvo ganha 1 nível de Exaustão.' : '',
    empurra ? `O alvo é ${empurra > 0 ? 'empurrado' : 'puxado'} ${metrosEscritos(Math.abs(empurra))}.` : ''
  ].filter(Boolean);
}
const danoDaAcao = (monstro, acao) => danoDoMonstro(monstro, { ...acao, atk: '', t: '' });
/* "Falha: ... Sucesso: ..." */
function resultadosDaSalvaguarda(monstro, acao, comDano) {
  const dano = comDano && String(acao.dano || '').trim() ? danoPorExtenso(danoDaAcao(monstro, acao), acao.td) + '.' : '';
  const falha = [dano, ...efeitosPorExtenso(acao)].filter(Boolean).join(' ');
  const sucesso = acao.imune ? 'O alvo fica imune a este traço por 24 horas.' : dano && acao.met !== 'nada' ? 'Metade do dano.' : 'Nada acontece.';
  return `Falha: ${falha} Sucesso: ${sucesso}`;
}
const salvaguardaEscrita = acao => `Salvaguarda de ${NOME_DO_ATRIBUTO[acao.sv]}: CD ${acao.cd}`;
const quemSofre = acao => (acao.quem === 'inimigos' ? 'cada criatura à escolha do monstro' : 'cada criatura');

/* um escritor por jeito de funcionar */
const ESCRITORES = {
  atk(monstro, acao) {
    const extra = String(acao.dano2 || '').trim() ? `Também causa ${danoPorExtenso(danoDaAcao(monstro, { ...acao, dano: acao.dano2 }), acao.td2)}.` : '';
    const efeitos = efeitosPorExtenso(acao);
    if (!efeitos.length) return extra;
    if (acao.sv && +acao.cd) return `${extra} ${salvaguardaEscrita(acao)}, o alvo acertado. ${resultadosDaSalvaguarda(monstro, acao, false)}`;
    return [extra, ...efeitos].join(' ');
  },
  sv(monstro, acao) {
    if (!acao.sv || !+acao.cd) return '';
    const area = areaEscrita(acao);
    const longe = numeroDoCampo(acao.ate) ? ` a até ${metrosEscritos(numeroDoCampo(acao.ate))}` : '';
    const alvo = area ? `${quemSofre(acao)} ${area}${longe && /Esfera|Cilindro|Cubo|quadrado/.test(area) ? ',' + longe : ''}` : `uma criatura${longe}`;
    return `${salvaguardaEscrita(acao)}, ${alvo}. ${resultadosDaSalvaguarda(monstro, acao, true)}`;
  },
  mg(monstro, acao) {
    const magia = String(acao.mag || '').trim();
    if (!magia) return '';
    const nivel = +acao.magLv ? ` (versão de nível ${+acao.magLv})` : '';
    return `O monstro lança ${magia}${nivel}${+acao.cd ? `, com CD de salvaguarda ${+acao.cd}` : ''}.`;
  },
  ata(monstro, acao) {
    const quantos = Math.min(3, Math.max(1, +acao.rN || 1));
    return acao.rAt ? `O monstro faz ${['um ataque', 'dois ataques', 'três ataques'][quantos - 1]} de ${acao.rAt}.` : '';
  },
  aura(monstro, acao) {
    const raio = numeroDoCampo(acao.arM);
    if (!raio) return '';
    const onde = `numa Emanação de ${metrosEscritos(raio)} a partir do monstro`;
    const noFimDoMonstro = !acao.auQ || acao.auQ === 'fimDoMonstro';
    const quem = noFimDoMonstro ? `${quemSofre(acao)} ${onde}` : `${quemSofre(acao)} que ${acao.auQ === 'fim' ? 'termina' : 'começa'} o turno ${onde}`;
    const quando = noFimDoMonstro ? 'No fim de cada turno do monstro' : '';
    if (acao.sv && +acao.cd) return `${quando ? quando + ': ' : ''}${salvaguardaEscrita(acao)}, ${quem}. ${resultadosDaSalvaguarda(monstro, acao, true)}`;
    if (!String(acao.dano || '').trim()) return '';
    const frase = `${quando ? quando + ', ' : ''}${quem} sofre ${danoPorExtenso(danoDaAcao(monstro, acao), acao.td)}.`;
    return frase.charAt(0).toUpperCase() + frase.slice(1);
  },
  zona(monstro, acao) {
    const area = areaEscrita(acao).replace(/^numa? /, '');
    return area
      ? `Até a próxima iniciativa 20, ${/^(Esfera|Linha)/.test(area) ? 'uma' : 'um'} ${area} ${acao.zona === 'escuro' ? 'fica em Escuridão' : 'vira Terreno Difícil'}.`
      : '';
  },
  inv(monstro, acao) {
    if (!acao.inv) return '';
    const quantas = String(acao.invQ || '1').replace(/\s/g, '');
    return `${quantas === '1' ? 'Aparece' : 'Aparecem'} ${quantas} ${acao.inv} a até ${metrosEscritos(numeroDoCampo(acao.ate) || 9)} do monstro, do lado dele.${acao.some ? ' Somem se ele cair.' : ''}`;
  },
  tx: () => ''
};
const alcanceEscrito = ({ alT, alN, alD }) =>
  [
    alT !== 'dist' && alN ? `alcance ${metrosEscritos(numeroDoCampo(alN))}` : '',
    alT !== 'cac' && alD ? `distância ${String(alD).replace(/\s*m\s*$/, '')} m` : ''
  ]
    .filter(Boolean)
    .join(' ou ');

function acaoPronta(monstro, acao) {
  if (!acao.k) return acao;
  const escrito = (ESCRITORES[acao.k] || ESCRITORES.tx)(monstro, acao).trim();
  const pronta = { ...acao, cd: +acao.cd || '', t: [escrito, String(acao.nt || '').trim()].filter(Boolean).join(' ') };
  if (acao.k === 'atk') return { ...pronta, atk: acao.atk === '' || acao.atk == null ? 'auto' : acao.atk, al: alcanceEscrito(acao) || acao.al || '' };
  // só o ataque rola para acertar; CD e dano soltos fora da salvaguarda criariam botões que não fazem nada
  return { ...pronta, atk: '', ...(acao.k === 'sv' ? {} : { sv: acao.k === 'aura' ? acao.sv : '', al: '' }) };
}

/* ---- lista de magias: vira a ação "Conjuração" que a mesa já lê (monstroMagias, 20-mesa/090) ---- */
const cdDasMagias = monstro => +monstro.magCd || 8 + proficienciaDoDesafio(monstro.nd) + modificadorDoMonstro(monstro, monstro.magA || 'int');
function conjuracaoDoMonstro(monstro) {
  const magias = (monstro.mags || []).filter(magia => String(magia.n || '').trim());
  if (!magias.length) return null;
  const cd = cdDasMagias(monstro);
  const grupos = ['', '3', '2', '1']
    .map(usos => [usos, magias.filter(magia => String(magia.u || '') === usos)])
    .filter(([, delas]) => delas.length)
    .map(([usos, delas]) => {
      const nomes = delas.map(magia => magia.n.trim() + (+magia.lv ? ` (versão de nível ${+magia.lv})` : ''));
      return `— ${usos ? usos + '/dia cada' : 'À vontade'}: ${nomes.join(', ')}`;
    });
  const atributo = NOME_DO_ATRIBUTO[monstro.magA || 'int'];
  const texto = `O monstro lança uma das magias a seguir, usando ${atributo} como atributo de conjuração (CD de salvaguarda ${cd}, +${cd - 8} para acertar): `;
  return { n: 'Conjuração', atk: '', a: 'for', al: '', dano: '', td: '', cd: '', sv: '', conj: 1, t: texto + grupos.join(' ') };
}
/* covil: uma linha por ação, "Nome: o que faz" (leAcoesDeCovil, mod/mesa/160) */
const covilEscrito = monstro =>
  (monstro.cov || [])
    .filter(acao => acao.n || acao.nt)
    .map(acao => `${acao.n || 'Covil'}: ${acaoPronta(monstro, acao).t}`.replace(/\n+/g, ' '))
    .join('\n');
function monstroPronto(monstro) {
  const pronto = { ...monstro };
  GRUPOS_DE_MONSTRO.forEach(([grupo]) => (pronto[grupo] = (monstro[grupo] || []).filter(acao => !acao.conj).map(acao => acaoPronta(monstro, acao))));
  const conjuracao = conjuracaoDoMonstro(monstro);
  if (conjuracao) pronto.ac.push(conjuracao);
  if (monstro.cov) pronto.covil = covilEscrito(monstro);
  return pronto;
}

/* ---- abrir uma criação de antes: o que dá para passar para os campos sem mudar o que ela faz ---- */
const TEXTO_JA_REGRADO =
  /Falha:|Acerto:|Salvaguarda de \S+: CD|fica com as? condiç|Também causa|Emanação|\blança (?:a magia )?[A-ZÁÉÍÓÚÂÊÔ]|faz (?:um|dois|três) ataques? de/;
function camposDoAlcance(acao) {
  const lido = alcanceDoMonstro(acao);
  if (!lido) return { alT: 'cac', alN: '', alD: '' };
  const longe = lido.t === 'dist' ? lido.r : lido.arr;
  return {
    alT: lido.t === 'dist' ? 'dist' : longe ? 'amb' : 'cac',
    alN: lido.t === 'cac' ? String(lido.n).replace('.', ',') : '',
    alD: longe ? [...new Set(longe)].join('/').replace(/\./g, ',') : ''
  };
}
function comCampos(acao, grupo) {
  if (acao.k || acao.conj || TEXTO_JA_REGRADO.test(acao.t || '')) return acao;
  if (grupo === 'tr') return { ...acao, k: 'tx', nt: acao.t || '' };
  if (acao.atk !== '' && acao.atk != null) return { ...acao, k: 'atk', nt: acao.t || '', td: tipoDoCampo(acao.td), ...camposDoAlcance(acao) };
  const area = acao.sv ? areaDe(acao.t, acao.n) : null;
  if (acao.sv)
    return { ...acao, k: 'sv', nt: acao.t || '', td: tipoDoCampo(acao.td), met: /metade/i.test(acao.t || '') ? 'metade' : 'nada', ...camposDaArea(area) };
  return { ...acao, k: 'tx', nt: acao.t || '' };
}
const tipoDoCampo = tipo => (tiposDe(tipo).length === 1 ? tiposDe(tipo)[0] : tipo || '');
/* a área lida de um texto → os campos dela */
function camposDaArea(area) {
  if (!area) return { arF: '', arM: '', arW: '' };
  const forma = { circ: area.em ? 'emanacao' : 'esfera', cubo: area.livre ? 'quadrado' : 'cubo' }[area.f] || area.f;
  return { arF: forma, arM: String(area.m), arW: area.w ? String(area.w) : '' };
}
/* texto de livro → campos, quando quem cria pede (o texto antigo fica guardado em t0) */
function textoViraCampos(acao, grupo) {
  const { acerto, salva } = leAcaoDoMonstro(acao);
  const efeitos = salva ? salva.efeitos : acerto;
  const principal = efeitos.find(efeito => efeito.cond.length && efeito.cond[0] !== 'caido') || {};
  const empurrao = efeitos.find(efeito => efeito.emp);
  const aura = grupo === 'tr' ? leAura(acao) : null;
  const magias = magiasDaAcao({ ...monstroVazio(), ...criacaoAberta }, acao);
  const prazo = principal.dur ? (principal.dur.n === 1 ? (principal.dur.anc === 'alvo' ? 'fimAlvo' : 'iniMonstro') : principal.dur.n > 10 ? '1h' : '1min') : '';
  const campos = {
    ...acao,
    t0: acao.t,
    nt: '',
    cond: [...new Set(efeitos.flatMap(efeito => efeito.cond))].join(','),
    dur: prazo,
    rep: principal.rep ? '1' : '',
    fuga: principal.esc ? String(principal.esc) : '',
    emp: empurrao ? String(empurrao.mt) : '',
    mais: [principal.sr && 'semReacao', principal.scura && 'semCura'].filter(Boolean).join(','),
    met: /Metade do dano/i.test(acao.t || '') ? 'metade' : 'nada',
    td: tipoDoCampo(acao.td)
  };
  if (aura) {
    const dano = aura.dano || {};
    const salvaguarda = aura.salva ? { sv: aura.salva.at, cd: String(aura.salva.cd) } : {};
    const quem = aura.quem === 'inimigos' ? 'inimigos' : '';
    return { ...campos, k: 'aura', auQ: aura.quando, arM: String(aura.r), quem, dano: dano.expr || '', td: tipoDoCampo(dano.tipo), ...salvaguarda };
  }
  if (acao.atk !== '' && acao.atk != null) {
    const [extra] = danosExtrasDoTexto(acao);
    return {
      ...campos,
      k: 'atk',
      ...camposDoAlcance(acao),
      ...(extra ? { dano2: extra[0], td2: extra[1] } : {}),
      ...(salva && salva.at ? { sv: salva.at, cd: String(salva.cd) } : {})
    };
  }
  if (magias && !acao.sv)
    return { ...campos, k: 'mg', mag: magias.L[0].n, magLv: magias.L[0].lv > magias.L[0].nv ? String(magias.L[0].lv) : '', cd: String(magias.cd) };
  if (acao.sv) return { ...campos, k: 'sv', ...camposDaArea(areaDe(acao.t, acao.n)), quem: /à escolha/.test(acao.t || '') ? 'inimigos' : '' };
  return { ...acao, k: 'tx', t0: acao.t, nt: acao.t };
}
function preparaMonstroParaEditar(monstro) {
  GRUPOS_DE_MONSTRO.forEach(([grupo]) => (monstro[grupo] = (monstro[grupo] || []).map(acao => comCampos(acao, grupo))));
  if (!monstro.cov)
    monstro.cov = String(monstro.covil || '')
      .split('\n')
      .filter(linha => linha.trim())
      .map(linha => /^([^:]{1,59}):\s*(.*)$/.exec(linha.trim()) || ['', linha.trim().slice(0, 60), linha.trim().slice(60)])
      .map(([, n, t]) => ({ k: 'tx', n: n.trim(), nt: t.trim() }));
  monstro.mags = monstro.mags || [];
  return monstro;
}

/* ---- o que o combate entendeu ---- */
const dadoValido = expressao => {
  try {
    return !!leExpressao(String(expressao).replace(/mod/gi, '1'));
  } catch (e) {
    return false;
  }
};
/* o que falta para a ação funcionar sozinha; vazio = pronta */
function faltaNaAcao(monstro, acao) {
  const falta = [];
  const temEfeito = separaPorVirgula(acao.cond).length || separaPorVirgula(acao.mais).length || numeroDoCampo(acao.emp);
  const confereDano = (dano, tipo, nome) => {
    if (!String(dano || '').trim()) return;
    if (!dadoValido(dano)) falta.push(`${nome} inválido (use 2d6+mod)`);
    else if (!tipo) falta.push(`o tipo do ${nome}`);
  };
  if (['atk', 'sv', 'aura'].includes(acao.k)) confereDano(acao.dano, acao.td, 'dano');
  if (acao.k === 'atk') {
    confereDano(acao.dano2, acao.td2, 'dano extra');
    if (!alcanceEscrito(acao)) falta.push('o alcance do ataque');
    if (acao.sv && +acao.cd && !temEfeito) falta.push('o que acontece com quem falha na salvaguarda');
  }
  if (acao.k === 'sv') {
    if (!acao.sv) falta.push('qual é a salvaguarda');
    if (!String(acao.dano || '').trim() && !temEfeito && !acao.contE) falta.push('o dano ou o efeito de quem falha');
  }
  if (acao.k === 'aura') {
    if (!numeroDoCampo(acao.arM)) falta.push('o raio da aura');
    if (!acao.sv && temEfeito) falta.push('a salvaguarda (as condições de uma aura precisam de uma)');
    if (!String(acao.dano || '').trim() && !temEfeito) falta.push('o dano ou o efeito da aura');
  }
  if (acao.sv && ['atk', 'sv', 'aura'].includes(acao.k) && !+acao.cd) falta.push('a CD da salvaguarda');
  if (acao.k !== 'aura' && acao.arF && ['sv', 'zona'].includes(acao.k) && !numeroDoCampo(acao.arM)) falta.push('o tamanho da área');
  if (acao.k === 'zona' && !acao.arF) falta.push('a forma da área');
  if (
    acao.k === 'mg' &&
    !MAGIAS_DND.porNome[
      String(acao.mag || '')
        .trim()
        .toLowerCase()
    ]
  )
    falta.push(acao.mag ? `uma magia que exista (“${acao.mag}” não está no catálogo)` : 'qual magia');
  if (acao.k === 'inv') {
    if (!/^\d{1,2}(d\d{1,2}([+-]\d{1,2})?)?$/i.test(String(acao.invQ || '1').replace(/\s/g, ''))) falta.push('quantas criaturas (3 ou 1d4)');
    if (!acao.inv) falta.push('qual criatura');
    else if (window.mesaCarregada && !criaturaPeloNome(acao.inv))
      falta.push(`uma criatura que exista (“${acao.inv}” não está no bestiário nem na sua Oficina)`);
  }
  if (acao.k === 'ata' && !(monstro.ac || []).some(x => x.n && x.n.replace(/\s*\(.*/, '') === acao.rAt)) falta.push('qual ataque');
  return falta;
}
const textoDoPrazo = ({ dur, rep, livre }) =>
  (dur
    ? dur.n >= 10
      ? ` por ${dur.n >= 600 ? dur.n / 600 + ' h' : dur.n / 10 + ' min'}`
      : ` até o ${dur.q === 'fim' ? 'fim' : 'começo'} do próximo turno`
    : livre
      ? ' até ser tirado'
      : '') + (rep ? ', repete a salvaguarda' : '');
const NUMEROS_DO_EFEITO = {
  sr: 'sem reações',
  scura: 'não recupera PV',
  aa: 'desvantagem no próximo ataque',
  vp: 'deslocamento menor',
  vel: 'metade do deslocamento',
  vel0: 'deslocamento 0'
};
const efeitoPorExtenso = efeito =>
  (efeito.emp
    ? `${efeito.mt > 0 ? 'empurra' : 'puxa'} ${metrosEscritos(Math.abs(efeito.mt))}`
    : [
        ...efeito.cond.map(nomeDaCondicao),
        ...(efeito.exa ? ['1 nível de exaustão'] : []),
        ...Object.keys(NUMEROS_DO_EFEITO)
          .filter(k => efeito[k])
          .map(k => NUMEROS_DO_EFEITO[k])
      ].join(', ')) + textoDoPrazo(efeito);
function leituraDoAtaque(monstro, acao) {
  const alcance = alcanceDoMonstro(acao);
  const partes = monstroPartes(monstro, acao).map(([dado, tipo]) => dado + (tipo ? ' ' + tipo.toLowerCase() : ''));
  return [
    `ataque ${comSinal(ataqueDoMonstro(monstro, acao))}${alcance ? ` (${acao.al || 'alcance do texto'})` : ''}`,
    ...(partes.length ? ['dano ' + partes.join(' + ')] : [])
  ];
}
function leituraDoCombate(monstro, acao, grupo) {
  const falta = acao.k ? faltaNaAcao(monstro, acao) : [];
  const pronta = acaoPronta(monstro, acao);
  const faz = [];
  const usos = usosDoMonstro(pronta);
  const ataca = ataqueDoMonstro(monstro, pronta) != null && grupo !== 'tr';
  if (ataca) faz.push(...leituraDoAtaque(monstro, pronta));
  if (!window.mesaCarregada) return { faz, falta, espera: true }; // os leitores moram na mesa; chegam em seguida
  if (grupo === 'tr') {
    const aura = leAura(pronta);
    if (aura) faz.push(`aura de ${metrosEscritos(aura.r)}`, ...(aura.dano ? [`${aura.dano.expr} ${aura.dano.tipo.toLowerCase()}`] : []));
    if (aura && aura.salva) faz.push(`${NOME_DO_ATRIBUTO[aura.salva.at]} CD ${aura.salva.cd}`, ...aura.salva.efeitos.map(efeitoPorExtenso));
    return { faz, falta };
  }
  const { acerto, salva } = leAcaoDoMonstro(pronta);
  if (salva && salva.at) {
    const area = !ataca && areaDaAcao(pronta);
    const dano = !ataca && danoDoMonstro(monstro, pronta);
    faz.push(
      `${ataca ? 'ao acertar, ' : ''}${NOME_DO_ATRIBUTO[salva.at]} CD ${salva.cd}`,
      ...(ataca ? [] : [area ? area.lab.toLowerCase() : 'nos alvos marcados']),
      ...(dano ? [`${dano} ${String(pronta.td || '').toLowerCase()}${/Metade do dano/i.test(pronta.t || '') ? ', metade se passar' : ''}`] : [])
    );
  }
  faz.push(...(salva && salva.efeitos.length ? salva.efeitos : acerto).map(efeitoPorExtenso));
  const magias = !pronta.conj && magiasDaAcao(monstro, pronta);
  if (magias) faz.push(`lança ${magias.L.map(m => m.n).join(' ou ')} (CD ${magias.cd})`);
  const chama = leInvocacao(pronta);
  if (chama) faz.push(`põe ${chama.quantos} × ${chama.nome} no mapa, logo depois dele na iniciativa`);
  if (leAtaque(monstro, pronta) >= 0) faz.push('rola o ataque');
  if (acao.k === 'zona' && !falta.length) faz.push(acao.zona === 'escuro' ? 'área de escuridão no mapa' : 'terreno difícil no mapa');
  if (faz.length && usos.rec) faz.push(`recarrega com ${usos.rec}+`);
  if (faz.length && usos.dia) faz.push(`${usos.dia} por dia`);
  return { faz, falta };
}
/* tudo o que falta na criatura, para não deixar salvar pela metade */
function faltaNoMonstro(monstro) {
  const problemas = [];
  const confere = (acoes, titulo) =>
    (acoes || []).forEach(acao => {
      if (!acao.k || !(acao.n || acao.nt || acao.dano || acao.mag)) return;
      const falta = faltaNaAcao(monstro, acao);
      if (falta.length) problemas.push(`${acao.n || titulo}: falta ${comVirgulas(falta)}`);
    });
  GRUPOS_DE_MONSTRO.forEach(([grupo, , umaSo]) => confere(monstro[grupo], umaSo));
  confere(monstro.cov, 'Covil');
  (monstro.mags || []).forEach(magia => {
    const nome = String(magia.n || '').trim();
    if (nome && !MAGIAS_DND.porNome[nome.toLowerCase()]) problemas.push(`Conjuração: “${nome}” não está no catálogo de magias`);
  });
  ['res', 'imu', 'vul'].forEach(campo =>
    separaPorVirgula(String(monstro[campo] || '').replace(/;/g, ',')).forEach(pedaco => {
      if (!tiposDe(pedaco).length && !/m[áa]gic|exceto|prata|adamant|ataques|tod[oa]|escolh/i.test(pedaco) && !TIPOS_DO_SW.includes(pedaco.toLowerCase()))
        problemas.push(`${{ res: 'Resistências', imu: 'Imunidades', vul: 'Vulnerabilidades' }[campo]}: “${pedaco}” não é um tipo de dano`);
    })
  );
  return problemas;
}
