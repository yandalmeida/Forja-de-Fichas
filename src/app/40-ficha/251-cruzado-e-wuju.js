/* ================= CRUZADO (Tomo de Batalha) E LÂMINA WUJU =================
   Contas e botões; o que cada botão faz está em mod/ficha/251, pelo mesmo id. O Highlander está em 249.
   Na ficha: poco (o dano guardado do Cruzado, que ainda não saiu dos PV) e highPausa (a Meditação já segurou o Highlander nesta ativação).
   O Ritmo é o próprio recurso: quanto está marcado é quanto a pessoa tem. */

/* ---- Cruzado ---- */
const ehCruzado = nivel => oficial('adepto', 'tb_cruzado', nivel);
/* O poço guarda 5 de dano, e mais 5 no 4º, 8º, 12º, 16º e 20º (Tomo de Batalha, D&D 3.5). O que passa disso vai direto nos PV.
   ficha.poco é o que ainda vai ser sofrido; ficha.pocoGasto, quanto dele já serviu de combustível: usar não apaga o dano */
const limiteDoPoco = ficha => 5 + 5 * Math.floor(nivelNaClasse(ficha, 'adepto') / 4);
const combustivel = ficha => Math.max(0, (+ficha.poco || 0) - (+ficha.pocoGasto || 0));
const doPoco = (nivel, preco) => ficha => ehCruzado(nivel)(ficha) && combustivel(ficha) >= preco;
const usaDoPoco = quanto => ficha => {
  ficha.pocoGasto = (+ficha.pocoGasto || 0) + quanto;
};
/* cura que alivia o poço: sai primeiro o dano que já foi usado, para sobrar combustível */
function aliviaOPoco(ficha, cura) {
  const alivio = Math.min(+ficha.poco || 0, cura);
  if (!(alivio > 0)) return;
  ficha.poco -= alivio;
  ficha.pocoGasto = Math.max(0, (+ficha.pocoGasto || 0) - alivio);
}
/* toda cura da ficha passa por aqui: enche os PV e o que sobra alivia o poço do Cruzado */
function ganhaPv(ficha, maximo, cura) {
  const total = (+ficha.pv.atual || 0) + (+cura || 0);
  ficha.pv.atual = Math.min(maximo, total);
  if (cura > 0) aliviaOPoco(ficha, total - maximo);
}
/* Surto Fervoroso (6º): vantagem é mais um d20, e vale o maior (salvaguardaOpcoes, 20-mesa/130) */
function surtoFervoroso(ficha) {
  if (!doPoco(6, 10)(ficha) || !reacaoSobrando()) return null;
  return {
    d: 'rola mais um d20 · vale o maior · usa a reação e 10 do poço (' + combustivel(ficha) + ')',
    de_novo: 1,
    maior: 1,
    reacao: 1,
    paga: usaDoPoco(10)
  };
}

/* ---- Lâmina Wuju ---- */
const ESTILO_WUJU = 'Estilo Wuju';
/* armadura média ou pesada, ou escudo: nada da subclasse funciona nem gasta Pontos Wuju */
const comWuju = nivel => ficha => oficial('guerreiro', 'yan_wuju', nivel)(ficha) && !ficha.escudo && !['m', 'p'].includes((ARMADURAS[ficha.armadura] || [])[2]);
const temAcuidade = arma => !!arma && arma.flag === 'f';
const recursoDoRitmo = ficha => recursoPorNome(ficha, ['Ritmo']);
const ritmoDe = ficha => +(ficha.res || {})[(recursoDoRitmo(ficha) || {}).id] || 0;
const estiloLigado = ficha => comWuju(10)(ficha) && !!efeitoNoTokenDaFicha(ficha, ESTILO_WUJU);
/* Estilo Wuju ligado: a proficiência inteira em vez da metade, que já está na conta da arma (contaDoAtaque, 10-nucleo/080) */
FONTES_DE_DANO_EXTRA.push(({ ficha, contas }, add) => {
  if (estiloLigado(ficha))
    add({
      id: 'estilowuju',
      n: ESTILO_WUJU,
      e: String(contas.pb - contas.wuju),
      w: W => temAcuidade(W.arma),
      sempre: true,
      q: 'por 1 rodada · ignora resistências'
    });
});
/* e ignora resistências (defesasIgnoradas, 20-mesa/120) */
const estiloIgnora = (ficha, arma) => temAcuidade(arma) && estiloLigado(ficha);

/* ---- botões ---- */
ACOES_DOS_LIVROS.push(
  {
    id: 'poco',
    n: 'Poço de retardo',
    dica: 'O dano que você sofreu e ainda não saiu dos PV. Sai sozinho no fim do seu turno e no fim do combate; aqui, sai agora',
    rotulo: ficha =>
      'Poço de retardo: ' + ficha.poco + ' de ' + limiteDoPoco(ficha) + (+ficha.pocoGasto ? ' (' + ficha.pocoGasto + ' já usado)' : '') + ' · descontar',
    quando: ficha => ehCruzado(1)(ficha) && +ficha.poco > 0
  },
  {
    id: 'contrafurioso',
    n: 'Contra-Ataque Furioso',
    dica: 'Reação, ferido corpo a corpo: + 1d6 no dano para cada 5 do poço, até 4d6',
    quando: doPoco(1, 5)
  },
  {
    id: 'destroiconf',
    n: 'Usar',
    dica: 'Ação bônus e 15 do poço: ataque com vantagem e + 2d8, e o alvo tem desvantagem contra você',
    quando: ehCruzado(10),
    recurso: 'Destruir Confiança'
  },
  {
    id: 'golpeduplo',
    n: 'Golpe Duplo',
    dica: 'Com 3 de Ritmo, 1×/rodada: ataque com ação bônus ou contra-ataque com reação, só com os dados da arma',
    rotulo: ficha => 'Golpe Duplo (Ritmo ' + ritmoDe(ficha) + ' de 3)',
    quando: comWuju(3)
  },
  {
    id: 'golpealfa',
    n: 'Golpe Alfa',
    dica: '1×/turno, no lugar de um ataque, 1 ponto: aparece ao lado do alvo marcado a até 4,5 m e ataca. O seu deslocamento vira 0',
    quando: comWuju(3),
    recurso: 'Pontos Wuju'
  },
  {
    id: 'alfacadeia',
    n: 'Golpe Alfa: próximo alvo',
    dica: 'Outra criatura marcada, perto da última: metade do dano a cada uma, no mínimo a sua proficiência. Até 3',
    quando: comWuju(3)
  },
  {
    id: 'meditar',
    n: 'Meditar',
    dica: 'Ação, 1 Ponto Wuju e 1 Retomar o Fôlego: cura 2 × nível e + 2 na CA. No 18º, com Highlander: ação bônus, liga o Estilo Wuju, Ritmo 2 e segura a contagem',
    quando: comWuju(7),
    recurso: 'Pontos Wuju'
  },
  {
    id: 'cancelar',
    n: 'Cancelar',
    dica: 'Ação bônus, 1 Ponto Wuju e 1 Retomar o Fôlego: um ataque com arma, sem a cura nem a CA',
    quando: comWuju(7),
    recurso: 'Pontos Wuju'
  },
  {
    id: 'estilowuju',
    n: ESTILO_WUJU,
    dica: 'Ação bônus e 1 ponto, por 1 rodada: soma a proficiência inteira e ignora resistências',
    quando: comWuju(10),
    recurso: 'Pontos Wuju'
  }
);

/* exported surtoFervoroso, estiloIgnora */
