/* ================= LIVROS OFICIAIS NOVOS: O QUE AINDA ERA SÓ TEXTO =================
   Heróis de Faerûn, Arcana Unleashed, Ravenloft: Os Horrores Interiores, Eberron: Forja do Artífice e D&D Beyond Drops. Contas e botões aqui;
   o que cada botão faz está em mod/ficha/248, pelo mesmo id. O que já funcionava está em 215.
   Na ficha: menteLivre (atributo, Domínio do Conhecimento), pedra24 (lista de benefícios, Transmutador) e modsRean (lista, Reanimador). */

/* ---- contas ---- */
/* salvaguarda que a subclasse deixa proficiente (salvaguardasNaConta, 10-nucleo/055) */
function salvaguardasDosOficiais(ficha, proficientes) {
  if (oficial('clerigo', 'fr24_conhecimento24', 6)(ficha)) {
    const jaTinha = !!(ficha.saves || {}).int;
    if (!jaTinha) proficientes.int = 1;
    else if (ficha.menteLivre) proficientes[ficha.menteLivre] = 1;
  }
  if (pedra24De(ficha).length) proficientes.con = 1;
}
/* Pedra do Transmutador (2024): proficiência em CON e um benefício; dois com a Pedra Potente (10º) */
const temPedra24 = oficial('mago', 'au24_transmutador24', 3);
const pedra24De = ficha => (temPedra24(ficha) ? ficha.pedra24 || [] : []);
const TIPOS_DA_PEDRA24 = ['ácido', 'elétrico', 'fogo', 'frio', 'trovejante', 'veneno'];
const fontesDaPedra24 = ficha => (pedra24De(ficha).includes('desl') ? [['Pedra do Transmutador', { desl: 3 }]] : []);
/* o vestígio do bruxo a até 9 m: as mesmas resistências que ele (6º) */
const DANO_DO_VESTIGIO = { celestial: 'radiante', corruptor: 'fogo', mortovivo: 'necrótico' };
function vestigioPerto(ficha) {
  if (!SESSAO || typeof MAPA === 'undefined') return false;
  const tokens = [...MAPA.toks.values()];
  const vestigio = tokens.find(
    token => (token.dados || {}).vestDe && +token.dados.hp > 0 && (dono => dono && fichaDoToken(dono) === ficha.id)(MAPA.toks.get(token.dados.vestDe))
  );
  return !!vestigio && metrosEntre(MAPA.toks.get(vestigio.dados.vestDe), vestigio) <= 9.1;
}
const fichaDoToken = token => ((token.membro && (membrosDaMesa.find(membro => membro.user_id === token.membro) || {})) || {}).ficha_id;
function defesasDosNovosOficiais(ficha) {
  const defesas = pedra24De(ficha)
    .filter(beneficio => TIPOS_DA_PEDRA24.includes(beneficio))
    .map(tipo => ({ k: 'livro.pedra24' + tipo, n: 'Pedra do Transmutador', tp: 'res', t: [tipo] }));
  if (oficial('bruxo', 'au24_vestigio', 6)(ficha) && vestigioPerto(ficha))
    defesas.push({ k: 'livro.vestigio', n: 'Poder do Vestígio', tp: 'res', t: [DANO_DO_VESTIGIO[ficha.vestigio || 'celestial']] });
  return defesas;
}
/* Lembranças dos Falecidos (Fantasma de 2024): 2 amuletos, 3 no 13º, 4 no 17º. O de 2014 guarda até a proficiência */
const ehFantasma24 = oficial('ladino', 'rv24_fantasma24', 9);
function maximoDeAmuletos(ficha, proficiencia) {
  if (!ehFantasma24(ficha)) return proficiencia;
  const nivel = nivelNaClasse(ficha, 'ladino');
  return nivel >= 17 ? 4 : nivel >= 13 ? 3 : 2;
}
/* Encarnação do Terror (Herdeiro dos Três 17º): no Ataque Furtivo, 1 e 2 valem 3 ("m3" em leExpressao, 10-nucleo/090) */
const comPisoNoFurtivo = (ficha, expressao) => (oficial('ladino', 'fr24_tres', 17)(ficha) ? expressao.replace(/(d6)(?!m)/, '$1m3') : expressao);
/* Reanimador: 1 modificação no 5º, 2 no 9º, 3 no 15º */
const MODIFICACOES_DO_REANIMADO = {
  conduite: ['Conduíte Arcano', 5],
  ferocidade: ['Ferocidade', 5],
  inchado: ['Inchado', 9],
  esqueletico: ['Esquelético', 9],
  umido: ['Úmido', 9]
};
function modificacoesDoReanimado(ficha) {
  const nivel = nivelNaClasse(ficha, 'artifice');
  const quantas = nivel >= 15 ? 3 : nivel >= 9 ? 2 : nivel >= 5 ? 1 : 0;
  return quantas ? (ficha.modsRean || []).slice(-quantas) : [];
}

/* ---- botões ---- */
ACOES_DOS_LIVROS.push(
  {
    id: 'luarbencao',
    n: 'Usar',
    dica: 'Junto do Raio Lunar: você brilha, com concentração, por 1 minuto',
    quando: oficial('bardo', 'fr24_lua', 6),
    recurso: 'Raio Lunar com Bênção'
  },
  {
    id: 'luarcura',
    n: 'Bênção do Luar: curar',
    dica: 'Quando alguém falha contra o seu Raio Lunar: outra criatura a até 18 m recupera 2d4 PV',
    quando: oficial('bardo', 'fr24_lua', 6)
  },
  {
    id: 'mentelivre',
    n: 'Mente Livre',
    dica: 'Você já era proficiente em INT: escolha outra salvaguarda',
    quando: ficha => oficial('clerigo', 'fr24_conhecimento24', 6)(ficha) && !!(ficha.saves || {}).int
  },
  {
    id: 'absorvemagia',
    n: 'Absorver Magias',
    dica: 'O alvo falhou contra a sua Contramágica: recupera 1d4 pontos de feitiçaria',
    quando: oficial('feiticeiro', 'fr24_fogomagico', 6)
  },
  {
    id: 'recupvest',
    n: 'Usar',
    dica: 'Reação e um espaço de pacto, quando o vestígio cairia a 0 PV: volta com o máximo, ao seu lado',
    quando: oficial('bruxo', 'au24_vestigio', 10),
    recurso: 'Recuperação do Vestígio'
  },
  {
    id: 'semelhavida',
    n: 'Usar',
    dica: 'Ação, 1 hora: o vestígio vira um espírito de Invocar, de círculo igual a metade do seu nível',
    quando: oficial('bruxo', 'au24_vestigio', 14),
    recurso: 'Semelhança de Vida'
  },
  {
    id: 'recdissipa',
    n: 'Usar',
    dica: 'Depois de curar com uma magia que gastou espaço: Dissipar Magia de graça em quem estiver marcado',
    quando: oficial('clerigo', 'au24_arcano24', 6),
    recurso: 'Recuperação Dissipadora'
  },
  {
    id: 'tirocurvo',
    n: 'Tiro Curvo',
    dica: 'Ação bônus, depois de errar com munição: novo ataque contra outra criatura a até 18 m da primeira',
    quando: oficial('guerreiro', 'au24_arqueiro24', 7)
  },
  {
    id: 'municaomag',
    n: 'Usar',
    dica: 'Ação: crava a munição numa superfície. Escurecer, Destrancar ou Vinha. Sem usos, gasta um Retomar o Fôlego',
    quando: oficial('guerreiro', 'au24_arqueiro24', 7),
    recurso: 'Munição Mágica',
    reserva: { id: 'folego', n: 1 }
  },
  {
    id: 'telindomavel',
    n: 'Teleporte Indomável',
    dica: 'Depois de passar numa salvaguarda com Indomável: teletransporta-se até 18 m',
    quando: oficial('guerreiro', 'au24_arqueiro24', 15)
  },
  {
    id: 'tiromagistral',
    n: 'Tiro Magistral',
    dica: 'Reação, quando alguém erra um ataque contra você: anda metade sem provocar ataques e atira',
    quando: oficial('guerreiro', 'au24_arqueiro24', 18)
  },
  {
    id: 'dividinvoca',
    n: 'Dividir em dois',
    dica: 'Logo depois de invocar um espírito com espaço: são dois, cada um com metade dos PV',
    quando: oficial('mago', 'au24_conjurador24', 14),
    recurso: 'Invocações Divididas'
  },
  {
    id: 'apagamemoria24',
    n: 'Alterar Memórias',
    dica: 'Ação, antes de o encanto acabar: quem você enfeitiçou faz INT ou esquece até 1 + INT horas',
    quando: oficial('mago', 'au24_encantador24', 14)
  },
  {
    id: 'pedra24',
    n: 'Pedra do Transmutador',
    dica: 'No descanso longo, ou ao conjurar transmutação com espaço: escolhe ou troca um benefício',
    rotulo: ficha => 'Pedra: ' + (pedra24De(ficha).length ? pedra24De(ficha).map(nomeDaPedra24).join(' e ') : 'escolher'),
    quando: temPedra24
  },
  {
    id: 'tocamorte24',
    n: 'Tocado pela Morte',
    dica: '1×/turno: a sua próxima magia de dano deste turno causa necrótico; na Forma do Pavor, com um dado a mais',
    quando: oficial('bruxo', 'rv24_mortovivo24', 6)
  },
  {
    id: 'mauagouro',
    n: 'Feras de Mau Agouro',
    dica: 'Ação bônus e 3 pontos: Invocar Fera sem espaço. Inimigos a 1,5 m dela têm desvantagem contra as suas magias',
    quando: oficial('feiticeiro', 'rv24_sombras24', 6)
  },
  {
    id: 'guardaamuleto24',
    n: 'Guardar amuleto',
    dica: 'Reação, quando alguém que você vê morre a até 9 m',
    rotulo: ficha => 'Guardar amuleto (' + (+ficha.amuletos || 0) + ' de ' + maximoDeAmuletos(ficha) + ')',
    quando: ehFantasma24
  },
  {
    id: 'quebraamuleto24',
    n: 'Quebrar amuleto',
    dica: 'Para usar os Lamentos sem gastar uso; ou, com uma ação, conjurar Augúrio',
    quando: ficha => ehFantasma24(ficha) && temAmuleto(ficha)
  },
  {
    id: 'raizesestr',
    n: 'Raízes Estranguladoras',
    dica: 'Na Ira Selvagem, ao acertar com arma: Drenar ou Lentidão, além da maestria da arma',
    quando: oficial('patrulheiro', 'rv24_oco', 11)
  },
  {
    id: 'modrean',
    n: 'Modificar o companheiro',
    dica: 'Vale na próxima vez que criar o companheiro. Escolher de novo tira; passar do limite tira a mais antiga',
    rotulo: ficha =>
      'Modificações: ' +
      (modificacoesDoReanimado(ficha)
        .map(id => MODIFICACOES_DO_REANIMADO[id][0])
        .join(', ') || 'escolher'),
    quando: oficial('artifice', 'rv24_reanimador', 5)
  },
  {
    id: 'conduitearc',
    n: 'Conduíte Arcano',
    dica: '1×/turno: + INT no dano da sua magia de evocação ou necromancia, com o companheiro a até 36 m',
    quando: ficha => oficial('artifice', 'rv24_reanimador', 5)(ficha) && modificacoesDoReanimado(ficha).includes('conduite')
  },
  {
    id: 'transfvida',
    n: 'Transferência de Vida',
    dica: 'Reação, quando você ou o companheiro sofre dano: recupera os PV atuais dele, que morre e explode',
    quando: oficial('artifice', 'rv24_reanimador', 15)
  },
  {
    id: 'movengenhoso',
    n: 'Movimento Engenhoso',
    dica: 'Junto do Lampejo de Genialidade: você ou o aliado marcado a até 9 m se teletransporta até 9 m',
    quando: oficial('artifice', 'ef24_cartografo', 9)
  },
  {
    id: 'portoseguro',
    n: 'Porto Seguro',
    dica: 'Um portador do mapa cairia a 0 PV: o mapa some e ele fica com o dobro do seu nível em PV, ao seu lado',
    quando: oficial('artifice', 'ef24_cartografo', 15)
  },
  {
    id: 'chamaenxame24',
    n: 'Enxame daninho',
    dica: 'Ação e um uso de Forma Selvagem: Encontrar Familiar como enxame de morcegos, piranhas ou ratos',
    quando: oficial('druida', 'dd24_enxame', 3),
    recurso: 'forma'
  },
  {
    id: 'mordeenxame',
    n: 'Enxame: morder',
    dica: 'Quando ele termina o turno no espaço de outra criatura: 1d10 no alvo marcado',
    quando: oficial('druida', 'dd24_enxame', 3)
  }
);
const nomeDaPedra24 = beneficio => ({ escuro: 'visão no escuro', desl: '+3 m', forca: 'força', sismico: 'sentido sísmico' })[beneficio] || beneficio;

/* exported salvaguardasDosOficiais, fontesDaPedra24, defesasDosNovosOficiais, comPisoNoFurtivo, maximoDeAmuletos */
