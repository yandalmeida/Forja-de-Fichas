/* ================= DRAGÃO DO CAVALEIRO, CORTE FRESCO E CIRURGIÃO DE CAMPO: o que os botões de 40-ficha/261 fazem ================= */

/* ---- o dragão ----
   É um token da própria pessoa com ficha de criatura: o que ela pôs pelo cartão de montarias (♞ No mapa) ou recebeu do mestre.
   Se houver algum do tipo dragão, só ele vale; se não, qualquer criatura dela (dragão feito na Oficina com outro tipo). */
function dragoesDoCavaleiro(eu, ficha) {
  const minhas = [...MAPA.toks.values()].filter(token => {
    if (token.id === eu.id || semVida(token) || !infoDoToken(token).mon) return false;
    const daMinhaFicha = ((token.dados || {}).montDe || {}).f === ficha.id;
    return daMinhaFicha || (token.dono === usuarioLogado.id && podeMexerNoToken(token));
  });
  const dragoes = minhas.filter(token => /drag/i.test(infoDoToken(token).mon.tipoM || ''));
  return dragoes.length ? dragoes : minhas;
}
const temJogadaDeAtaque = acao => acao.atk !== '' && acao.atk != null;
/* até onde o ataque vai, em metros (alcance longo, se for à distância) */
function maiorAlcance(acao) {
  const alcance = alcanceDoMonstro(acao) || {};
  return Math.max(+alcance.n || 1.5, ...(alcance.r || alcance.arr || []));
}
/* os ataques que chegam no alvo marcado: [["token:posição", rótulo]] */
function ataquesDoDragao({ eu, ficha }) {
  const [alvo] = marcadosSemMim(eu);
  if (!alvo) return [];
  const dragoes = dragoesDoCavaleiro(eu, ficha).filter(token => token.id !== alvo.id);
  return dragoes.flatMap(token => {
    const { mon: monstro, nome } = infoDoToken(token);
    return (monstro.ac || []).flatMap((acao, i) => {
      const chega = temJogadaDeAtaque(acao) && metrosEntre(token, alvo) <= maiorAlcance(acao) + 0.1;
      return chega ? [[token.id + ':' + i, (dragoes.length > 1 ? nome + ': ' : '') + acao.n]] : [];
    });
  });
}
function faltaDragao(situacao) {
  const { eu, ficha } = situacao;
  if (!dragoesDoCavaleiro(eu, ficha).length) return 'ponha o dragão no mapa: acrescente-o em Montarias (aba Combate) e toque em ♞ No mapa.';
  if (marcadosSemMim(eu).length !== 1) return 'marque (🎯) o alvo do dragão, um só.';
  return ataquesDoDragao(situacao).length ? '' : 'nenhum ataque do dragão chega nesse alvo.';
}
/* um ataque do token, sem gastar a ação dele: quem paga é o cavaleiro */
function dragaoAtaca(escolha) {
  const corte = escolha.lastIndexOf(':');
  const token = MAPA.toks.get(escolha.slice(0, corte));
  const id = 'tk_' + token.id;
  monstrosMostrados[id] = { ...monstroVazio(), ...infoDoToken(token).mon, id, nome: nomeVisto(token) };
  act.monatk_({ dataset: { id, g: 'ac', i: escolha.slice(corte + 1) } });
  return token;
}

/* quem está marcado não serve para uma cura: '' ou o motivo. Sem ninguém marcado, é em você */
function curaNaoChega(eu, metros, tambemInimigo) {
  const [marcado] = marcadosSemMim(eu);
  if (!marcado) return '';
  if (!tambemInimigo && opostos(eu, marcado)) return 'marque (🎯) um aliado, ou ninguém para curar você.';
  return metrosEntre(eu, marcado) > metros + 0.1 ? 'quem está marcado passa de ' + String(metros).replace('.', ',') + ' m.' : '';
}

/* ---- Corte Fresco: do 10º em diante quem dispara é a Bolsa de Combate (36 m) ---- */
const alcanceDoCorte = ficha => (oficial('cozinheiro', 'cz_amassador', 10)(ficha) ? 36 : 1.5);

/* ---- Cirurgião de Campo (Médico 6º) ---- */
const GENIO = 'genio'; // Gênio Sem Limites (20º): 1d6 sem gastar dado
const foiAnalisado = token => efeitosDoToken(token).some(({ n }) => n === 'Análise Crítica');
function dadosDaCura({ ficha, contas }) {
  const livres = dadosDeSuperioridadeLivres({ ficha, contas });
  const maximo = Math.min(livres, oficial('academico', 'sc_medico', 6)(ficha) ? 2 : 1);
  const opcoes = [];
  if (maximo >= 1) opcoes.push(['1', '1 dado']);
  if (maximo >= 2) opcoes.push(['2', '2 dados']);
  if (nivelNaClasse(ficha, 'academico') >= 20) opcoes.push([GENIO, '1d6, sem gastar dado']);
  return opcoes;
}
/* a conta da cura. Análise Crítica soma o dado dela uma vez por turno; com o Cirurgião de Campo, duas vezes o dado */
function expressaoDaCura({ eu, ficha, contas, escolha }, alvo, comInt) {
  const recursos = recursosDaFicha(ficha, contas);
  const faces = id => recursos.find(recurso => recurso.id === id).roll.replace(/^\d+/, '');
  const partes = [escolha === GENIO ? '1d6' : +escolha + faces('supacad')];
  if (foiAnalisado(alvo) && !situacaoUsou(eu, 'analisecura')) {
    partes.push((oficial('academico', 'sc_medico', 6)(ficha) ? 2 : 1) + faces('analise'));
    situacaoMarca(eu, 'analisecura');
  }
  return partes.join('+') + (comInt && contas.m.int ? comSinal(contas.m.int) : '');
}
MANOBRAS_QUE_CURAM.forEach(([chave, nome, eco, metros, comInt, temporarios]) => {
  PASSOS_DOS_LIVROS['cura' + chave] = {
    eco,
    mesa: true,
    impede: situacao =>
      !dadosDaCura(situacao).length ? 'sem dados de superioridade.' : umaVezPorTurno('cura' + chave)(situacao) || curaNaoChega(situacao.eu, metros),
    escolhas: dadosDaCura,
    faz(situacao) {
      const { eu, escolha } = situacao;
      const alvo = aliadoOuEu(eu, metros);
      const { total, det } = rolaExpressao(expressaoDaCura(situacao, alvo, comInt));
      if (escolha !== GENIO) gastaMaisUsos('supacad', +escolha);
      situacaoMarca(eu, 'cura' + chave);
      mostraRolagem({ label: nome, total, det });
      aplicaDanoDe(eu.id, alvo.id, total, temporarios ? 'temp' : '', nome, true);
      if (chave === 'toxinas') tiraVeneno(alvo);
    }
  };
});
function tiraVeneno(token) {
  const { cond: condicoes = [] } = token.dados || {};
  if (!condicoes.includes('envenenado')) return;
  if (podeMexerNoToken(token)) salvaDadosDoToken(token, { cond: condicoes.filter(condicao => condicao !== 'envenenado') });
  else avisaNaMesa('Remover Toxinas: ' + esc(nomeVisto(token)) + ' deixa de estar envenenado (quem controla o token tira).');
}

Object.assign(PASSOS_DOS_LIVROS, {
  dragaoataca: {
    eco: ({ escolha }) => escolha.split('|')[0],
    mesa: true,
    impede: faltaDragao,
    escolhas: situacao =>
      ataquesDoDragao(situacao).flatMap(([ataque, rotulo]) => [
        ['bo|' + ataque, rotulo + ' (ação bônus)'],
        ['re|' + ataque, rotulo + ' (reação: oportunidade)']
      ]),
    faz: ({ escolha }) => dragaoAtaca(escolha.slice(3))
  },
  dragaoassalta: {
    eco: 'bo',
    mesa: true,
    impede: faltaDragao,
    escolhas: ataquesDoDragao,
    faz({ eu, escolha }) {
      const { id } = dragaoAtaca(escolha);
      pedeCondicoes([id], [], 'Assalto do Dragão', { ...ateOFimDesteTurno(eu), livre: 1, nt: 'não provoca ataques de oportunidade' }); // semOport (mod/mesa/070)
    }
  },
  cortefresco: {
    eco: 'ac',
    mesa: true,
    impede: ({ eu, ficha }) => curaNaoChega(eu, alcanceDoCorte(ficha), true),
    faz({ eu, ficha, contas, recurso }) {
      const [marcado] = marcadosSemMim(eu);
      if (marcado && opostos(eu, marcado))
        return pedeSalvaguarda({
          alvos: [marcado.id],
          at: 'con',
          cd: cdDaClasse(contas, 'con'),
          nome: 'Corte Fresco',
          dano: { expr: recurso.roll, tipo: 'ácido', metade: true },
          cond: [],
          src: eu.id
        });
      const { total, det } = rolaExpressao(recurso.roll);
      mostraRolagem({ label: 'Corte Fresco', total, det });
      aplicaDanoDe(eu.id, aliadoOuEu(eu, alcanceDoCorte(ficha)).id, total, '', 'Corte Fresco', true);
    }
  }
});
