/* ================= NOVOS ARQUÉTIPOS: MONGE =================
   Contas e botões das seis tradições, conferidas no livro. O que cada botão faz está em mod/ficha/239, pelo mesmo id. */
const doMonge = (chave, nivel) => doNovoArquetipo('monge', chave, nivel);
const nivelDeMonge = ficha => nivelNaClasse(ficha, 'monge');

['2014', '2024'].forEach(edicao => {
  const prefixo = edicao === '2014' ? 'na14_' : 'na_';
  TREINO[edicao].sub.monge = {
    ...(TREINO[edicao].sub.monge || {}),
    [prefixo + 'aco']: ['', 'l,m'],
    [prefixo + 'ninjutsu']: ['Espada longa,Cimitarra,Zarabatana,Glaive', '']
  };
});

/* ---- Monge de Ferro (3º): a armadura leve ou média soma DES ou SAB, e o monge continua monge (caNaConta e deslocamento, 10-nucleo/055) ---- */
const mongeDeFerro = ficha => doMonge('aco', 3)(ficha);
/* Golpe de Brutalidade Absoluta: crítico com 18 a 20 nesse golpe (criticoNaConta, 10-nucleo/055) */
const criticoDoPunhoDeFerro = ficha => +(efeitoNoTokenDaFicha(ficha, 'Punho de Ferro') || {}).critMeu || 20;

/* ---- Mestre Bêbado: ficha.bebado vale enquanto houver pontos ---- */
const estaBebado = ficha => !!ficha.bebado && doMonge('bebado', 3)(ficha);

/* ---- Tatuado: ficha.tatuagens guarda as despertas, da mais antiga para a mais nova ---- */
const TATUAGENS = {
  carvalho: 'Carvalho',
  dragao: 'Dragão',
  fenix: 'Fênix',
  garca: 'Garça',
  macaco: 'Macaco',
  serpente: 'Serpente',
  tigre: 'Tigre'
};
const tatuagensDespertas = ficha => (doMonge('tatuado', 3)(ficha) ? ficha.tatuagens || [] : []);

/* ---- Sadhaka: ficha.mantras (um; dois no 11º) e ficha.akasha, o que o dado somou ---- */
const MANTRAS_DO_SADHAKA = {
  testes: ['+1d4 nos testes', 3],
  dano: ['+1d4 no dano', 4],
  salva: ['+1d4 nas salvaguardas', 5],
  ataque: ['+1d4 nos ataques', 5],
  fisico: ['Resistência física não mágica', 6],
  magia: ['Resistência a dano de magias', 6]
};
const mantrasAtivos = ficha => (doMonge('sadhaka', 3)(ficha) && !ficha.escudo && (!ficha.armadura || ficha.armadura === 'nenhuma') ? ficha.mantras || [] : []);
/* o máximo do poço muda com os mantras e com o Akasha (recursosDaFicha, 40-ficha/060). O custo fica mesmo de armadura */
function pocoDoSadhaka(ficha, recursos) {
  if (!doMonge('sadhaka', 3)(ficha)) return recursos;
  const custo = (ficha.mantras || []).reduce((soma, mantra) => soma + (MANTRAS_DO_SADHAKA[mantra] || [0, 0])[1], 0);
  const soma = (doMonge('sadhaka', 6)(ficha) ? +ficha.akasha || 0 : 0) - custo;
  return recursos.map(recurso => (soma && (recurso.id === 'ki' || recurso.id === 'foco') ? { ...recurso, max: Math.max(0, recurso.max + soma) } : recurso));
}
/* Concentração Inabalável (11º): cada dado de vida cura mais (act.hd, mod/ficha/900) */
const curaDoSadhaka = ficha => (doMonge('sadhaka', 11)(ficha) ? Math.floor(nivelDeMonge(ficha) / 2) : 0);

/* fontesFx (10-nucleo/050) */
function fontesDosMonges(ficha) {
  const fontes = [];
  if (estaBebado(ficha)) fontes.push(['Estilo do Mestre Bêbado', { skv: { acro: 1 } }]);
  if (doMonge('ninjutsu', 11)(ficha)) fontes.push(['Mestre do Ocultismo', { skv: { furt: 1 } }]);
  return fontes;
}
/* defesas dos mantras (defesasDosLivros, 40-ficha/208): nm = só dano não mágico, sp = só dano de magias */
function defesasDosMonges(ficha) {
  const ativos = mantrasAtivos(ficha);
  const mantra = (chave, defesa) => (ativos.includes(chave) ? [{ k: 'livro.mantra.' + chave, n: 'Mantra de Poder', tp: 'res', ...defesa }] : []);
  return [...mantra('fisico', { t: DANOS_FISICOS, nm: 1 }), ...mantra('magia', { t: TIPOS_DE_DANO, sp: 1 })];
}

FONTES_DE_DANO_EXTRA.push(({ ficha }, add) => {
  const punho = efeitoNoTokenDaFicha(ficha, 'Punho de Ferro');
  if (punho) add({ id: 'punhoferro', n: 'Punho de Ferro', e: punho.dadosMg, w: W => W.corpo, sempre: true, q: 'só neste ataque' });
  if (doMonge('ninjutsu', 3)(ficha))
    add({
      id: 'golpesubito',
      n: 'Golpe Súbito',
      e: Math.max(1, Math.floor(nivelDeMonge(ficha) / 3)) + 'd8',
      q: '1×/turno, arma de monge contra quem não vê você ou está surpreso'
    });
  const ativos = mantrasAtivos(ficha);
  const semPesada = W => !W.pes;
  if (ativos.includes('dano')) add({ id: 'mantrasadhaka', n: 'Mantra de Poder', e: '1d4', w: semPesada, sempre: true, q: 'armas de monge e desarmado' });
});
OPORTUNIDADES_DE_DANO.golpesubito = { t: 1 };

ACOES_DOS_LIVROS.push(
  {
    id: 'punhoferro',
    n: 'Punho de Ferro',
    dica: 'Ação bônus, 1 ponto: a ação Atacar vira um golpe só, com três dados a mais (quatro no 5º); com 3 pontos, vantagem e crítico 18–20',
    quando: doMonge('aco', 3),
    recurso: pontosDoMonge
  },
  {
    id: 'defblindada',
    n: 'Defesa Blindada',
    dica: 'Ação bônus, 1 ponto: resistência a dano físico até o seu próximo turno',
    quando: doMonge('aco', 3),
    recurso: pontosDoMonge
  },
  {
    id: 'posmontanha',
    n: 'Posição da Montanha',
    dica: 'Ação bônus, 1 ponto: vantagem em testes e salvaguardas de FOR até o seu próximo turno',
    quando: doMonge('aco', 3),
    recurso: pontosDoMonge
  },
  {
    id: 'desarmeferoz',
    n: 'Desarme Feroz',
    dica: 'No lugar de um ataque, 2 pontos: golpe sem dano; FOR ou DES, ou perde a arma',
    quando: doMonge('aco', 11),
    recurso: pontosDoMonge
  },
  {
    id: 'contraaco',
    n: 'Contra-Ataque Devastador',
    dica: 'Reação, 3 pontos, em quem acertou você corpo a corpo: −5 no ataque, e o acerto é crítico',
    quando: doMonge('aco', 17),
    recurso: pontosDoMonge
  },
  {
    id: 'bebeforte',
    n: 'Mestre Bêbado',
    dica: 'Ação (bônus no 17º): bebe e fica bêbado enquanto tiver pontos. De novo: passa',
    rotulo: ficha => 'Bêbado: ' + (estaBebado(ficha) ? 'sim' : 'não'),
    quando: doMonge('bebado', 3)
  },
  {
    id: 'contrarasteira',
    n: 'Contra-Rasteira',
    dica: 'Reação, 1 ponto: quem tentou derrubar você e falhou leva um golpe e pode cair',
    quando: ficha => estaBebado(ficha),
    recurso: pontosDoMonge
  },
  {
    id: 'escorreagua',
    n: 'Escorrer feito Água',
    dica: 'Ação bônus, 1 ponto: Acrobacia para sair do agarrão, e um golpe se conseguir',
    quando: ficha => estaBebado(ficha),
    recurso: pontosDoMonge
  },
  {
    id: 'arremessaatord',
    n: 'Arremesso Atordoante',
    dica: 'Ação bônus, 1 ponto: arma de concussão a até 6 m; no acerto, CON ou atordoado',
    quando: ficha => estaBebado(ficha),
    recurso: pontosDoMonge
  },
  {
    id: 'recuperaebria',
    n: 'Beber',
    dica: 'Ação: CON CD 15; se passar, recupera SAB em pontos',
    quando: doMonge('bebado', 6),
    recurso: 'Recuperação Ébria'
  },
  {
    id: 'halitofogo',
    n: 'Hálito Flamejante',
    dica: 'Ação, 5 pontos: cone de 9 m, DES, 12d6 de fogo ou metade',
    quando: doMonge('bebado', 11),
    recurso: pontosDoMonge
  },
  {
    id: 'duastecnicas',
    n: 'Segunda técnica',
    dica: 'Bêbado, depois de usar uma técnica com a ação bônus: libera outra, diferente, na mesma ação bônus',
    quando: ficha => estaBebado(ficha) && doMonge('bebado', 17)(ficha)
  },
  {
    id: 'despertatat',
    n: 'Despertar',
    dica: '1 hora de meditação: escolha a tatuagem; além do limite, a mais antiga adormece',
    quando: doMonge('tatuado', 3),
    recurso: 'Tatuagem Mística'
  },
  {
    id: 'usatatuagem',
    n: 'Usar tatuagem',
    dica: 'No seu turno, sem ação, 1 ponto: o poder de uma tatuagem desperta',
    rotulo: ficha =>
      'Tatuagens: ' +
      (tatuagensDespertas(ficha)
        .map(chave => TATUAGENS[chave])
        .join(', ') || 'nenhuma desperta'),
    quando: doMonge('tatuado', 3),
    recurso: pontosDoMonge
  },
  {
    id: 'desencarna',
    n: 'Desencarnar',
    dica: 'Ação e 5 pontos: a tatuagem explode; inimigos a até 9 m fazem DES ou 10d8 de energia e empurrão de 3 m',
    quando: doMonge('tatuado', 17),
    recurso: 'Desencarnar Tatuagem'
  },
  {
    id: 'escaladaveloz',
    n: 'Escalada Veloz',
    dica: 'Ação, 1 ponto: escalada igual ao seu deslocamento até o fim do turno',
    quando: doMonge('ninjutsu', 6),
    recurso: pontosDoMonge
  },
  {
    id: 'bombaninja',
    n: 'Bomba de Fumaça',
    dica: 'Ação bônus, 2 pontos: invisível até o fim do turno; com 4 pontos, no 11º, até o fim do próximo',
    quando: doMonge('ninjutsu', 6),
    recurso: pontosDoMonge
  },
  {
    id: 'percepsobre',
    n: 'Percepção Sobrenatural',
    dica: 'Ação bônus, 3 pontos: percepção às cegas de 3 m por 1 minuto',
    quando: doMonge('ninjutsu', 6),
    recurso: pontosDoMonge
  },
  {
    id: 'passofantasma',
    n: 'Virar fantasma',
    dica: 'Ação e 5 pontos, 1 minuto: incorpóreo, difícil de ver e resistente',
    quando: doMonge('ninjutsu', 17),
    recurso: 'Passo Fantasma'
  },
  {
    id: 'energiainterior',
    n: 'Elevar a magia',
    dica: 'Ação bônus: a cada 2 pontos, a próxima magia deste turno vale um círculo a mais, até o 4º',
    quando: doMonge('punho', 3),
    recurso: 'Energia Divina Interior'
  },
  {
    id: 'punhochamas',
    n: 'Punho de Chamas Divinas',
    dica: 'Ao acertar desarmado, 1 ponto: Chama Sagrada no alvo, com desvantagem na salvaguarda',
    quando: doMonge('punho', 6),
    recurso: pontosDoMonge
  },
  {
    id: 'rajadachamas',
    n: 'Rajada de Chamas Divinas',
    dica: 'Depois da Rajada de Golpes, 2 pontos: Chama Sagrada por golpe que acertou',
    quando: doMonge('punho', 11),
    recurso: pontosDoMonge
  },
  {
    id: 'armadurainterior',
    n: 'Erguer',
    dica: 'Ação, 3 pontos e um espaço, 1 minuto: + círculo na CA e resistência física não mágica',
    quando: doMonge('punho', 17),
    recurso: 'Armadura Interior'
  },
  {
    id: 'mantrapoder',
    n: 'Mantra de Poder',
    dica: 'Ao terminar um descanso: escolha o benefício; o custo sai do seu máximo de pontos. Escolher de novo desliga',
    rotulo: ficha => 'Mantra: ' + ((ficha.mantras || []).map(chave => MANTRAS_DO_SADHAKA[chave][0]).join(' · ') || 'escolher'),
    quando: doMonge('sadhaka', 3)
  },
  {
    id: 'akashainterior',
    n: 'Akasha Interior',
    dica: 'Depois do descanso longo: rola o dado e soma ao máximo de pontos até o próximo',
    rotulo: ficha => 'Akasha Interior' + (+ficha.akasha ? ': +' + ficha.akasha : ''),
    quando: doMonge('sadhaka', 6)
  },
  {
    id: 'nirvana',
    n: 'Alcançar o Nirvana',
    dica: 'Presciência (8 pontos) ou Vazio Mental (6) em você, por 1 hora',
    quando: doMonge('sadhaka', 17),
    recurso: pontosDoMonge
  }
);

/* exported mongeDeFerro, criticoDoPunhoDeFerro, pocoDoSadhaka, curaDoSadhaka, fontesDosMonges, defesasDosMonges */
