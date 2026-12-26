/* ---- exemplos da Oficina: na lista vazia de cada tipo, um modelo pronto que abre no editor já preenchido. A pessoa vê como cada campo
   é usado e muda o que quiser; nada é salvo antes do "Salvar". Só no D&D (as tabelas servem a todos os sistemas). ---- */
const EXEMPLOS_DA_OFICINA = {
  sub: {
    nome: 'Guardião da Fornalha',
    resumo: 'Guerreiro · calor na lâmina e resistência ao fogo',
    dados: {
      classe: 'guerreiro',
      feats: [
        { nv: 3, n: 'Lâmina em Brasa', t: 'Como ação bônus, a sua arma causa +1d6 de fogo até o fim do turno.' },
        { nv: 7, n: 'Pele de Ferro Quente', t: 'Você tem resistência a dano de fogo.' }
      ],
      rs: [{ n: 'Lâmina em Brasa', max: 'pb', rest: 'longo', roll: '1d6', nv: 3 }]
    }
  },
  tal: {
    nome: 'Mãos de Ferreiro',
    resumo: '+1 em Força ou Constituição · 1 PV por nível',
    dados: { a: ['for', 'con'], pvn: 1, r: 'Anos de bigorna deixaram você mais resistente.' }
  },
  mag: {
    nome: 'Sopro da Forja',
    resumo: '1º círculo · 3d6 de fogo · salvaguarda de Destreza',
    dados: {
      nv: 1,
      esc: 'Evocação',
      cl: ['mago', 'feiticeiro'],
      al: 'Pessoal (cone de 4,5 m)',
      alT: 'pessoal',
      arF: 'cone',
      arM: '4,5',
      kind: 'DES',
      dado: '3d6',
      tipo2: 'fogo',
      up: '1d6',
      r: 'Brasas saem das suas mãos num cone. Quem falha na salvaguarda sofre o dano; quem passa sofre metade.'
    }
  },
  arma: {
    nome: 'Martelo da Aurora',
    resumo: '1d8 concussão · +1 no ataque e no dano',
    dados: { dado: '1d8', tipo2: 'concussão', bonus: 1, bdano: 1, kg: 1.5, r: 'A cabeça do martelo brilha ao nascer do sol.' }
  },
  armd: { nome: 'Couraça de Escória', resumo: 'Armadura média · CA 14', dados: { cat: 'm', ca: 14, kg: 9, r: 'Placas escuras, ainda mornas ao toque.' } },
  item: {
    nome: 'Anel da Centelha',
    resumo: 'Sintonização · +1 CA e +1 nas salvaguardas',
    dados: { sint: true, ca: 1, sv: 1, r: 'Uma faísca presa no metal se acende quando há perigo.' }
  },
  bg: {
    nome: 'Aprendiz da Forja',
    resumo: 'Atletismo e História · 15 po',
    dados: { a: ['for', 'con', 'int'], sk: ['atle', 'hist'], it: 'Avental de couro\nMartelo pequeno', po: 15, r: 'Você cresceu entre foles e bigornas.' }
  },
  tab: {
    nome: 'Encontros na estrada',
    resumo: '5 resultados, com pesos diferentes',
    dados: {
      linhas:
        'Um mercador com a roda quebrada\n2x Lobos famintos\nUma ponte vigiada\nChuva forte: a viagem atrasa um dia\nUm viajante que conhece o próximo vilarejo'
    }
  }
};
const exemploDaOficina = tipo => (modoDoSite() === 'dnd' || TIPOS_DE_TODOS_OS_MUNDOS.includes(tipo) ? EXEMPLOS_DA_OFICINA[tipo] : null);
function exemploDaOficinaHTML(tipo) {
  const exemplo = exemploDaOficina(tipo);
  if (!exemplo) return '';
  return (
    `<aside class="ofExemplo"><small>Exemplo pronto</small><h3>${esc(exemplo.nome)}</h3><p>${esc(exemplo.resumo)}</p>` +
    `<button class="btn" data-a="ofexemplo" data-v="${tipo}">Abrir e adaptar</button></aside>`
  );
}
