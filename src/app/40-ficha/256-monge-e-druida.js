/* ================= MONGE E DRUIDA NO COMBATE =================
   Contas que a ficha precisa na hora; o que cada botão faz está em mod/ficha/256, pelo mesmo id.
   Na ficha: golpeForca (Golpes Fortalecidos causando energia) e forma ({ i, pv }, a fera da Forma Selvagem). */

/* ---- Artes Marciais: arma de monge usa DES, se for melhor, e o dado de Artes Marciais, se for maior ---- */
const SIMPLES_CORPO_A_CORPO = ['Adaga', 'Azagaia', 'Bordão', 'Clava', 'Foice curta', 'Lança', 'Maça', 'Machadinha', 'Martelo leve'];
const DE_MONGE_2014 = [...SIMPLES_CORPO_A_CORPO, 'Espada curta'];
const DE_MONGE_2024 = [...SIMPLES_CORPO_A_CORPO, 'Clava grande', 'Espada curta', 'Cimitarra'];
function ehArmaDeMonge(ficha, arma) {
  if (ehSw(ficha) || !nivelNaClasse(ficha, 'monge') || ficha.escudo || arma.flag === 'r') return false;
  const semArmadura = (ARMADURAS[ficha.armadura] || ARMADURAS.nenhuma)[2] === 'n';
  if (!semArmadura && !mongeDeFerro(ficha)) return false;
  return ehDesarmado(arma) || (ficha.sis === '2014' ? DE_MONGE_2014 : DE_MONGE_2024).includes(armaBase(arma));
}
/* golpe desarmado fora do monge: Combate Desarmado (1d8 sem escudo nem outra arma na mão) e Brigão de Taverna; '' = nenhum */
function dadoDesarmado(ficha) {
  const lutaDesarmada = temTalento(ficha, ['desarmado']) || Object.values(ficha.esc || {}).some(lista => Array.isArray(lista) && lista.includes('desarmado'));
  if (lutaDesarmada) return ficha.escudo || (ficha.armas || []).some(arma => arma.ativa !== false && !arma.livro && !ehDesarmado(arma)) ? '1d6' : '1d8';
  return temTalento(ficha, ['brigao']) ? '1d4' : '';
}
/* entra sozinho na lista (armasDosLivros, 208), se a pessoa ainda não anotou o dela */
function golpeDesarmadoDaFicha(ficha) {
  const jaTem = (ficha.armas || []).some(arma => !arma.livro && ehDesarmado(arma));
  const sabeLutar = !ehSw(ficha) && (nivelNaClasse(ficha, 'monge') > 0 || dadoDesarmado(ficha));
  return sabeLutar && !jaTem ? [['Ataque Desarmado', '1d4', 'concussão', 'auto']] : [];
}

/* o tipo do dano que Desviar Ataques devolve, a partir do texto sem acento que a reação lê (reacaoDeCaracteristica, 20-mesa/080) */
const DANOS_QUE_VOLTAM = [
  'concussão',
  'cortante',
  'perfurante',
  'ácido',
  'elétrico',
  'energia',
  'fogo',
  'frio',
  'necrótico',
  'psíquico',
  'radiante',
  'trovejante',
  'veneno'
];
const tipoDevolvido = semAcento => DANOS_QUE_VOLTAM.find(tipo => semAcento.includes(tiraAcentos(tipo))) || '';

/* ---- Forma Selvagem: FOR, DES, CON, deslocamento e ataques são os da fera ---- */
const feraAtual = ficha => (ficha.forma && window.BESTAS && window.BESTAS[ficha.forma.i]) || null;
function comCorpoDaFera(ficha, valores, converte = valor => valor) {
  const fera = feraAtual(ficha);
  return fera ? { ...valores, for: converte(fera[10]), des: converte(fera[11]), con: converte(fera[12]) } : valores;
}
function movimentoDaFera(ficha) {
  const [, , , , , , , voo, nado, outros] = feraAtual(ficha);
  const escalada = String(outros).match(/escalada (\d+(?:[.,]\d+)?)/);
  return { ...(voo ? { voo } : {}), ...(nado ? { nado } : {}), ...(escalada ? { escal: +escalada[1].replace(',', '.') } : {}) };
}
/* os ataques da fera como armas da ficha: assim entram no painel da mesa, na economia do turno e nos danos extras */
function armasDaFera(ficha) {
  const fera = feraAtual(ficha);
  if (!fera) return [];
  return fera[13].map(texto => {
    const [nome, acerto, dano] = texto.split('|');
    const [dado] = dano.match(/^\d+(?:d\d+)?(?:[+-]\d+)?/) || ['0'];
    const [tipo] = dano.match(/cortante|perfurante|concussão|veneno|ácido|fogo|frio|elétrico/) || ['concussão'];
    return { nome: nome + ' · ' + fera[0], dado, tipo, fera: +acerto || 0, obs: dano };
  });
}
/* na forma de fera só valem os ataques dela; fora da forma, só as armas de sempre */
const armaServeNaForma = (ficha, arma) => !!arma && !!feraAtual(ficha) === (arma.fera !== undefined);

const doMongeNaEdicao = (sistema, nivel) => ficha => (ficha.sis === '2014') === (sistema === '2014') && !ehSw(ficha) && nivelNaClasse(ficha, 'monge') >= nivel;
ACOES_DOS_LIVROS.push(
  {
    id: 'golpeforca',
    n: 'Golpes Fortalecidos',
    dica: 'Troca o dano dos seus golpes desarmados entre energia e o normal',
    rotulo: ficha => 'Golpe desarmado: ' + (ficha.golpeForca ? 'energia' : 'dano normal'),
    quando: doMongeNaEdicao('2024', 6)
  },
  {
    id: 'devolve24',
    n: 'Devolver o Ataque',
    dica: 'Depois que Desviar Ataques zera o dano, 1 Foco: o alvo marcado faz DES ou sofre dois dados de Artes Marciais + DES',
    quando: doMongeNaEdicao('2024', 3)
  },
  {
    id: 'devolve14',
    n: 'Arremessar o Projétil',
    dica: 'Depois que Defletir Projéteis zera o dano, 1 ki: ataque à distância com o projétil no alvo marcado (6/18 m)',
    quando: doMongeNaEdicao('2014', 3)
  },
  {
    id: 'mentetranquila',
    n: 'Mente Tranquila',
    dica: 'Ação: tira enfeitiçado ou amedrontado de você',
    quando: doMongeNaEdicao('2014', 7)
  },
  {
    id: 'defesasuperior',
    n: 'Defesa Superior',
    dica: 'No começo do turno, 3 Focos: por 1 minuto, resistência a todo dano, menos de energia',
    quando: doMongeNaEdicao('2024', 18)
  },
  {
    id: 'corpovazio',
    n: 'Corpo Vazio',
    dica: 'Ação, 4 ki: por 1 minuto, invisível e com resistência a todo dano, menos de energia',
    quando: doMongeNaEdicao('2014', 18)
  }
);
/* exported tipoDevolvido, ehArmaDeMonge, golpeDesarmadoDaFicha, comCorpoDaFera, movimentoDaFera, armasDaFera, armaServeNaForma */
