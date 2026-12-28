/* ================= MAGIAS ================= */
const classeQueConjura = (f, c) => (c.casters[0] || {}).c || '';
function limiteMagia(ficha, contas, conjurador) {
  if (conjurador.third) return null;
  const nivel = conjurador.lv,
    md = contas.m[conjurador.a];
  if (window.LIVROS3.KNOWN[conjurador.c]) return { lab: 'Conhecidas', n: window.LIVROS3.KNOWN[conjurador.c][nivel - 1] };
  if (conjurador.c === 'artifice' && window.ARTIF.novo(ficha)) return { lab: 'Preparadas', n: window.ARTIF.PREPARADAS24[Math.min(20, nivel) - 1] };
  if (conjurador.c === 'artifice') return { lab: 'Preparadas', n: Math.max(1, md + Math.floor(nivel / 2)) };
  if (conjurador.c === 'cacador') return nivel >= 3 ? { lab: 'Conhecidas', n: [2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 11][nivel - 3] } : null;
  if (ficha.sis === '2014') {
    if (PHB_2014.KNOWN[conjurador.c]) return { lab: 'Conhecidas', n: PHB_2014.KNOWN[conjurador.c][nivel - 1] };
    if (['clerigo', 'druida', 'mago'].includes(conjurador.c)) return { lab: 'Preparadas', n: Math.max(1, md + nivel) };
    if (conjurador.c === 'paladino') return { lab: 'Preparadas', n: Math.max(1, md + Math.floor(nivel / 2)) };
    return null;
  }
  return MAGIAS_PREPARADAS[conjurador.c] ? { lab: 'Preparadas', n: MAGIAS_PREPARADAS[conjurador.c][nivel - 1] } : null;
}
function contaDaMagia(ficha, contas, magia) {
  {
    const sw = ehSw(ficha) ? swAtributos(ficha, contas, magia) : null;
    if (sw) return sw;
  } /* SW5e: atributo pela escola do poder (95-sw5e) */
  const x = contas.casters.find(k => k.c === (magia.cls || classeQueConjura(ficha, contas)));
  const ab = magia.ab || (x && x.a) || 'int',
    md = contas.m[ab];
  const q = magia.tag && magia.tag !== 'sempre' ? {} : contas.it.cl[magia.cls || classeQueConjura(ficha, contas)] || {},
    ina = ficha.inataOn && ficha.sis !== '2014' && (magia.cls || classeQueConjura(ficha, contas)) === 'feiticeiro' ? 1 : 0;
  const cdDosItens = contas.it.cd + (+q.cd || 0),
    ataqueDosItens = contas.it.atkMag + (+q.atkMag || 0);
  return {
    ab,
    md,
    dc: (magia.def && +magia.def.cd) || 8 + contas.pb + md + cdDosItens + ina + bonusDoTruque(ficha, magia, cdDosItens), // 249
    atk: (magia.def && +magia.def.atk) || contas.pb + md + ataqueDosItens + bonusDoTruque(ficha, magia, ataqueDosItens),
    adv: !!ina
  };
}
const degrauDoTruque = l => (l >= 17 ? 4 : l >= 11 ? 3 : l >= 5 ? 2 : 1);
const multiplicaDados = (e, k) => e.replace(/(\d*)d(\d+)/g, (_, n, d) => +(n || 1) * k + 'd' + d);
function danoDaMagia(magia, magiaDoLivro, contas, conta, nivel) {
  let expressao = (magiaDoLivro && magiaDoLivro.dado) || magia.dano || '';
  if (!expressao) return '';
  expressao = expressao.replace(/\+?mod/g, conta.md ? comSinal(conta.md) : '');
  const nv = +magia.nv;
  if (nv === 0 && magiaDoLivro && !magiaDoLivro.raios) expressao = multiplicaDados(expressao, degrauDoTruque(contas.lvl));
  if (nv === 0 && magiaDoLivro && contas.agonL && contas.agonL.includes(magiaDoLivro.n) && contas.agon != null)
    expressao += (magiaDoLivro.raios ? '' : '') + comSinal(contas.agon);
  if (nv > 0 && magiaDoLivro && magiaDoLivro.up && nivel > nv)
    expressao +=
      '+' +
      Array(nivel - nv)
        .fill(magiaDoLivro.up)
        .join('+');
  return expressao;
}
const MAGIA_EM_INGLES = {
  'Servo Homúnculo': 'Homunculus Servant',
  'Caldeirão Borbulhante': "Tasha's Bubbling Cauldron",
  'Portal Arcano': 'Arcane Gate',
  Telepatia: 'Telepathy',
  'Palavra de Poder: Fortalecer': 'Power Word Fortify',
  'Laço Animal': 'Beast Bond',
  'Ossos da Terra': 'Bones of the Earth',
  Cochilo: 'Catnap',
  Cerimônia: 'Ceremony',
  'Controlar Ventos': 'Control Winds',
  'Criar Homúnculo': 'Create Homunculus',
  'Coroa de Estrelas': 'Crown of Stars',
  'Dança Macabra': 'Danse Macabre',
  Alvorada: 'Dawn',
  'Bosque Druídico': 'Druid Grove',
  'Ruína Elemental': 'Elemental Bane',
  Enervação: 'Enervation',
  'Encontrar Montaria Maior': 'Find Greater Steed',
  'Flechas Flamejantes': 'Flame Arrows',
  'Guardião da Natureza': 'Guardian of Nature',
  'Dragão Ilusório': 'Illusory Dragon',
  'Chamado Infernal': 'Infernal Calling',
  'Investidura de Gelo': 'Investiture of Ice',
  'Investidura de Pedra': 'Investiture of Stone',
  'Investidura de Vento': 'Investiture of Wind',
  Invulnerabilidade: 'Invulnerability',
  'Escuridão Enlouquecedora': 'Maddening Darkness',
  'Turbilhão Marinho': 'Maelstrom',
  'Metamorfose em Massa': 'Mass Polymorph',
  'Garra Terrestre de Maximilian': "Maximilian's Earthen Grasp",
  'Prisão Mental': 'Mental Prison',
  'Fortaleza Poderosa': 'Mighty Fortress',
  'Inundação de Energia Negativa': 'Negative Energy Flood',
  'Proteção Primordial': 'Primordial Ward',
  Dispersar: 'Scatter',
  'Sombra de Moil': 'Shadow of Moil',
  'Radiância Nauseante': 'Sickening Radiance',
  'Fortalecer Perícia': 'Skill Empowerment',
  'Escrita no Céu': 'Skywrite',
  'Gaiola de Almas': 'Soul Cage',
  'Invocar Demônio Maior': 'Summon Greater Demon',
  'Invocar Demônios Menores': 'Summon Lesser Demons',
  'Templo dos Deuses': 'Temple of the Gods',
  'Transformação de Tenser': "Tenser's Transformation",
  'Servo Minúsculo': 'Tiny Servant',
  'Transmutar Rocha': 'Transmute Rock',
  'Muralha de Areia': 'Wall of Sand',
  'Vento Protetor': 'Warding Wind',
  'Esfera Aquática': 'Watery Sphere',
  Redemoinho: 'Whirlwind',
  'Ira da Natureza': 'Wrath of Nature',
  'Tempestade de Radiância': "Jallarzi's Storm of Radiance",
  'Fonte de Luar': 'Fount of Moonlight',
  'Pulso Arcano': 'Arcane Pulse',
  'Abraço Entrópico': 'Entropic Embrace',
  'Familiar de Batalha': 'Battle Familiar',
  'Sentido das Feras': 'Beast Sense',
  'Espirro Ácido': 'Acid Splash',
  'Toque Arrepiante': 'Chill Touch',
  'Luzes Dançantes': 'Dancing Lights',
  Druidismo: 'Druidcraft',
  'Rajada Mística': 'Eldritch Blast',
  Elementalismo: 'Elementalism',
  'Raio de Fogo': 'Fire Bolt',
  Orientação: 'Guidance',
  Luz: 'Light',
  'Mão Mágica': 'Mage Hand',
  Consertar: 'Mending',
  Mensagem: 'Message',
  'Ilusão Menor': 'Minor Illusion',
  'Rajada de Veneno': 'Poison Spray',
  Prestidigitação: 'Prestidigitation',
  'Produzir Chamas': 'Produce Flame',
  'Raio de Gelo': 'Ray of Frost',
  Resistência: 'Resistance',
  'Chama Sagrada': 'Sacred Flame',
  'Bordão Místico': 'Shillelagh',
  'Toque Chocante': 'Shocking Grasp',
  'Explosão Arcana': 'Sorcerous Burst',
  'Poupar os Moribundos': 'Spare the Dying',
  'Lampejo Estelar': 'Starry Wisp',
  Taumaturgia: 'Thaumaturgy',
  'Golpe Certeiro': 'True Strike',
  'Zombaria Viciosa': 'Vicious Mockery',
  Alarme: 'Alarm',
  'Amizade Animal': 'Animal Friendship',
  Perdição: 'Bane',
  Bênção: 'Bless',
  'Mãos Flamejantes': 'Burning Hands',
  'Enfeitiçar Pessoa': 'Charm Person',
  'Orbe Cromático': 'Chromatic Orb',
  'Spray de Cores': 'Color Spray',
  Comando: 'Command',
  'Compreender Idiomas': 'Comprehend Languages',
  'Criar ou Destruir Água': 'Create or Destroy Water',
  'Curar Ferimentos': 'Cure Wounds',
  'Detectar o Bem e o Mal': 'Detect Evil and Good',
  'Detectar Magia': 'Detect Magic',
  'Detectar Veneno e Doença': 'Detect Poison and Disease',
  'Disfarçar-se': 'Disguise Self',
  'Sussurros Dissonantes': 'Dissonant Whispers',
  'Favor Divino': 'Divine Favor',
  'Destruição Divina': 'Divine Smite',
  'Golpe Constritor': 'Ensnaring Strike',
  Constrição: 'Entangle',
  'Recuo Acelerado': 'Expeditious Retreat',
  'Fogo das Fadas': 'Faerie Fire',
  'Vitalidade Falsa': 'False Life',
  'Queda Suave': 'Feather Fall',
  'Encontrar Familiar': 'Find Familiar',
  'Disco Flutuante': 'Floating Disk',
  'Névoa Obscurecente': 'Fog Cloud',
  'Bom Fruto': 'Goodberry',
  Graxa: 'Grease',
  'Raio Guiador': 'Guiding Bolt',
  'Palavra Curativa': 'Healing Word',
  'Repreensão Infernal': 'Hellish Rebuke',
  Heroísmo: 'Heroism',
  Bruxaria: 'Hex',
  'Riso Histérico': 'Hideous Laughter',
  'Marca do Caçador': "Hunter's Mark",
  'Faca de Gelo': 'Ice Knife',
  Identificar: 'Identify',
  'Escrita Ilusória': 'Illusory Script',
  'Infligir Ferimentos': 'Inflict Wounds',
  Salto: 'Jump',
  'Passos Longos': 'Longstrider',
  'Armadura Arcana': 'Mage Armor',
  'Mísseis Mágicos': 'Magic Missile',
  'Proteção contra o Bem e o Mal': 'Protection from Evil and Good',
  'Purificar Alimentos': 'Purify Food and Drink',
  'Raio Nauseante': 'Ray of Sickness',
  Santuário: 'Sanctuary',
  'Destruição Abrasadora': 'Searing Smite',
  'Escudo Arcano': 'Shield',
  'Escudo da Fé': 'Shield of Faith',
  'Imagem Silenciosa': 'Silent Image',
  Sono: 'Sleep',
  'Falar com Animais': 'Speak with Animals',
  'Onda Trovejante': 'Thunderwave',
  'Servo Invisível': 'Unseen Servant',
  'Flecha Ácida': 'Acid Arrow',
  Auxílio: 'Aid',
  'Alterar-se': 'Alter Self',
  'Mensageiro Animal': 'Animal Messenger',
  'Tranca Arcana': 'Arcane Lock',
  'Aura Mágica': "Arcanist's Magic Aura",
  Augúrio: 'Augury',
  'Pele de Árvore': 'Barkskin',
  'Cegueira/Surdez': 'Blindness/Deafness',
  Borrão: 'Blur',
  'Acalmar Emoções': 'Calm Emotions',
  'Chama Contínua': 'Continual Flame',
  Escuridão: 'Darkness',
  'Visão no Escuro': 'Darkvision',
  'Detectar Pensamentos': 'Detect Thoughts',
  'Sopro do Dragão': "Dragon's Breath",
  'Aprimorar Atributo': 'Enhance Ability',
  'Aumentar/Reduzir': 'Enlarge/Reduce',
  'Enfeitiçar Plateia': 'Enthrall',
  'Encontrar Montaria': 'Find Steed',
  'Encontrar Armadilhas': 'Find Traps',
  'Lâmina Flamejante': 'Flame Blade',
  'Esfera Flamejante': 'Flaming Sphere',
  'Repouso Gentil': 'Gentle Repose',
  'Lufada de Vento': 'Gust of Wind',
  'Esquentar Metal': 'Heat Metal',
  'Imobilizar Pessoa': 'Hold Person',
  Invisibilidade: 'Invisibility',
  Arrombar: 'Knock',
  'Restauração Menor': 'Lesser Restoration',
  Levitação: 'Levitate',
  'Localizar Animais ou Plantas': 'Locate Animals or Plants',
  'Localizar Objeto': 'Locate Object',
  'Boca Mágica': 'Magic Mouth',
  'Arma Mágica': 'Magic Weapon',
  'Ponta Mental': 'Mind Spike',
  'Imagem Espelhada': 'Mirror Image',
  'Passo Nebuloso': 'Misty Step',
  'Raio Lunar': 'Moonbeam',
  'Passos sem Rastro': 'Pass without Trace',
  'Força Fantasmagórica': 'Phantasmal Force',
  'Oração Curativa': 'Prayer of Healing',
  'Proteção contra Veneno': 'Protection from Poison',
  'Raio Enfraquecedor': 'Ray of Enfeeblement',
  'Truque de Corda': 'Rope Trick',
  'Raio Ardente': 'Scorching Ray',
  'Ver o Invisível': 'See Invisibility',
  Despedaçar: 'Shatter',
  'Destruição Resplandecente': 'Shining Smite',
  Silêncio: 'Silence',
  'Patas de Aranha': 'Spider Climb',
  'Crescer Espinhos': 'Spike Growth',
  'Arma Espiritual': 'Spiritual Weapon',
  Sugestão: 'Suggestion',
  'Vínculo Protetor': 'Warding Bond',
  Teia: 'Web',
  'Zona da Verdade': 'Zone of Truth',
  'Animar Mortos': 'Animate Dead',
  'Sinal de Esperança': 'Beacon of Hope',
  'Rogar Maldição': 'Bestow Curse',
  Piscar: 'Blink',
  'Convocar Relâmpagos': 'Call Lightning',
  Clarividência: 'Clairvoyance',
  'Conjurar Animais': 'Conjure Animals',
  Contramágica: 'Counterspell',
  'Criar Alimentos e Água': 'Create Food and Water',
  'Luz do Dia': 'Daylight',
  'Dissipar Magia': 'Dispel Magic',
  Medo: 'Fear',
  'Bola de Fogo': 'Fireball',
  Voo: 'Fly',
  'Forma Gasosa': 'Gaseous Form',
  'Glifo de Proteção': 'Glyph of Warding',
  Velocidade: 'Haste',
  'Padrão Hipnótico': 'Hypnotic Pattern',
  Relâmpago: 'Lightning Bolt',
  'Círculo Mágico': 'Magic Circle',
  'Imagem Maior': 'Major Image',
  'Palavra Curativa em Massa': 'Mass Healing Word',
  'Mesclar-se às Rochas': 'Meld into Stone',
  'Não Detecção': 'Nondetection',
  'Montaria Fantasma': 'Phantom Steed',
  'Crescimento de Plantas': 'Plant Growth',
  'Proteção contra Energia': 'Protection from Energy',
  'Remover Maldição': 'Remove Curse',
  Revivificar: 'Revivify',
  'Enviar Mensagem': 'Sending',
  'Tempestade de Granizo': 'Sleet Storm',
  Lentidão: 'Slow',
  'Falar com os Mortos': 'Speak with Dead',
  'Falar com Plantas': 'Speak with Plants',
  'Guardiões Espirituais': 'Spirit Guardians',
  'Nuvem Fétida': 'Stinking Cloud',
  'Pequena Cabana': 'Tiny Hut',
  Idiomas: 'Tongues',
  'Toque Vampírico': 'Vampiric Touch',
  'Respirar na Água': 'Water Breathing',
  'Andar na Água': 'Water Walk',
  'Muralha de Vento': 'Wind Wall',
  'Olho Arcano': 'Arcane Eye',
  'Aura de Vida': 'Aura of Life',
  Banimento: 'Banishment',
  'Tentáculos Negros': 'Black Tentacles',
  Praga: 'Blight',
  'Enfeitiçar Monstro': 'Charm Monster',
  Compulsão: 'Compulsion',
  Confusão: 'Confusion',
  'Conjurar Elementais Menores': 'Conjure Minor Elementals',
  'Conjurar Seres da Floresta': 'Conjure Woodland Beings',
  'Controlar Água': 'Control Water',
  'Proteção contra a Morte': 'Death Ward',
  'Porta Dimensional': 'Dimension Door',
  Adivinhação: 'Divination',
  'Dominar Fera': 'Dominate Beast',
  Fabricar: 'Fabricate',
  'Cão Fiel': 'Faithful Hound',
  'Escudo de Fogo': 'Fire Shield',
  'Liberdade de Movimento': 'Freedom of Movement',
  'Inseto Gigante': 'Giant Insect',
  'Invisibilidade Maior': 'Greater Invisibility',
  'Guardião da Fé': 'Guardian of Faith',
  'Terreno Ilusório': 'Hallucinatory Terrain',
  'Tempestade de Gelo': 'Ice Storm',
  'Localizar Criatura': 'Locate Creature',
  'Assassino Fantasmagórico': 'Phantasmal Killer',
  Polimorfia: 'Polymorph',
  'Santuário Particular': 'Private Sanctum',
  'Esfera Resiliente': 'Resilient Sphere',
  'Baú Secreto': 'Secret Chest',
  'Moldar Rochas': 'Stone Shape',
  'Pele de Pedra': 'Stoneskin',
  'Esfera Vitriólica': 'Vitriolic Sphere',
  'Muralha de Fogo': 'Wall of Fire',
  'Animar Objetos': 'Animate Objects',
  'Concha Antivida': 'Antilife Shell',
  'Mão Arcana': 'Arcane Hand',
  Despertar: 'Awaken',
  'Névoa Mortal': 'Cloudkill',
  Comunhão: 'Commune',
  'Comunhão com a Natureza': 'Commune with Nature',
  'Cone de Frio': 'Cone of Cold',
  'Conjurar Elemental': 'Conjure Elemental',
  'Contatar Outro Plano': 'Contact Other Plane',
  Contágio: 'Contagion',
  Criação: 'Creation',
  'Dissipar o Bem e o Mal': 'Dispel Evil and Good',
  'Dominar Pessoa': 'Dominate Person',
  Sonho: 'Dream',
  'Coluna de Chamas': 'Flame Strike',
  Missão: 'Geas',
  'Restauração Maior': 'Greater Restoration',
  Consagrar: 'Hallow',
  'Imobilizar Monstro': 'Hold Monster',
  'Praga de Insetos': 'Insect Plague',
  Lenda: 'Legend Lore',
  'Curar Ferimentos em Massa': 'Mass Cure Wounds',
  Despistar: 'Mislead',
  'Modificar Memória': 'Modify Memory',
  'Atravessar Paredes': 'Passwall',
  'Aliança Planar': 'Planar Binding',
  'Reviver os Mortos': 'Raise Dead',
  Reencarnar: 'Reincarnate',
  Vidência: 'Scrying',
  Aparência: 'Seeming',
  'Invocar Dragão': 'Summon Dragon',
  Telecinésia: 'Telekinesis',
  'Elo Telepático': 'Telepathic Bond',
  'Círculo de Teletransporte': 'Teleportation Circle',
  'Caminhar em Árvores': 'Tree Stride',
  'Muralha de Força': 'Wall of Force',
  'Muralha de Pedra': 'Wall of Stone',
  'Barreira de Lâminas': 'Blade Barrier',
  'Corrente de Relâmpagos': 'Chain Lightning',
  'Círculo da Morte': 'Circle of Death',
  'Conjurar Fada': 'Conjure Fey',
  Contingência: 'Contingency',
  'Criar Mortos-Vivos': 'Create Undead',
  Desintegrar: 'Disintegrate',
  'Olhar Penetrante': 'Eyebite',
  'Encontrar o Caminho': 'Find the Path',
  'Carne para Pedra': 'Flesh to Stone',
  Proibição: 'Forbiddance',
  'Esfera Congelante': 'Freezing Sphere',
  'Globo de Invulnerabilidade': 'Globe of Invulnerability',
  'Proteções e Guardas': 'Guards and Wards',
  Ferir: 'Harm',
  Curar: 'Heal',
  'Banquete de Heróis': "Heroes' Feast",
  'Convocação Instantânea': 'Instant Summons',
  'Dança Irresistível': 'Irresistible Dance',
  'Recipiente Arcano': 'Magic Jar',
  'Sugestão em Massa': 'Mass Suggestion',
  'Mover Terra': 'Move Earth',
  'Aliado Planar': 'Planar Ally',
  'Ilusão Programada': 'Programmed Illusion',
  'Raio Solar': 'Sunbeam',
  'Transporte pelas Plantas': 'Transport via Plants',
  'Visão da Verdade': 'True Seeing',
  'Muralha de Gelo': 'Wall of Ice',
  'Muralha de Espinhos': 'Wall of Thorns',
  'Andar no Vento': 'Wind Walk',
  'Palavra de Retorno': 'Word of Recall',
  'Espada Arcana': 'Arcane Sword',
  'Conjurar Celestial': 'Conjure Celestial',
  'Bola de Fogo Retardada': 'Delayed Blast Fireball',
  'Palavra Divina': 'Divine Word',
  Etereidade: 'Etherealness',
  'Dedo da Morte': 'Finger of Death',
  'Tempestade de Fogo': 'Fire Storm',
  'Encarceramento Instantâneo': 'Forcecage',
  'Mansão Magnífica': 'Magnificent Mansion',
  'Miragem Arcana': 'Mirage Arcane',
  'Viagem Planar': 'Plane Shift',
  'Rajada Prismática': 'Prismatic Spray',
  'Projetar Imagem': 'Project Image',
  Regenerar: 'Regenerate',
  Ressurreição: 'Resurrection',
  'Inverter a Gravidade': 'Reverse Gravity',
  Sequestrar: 'Sequester',
  Simulacro: 'Simulacrum',
  Símbolo: 'Symbol',
  Teletransporte: 'Teleport',
  'Forma Animal': 'Animal Shapes',
  'Campo Antimagia': 'Antimagic Field',
  'Antipatia/Simpatia': 'Antipathy/Sympathy',
  'Debilitar Mente': 'Befuddlement',
  Clone: 'Clone',
  'Controlar o Clima': 'Control Weather',
  Semiplano: 'Demiplane',
  'Dominar Monstro': 'Dominate Monster',
  Terremoto: 'Earthquake',
  Lábia: 'Glibness',
  'Aura Sagrada': 'Holy Aura',
  'Nuvem Incendiária': 'Incendiary Cloud',
  Labirinto: 'Maze',
  'Vazio Mental': 'Mind Blank',
  'Palavra de Poder: Atordoar': 'Power Word Stun',
  'Explosão Solar': 'Sunburst',
  Tsunami: 'Tsunami',
  'Projeção Astral': 'Astral Projection',
  Presciência: 'Foresight',
  Portal: 'Gate',
  Aprisionamento: 'Imprisonment',
  'Curar em Massa': 'Mass Heal',
  'Chuva de Meteoros': 'Meteor Swarm',
  'Palavra de Poder: Curar': 'Power Word Heal',
  'Palavra de Poder: Matar': 'Power Word Kill',
  'Muralha Prismática': 'Prismatic Wall',
  'Mudança de Forma': 'Shapechange',
  'Tempestade da Vingança': 'Storm of Vengeance',
  'Parar o Tempo': 'Time Stop',
  'Metamorfose Verdadeira': 'True Polymorph',
  'Ressurreição Verdadeira': 'True Resurrection',
  Esquecimento: 'Weird',
  Desejo: 'Wish',
  'Badalada Fúnebre': 'Toll the Dead',
  'Chicote de Espinhos': 'Thorn Whip',
  'Proteção de Lâminas': 'Blade Ward',
  Amizade: 'Friends',
  'Armadura de Agathys': 'Armor of Agathys',
  'Destruição Trovejante': 'Thunderous Smite',
  'Destruição Colérica': 'Wrathful Smite',
  'Braços de Hadar': 'Arms of Hadar',
  'Raio de Bruxa': 'Witch Bolt',
  'Chuva de Espinhos': 'Hail of Thorns',
  'Nuvem de Adagas': 'Cloud of Daggers',
  'Fome de Hadar': 'Hunger of Hadar',
  'Destruição Cegante': 'Blinding Smite',
  'Aura de Vitalidade': 'Aura of Vitality',
  'Destruição Banidora': 'Banishing Smite',
  'Estática Sináptica': 'Synaptic Static',
  'Lasca Mental': 'Mind Sliver',
  'Estalo Trovejante': 'Thunderclap',
  'Palavra de Radiância': 'Word of Radiance',
  'Duelo Compelido': 'Compelled Duel',
  'Vigor Arcano': 'Arcane Vigor',
  'Cordão de Flechas': 'Cordon of Arrows',
  'Coroa da Loucura': 'Crown of Madness',
  'Lâmina Sombria': 'Shadow Blade',
  'Invocar Fera': 'Summon Beast',
  'Conjurar Saraivada': 'Conjure Barrage',
  'Manto do Cruzado': "Crusader's Mantle",
  'Arma Elemental': 'Elemental Weapon',
  'Fingir de Morto': 'Feign Death',
  'Flecha Relâmpago': 'Lightning Arrow',
  'Invocar Fada': 'Summon Fey',
  'Invocar Morto-Vivo': 'Summon Undead',
  'Aura de Pureza': 'Aura of Purity',
  'Vinha Agarradora': 'Grasping Vine',
  'Destruição Atordoante': 'Staggering Smite',
  'Invocar Aberração': 'Summon Aberration',
  'Invocar Constructo': 'Summon Construct',
  'Invocar Elemental': 'Summon Elemental',
  'Círculo de Poder': 'Circle of Power',
  'Conjurar Rajada': 'Conjure Volley',
  'Onda Destrutiva': 'Destructive Wave',
  'Golpe do Vento de Aço': 'Steel Wind Strike',
  'Invocar Celestial': 'Summon Celestial',
  'Aljava Veloz': 'Swift Quiver',
  'Muralha de Luz': 'Wall of Light',
  'Presença Régia': "Yolande's Regal Presence",
  'Lâmina Trovejante': 'Booming Blade',
  'Lâmina de Chama Verde': 'Green-Flame Blade',
  'Atração Relampejante': 'Lightning Lure',
  'Explosão de Espadas': 'Sword Burst',
  'Infusão Cáustica de Tasha': "Tasha's Caustic Brew",
  'Chicote Mental de Tasha': "Tasha's Mind Whip",
  'Fortaleza do Intelecto': 'Intellect Fortress',
  'Mortalha Espiritual': 'Spirit Shroud',
  'Invocar Gerado das Sombras': 'Summon Shadowspawn',
  'Invocar Corruptor': 'Summon Fiend',
  'Codificar Pensamentos': 'Encode Thoughts',
  'Farpas Prateadas': 'Silvery Barbs',
  'Conhecimento Emprestado': 'Borrowed Knowledge',
  'Dobra do Vórtice': 'Vortex Warp',
  'Murchar e Florescer': 'Wither and Bloom',
  'Passo Cinético': 'Kinetic Jaunt',
  'Disfarce de Outro Mundo de Tasha': "Tasha's Otherworldly Guise",
  'Sonho do Véu Azul': 'Dream of the Blue Veil',
  'Lâmina do Desastre': 'Blade of Disaster',
  Geada: 'Frostbite',
  'Criar Fogueira': 'Create Bonfire',
  'Pedra Mágica': 'Magic Stone',
  'Selvageria Primal': 'Primal Savagery',
  Infestação: 'Infestation',
  'Controlar Chamas': 'Control Flames',
  'Moldar Terra': 'Mold Earth',
  'Moldar Água': 'Shape Water',
  Lufada: 'Gust',
  'Absorver Elementos': 'Absorb Elements',
  Catapulta: 'Catapult',
  'Raio do Caos': 'Chaos Bolt',
  'Causar Medo': 'Cause Fear',
  'Tremor de Terra': 'Earth Tremor',
  'Golpe do Zéfiro': 'Zephyr Strike',
  Laço: 'Snare',
  'Queimadura de Aganazzar': "Aganazzar's Scorcher",
  'Espírito Curador': 'Healing Spirit',
  'Prender à Terra': 'Earthbind',
  'Diabo de Poeira': 'Dust Devil',
  'Bola de Neve de Snilloc': "Snilloc's Snowball Swarm",
  Pirotecnia: 'Pyrotechnics',
  'Meteoros Minúsculos de Melf': "Melf's Minute Meteors",
  'Passo Trovejante': 'Thunder Step',
  'Terra em Erupção': 'Erupting Earth',
  'Transferência de Vida': 'Life Transference',
  'Onda Gigante': 'Tidal Wave',
  'Inimigos em Toda Parte': 'Enemies Abound',
  'Esfera Tempestuosa': 'Storm Sphere',
  'Arma Sagrada': 'Holy Weapon',
  'Passo Distante': 'Far Step',
  Imolação: 'Immolation',
  'Muralha de Água': 'Wall of Water',
  'Investidura de Chamas': 'Investiture of Flame',
  'Grito Psíquico': 'Psychic Scream',
  'Murchar Horrendo de Abi-Dalzim': "Abi-Dalzim's Horrid Wilting",
  'Palavra de Poder: Dor': 'Power Word Pain'
};
const LAMINAS = {
  'lâmina trovejante': { tp: 'trovejante', d: 8, cc: 1, mov: 1 },
  'lâmina de chama verde': { tp: 'fogo', d: 8, cc: 1, salto: 1 },
  'golpe certeiro': { tp: 'radiante', d: 6, ab: 1 }
};
let catalogoDeMagias = null;
function textoDaMagiaHTML(t) {
  const formata = x =>
    esc(x)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(“"])_(.+?)_(?=[\s.,;:)”"]|$)/g, '$1<i>$2</i>');
  return String(t)
    .split(/\n\n+/)
    .map(b => {
      const linhas = b.split('\n');
      if (linhas.every(l => /^\|.*\|$/.test(l.trim())))
        return (
          `<div style="overflow-x:auto"><table class="mdt">` +
          linhas
            .map(
              (l, i) =>
                `<tr>` +
                l
                  .trim()
                  .slice(1, -1)
                  .split('|')
                  .map(c => (i === 0 && linhas.length > 1 ? `<th>${formata(c.trim())}</th>` : `<td>${formata(c.trim())}</td>`))
                  .join('') +
                `</tr>`
            )
            .join('') +
          `</table></div>`
        );
      if (linhas.every(l => /^- /.test(l))) return `<ul>${linhas.map(l => `<li>${formata(l.slice(2))}</li>`).join('')}</ul>`;
      return `<p>${linhas.map(formata).join('<br>')}</p>`;
    })
    .join('');
}
const MAGIAS_SO_DE_2024 = new Set(['Explosão Arcana', 'Lampejo Estelar', 'Elementalismo']),
  AVISO_TEXTO_DE_2024 = '<p class="mute" style="font-size:13px">Abaixo, o texto das regras de 2024, que vale no que não foi citado acima.</p>';
const textoDaMagia = (ficha, nome) => {
  const textos = window.SRD52,
    doLivro = textos && textos.t[nome];
  if (doLivro) {
    const v14 = ficha && ficha.sis === '2014',
      m = v14 && window.MAG14 && MAG14[nome];
    if (m && m[0] === '§') return { c: '', h: textoDaMagiaHTML(m.slice(1)), r: 'Texto do SRD 5.1 (CC-BY-4.0), traduzido.' };
    const av = !v14
      ? ''
      : m
        ? textoDaMagiaHTML('**Nas regras de 2014:** ' + m) + AVISO_TEXTO_DE_2024
        : MAGIAS_SO_DE_2024.has(nome)
          ? textoDaMagiaHTML('Esta magia é nova de 2024 e não existe nas regras de 2014.')
          : '<p class="mute" style="font-size:13px">Sem mudança importante nas regras de 2014.</p>';
    return { c: textos.comp[nome] || '', h: av + textoDaMagiaHTML(doLivro), r: 'Texto do SRD 5.2.1 (CC-BY-4.0), traduzido.' };
  }
  const x = window.MAGTX && window.MAGTX[nome];
  if (!x) return null;
  return {
    c: x.c || '',
    h:
      (ficha && ficha.sis === '2014' && x.v14
        ? `<p><b>Nas regras de 2014:</b> ${esc(x.v14)}</p>` +
          `<p class="mute" style="font-size:13px">Abaixo, o texto das regras de 2024, que vale no que não foi citado acima.</p>`
        : '') + textoDaMagiaHTML(x.t),
    r: 'Descrição escrita para o site.'
  };
};
const magiaTextoHTML = (f, n) => {
  const x = textoDaMagia(f, n);
  return x
    ? (x.c ? `<p class="mute" style="margin:0 0 6px;font-size:13px"><b>Componentes:</b> ${esc(x.c)}</p>` : '') +
        `<div class="mdmag">${x.h}</div><p class="mute" style="font-size:12px;margin:4px 0 0">${x.r}</p>`
    : '';
};
function textoDaMagiaDaFicha(f, d) {
  return magiaTextoHTML(f, d.n) || `<p style="margin:0">${esc(d.res)}</p>`;
}
/* ---- efeitos extras de magias (condições, ver invisível, plano…) ---- */
let efeitoEditado = null;
function efeitoEditorHTML(ef) {
  ef = ef || {};
  const condicoes = ef.cond || [],
    minhasCondicoes = ef.condEu || [];
  const ch = (k, arr) =>
    condicoesDoSistema()
      .filter(c => c[0] !== 'morto' && c[0] !== 'concentrando')
      .map(
        ([key, ic, n]) =>
          `<button type="button" class="chip${arr.includes(key) ? ' on' : ''}" data-a="eftog" data-k="${k}" data-v="${key}"` +
          ` aria-pressed="${arr.includes(key)}">${ic} ${n.replace(' (desacordado)', '')}</button>`
      )
      .join('');
  return (
    `<details class="efed"${condicoes.length || minhasCondicoes.length || ef.vinv || ef.plano ? ' open' : ''}>` +
    `<summary><b>Outros efeitos</b> ` +
    `<span class="mute" style="font-size:13px">(condições, ver invisível, plano…)</span></summary>\n ` +
    `<label style="margin-top:8px">Condições nos alvos</label><div class="chips">${ch('cond', condicoes)}</div>\n ` +
    `<div><label for="ef-q">Quando os alvos recebem</label><select id="ef-q" data-ef="quando">` +
    `<option value="falha"${(ef.quando || 'falha') === 'falha' ? ' selected' : ''}>Se falharem na salvaguarda</option>` +
    `<option value="acerto"${ef.quando === 'acerto' ? ' selected' : ''}>Se o ataque acertar</option>` +
    `<option value="sempre"${ef.quando === 'sempre' ? ' selected' : ''}>Sempre (todos os alvos marcados)</option></select>` +
    `</div>\n <label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0">` +
    `<input type="checkbox" data-a="efrep"${ef.rep ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> Repete a salvaguarda no fim de cada turno</label>\n ` +
    `<label style="margin-top:8px">Condições em você (quem conjura)</label><div class="chips">${ch('condEu', minhasCondicoes)}</div>\n ` +
    `<div class="mini"><div><label for="ef-vi">Você passa a ver invisível</label><select id="ef-vi" data-ef="vinv">` +
    `<option value="">Não</option><option value="0"${ef.vinv === '0' ? ' selected' : ''}>Sim, sem limite</option>` +
    [3, 9, 18, 36].map(r => `<option value="${r}"${ef.vinv === String(r) ? ' selected' : ''}>Até ${r} m</option>`).join('') +
    `</select></div>\n <div><label for="ef-pl">Você vai para o plano</label><select id="ef-pl" data-ef="plano">` +
    `<option value="">Não muda</option>` +
    PLANOS.map(([k, n, ic]) => `<option value="${k}"${ef.plano === k ? ' selected' : ''}>${ic} ${n}</option>`).join('') +
    `</select></div></div>\n ` +
    `<p class="mute" style="font-size:12px;margin:6px 0 0">Na mesa, isso é aplicado sozinho quando você conjura: condições` +
    ` vão para os tokens (os do mestre ele aplica pelo app dele) e o resto vai para o seu token. No combate automático, as` +
    ` condições dos alvos acabam sozinhas pela duração da magia (em rodadas, minutos ou horas) e quando você perde a` +
    ` concentração.</p></details>`
  );
}
function textoDoEfeito(ef) {
  if (!ef) return '';
  const nome = k => (CONDICOES.find(c => c[0] === k) || [undefined, undefined, k])[2];
  const p = [];
  if (ef.cond && ef.cond.length)
    p.push('Alvos: ' + ef.cond.map(nome).join(', ') + ({ falha: ' se falharem', acerto: ' se acertar', sempre: '' }[ef.quando || 'falha'] || ''));
  if (ef.condEu && ef.condEu.length) p.push('Você: ' + ef.condEu.map(nome).join(', '));
  if (ef.vinv != null && ef.vinv !== '') p.push('Você vê invisível' + (+ef.vinv ? ' até ' + ef.vinv + ' m' : ''));
  if (ef.plano) p.push('Você vai para: ' + nomeDoPlano(ef.plano)[1]);
  return p.join(' · ');
}
function pedeCondicoes(tids, conds, de, M) {
  conds = conds || [];
  if (!SESSAO || (!conds.length && !M)) return;
  if (conds.includes('caido')) quedaReageSw(tids.slice()); // mod/mesa/223
  tids.forEach(tid => {
    const token = MAPA.toks.get(tid);
    if (!token) return;
    if (podeMexerNoToken(token)) poeEfeito(token, conds, de, M);
    else
      gravaObjeto({
        id: 'cn' + uid(),
        tipo: 'cnd',
        dados: { tok: tid, mb: token.membro || null, add: conds, ...(M ? { ef: M } : {}), de: String(de || meuApelido()).slice(0, 60), ts: Date.now() }
      });
  });
}
const MASMORRA_AREAS = [
    ['', 'Nenhuma (alvo único)'],
    ['cone', 'Cone'],
    ['linha', 'Linha'],
    ['esfera', 'Esfera (raio)'],
    ['cilindro', 'Cilindro (raio)'],
    ['cubo', 'Cubo'],
    ['emanacao', 'Emanação (ao seu redor)'],
    ['muralha', 'Muralha'],
    ['quadrado', 'Quadrado no chão']
  ],
  MASMORRA_ALAB = {
    cone: 'Comprimento (m)',
    linha: 'Comprimento (m)',
    esfera: 'Raio (m)',
    cilindro: 'Raio (m)',
    cubo: 'Lado (m)',
    emanacao: 'Raio (m)',
    muralha: 'Comprimento (m)',
    quadrado: 'Lado (m)'
  };
/* área da magia na janela dela, com o botão de editar (mod/ficha/163) */
function linhaDaAreaDaMagiaHTML(ficha, magia, magiaDoLivro) {
  const area = areaDaMagia(ficha, magiaDoLivro, magia);
  const editada = areaAjustada(ficha, magia.nome);
  return (
    `<div class="info row" style="gap:8px;align-items:center;justify-content:space-between">` +
    `<span>🎯 Área: ${area ? esc(area.lab) : 'nenhuma'}${editada ? ' <em>· editada</em>' : ''}</span>` +
    `<button class="btn sm ghost" data-a="areaed" data-n="${esc(magia.nome)}" data-g="m">Editar área</button></div>`
  );
}
function infoMagia(i) {
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    magia = ficha.magias[i],
    magiaDoLivro = magiaDoCatalogo(ficha, magia.nome),
    conta = contaDaMagia(ficha, contas, magia);
  const dm = danoDaMagia(magia, magiaDoLivro, contas, conta, +magia.nv);
  abreJanela(
    `<h3>${esc(magia.nome)}` +
      (magia.def || (!magiaDoLivro && !magia.tag) ? ` <button class="btn sm ghost" data-a="mcedit" data-v="${i}">✏ Editar</button>` : '') +
      `</h3>` +
      (magiaDoLivro
        ? `<p class="mute" style="margin:0">` +
          (magiaDoLivro.nv ? magiaDoLivro.nv + 'º círculo' : ehSw(ficha) ? 'À vontade' : 'Truque') +
          ` de ${esc(magiaDoLivro.esc)}${magiaDoLivro.rit ? ' (ritual)' : ''}</p>\n <div class="mini">` +
          `<div><label>Tempo</label>${esc(magiaDoLivro.t)}</div><div><label>Alcance</label>${esc(magiaDoLivro.a)}</div>` +
          `<div>` +
          `<label>Duração</label>${magiaDoLivro.conc ? 'Concentração, ' : ''}${esc(magiaDoLivro.dur)}</div>` +
          `</div>${textoDaMagiaDaFicha(ficha, magiaDoLivro)}`
        : `<p class="mute" style="margin:0">${ehSw(ficha) ? 'Poder personalizado.' : 'Magia personalizada.'}</p>`) +
      `\n <div class="info">` +
      (magiaDoLivro && ATRIBUTO_DA_SIGLA[magiaDoLivro.kind]
        ? `Salvaguarda de ${NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[magiaDoLivro.kind]]} · CD ${conta.dc}`
        : magiaDoLivro && magiaDoLivro.kind === 'ATQ'
          ? `Ataque mágico ${comSinal(conta.atk)}`
          : `CD ${conta.dc} · ataque ${comSinal(conta.atk)}`) +
      (dm
        ? ` · ${magiaDoLivro && magiaDoLivro.kind === 'CURA' ? 'cura' : magiaDoLivro && magiaDoLivro.kind === 'TEMP' ? 'PV temporários' : 'dano'} ${esc(dm)}${magiaDoLivro && magiaDoLivro.tipo ? ' ' + esc(magiaDoLivro.tipo) : ''}`
        : '') +
      (magiaDoLivro && magiaDoLivro.raios ? ` · ${degrauDoTruque(contas.lvl)} raio(s)` : '') +
      `</div>` +
      (magiaDoLivro && magiaDoLivro.ef && textoDoEfeito(magiaDoLivro.ef) ? `<div class="info">🎭 ${esc(textoDoEfeito(magiaDoLivro.ef))}</div>` : '') +
      linhaDaAreaDaMagiaHTML(ficha, magia, magiaDoLivro) +
      `\n ` +
      (contas.casters.length > 1 && !magia.tag
        ? `<div><label for="mg-cls">Conjurar como</label><select id="mg-cls" data-mcls="${i}">` +
          contas.casters
            .map(x => `<option value="${x.c}"${(magia.cls || classeQueConjura(ficha, contas)) === x.c ? ' selected' : ''}>${esc(x.n)}</option>`)
            .join('') +
          `</select></div>`
        : '') +
      `\n <div><label for="mg-ab">Atributo usado nesta magia</label><select id="mg-ab" data-mab="${i}">` +
      `<option value="">Padrão da classe</option>` +
      ATRIBUTOS.map(a => `<option value="${a}"${magia.ab === a ? ' selected' : ''}>${NOME_DO_ATRIBUTO[a]}</option>`).join('') +
      `</select>` +
      `<p class="mute" style="font-size:13px;margin:4px 0 0">Para magias de talentos (Iniciado em Magia, Toque Feérico…) que` +
      ` usam outro atributo.</p></div>\n <div style="border-top:1px solid var(--line);padding-top:10px">` +
      `<label>Usos sem gastar espaço</label>` +
      `<p class="mute" style="font-size:13px;margin:0 0 6px">Para magias de talentos, espécie ou itens que podem ser lançadas` +
      ` algumas vezes de graça.</p><div class="row" style="gap:8px">` +
      `<input id="mu-max" type="number" min="0" max="20" inputmode="numeric" value="${magia.usos ? +magia.usos.max || 0 : 0}"` +
      ` aria-label="Quantidade de usos" style="max-width:90px">` +
      `<select id="mu-r" aria-label="Quando recupera" style="max-width:220px">` +
      [
        ['longo', 'por descanso longo'],
        ['curto', 'por descanso curto'],
        ['dia', 'por dia (alvorada)'],
        ['nunca', 'não recupera']
      ]
        .map(([k, n]) => `<option value="${k}"${((magia.usos && magia.usos.r) || 'longo') === k ? ' selected' : ''}>${n}</option>`)
        .join('') +
      `</select><button class="btn sm" data-a="musalva" data-v="${i}">Salvar</button></div></div>\n ` +
      `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button>` +
      `<button class="btn pri" data-a="cast" data-v="${i}">${+magia.nv ? termoDoModo('conjurar', ficha) : 'Usar'}</button>` +
      `</div>`
  );
}
/* Metamagia: escolha antes de conjurar; gasta os Pontos de Feitiçaria ao conjurar */
function conjuradorDeGuerra(ficha, V) {
  if (temTalento(ficha, ['guerra', 'guerra14']) && !V.v.includes('Conjurador de Guerra')) V.v.push('Conjurador de Guerra');
  // Magia Estendida (2024): vantagem para manter a concentração na magia estendida
  if (ficha.conc && ficha.concEstendida === ficha.conc && !V.v.includes('Magia Estendida')) V.v.push('Magia Estendida');
  // Mente Sobrenatural (invocação do bruxo, 2014 e 2024)
  if (temInvocacao(ficha, ['mente24', 'mentetce'])) V.v.push('Mente Sobrenatural');
  if (formaFirmaConcentracao(ficha)) V.v.push('Alteração Maravilhosa'); // 256
  return V;
}
function rolaConcentracao(dc) {
  // na mesa, com token: conta também Bênção, auras, Afiador de Mente e quem ajuda numa falha (mod/mesa/130)
  const naMesa = SESSAO && meuTokenNaCena() && (minhaFicha() || {}).id === idDaFichaAberta;
  if (naMesa) return semConcentracaoRola(dc, false);
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    vm = juntaVantagem(conjuradorDeGuerra(ficha, { v: [], d: [] }), modoDoD20 === 1, modoDoD20 === -1),
    primeiro = sorteiaFace(20),
    segundo = vm ? sorteiaFace(20) : null,
    nat = vm === 1 ? Math.max(primeiro, segundo) : vm === -1 ? Math.min(primeiro, segundo) : primeiro,
    t = nat + contas.sv.con,
    ok = t >= dc;
  const nome = ficha.conc;
  if (!ok) {
    ficha.conc = '';
    salvaFicha(ficha);
    desenhaFicha();
  }
  mostraRolagem({
    label: `Concentração (CD ${dc})`,
    total: t,
    det: `d20[${primeiro}${segundo ? ',' + segundo : ''}] ${comSinal(contas.sv.con)} · ` + (ok ? 'manteve ' + esc(nome) : 'perdeu ' + esc(nome)),
    nat
  });
}
