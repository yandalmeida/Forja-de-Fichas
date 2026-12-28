/* ---------- Condições dos monstros, lidas do texto da ação ----------
   A ficha do monstro diz tudo em português regrado ("Falha: ..., e o alvo fica com a condição Caído"). Aqui esse texto vira o mesmo formato
   das magias (molde de poeEfeito, mod/mesa/060), para o ataque ou a salvaguarda aplicarem sozinhos. Vale para o bestiário e para monstro da Oficina
   escrito do mesmo jeito. O que depende da cena (engolir, possuir, grudar) fica com o mestre: `confere` diz qual frase ler.
   leAcaoDoMonstro(acao) = { acerto: [efeitos], salva: { at, cd, efeitos } | null, confere: [frases] }
   efeito = { cond, dur, rep, segunda, tmx (tamanho máximo), corrida (metros que precisa ter andado), emp/mt, vp, vel, vel0, sr, scura, exa, esc, nt } */
const CONDICAO_POR_NOME = {
  Cego: 'cego',
  Enfeitiçado: 'enfeiticado',
  Surdo: 'surdo',
  Amedrontado: 'amedrontado',
  Agarrado: 'agarrado',
  Incapacitado: 'incapacitado',
  Paralisado: 'paralisado',
  Petrificado: 'petrificado',
  Envenenado: 'envenenado',
  Caído: 'caido',
  Contido: 'contido',
  Atordoado: 'atordoado',
  Inconsciente: 'inconsciente'
};
const NOMES_DE_CONDICAO = Object.keys(CONDICAO_POR_NOME).join('|');
const LISTA_DE_CONDICOES = `(?:${NOMES_DE_CONDICAO})(?:(?:, | e )(?:${NOMES_DE_CONDICAO}))*`;
const ONDE_HA_CONDICAO = new RegExp(`com as? condiç(?:ão|ões) (${LISTA_DE_CONDICOES})|também (${LISTA_DE_CONDICOES})`, 'g');
const DEPENDE_DA_CENA =
  /engol|regurgit|possu[íi]|pode deixá-lo|levar o alvo|cair a \d|Vida ou menos|tido Vantagem|grudad|redemoinho|escolhe um efeito|deixa de estar|Descanso|a condição \S+ acaba/i;
const TAMANHOS_EM_ORDEM = ['Miúdo', 'Pequeno', 'Médio', 'Grande', 'Enorme', 'Imenso'];
const TAMANHO_NO_TEXTO = { Miúda: 0, Miúdo: 0, Pequena: 1, Pequeno: 1, Média: 2, Médio: 2, Grande: 3, Enorme: 4 };
const ATRIBUTO_NO_TEXTO = { Força: 'for', Destreza: 'des', Constituição: 'con', Inteligência: 'int', Sabedoria: 'sab', Carisma: 'car' };
const emMetros = texto => +String(texto).replace(',', '.');

const condicoesNaFrase = frase => [
  ...new Set([...frase.matchAll(ONDE_HA_CONDICAO)].flatMap(m => (m[1] || m[2]).split(/, | e /)).map(nome => CONDICAO_POR_NOME[nome]))
];
/* "até o fim do próximo turno dele" conta no turno do alvo; "... do ogro", no de quem atacou */
function duracaoNaFrase(frase) {
  const turno = /(?:até o|antes do) (início|fim) do próximo turno (dele|dela|do alvo)?/i.exec(frase);
  if (turno) return { n: 1, q: turno[1] === 'fim' ? 'fim' : 'ini', anc: turno[2] ? 'alvo' : 'src' };
  const tempo = /por (\d+) (minuto|hora)/.exec(frase);
  if (tempo) return { n: +tempo[1] * (tempo[2] === 'hora' ? 600 : 10), q: 'ini', anc: 'alvo' };
  return null;
}
/* o que mexe no alvo além das condições */
function numerosNaFrase(frase) {
  const efeito = {};
  const doAlvo = /Deslocamento do alvo|seu Deslocamento (?:diminui|cai|vira)|metade do Deslocamento/.test(frase);
  const menos = doAlvo && /(?:cai|diminui)(?: em)? (\d+(?:,\d+)?) m/.exec(frase);
  const perde = /perde (\d+(?:,\d+)?) m de Deslocamento/.exec(frase);
  if (menos || perde) efeito.vp = -emMetros((menos || perde)[1]);
  if (doAlvo && /cai pela metade|metade do Deslocamento/.test(frase)) efeito.vel = 0.5;
  if (doAlvo && /(?:vira|fica) 0/.test(frase)) efeito.vel0 = 1;
  if (/não (?:pode usar|usa)[^.;]*Reaç/.test(frase)) efeito.sr = 1;
  if (/não pode recuperar (?:PV|Pontos de Vida)/.test(frase)) efeito.scura = 1;
  if (/Desvantagem na próxima jogada de ataque/.test(frase)) Object.assign(efeito, { aa: -1, atk: 1 });
  const porTurno = /sofre \d+ \((\d+d\d+[^)]*)\) de dano (?:de )?(\S+) no início de cada turno dele/.exec(frase);
  if (porTurno) efeito.per = { q: 'ini', e: porTurno[1].replace(/\s/g, ''), tp: porTurno[2] };
  return efeito;
}
function empurraoNaFrase(frase) {
  const longe = /empurrado (?:até )?(\d+(?:,\d+)?) m/.exec(frase);
  const perto = /(?:puxa|puxado) (?:até )?(\d+(?:,\d+)?) m/.exec(frase);
  if (longe) return { cond: [], emp: 1, mt: emMetros(longe[1]) };
  return perto ? { cond: [], emp: 1, mt: -emMetros(perto[1]) } : null;
}
/* o que a frase explica e o site não cobra sozinho: vira nota do efeito */
const notaDaFrase = frase =>
  (/até (?:a teia|a rede|a corda)[^.]*?ser destruída(?: \([^)]*\))?|até sofrer dano[^.]*|que termina antes[^.]*/.exec(frase) || [''])[0];

function leFrase(frase, salvaguarda) {
  const tamanho = /(Miúd[ao]|Pequen[ao]|Médi[ao]|Grande|Enorme) ou menor/.exec(frase);
  const corrida = /(?:movido|andado) (\d+(?:,\d+)?) m ou mais/.exec(frase);
  const limite = {
    ...(tamanho ? { tmx: TAMANHO_NO_TEXTO[tamanho[1]] } : {}),
    ...(corrida
      ? { corrida: emMetros(corrida[1]), extra: ((/(?:sofre|causa mais) (\d+ \([^)]*\) de dano (?:de )?\S+)/.exec(frase) || [])[1] || '').replace(/[.,]$/, '') }
      : {})
  };
  const duracao = duracaoNaFrase(frase);
  const achadas = condicoesNaFrase(frase);
  const presas = achadas.filter(c => c !== 'caido');
  const numeros = numerosNaFrase(frase);
  const fuga = /fuga CD (\d+)/.exec(frase);
  const repete = salvaguarda && /repete a salvaguarda/.test(frase);
  const nota = notaDaFrase(frase);
  const efeitos = [];
  if (presas.length || Object.keys(numeros).length)
    efeitos.push({
      cond: presas,
      ...numeros,
      ...(duracao && !(repete && /quando repete/.test(frase)) ? { dur: duracao } : {}),
      ...(repete ? { rep: { at: salvaguarda.at, cd: salvaguarda.cd, q: 'fim' } } : {}),
      ...(fuga ? { esc: +fuga[1] } : {}),
      ...(nota ? { nt: nota } : {}),
      ...limite
    });
  if (achadas.includes('caido')) efeitos.push({ cond: ['caido'], ...limite }); // fica caído até se levantar: sem duração
  const empurrao = empurraoNaFrase(frase);
  if (empurrao) efeitos.push({ ...empurrao, ...limite });
  const exaustao = /ganha (\d+) níve(?:l|is) de Exaustão/.exec(frase);
  if (exaustao) efeitos.push({ cond: [], exa: +exaustao[1], ...limite });
  return efeitos;
}
/* um trecho do texto (o que acontece no acerto, ou em quem falha) */
function leTrecho(trecho, salvaguarda, confere) {
  const efeitos = [];
  const prazo = duracaoNaFrase((/Es[st][ea] efeito dura[^.]*/.exec(trecho) || [''])[0]);
  trecho.split(/(?<=\.)\s+/).forEach(frase => {
    const lidos = leFrase(frase, salvaguarda);
    const [ultimo] = efeitos.filter(efeito => efeito.cond.length && efeito.cond[0] !== 'caido').slice(-1);
    if (!lidos.length) {
      // "Repete a salvaguarda no fim de cada turno dele", numa frase só dela
      if (salvaguarda && ultimo && /repete a salvaguarda no fim d/i.test(frase)) ultimo.rep = { ...salvaguarda, q: 'fim' };
      return;
    }
    if (DEPENDE_DA_CENA.test(frase)) return confere.push(frase);
    // "Enquanto Envenenado, o alvo também fica Paralisado" e "Até a agarrada acabar...": é o mesmo efeito da frase de antes
    if (!/^(?:Enquanto|Até a agarrada acabar)/.test(frase)) return efeitos.push(...lidos);
    const continua = ultimo;
    if (!continua) return confere.push(frase);
    const { cond, dur, ...resto } = lidos[0];
    Object.assign(continua, resto, { cond: [...new Set([...continua.cond, ...cond])], ...(continua.dur || dur ? { dur: continua.dur || dur } : {}) });
  });
  if (prazo) efeitos.filter(efeito => !efeito.dur && !efeito.emp).forEach(efeito => (efeito.dur = prazo));
  if (/Depois de 1 minuto/.test(trecho)) efeitos.filter(efeito => efeito.rep && !efeito.dur).forEach(efeito => (efeito.dur = { n: 10, q: 'ini', anc: 'alvo' }));
  return efeitos;
}
const PARTES_DO_TEXTO = /(Primeira Falha|Segunda Falha|Falhas Seguintes|Falha por \d+ ou Mais|Falha ou Sucesso|Falha|Sucesso):/;
function leSalvaguarda(texto, salvaguarda, confere) {
  const pedacos = texto.split(PARTES_DO_TEXTO);
  const parte = nome => (pedacos.includes(nome) ? pedacos[pedacos.indexOf(nome) + 1] : '');
  const efeitos = leTrecho(parte('Falha') || parte('Primeira Falha'), salvaguarda, confere);
  const segunda = parte('Segunda Falha');
  const repete = efeitos.find(efeito => efeito.rep);
  const [depois] = segunda ? leTrecho(segunda, salvaguarda, confere) : [];
  // falhou de novo: troca a condição (efeito.rep.falha, mod/mesa/070)
  if (repete && depois && depois.cond.length)
    Object.assign(repete.rep, { falha: depois.cond[0], ...(depois.rep ? { falhaRep: 1 } : {}), ...(depois.dur ? { falhaDur: depois.dur.n } : {}) });
  return efeitos;
}
function leAcaoDoMonstro(acao) {
  const texto = String((acao && acao.t) || '');
  const confere = [];
  if (acao.sv && acao.cd)
    return { acerto: [], salva: { at: acao.sv, cd: +acao.cd, efeitos: leSalvaguarda(texto, { at: acao.sv, cd: +acao.cd }, confere) }, confere };
  const pedida = /Salvaguarda de (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma): CD (\d+)/.exec(texto);
  const antes = pedida ? texto.slice(0, pedida.index) : texto;
  const salvaguarda = pedida && !/Descanso|levar o alvo|cair a \d/.test(antes) ? { at: ATRIBUTO_NO_TEXTO[pedida[1]], cd: +pedida[2] } : null;
  if (salvaguarda) confere.push(...antes.split(/(?<=\.)\s+/).filter(frase => /não seja|exceto/.test(frase)));
  const efeitos = salvaguarda ? leSalvaguarda(texto.slice(pedida.index), salvaguarda, confere) : [];
  return { acerto: leTrecho(antes, null, confere), salva: efeitos.length ? { ...salvaguarda, efeitos } : null, confere };
}

/* ---- do que foi lido para o molde de poeEfeito: um efeito puxa o outro por `mais` ---- */
function moldeDosEfeitos(efeitos, src) {
  return efeitos.reduceRight((resto, efeito, i) => {
    const { dur, corrida, extra, ...campos } = efeito; // corrida e extra só servem para condicoesNoAtaque
    const semPrazo = efeito.cond.length && efeito.cond[0] !== 'caido' && !dur && !efeito.rep;
    return { src, ...campos, ...(dur || {}), ...(semPrazo ? { livre: 1 } : {}), ...(resto ? { mais: { ...resto, rot: ' ' + (i + 2) } } : {}) };
  }, null);
}
/* correu o bastante neste turno? Só dá para saber com o combate contando o movimento; sem isso, o mestre confere */
const correuNoTurno = (token, metros) => !!token && economiaLigada(token) && (+economiaDe(token).mv || 0) >= metros - 0.1;
function avisaOQueConferir(acao, frases) {
  if (frases.length) avisaNaMesa('✋ ' + esc(acao.n) + ', confira: ' + esc(frases.join(' ')));
}
/* dano a mais (ou no lugar do normal) de quem correu até o alvo: "tiver se movido 6 m ou mais ..., o alvo sofre 9 (2d8) de dano Perfurante
   extra" ou ", ou 11 (2d8 + 2) de dano de Concussão se o cavalo-marinho tiver se movido 6 m ou mais" */
const DANO_DA_CORRIDA_NO_LUGAR = /, ou \d+ \(([^)]*)\) de dano (?:de )?([A-Za-zÀ-ú]+) se [^.]*?movido (\d+(?:,\d+)?) m ou mais/;
function danoDaCorrida(acao, src) {
  const token = MAPA.toks.get(src);
  const alvos = [...MAPA.alvos].map(id => MAPA.toks.get(id)).filter(Boolean);
  const cabe = efeito => efeito.tmx == null || (alvos.length === 1 && !grandeDemais(alvos[0], efeito));
  const noLugar = DANO_DA_CORRIDA_NO_LUGAR.exec(String(acao.t || ''));
  if (noLugar && correuNoTurno(token, emMetros(noLugar[3]))) return { partes: [[noLugar[1].replace(/\s/g, ''), tiposDe(noLugar[2])[0]]], troca: true };
  const comDano = leAcaoDoMonstro(acao).acerto.find(efeito => efeito.corrida && efeito.extra && cabe(efeito) && correuNoTurno(token, efeito.corrida));
  const lido = comDano && /\(([^)]*)\) de dano (?:de )?([A-Za-zÀ-ú]+)/.exec(comDano.extra);
  return { partes: lido ? [[lido[1].replace(/\s/g, ''), tiposDe(lido[2])[0]]] : [], troca: false };
}
/* para a rolagem de ataque (monatk_, mod/acoes) */
function condicoesNoAtaque(acao, src) {
  if (!SESSAO || acao.contE) return {};
  const { acerto, salva, confere } = leAcaoDoMonstro(acao);
  const valem = acerto.filter(efeito => !efeito.corrida || correuNoTurno(MAPA.toks.get(src), efeito.corrida));
  const corrida = danoDaCorrida(acao, src);
  const corridas = acerto
    .filter(efeito => efeito.corrida)
    .map(efeito => {
      const soma = efeito.extra ? 'some ' + efeito.extra : '';
      if (valem.includes(efeito)) return soma && !corrida.partes.length ? 'correu até o alvo: ' + soma + ' se o tamanho dele permitir.' : '';
      return 'se correu ' + String(efeito.corrida).replace('.', ',') + ' m até o alvo, ele fica Caído' + (soma && ' e ' + soma) + '.';
    })
    .filter(Boolean);
  const aviso = [...confere, ...new Set(corridas)];
  const molde = moldeDosEfeitos(valem, src);
  const daSalvaguarda = salva && moldeDosEfeitos(salva.efeitos, src);
  return {
    ...(corrida.partes.length ? { somaCorrida: partes => (corrida.troca ? corrida.partes : [...partes, ...corrida.partes]) } : {}),
    ...(molde ? { cond: molde.cond, ef: molde, efn: acao.n } : {}),
    ...(daSalvaguarda ? { feridaNoAcerto: { at: salva.at, cd: salva.cd, nome: acao.n, cond: daSalvaguarda.cond, ef: daSalvaguarda, src } } : {}),
    ...(aviso.length ? { avisoNoAcerto: () => avisaOQueConferir(acao, aviso) } : {})
  };
}
/* a área da ação: os campos da Oficina (arF, arM, arW) ou, no texto de livro, o que está escrito */
function areaDaAcao(acao) {
  const area =
    acao.k && acao.k !== 'tx'
      ? areaDaDefesa({ f: acao.arF, m: numeroDoAlcance(acao.arM || '0'), w: numeroDoAlcance(acao.arW || '0') })
      : areaDe(acao.t, acao.n);
  const alcance = alcanceDaAcaoDeArea(acao);
  return area && alcance ? { ...area, alcance } : area;
}
/* até onde o ponto da área pode ir (areaPassaDoAlcance, mod/mesa/100): o campo "a até" da Oficina ou o texto do livro
   ("centrada num ponto que o dragão consiga ver a até 27 m"); 0 = sem limite (cone e linha saem do monstro) */
function alcanceDaAcaoDeArea(acao) {
  if (acao.k && acao.k !== 'tx') return numeroDoAlcance(acao.ate || '0');
  const achado = String(acao.t || '').match(/(?:ponto[^.]{0,60}?|m de raio,\s*)a até (\d+(?:[.,]\d+)?)\s*m/i);
  return achado ? numeroDoAlcance(achado[1]) : 0;
}
/* para o pedido de salvaguarda ou a área (monsv_, mod/acoes) */
function condicoesNaSalvaguarda(acao, src) {
  if (!SESSAO || acao.contE) return {};
  const engole = leEngolir(acao); // mod/mesa/162
  if (engole) return { cond: engole.cond, ef: { src, ...engole } };
  const { salva, confere } = leAcaoDoMonstro(acao);
  avisaOQueConferir(acao, confere);
  const molde = salva && moldeDosEfeitos(salva.efeitos, src);
  return molde ? { cond: molde.cond, ef: molde } : {};
}

/* ---- ao pôr o efeito ---- */
function tamanhoDaCriatura(token) {
  const doMonstro = TAMANHOS_EM_ORDEM.indexOf(((token.dados || {}).mon || {}).tam);
  if (doMonstro >= 0 && !(token.dados || {}).fase) return doMonstro;
  const quadrados = +token.tam || 1;
  return quadrados < 1 ? 0 : quadrados < 2 ? 2 : Math.min(5, Math.round(quadrados) + 1);
}
const grandeDemais = (token, molde) => !!molde && molde.tmx != null && tamanhoDaCriatura(token) > molde.tmx;
function ganhaExaustao(token, niveis) {
  if (imuneCondicao(token, 'exausto')) return avisaNaMesa('🛡 ' + esc(infoDoToken(token).nome) + ' é imune a Exaustão.');
  const dados = token.dados || {};
  const antes = (dados.cond || []).includes('exausto') ? +dados.exa || 1 : 0;
  const nivel = Math.min(6, antes + niveis);
  salvaDadosDoToken(token, { cond: [...new Set([...(dados.cond || []), 'exausto'])], exa: nivel });
  avisaNaMesa('😮‍💨 ' + esc(infoDoToken(token).nome) + ': exaustão ' + nivel + '.');
}
