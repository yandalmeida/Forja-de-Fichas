/* ================= CALDEIRÃO DE TASHA: O QUE AINDA ERA SÓ TEXTO =================
   Contas e botões aqui; o que cada botão faz está em mod/ficha/245, pelo mesmo id. O que já funcionava está em 202, 203, 204 e 213.
   Na ficha: leiPronta (Encarnação da Lei paga), amuletos (Lembranças dos Mortos) e as magias com tag 'Mestre Escriba'. */

/* ---- contas ---- */
/* Cheio de Estrelas (Círculo das Estrelas, 14º): a resistência só vale na Forma Estrelada. Santo da Forja e Fogo (clérigo da Forja, 17º):
   a física, só com armadura pesada. true = ligada, 'desligada' = a pessoa liga, false = fica de fora, undefined = não é destas (defesasDasClasses, 20-mesa/120) */
const usaArmaduraPesada = ficha => (ARMADURAS[ficha.armadura] || [])[2] === 'p';
/* a resistência vem de um efeito enquanto a característica está ativa (as três primeiras) ou é das criaturas, não da pessoa */
const RESISTENCIA_DE_OUTRO_LUGAR = ['Domínio Daninho', 'Nascido da Tempestade', 'Pedra do Transmutador', 'Fortalecer Invocações', 'Reforçar Autômato'];
function defesaPelaSituacao(ficha, nome, defesa) {
  if (nome === 'Cheio de Estrelas') return !!ficha.estrela;
  if (nome === 'Santo da Forja e Fogo' && defesa.tp === 'res') return usaArmaduraPesada(ficha);
  if (nome === 'Grimório da Necromancia') return true;
  if (RESISTENCIA_DE_OUTRO_LUGAR.includes(nome)) return false;
  if (nome === 'Viajante dos Planos') return 'desligada'; // só fora do Plano Material: a pessoa liga
  if (['Pele de Aço', 'Couro Adamantino', 'Perfeição Construída'].includes(nome)) return !!ficha.forma; // Círculo dos Forjados
  if (nome === 'Mais Denso que Água') return !!ficha.conc; // Magia de Sangue
  if (nome === 'Fortalecimento Lunar') return ficha.faseLua === 'crescente'; // Feitiçaria Lunar (40-ficha/247)
  return undefined;
}
/* Gigante Rúnico (Cavaleiro Rúnico, 18º): Enorme com o Poder Gigante, + 1,5 m corpo a corpo (alcanceDoGolpe, mod/ficha/221) */
const alcanceDoGigante = (ficha, alcance) =>
  alcance.t === 'cac' && (ficha.dmgX || {}).gigante && deSuplemento('guerreiro', 'runico', 18)(ficha) ? { ...alcance, n: alcance.n + 1.5 } : alcance;
/* Golpes Terríveis (Andarilho Feérico de 2014, 3º): 1d4 psíquico, 1d6 no 11º. O de 2024 está em 10-nucleo/081 */
FONTES_DE_DANO_EXTRA.push(({ ficha }, add) => {
  if (ficha.sis !== '2014' || !daBase('patrulheiro', 'feerico', 3, NUNCA)(ficha)) return;
  const dado = nivelNaClasse(ficha, 'patrulheiro') >= 11 ? '1d6' : '1d4';
  add({ id: 'terriveis14', n: 'Golpes Terríveis', e: dado, tp: 'psíquico', q: 'ao acertar com arma, 1×/turno em cada criatura · psíquico' });
});
OPORTUNIDADES_DE_DANO.terriveis14 = { t: 1 };
/* Lembranças dos Mortos (Fantasma, 9º): com um amuleto, vantagem em CON e contra a morte (199 e mod/ficha/208) */
const temAmuleto = ficha => +ficha.amuletos > 0 && (deSuplemento('ladino', 'fantasma', 9)(ficha) || ehFantasma24(ficha)); // 24: 40-ficha/248

/* ---- reações ---- */
/* Dispersão do Enxame (15º): a resistência vem do texto (reacaoDeCaracteristica, 20-mesa/080); aqui, o teletransporte que vem junto */
const depoisDaReacaoDoTexto = nome => (nome === 'Dispersão do Enxame' ? { apos: () => window.dispersaOEnxame() } : {});
/* Vínculo Protetor (Domínio da Paz, 6º): a reação leva o clérigo até o vinculado, e ele sofre o dano no lugar */
const VINCULO_DA_PAZ = 'Vínculo Encorajador';
const noVinculo = token => efeitosDoToken(token).some(efeito => efeito.n === VINCULO_DA_PAZ);
REGRAS_DE_AJUDA.push({
  nome: /^Vínculo Protetor$/i,
  vale: s => !s.eu && noVinculo(s.token) && noVinculo(s.alvo) && deSuplemento('clerigo', 'paz', 6)(s.f),
  ajuda(s) {
    const expansivo = deSuplemento('clerigo', 'paz', 17)(s.f);
    const seu = expansivo ? Math.floor(s.dano.v / 2) : s.dano.v;
    const troca = valor => {
      const sofre = expansivo ? Math.floor(valor / 2) : valor;
      window.sofreNoLugar(s.token, s.alvo, sofre, s.dano.tipo);
      return { v: 0, tx: nomeVisto(s.token) + ' sofre ' + sofre + ' no lugar' };
    };
    s.oferece(expansivo ? 18 : 9, 'você se teletransporta e sofre ' + seu + ' no lugar', troca);
  }
});

/* ---- botões ---- */
const doArmeiro14 = modelo => ficha => ficha.sis === '2014' && nivelDeArtifice(ficha) >= 15 && modeloDaArmadura(ficha) === modelo;
ACOES_DOS_LIVROS.push(
  {
    id: 'desejolimit',
    n: 'Usar',
    dica: 'Ação: conjura uma magia de até 6º círculo, de tempo 1 ação e de qualquer lista, sem espaço nem componentes',
    quando: deSuplemento('bruxo', 'genio', 14),
    recurso: 'Desejo Limitado'
  },
  {
    id: 'leiencarnada',
    n: 'Usar',
    dica: 'A sua próxima magia de encantamento com espaço, de tempo 1 ação, sai com a ação bônus',
    quando: ficha => deSuplemento('clerigo', 'ordem', 6)(ficha) && !ficha.leiPronta,
    recurso: 'Encarnação da Lei'
  },
  {
    id: 'enxamemove',
    n: 'Enxame: mover o alvo',
    dica: '1×/turno, depois de acertar, no lugar do dano do enxame: FOR ou o alvo marcado é movido até 4,5 m (e cai, no 11º)',
    quando: deSuplemento('patrulheiro', 'enxame', 3)
  },
  {
    id: 'enxameleva',
    n: 'Enxame: mover você',
    dica: '1×/turno, depois de acertar, no lugar do dano: o enxame leva você 1,5 m (e dá meia cobertura, no 11º)',
    quando: deSuplemento('patrulheiro', 'enxame', 3)
  },
  {
    id: 'guardaamuleto',
    n: 'Guardar amuleto',
    dica: 'Reação, quando alguém que você vê morre a até 9 m: guarda um amuleto de alma, até a sua proficiência',
    rotulo: ficha => 'Guardar amuleto (' + (+ficha.amuletos || 0) + ')',
    quando: deSuplemento('ladino', 'fantasma', 9)
  },
  {
    id: 'quebraamuleto',
    n: 'Quebrar amuleto',
    dica: 'Junto do Ataque Furtivo, para usar os Lamentos sem gastar uso; ou com uma ação, para fazer uma pergunta ao espírito',
    quando: ficha => temAmuleto(ficha) && !ehFantasma24(ficha)
  },
  {
    id: 'grimoriodesp',
    n: 'Trocar o tipo de dano',
    dica: 'A sua próxima magia de mago com espaço, neste turno, causa o tipo de dano de outra magia do seu grimório',
    quando: deSuplemento('mago', 'escribas', 2)
  },
  {
    id: 'mestreescriba',
    n: 'Mestre Escriba',
    dica: 'Fim de um descanso longo: um pergaminho com uma magia de 1º ou 2º círculo, conjurada um círculo acima. Some no próximo descanso longo',
    quando: deSuplemento('mago', 'escribas', 10)
  },
  {
    id: 'puxaguardiao',
    n: 'Puxar',
    dica: 'Reação, no fim do turno do alvo marcado a até 9 m: FOR ou é puxado até 7,5 m',
    quando: doArmeiro14('guardiao'),
    recurso: 'Puxão do Guardião'
  },
  {
    id: 'brilhoarm',
    n: 'Lançador: brilho',
    dica: 'Depois de ferir com o Lançador de Raios: o alvo marcado tem desvantagem contra você, e o próximo ataque contra ele tem vantagem e +1d6',
    quando: doArmeiro14('infiltrador')
  }
);

/* exported defesaPelaSituacao, alcanceDoGigante, temAmuleto, depoisDaReacaoDoTexto */
