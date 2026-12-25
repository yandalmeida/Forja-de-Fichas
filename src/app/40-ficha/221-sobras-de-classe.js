/* ---------- O que tinha ficado à mão nas subclasses (frente automacao-dnd) ----------
   Botões e contas; o que cada botão faz está em mod/ficha/221, pelo mesmo id (ACOES_DOS_LIVROS, 40-ficha/208).
   A condição é a própria habilidade na ficha (temHabilidade): assim vale para a versão de qualquer livro e no nível certo. */

const temHabilidade = (ficha, nome) => !!ficha && opcoesDeFeitico(ficha).some(x => x.n === nome);
const comHabilidade = nome => ficha => temHabilidade(ficha, nome);

/* Aura da Conquista (paladino 7º): quem tem medo dele a 3 m (9 m no 18º) não se move e sofre no começo do turno.
   Devolve o token do paladino que prende este, ou null. */
function presoNaConquista(token) {
  const medos = efeitosDoToken(token).filter(efeito => (efeito.cond || []).includes('amedrontado') && efeito.src);
  for (const { src } of medos) {
    const paladino = MAPA.toks.get(src);
    const ficha = paladino && infoDoToken(paladino).f;
    if (!ficha || incapacitadoPor(paladino) || !temHabilidade(ficha, 'Aura da Conquista')) continue;
    if (metrosEntre(paladino, token) <= (nivelNaClasse(ficha, 'paladino') >= 18 ? 9.1 : 3.1)) return paladino;
  }
  return null;
}

/* Raízes Golpeadoras (Árvore do Mundo 10º): +3 m com armas Pesadas ou Versáteis, só no seu turno */
function alcanceDoGolpe(ficha, arma) {
  const alcance = alcanceDaArma(arma);
  if (alcance.t !== 'cac' || !ehMinhaVez() || !temHabilidade(ficha, 'Raízes Golpeadoras')) return alcance;
  const propriedades = arma.props || [];
  const serve = propriedades.some(p => /^(pesada|versatil)/.test(tiraAcentos(p).toLowerCase())) || ARMAS_DAS_RAIZES.test(armaBase(arma) || arma.nome || '');
  return serve ? { ...alcance, n: alcance.n + 3 } : alcance;
}
const ARMAS_DAS_RAIZES = /^(alabarda|glaive|lan[çc]a|machado|martelo de guerra|picareta|malho|espada (longa|grande)|montante|bord[ãa]o|tridente)/i;

/* a partir de que número o ataque é crítico contra este alvo (Conto da Arrogância, Nimbo do Páthos): só ataques com arma */
function criticoContra(alvo, critico, magico) {
  if (magico) return critico;
  return efeitosDoToken(alvo).reduce((menor, efeito) => (+efeito.crt ? Math.min(menor, +efeito.crt) : menor), critico);
}

/* Transe da Ordem (14º): 9 ou menos no d20 vale 10 em ataques, testes e salvaguardas seus */
function minimoDoTranse(atacante) {
  const eu = SESSAO && MAPA.toks ? atacante || meuTokenNaCena() : null;
  return eu && efeitosDoToken(eu).some(efeito => efeito.n === 'Transe da Ordem') ? 10 : 0;
}

/* Fúria Além da Morte (Fanático 14º): com 0 PV em fúria, continua de pé */
const furiaAlemDaMorte = ficha => !!(ficha.dmgX || {}).furia && (ficha.morte || {}).f < 3 && temHabilidade(ficha, 'Fúria Além da Morte');

function danosDasSobras({ ficha, contas }, add) {
  // Caminho Elemental: em fúria, o dado do elemento entra no lugar do Dano de Fúria
  if ((ficha.dmgX || {}).furia && nivelNaClasse(ficha, 'barbaro') >= 3 && temHabilidade(ficha, 'Fúria Elemental')) {
    const nivel = nivelNaClasse(ficha, 'barbaro');
    const dado = nivel >= 16 ? '1d10' : nivel >= 9 ? '1d8' : '1d6';
    add({ id: 'furiaelem', n: 'Fúria Elemental', e: dado, q: 'no lugar do Dano de Fúria: desligue o bônus da Fúria · do seu elemento' });
  }
}
FONTES_DE_DANO_EXTRA.push(danosDasSobras);

ACOES_DOS_LIVROS.push(
  {
    id: 'mantomaj',
    n: 'Comando do Manto',
    dica: 'Ação bônus: Comando sem espaço nos marcados; enquanto o Manto durar (1 minuto), de novo a cada turno sem gastar uso',
    quando: comHabilidade('Manto da Majestade')
  },
  {
    id: 'mote',
    n: 'Mote de Potencial',
    dica: 'Quando alguém usa a sua Inspiração: marque quem é afetado e escreva o valor do dado',
    quando: comHabilidade('Mote de Potencial')
  },
  {
    id: 'mentemanif',
    n: 'Usar',
    dica: 'Ação bônus: a mente do grimório surge ao seu lado, paira e atravessa criaturas',
    quando: comHabilidade('Mente Manifesta'),
    recurso: 'Mente Manifesta: invocar'
  },
  {
    id: 'tirocurvado',
    n: 'Tiro Curvado',
    dica: 'Ação bônus, depois de errar com uma flecha mágica: novo ataque no alvo marcado',
    quando: comHabilidade('Tiro Curvado')
  },
  {
    id: 'golperapido',
    n: 'Golpe Rápido',
    dica: '1×/turno, abrindo mão da vantagem: outro ataque no mesmo alvo, na mesma ação',
    quando: comHabilidade('Golpe Rápido')
  },
  {
    id: 'defvigilante',
    n: 'Defensor Vigilante',
    dica: 'No turno de outra criatura: ataque de oportunidade sem gastar a sua reação',
    quando: comHabilidade('Defensor Vigilante')
  },
  {
    id: 'defsobre',
    n: 'Defesa Sobrenatural',
    dica: 'Salvaguarda forçada pela sua presa, ou para escapar do agarrão dela: soma 1d6',
    quando: comHabilidade('Defesa Sobrenatural')
  },
  {
    id: 'contraexter',
    n: 'Contra-ataque',
    dica: 'Reação quando a sua presa força você a uma salvaguarda: ataque antes de rolar; se acertar, você passa',
    quando: comHabilidade('Contra-ataque do Exterminador')
  },
  {
    id: 'esporosesp',
    n: 'Esporos Espalhados',
    dica: 'Ação bônus, na Simbiose: cubo de 3 m por 1 minuto',
    quando: ficha => !!(ficha.dmgX || {}).simbiose && temHabilidade(ficha, 'Esporos Espalhados')
  },
  {
    id: 'movinsp',
    n: 'Movimento Inspirador',
    dica: 'Reação e uma Inspiração, quando um inimigo termina o turno a até 1,5 m',
    quando: comHabilidade('Movimento Inspirador'),
    recurso: 'insp'
  },
  {
    id: 'almaving',
    n: 'Alma da Vingança',
    dica: 'Reação, depois que o alvo do seu Voto ataca: um ataque corpo a corpo contra ele',
    quando: comHabilidade('Alma da Vingança')
  },
  {
    id: 'oportuno',
    n: 'Oportunista',
    dica: 'Reação quando alguém a até 1,5 m é acertado por outra criatura: um ataque corpo a corpo contra ele',
    quando: comHabilidade('Oportunista')
  },
  {
    id: 'ladraomag',
    n: 'Ladrão de Magias',
    dica: 'Reação: marque quem conjurou em você; ele faz INT ou a magia não afeta você',
    quando: comHabilidade('Ladrão de Magias')
  },
  { id: 'realilus', n: 'Realidade Ilusória', dica: 'Ação bônus: um objeto da sua ilusão fica real por 1 minuto', quando: comHabilidade('Realidade Ilusória') },
  { id: 'mestretrans', n: 'Mestre Transmutador', dica: 'Ação: gasta a pedra num efeito', quando: comHabilidade('Mestre Transmutador') },
  {
    id: 'arrogancia',
    n: 'Conto da Arrogância',
    dica: 'Reação e uma Inspiração: marque quem causou o crítico',
    quando: comHabilidade('Conto da Arrogância'),
    recurso: 'insp'
  },
  {
    id: 'explosang',
    n: 'Explosão Sanguínea',
    dica: 'Antes de rolar o dano de uma magia: sofre necrótico igual ao círculo e rola de novo os dados mais baixos',
    quando: comHabilidade('Explosão Sanguínea')
  },
  {
    id: 'reviravolta',
    n: 'Reviravolta do Destino',
    dica: 'Antes do seu primeiro turno: troca de iniciativa com o marcado',
    quando: comHabilidade('Reviravolta do Destino')
  },
  {
    id: 'redirmentor',
    n: 'Redirecionar',
    dica: 'Reação: o ataque contra você passa para quem lhe dá cobertura a 1,5 m',
    quando: comHabilidade('Redirecionar')
  },
  {
    id: 'circabsor',
    n: 'Círculo de Absorção',
    dica: 'Área de 7,5 m ao seu redor: 4d8 necrótico por turno, CON para metade',
    quando: comHabilidade('Círculo de Absorção Espiritual')
  }
);

/* exported presoNaConquista, alcanceDoGolpe, criticoContra, minimoDoTranse, furiaAlemDaMorte */
