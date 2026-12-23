/* ================= MAGIAS ================= */
const defCls = (f, c) => (c.casters[0] || {}).c || '';
function limMag(f, c, x) {
  if (x.third) return null;
  const lv = x.lv,
    md = c.m[x.a];
  if (window.LIVROS3.KNOWN[x.c]) return { lab: 'Conhecidas', n: window.LIVROS3.KNOWN[x.c][lv - 1] };
  if (x.c === 'artifice') return { lab: 'Preparadas', n: Math.max(1, md + Math.floor(lv / 2)) };
  if (x.c === 'cacador') return lv >= 3 ? { lab: 'Conhecidas', n: [2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 11][lv - 3] } : null;
  if (f.sis === '2014') {
    if (P14.KNOWN[x.c]) return { lab: 'Conhecidas', n: P14.KNOWN[x.c][lv - 1] };
    if (['clerigo', 'druida', 'mago'].includes(x.c)) return { lab: 'Preparadas', n: Math.max(1, md + lv) };
    if (x.c === 'paladino') return { lab: 'Preparadas', n: Math.max(1, md + Math.floor(lv / 2)) };
    return null;
  }
  return PREP[x.c] ? { lab: 'Preparadas', n: PREP[x.c][lv - 1] } : null;
}
function spStats(f, c, sp) {
  {
    const sw = ehSw(f) ? swStats(f, c, sp) : null;
    if (sw) return sw;
  } /* SW5e: atributo pela escola do poder (95-sw5e) */
  const x = c.casters.find(k => k.c === (sp.cls || defCls(f, c)));
  const ab = sp.ab || (x && x.a) || 'int',
    md = c.m[ab];
  const q = sp.tag && sp.tag !== 'sempre' ? {} : c.it.cl[sp.cls || defCls(f, c)] || {},
    ina = f.inataOn && f.sis !== '2014' && (sp.cls || defCls(f, c)) === 'feiticeiro' ? 1 : 0;
  return { ab, md, dc: (sp.def && +sp.def.cd) || 8 + c.pb + md + c.it.cd + (+q.cd || 0) + ina, atk: c.pb + md + c.it.atkMag + (+q.atkMag || 0), adv: !!ina };
}
const tier = l => (l >= 17 ? 4 : l >= 11 ? 3 : l >= 5 ? 2 : 1);
const mulDice = (e, k) => e.replace(/(\d*)d(\d+)/g, (_, n, d) => +(n || 1) * k + 'd' + d);
function dmgExpr(sp, d, c, st, lv) {
  let e = (d && d.dado) || sp.dano || '';
  if (!e) return '';
  e = e.replace(/\+?mod/g, st.md ? sg(st.md) : '');
  const nv = +sp.nv;
  if (nv === 0 && d && !d.raios) e = mulDice(e, tier(c.lvl));
  if (nv === 0 && d && c.agonL && c.agonL.includes(d.n) && c.agon != null) e += (d.raios ? '' : '') + sg(c.agon);
  if (nv > 0 && d && d.up && lv > nv)
    e +=
      '+' +
      Array(lv - nv)
        .fill(d.up)
        .join('+');
  return e;
}
const MAG_EN = {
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
const magBate = (s, q) => !q || semAc(s.n).includes(q) || semAc(MAG_EN[s.n]).includes(q);
/* truques de arma: atacam com a arma escolhida */
const LAMX = {
  'lâmina trovejante': { tp: 'trovejante', d: 8, cc: 1, mov: 1 },
  'lâmina de chama verde': { tp: 'fogo', d: 8, cc: 1, salto: 1 },
  'golpe certeiro': { tp: 'radiante', d: 6, ab: 1 }
};
let LAM = null;
function lamEscolhe(f, c, X, lab, ab, aviso, nome) {
  const W = (f.armas || []).map((w, i) => ({ w, i })).filter(o => !X.cc || o.w.flag !== 'r');
  LAM = { X, lab, ab, aviso, nome };
  if (!W.length) {
    show({
      label: lab,
      total: '⚔',
      det: X.cc
        ? 'Você precisa de uma arma corpo a corpo cadastrada em Combate → Armas para usar este truque.'
        : 'Cadastre uma arma em Combate → Armas para usar este truque.'
    });
    return;
  }
  if (W.length === 1) {
    act.lamatk({ dataset: { v: W[0].i } });
    return;
  }
  modal(
    `<h3>${esc(lab)}</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Escolha a arma do ataque.</p>` +
      `<div class="grid" style="gap:8px">${W.map(({ w, i }) => {
        const k = atkOf(f, w, c);
        return (
          `<button class="btn" data-a="lamatk" data-v="${i}" style="justify-content:space-between;width:100%"><b>${esc(w.nome)}</b>` +
          `<span class="mute">${sg(k.hit + (X.ab ? c.m[ab] - c.m[k.a] : 0))} · ${esc(k.dmg)}</span></button>`
        );
      }).join('')}</div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
      `</div>`
  );
}
let catm = null;
function catMag(o) {
  const dc0 = ehSw(F()) ? swClasseConjuradora(F()) : defCls(F(), calc(F()));
  catm = { q: '', cl: o.l || (o.livre && o.tag ? '' : dc0 === 'cacador' ? 'bruxo' : dc0) || '', nv: '', ab: o.ab || '', tag: o.tag || '', livre: !!o.livre };
  modal(
    `<h3>${ehSw(F()) ? 'Catálogo de poderes' : 'Catálogo de magias'}${catm.tag ? ` <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(catm.tag)}</span>` : ''}</h3>
` +
      ` <label class="row" style="gap:8px;cursor:pointer;margin:0 0 8px">` +
      (`<input type="checkbox" data-a="cmlivre" ${catm.livre ? 'checked' : ''} style="width:20px;min-height:20px"> Adicionar como grátis (sempre` +
        ` preparada, não conta no limite)</label>
 <input id="cmq" placeholder="Buscar pelo nome (português ou inglês)" aria-label="Buscar magia">
` +
        ` <div class="mini">`) +
      `<select id="cmc" aria-label="Lista de classe"><option value="">Todas as classes</option>${Object.entries(CL)
        .filter(([, v]) => (v.cast || v.listaMag) && spOk(F(), v))
        .map(([k, v]) => `<option value="${k}"${catm.cl === k ? ' selected' : ''}>${esc(v.n)}</option>`)
        .join('')}</select>` +
      `<select id="cmn" aria-label="Círculo"><option value="">Todos os círculos</option>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option value="${n}">${n ? n + 'º círculo' : ehSw(F()) ? 'À vontade' : 'Truques'}</option>`).join('')}</select>` +
      `</div>
 <div id="cmres" class="grid" style="gap:8px"></div><div class="row" style="justify-content:flex-end">` +
      `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
  renderCat();
}
function renderCat() {
  const f = F(),
    q = semAc(catm.q.trim()),
    tem = new Set(f.magias.map(m => String(m.nome).toLowerCase()));
  const l = MG.lista.filter(s => okPk(f, s, 1) && (!catm.cl || s.cl.includes(catm.cl)) && (catm.nv === '' || s.nv === +catm.nv) && magBate(s, q));
  $('#cmres').innerHTML =
    `<p class="mute" style="margin:0;font-size:14px">${l.length} ${ehSw(f) ? 'poder' : 'magia'}${l.length === 1 ? '' : ehSw(f) ? 'es' : 's'}${catm.cl ? ' de ' + esc(CL[catm.cl].n) : ''}</p>` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map(nv => {
        const g = l.filter(s => s.nv === nv);
        return g.length
          ? `<b class="mute" style="font-size:13px;margin-top:6px">${nv ? nv + 'º CÍRCULO' : ehSw(f) ? 'À VONTADE' : 'TRUQUES'} (${g.length})</b>` +
              g
                .map(
                  s =>
                    `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">` +
                    (`<div><b>${esc(s.n)}</b>${MAG_EN[s.n] ? ` <i class="mute" style="font-size:13px">${esc(MAG_EN[s.n])}</i>` : ''} <span class="mute" style="font-size:13px">${seloDe(s.pk) !== 'of' ? seloHTML(s.pk) + ' ' : ''}${s.pk && PACKS[s.pk] && !ehSw(f) ? esc(livroN(s.pk)) + ' · ' : ''}${s.nv ? s.nv + 'º' : ehSw(f) ? 'À vontade' : 'Truque'} ·` +
                      ` ${esc(s.esc)} · ${esc(s.t)} · ${esc(s.a)}${s.conc ? ' · C' : ''}${s.rit ? ' · R' : ''}</span>`) +
                    `<div class="mute" style="font-size:14px">${esc(s.res)}</div>${magTxt(f, s.n) ? `<button class="lnk" data-a="cmdesc" data-v="${esc(s.n)}" aria-expanded="false">Descrição completa ▾</button><div hidden></div>` : ''}</div>${tem.has(s.n.toLowerCase()) ? '<span class="mute" style="font-weight:700">✓</span>' : `<button class="btn sm pri" data-a="cmadd" data-v="${esc(s.n)}" aria-label="Adicionar ${esc(s.n)}">+</button>`}</div>`
                )
                .join('')
          : '';
      })
      .join('') +
    (l.length ? '' : '<p class="mute">Nenhuma magia encontrada.</p>') +
    (() => {
      if (!q) return '';
      // magias em livros desligados desta ficha (os poderes do SW5e e as magias do D&D nunca se misturam: não dá para ligar)
      const fora = MG.lista.filter(s => !okPk(f, s, 1) && ehPacoteSw(s.pk) === ehSw(f) && magBate(s, q));
      const pks = [...new Set(fora.map(s => s.pk).filter(p => p && PACKS[p] && optL(f.sis).includes(p)))];
      return fora.length
        ? `<div class="info">${fora
            .slice(0, 5)
            .map(s => `<b>${esc(s.n)}</b>${MAG_EN[s.n] ? ' <i>(' + esc(MAG_EN[s.n]) + ')</i>' : ''} · ${esc(PACKS[s.pk] || 'Homebrew')}`)
            .join('; ')}${fora.length > 5 ? ' e outras' : ''}:` +
            ` ${fora.length > 1 ? 'estão' : 'está'} em livro desligado nesta ficha.${pks.length ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${pks.map(p => `<button class="btn sm pri" data-a="cmpack" data-v="${p}">Ligar ${esc(PACKS[p])}</button>`).join('')}</div>` : ' Ligue em Personagem → Regras → Livros extras.'}</div>`
        : '';
    })();
}
function mdMag(t) {
  const e = x =>
    esc(x)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(“"])_(.+?)_(?=[\s.,;:)”"]|$)/g, '$1<i>$2</i>');
  return String(t)
    .split(/\n\n+/)
    .map(b => {
      const L = b.split('\n');
      if (L.every(l => /^\|.*\|$/.test(l.trim())))
        return (
          '<div style="overflow-x:auto"><table class="mdt">' +
          L.map(
            (l, i) =>
              '<tr>' +
              l
                .trim()
                .slice(1, -1)
                .split('|')
                .map(c => (i === 0 && L.length > 1 ? `<th>${e(c.trim())}</th>` : `<td>${e(c.trim())}</td>`))
                .join('') +
              '</tr>'
          ).join('') +
          '</table></div>'
        );
      if (L.every(l => /^- /.test(l))) return '<ul>' + L.map(l => `<li>${e(l.slice(2))}</li>`).join('') + '</ul>';
      return '<p>' + L.map(e).join('<br>') + '</p>';
    })
    .join('');
}
const srdTxt = (f, n) => {
  const S = window.SRD52;
  return (S && !(f && f.sis === '2014') && S.t[n]) || '';
};
/* descrição completa: texto livre do SRD ou, nas demais, o texto escrito para o site */
const MAG24_SO = new Set(['Explosão Arcana', 'Lampejo Estelar', 'Elementalismo']),
  MAG14_AB = '<p class="mute" style="font-size:13px">Abaixo, o texto das regras de 2024, que vale ' + 'no que não foi citado acima.</p>';
const magTxt = (f, n) => {
  const S = window.SRD52,
    s = S && S.t[n];
  if (s) {
    const v14 = f && f.sis === '2014',
      m = v14 && window.MAG14 && MAG14[n];
    if (m && m[0] === '§') return { c: '', h: mdMag(m.slice(1)), r: 'Texto do SRD 5.1 (CC-BY-4.0), traduzido.' };
    const av = !v14
      ? ''
      : m
        ? mdMag('**Nas regras de 2014:** ' + m) + MAG14_AB
        : MAG24_SO.has(n)
          ? mdMag('Esta magia é nova de 2024 e não existe nas regras de 2014.')
          : '<p class="mute" style="font-size:13px">Sem mudança importante nas regras de 2014.</p>';
    return { c: S.comp[n] || '', h: av + mdMag(s), r: 'Texto do SRD 5.2.1 (CC-BY-4.0), traduzido.' };
  }
  const x = window.MAGTX && window.MAGTX[n];
  if (!x) return null;
  return {
    c: x.c || '',
    h:
      (f && f.sis === '2014' && x.v14
        ? `<p><b>Nas regras de 2014:</b> ${esc(x.v14)}</p><p class="mute" style="font-size:13px">Abaixo, o texto das regras de 2024, que vale no` +
          ` que não foi citado acima.</p>`
        : '') + mdMag(x.t),
    r: 'Descrição escrita para o site.'
  };
};
const magTxtHTML = (f, n) => {
  const x = magTxt(f, n);
  return x
    ? `${x.c ? `<p class="mute" style="margin:0 0 6px;font-size:13px"><b>Componentes:</b> ${esc(x.c)}</p>` : ''}<div class="mdmag">${x.h}</div>` +
        `<p class="mute" style="font-size:11px;margin:4px 0 0">${x.r}</p>`
    : '';
};
function spTexto(f, d) {
  return magTxtHTML(f, d.n) || `<p style="margin:0">${esc(d.res)}</p>`;
}
/* ---- efeitos extras de magias (condições, ver invisível, plano…) ---- */
let EFT = null;
function efEdHTML(ef) {
  ef = ef || {};
  const C = ef.cond || [],
    E = ef.condEu || [];
  const ch = (k, arr) =>
    condsDoSistema()
      .filter(c => c[0] !== 'morto' && c[0] !== 'concentrando')
      .map(
        ([key, ic, n]) =>
          `<button type="button" class="chip${arr.includes(key) ? ' on' : ''}" data-a="eftog" data-k="${k}" data-v="${key}" aria-pressed="${arr.includes(key)}">${ic} ${n.replace(' (desacordado)', '')}</button>`
      )
      .join('');
  return (
    `<details class="efed"${C.length || E.length || ef.vinv || ef.plano ? ' open' : ''}><summary><b>Outros efeitos</b> <span class="mute"` +
    ` style="font-size:13px">(condições, ver invisível, plano…)</span>` +
    `</summary>
 <label style="margin-top:8px">Condições nos alvos</label><div class="chips">${ch('cond', C)}</div>
 <div>` +
    (`<label for="ef-q">Quando os alvos recebem</label><select id="ef-q" data-ef="quando"><option value="falha"${(ef.quando || 'falha') === 'falha' ? ' selected' : ''}>Se` +
      ` falharem na salvaguarda</option>`) +
    (`<option value="acerto"${ef.quando === 'acerto' ? ' selected' : ''}>Se o ataque acertar</option><option value="sempre"${ef.quando === 'sempre' ? ' selected' : ''}>Sempre` +
      ` (todos os alvos marcados)</option>`) +
    (`</select></div>
 <label class="row" style="gap:8px;cursor:pointer;margin:8px 0 0"><input type="checkbox" data-a="efrep"${ef.rep ? ' checked' : ''} style="width:20px;min-height:20px">` +
      ` Repete a salvaguarda no fim de cada turno</label>
 <label style="margin-top:8px">Condições em você (quem conjura)</label>`) +
    `<div class="chips">${ch('condEu', E)}</div>
 <div class="mini"><div><label for="ef-vi">Você passa a ver invisível</label>` +
    `<select id="ef-vi" data-ef="vinv"><option value="">Não</option><option value="0"${ef.vinv === '0' ? ' selected' : ''}>Sim, sem limite</option>${[3, 9, 18, 36].map(r => `<option value="${r}"${ef.vinv === String(r) ? ' selected' : ''}>Até ${r} m</option>`).join('')}</select>` +
    `</div>
 <div><label for="ef-pl">Você vai para o plano</label><select id="ef-pl" data-ef="plano"><option value="">Não muda</option>${PLANOS.map(([k, n, ic]) => `<option value="${k}"${ef.plano === k ? ' selected' : ''}>${ic} ${n}</option>`).join('')}</select>` +
    (`</div></div>
 <p class="mute" style="font-size:12px;margin:6px 0 0">Na mesa, isso é aplicado sozinho quando você conjura: condições` +
      ` vão para os tokens (os do mestre ele aplica pelo app dele) e o resto vai para o seu token. No combate automático, as condições dos` +
      ` alvos acabam sozinhas pela duração da magia (em rodadas, minutos ou horas) e quando você perde a concentração.</p>`) +
    `</details>`
  );
}
function efTxt(ef) {
  if (!ef) return '';
  const nm = k => (MP_COND.find(c => c[0] === k) || [undefined, undefined, k])[2];
  const p = [];
  if (ef.cond && ef.cond.length)
    p.push('Alvos: ' + ef.cond.map(nm).join(', ') + ({ falha: ' se falharem', acerto: ' se acertar', sempre: '' }[ef.quando || 'falha'] || ''));
  if (ef.condEu && ef.condEu.length) p.push('Você: ' + ef.condEu.map(nm).join(', '));
  if (ef.vinv != null && ef.vinv !== '') p.push('Você vê invisível' + (+ef.vinv ? ' até ' + ef.vinv + ' m' : ''));
  if (ef.plano) p.push('Você vai para: ' + planoN(ef.plano)[1]);
  return p.join(' · ');
}
function condPede(tids, conds, de, M) {
  conds = conds || [];
  if (!SES || (!conds.length && !M)) return;
  tids.forEach(tid => {
    const t = MP.toks.get(tid);
    if (!t) return;
    if (mpPode(t)) efPoe(t, conds, de, M);
    else
      moSalva({
        id: 'cn' + uid(),
        tipo: 'cnd',
        dados: { tok: tid, mb: t.membro || null, add: conds, ...(M ? { ef: M } : {}), de: String(de || sesNick()).slice(0, 60), ts: Date.now() }
      });
  });
}
function condProcessa() {
  if (!SES || MO.off) return;
  const M = SES.souMestre,
    fe = dFeito(),
    agora = Date.now();
  [...MO.m.values()]
    .filter(o => o.tipo === 'cnd' && o.dados)
    .forEach(o => {
      const d = o.dados,
        t = MP.toks.get(d.tok);
      if (M && agora - (+d.ts || 0) > (d.oa ? 180 : 24 * 3600) * 1000) {
        moApaga(o.id);
        return;
      }
      if (!t || fe.has(o.id)) return;
      const meu = t.membro ? t.membro === SBuser.id : M;
      if (d.oa && M && !meu) {
        dFeitoAdd(o.id);
        if (agora - (+d.ts || 0) < 180000)
          oaRecebe({ id: o.id, e: d.tok, a: d.oa.a, ts: +d.ts, ...(d.oa.mot && typeof d.oa.mot === 'object' ? { mot: d.oa.mot } : {}) });
        return;
      }
      if (!meu) return;
      dFeitoAdd(o.id);
      if (d.oa) {
        if (agora - (+d.ts || 0) < 180000)
          oaRecebe({ id: o.id, e: d.tok, a: d.oa.a, ts: +d.ts, ...(d.oa.mot && typeof d.oa.mot === 'object' ? { mot: d.oa.mot } : {}) });
        if (M && !t.membro) moApaga(o.id);
        return;
      }
      if (d.img) {
        mpDadosSalva(t, { efs: efsDe(t).map(x => (x.id === d.img[0] ? { ...x, img: +d.img[1] || 0 } : x)) });
        if (M && !t.membro) moApaga(o.id);
        return;
      }
      if (d.rm) {
        efTira(t.id, d.rm);
        if (M && !t.membro) moApaga(o.id);
        return;
      }
      const po = efPoe(t, d.add || [], d.de, d.ef);
      if (po.length || d.ef) sesAvisoTxt('🎭 ' + mpInfo(t).nome + ': ' + [po.map(condNm).join(', '), d.de].filter(Boolean).join(' · '));
      if (M && !t.membro) moApaga(o.id);
    });
}
function efEu(ef, nome) {
  if (!SES || !ef) return;
  const mt = aoeMeuTok();
  if (!mt) return;
  const pat = {};
  if (ef.condEu && ef.condEu.length) pat.cond = [...new Set([...((mt.dados || {}).cond || []), ...ef.condEu])];
  if (ef.vinv != null && ef.vinv !== '') pat.vinv = { on: true, r: +ef.vinv || 0, de: nome };
  if (ef.plano) pat.plano = ef.plano === 'material' ? undefined : ef.plano;
  if (Object.keys(pat).length) mpDadosSalva(mt, pat);
}
/* modal de magia personalizada na ficha */
const MC_AREAS = [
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
  MC_ALAB = {
    cone: 'Comprimento (m)',
    linha: 'Comprimento (m)',
    esfera: 'Raio (m)',
    cilindro: 'Raio (m)',
    cubo: 'Lado (m)',
    emanacao: 'Raio (m)',
    muralha: 'Comprimento (m)',
    quadrado: 'Lado (m)'
  };
function mcAlcGuess(d) {
  const a = String(d.a || ''),
    o = { t: 'pessoal', m: '', f: '', as: '', aw: '' };
  if (d.alc) {
    Object.assign(o, { t: d.alc.t || 'pessoal', m: d.alc.m || '' });
  } else if (/toque/i.test(a)) o.t = 'toque';
  else if (/vis[ãa]o|vista/i.test(a)) o.t = 'vista';
  else if (/ilimit/i.test(a)) o.t = 'ilim';
  else if (/^\s*(\d+(?:[.,]\d+)?)\s*m/i.test(a)) {
    o.t = 'dist';
    o.m = a.match(/(\d+(?:[.,]\d+)?)/)[1].replace(',', '.');
  }
  if (d.ar && d.ar.f) {
    o.f = d.ar.f;
    o.as = d.ar.m || '';
    o.aw = d.ar.w || '';
  } else {
    const g = areaDe(a + ' ' + (d.res || ''), '');
    if (g) {
      o.f = g.muro ? 'muralha' : g.f === 'circ' ? (g.em ? 'emanacao' : 'esfera') : g.f === 'cubo' ? (g.livre ? 'quadrado' : 'cubo') : g.f;
      o.as = g.m;
      o.aw = g.w || '';
    }
  }
  return o;
}
function areaDeDef(ar) {
  if (!ar || !ar.f || !(+ar.m > 0)) return null;
  const m = +ar.m,
    w = +ar.w || 0,
    n = x => String(x).replace('.', ',');
  return (
    {
      cone: { f: 'cone', m, lab: 'Cone de ' + n(m) + ' m' },
      linha: { f: 'linha', m, w: w || 1.5, lab: 'Linha de ' + n(m) + ' × ' + n(w || 1.5) + ' m' },
      esfera: { f: 'circ', m, lab: 'Esfera de ' + n(m) + ' m de raio' },
      cilindro: { f: 'circ', m, lab: 'Cilindro de ' + n(m) + ' m de raio' },
      cubo: { f: 'cubo', m, lab: 'Cubo de ' + n(m) + ' m' },
      emanacao: { f: 'circ', m, em: 1, lab: 'Emanação de ' + n(m) + ' m' },
      muralha: { f: 'linha', m, w: w || 0.3, muro: 1, lab: 'Muralha de ' + n(m) + ' m' },
      quadrado: { f: 'cubo', m, livre: 1, lab: 'Quadrado de ' + n(m) + ' m' }
    }[ar.f] || null
  );
}
function areaSp(f, d, sp) {
  return d && d.ar && d.ar.f
    ? areaDeDef(d.ar)
    : areaDe(srdTxt(f, (d && d.n) || (sp && sp.nome)) || (d && d.res) || (sp && sp.desc) || '', (d && d.n) || (sp && sp.nome));
}
function magCustomHTML(i) {
  const f = F(),
    sp = i != null ? f.magias[i] : null,
    d = (sp && sp.def) || {};
  const ed = !!sp;
  EFT = clone(d.ef || {});
  return (
    `<h3>${ehSw(F()) ? (ed ? 'Editar poder personalizado' : 'Poder personalizado') : ed ? 'Editar magia personalizada' : 'Magia personalizada'}</h3>
` +
    ` <div class="mini">` +
    `<div style="grid-column:span 2">` +
    `<label for="mc-n">Nome</label><input id="mc-n" maxlength="60" value="${esc(sp ? sp.nome : '')}" placeholder="Ex.: Lâmina Wuju">` +
    `</div><div><label for="mc-l">Círculo</label><select id="mc-l">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option value="${n}"${sp && +sp.nv === n ? ' selected' : ''}>${n ? n + 'º' : ehSw(F()) ? 'À vontade' : 'Truque'}</option>`).join('')}</select>` +
    `</div></div>
 <div class="mini"><div><label for="mc-t">Tempo</label><input id="mc-t" value="${esc(d.t || '')}" placeholder="Ação">` +
    `</div><div><label for="mc-du">Duração</label><input id="mc-du" value="${esc(d.dur || '')}" placeholder="Instantânea">` +
    (`</div></div>
 ${(() => {
   const g = mcAlcGuess(d),
     it = (f.itens || []).filter(x => +x.max > 0);
   return (
     `<div class="mini"><div><label for="mc-at">Alcance</label><select id="mc-at" data-mcal>${[
       ['pessoal', 'Pessoal'],
       ['toque', 'Toque'],
       ['dist', 'Distância'],
       ['vista', 'Visão'],
       ['ilim', 'Ilimitado']
     ]
       .map(([k, n]) => `<option value="${k}"${g.t === k ? ' selected' : ''}>${n}</option>`)
       .join('')}</select>` +
     (`</div><div id="mc-amw"${g.t === 'dist' ? '' : ' hidden'}><label for="mc-am">Metros</label><input id="mc-am" type="number" inputmode="decimal"` +
       ` step="1.5" min="0" value="${esc(g.m || '')}" placeholder="18">`) +
     `</div></div>
 <div class="mini"><div><label for="mc-af">Área</label><select id="mc-af" data-mcal>${MC_AREAS.map(([k, n]) => `<option value="${k}"${g.f === k ? ' selected' : ''}>${n}</option>`).join('')}</select>` +
     `</div><div id="mc-asw"${g.f ? '' : ' hidden'}><label for="mc-as" id="mc-asl">${MC_ALAB[g.f] || 'Tamanho (m)'}</label>` +
     `<input id="mc-as" type="number" inputmode="decimal" step="1.5" min="0" value="${esc(g.as || '')}" placeholder="6">` +
     `</div><div id="mc-aww"${g.f === 'linha' || g.f === 'muralha' ? '' : ' hidden'}><label for="mc-aw">Largura (m)</label>` +
     `<input id="mc-aw" type="number" inputmode="decimal" step="0.3" min="0" value="${esc(g.aw || '')}" placeholder="${g.f === 'muralha' ? '0,3' : '1,5'}">` +
     (`</div></div>
 <p class="mute" style="font-size:12px;margin:2px 0 6px">Com a área preenchida, a magia já abre a mira no mapa ao conjurar.</p>
` +
       ` <div class="mini">`) +
     (`<div><label for="mc-cd">CD fixa <span class="mute" style="font-weight:500">(opcional)</span></label><input id="mc-cd" type="number"` +
       ` inputmode="numeric" min="1" max="40" value="${esc(d.cd || '')}" placeholder="usa a sua CD">`) +
     `</div><div><label for="mc-cg">Gasta carga de</label><select id="mc-cg"><option value="">— nenhum item —</option>${it.map(x => `<option${d.carga === x.n ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}${d.carga && !it.some(x => x.n === d.carga) ? `<option selected>${esc(d.carga)}</option>` : ''}</select>` +
     `</div></div>
 ${it.length ? '' : '<p class="mute" style="font-size:12px;margin:0 0 6px">Para gastar cargas, o item ' + 'precisa ter “Cargas máximas” no Inventário.</p>'}`
   );
 })()}
` +
      ` <label class="row" style="gap:8px;cursor:pointer;margin:6px 0">`) +
    `<input type="checkbox" id="mc-c"${d.conc ? ' checked' : ''} style="width:20px;min-height:20px"> Concentração</label>
 <div class="mini">` +
    `<div><label for="mc-k">Efeito principal</label><select id="mc-k">${[
      ['', 'Nenhum (só utilidade)'],
      ['ATQ', 'Ataque mágico'],
      ['FOR', 'Salvaguarda de FOR'],
      ['DES', 'Salvaguarda de DES'],
      ['CON', 'Salvaguarda de CON'],
      ['INT', 'Salvaguarda de INT'],
      ['SAB', 'Salvaguarda de SAB'],
      ['CAR', 'Salvaguarda de CAR'],
      ['AUTO', 'Dano automático'],
      ['CURA', 'Cura'],
      ['TEMP', 'PV temporários']
    ]
      .map(([k, n]) => `<option value="${k}"${(d.kind || (sp && sp.dano && !sp.def ? 'AUTO' : '')) === k ? ' selected' : ''}>${n}</option>`)
      .join('')}</select>` +
    `</div><div><label for="mc-d">Dados</label><input id="mc-d" value="${esc(d.dado || (sp && sp.dano) || '')}" placeholder="3d8 ou 2d4+mod">` +
    `</div><div><label for="mc-tp">Tipo de dano</label><input id="mc-tp" value="${esc(d.tipo || '')}" placeholder="fogo" list="mc-tps">` +
    `<datalist id="mc-tps">${DTIPOS.map(x => `<option value="${x}">`).join('')}</datalist></div><div><label for="mc-up">Por círculo acima</label>` +
    `<input id="mc-up" value="${esc(d.up || '')}" placeholder="1d8"></div></div>
 <div><label for="mc-r">Descrição</label>` +
    (`<textarea id="mc-r" style="min-height:90px" placeholder="O que a magia faz. Se for em área, escreva o formato e o tamanho (ex.: “Esfera` +
      ` de 6 m de raio”) que a mesa usa para mirar.">${esc(d.res || '')}</textarea>`) +
    (`</div>
 ${efEdHTML(EFT)}
 <p class="mute" style="font-size:12px;margin:8px 0 0" id="mc-err"></p>
 <div class="row" style="justify-content:space-between;gap:8px;margin-top:10px">${ed ? `<button class="btn ghost" data-a="mgrm" data-v="${i}" style="color:var(--acc)">Tirar da ficha</button>` : '<span></span>'}<span` +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="mcsalva"${ed ? ` data-v="${i}"` : ''}>Salvar</button>` +
    `</span></div>`
  );
}
function infoMag(i) {
  const f = F(),
    c = calc(f),
    sp = f.magias[i],
    d = spDef(f, sp.nome),
    st = spStats(f, c, sp);
  const dm = dmgExpr(sp, d, c, st, +sp.nv);
  modal(
    `<h3>${esc(sp.nome)}${sp.def || (!d && !sp.tag) ? ` <button class="btn sm ghost" data-a="mcedit" data-v="${i}">✏ Editar</button>` : ''}</h3>${
      d
        ? `<p class="mute" style="margin:0">${d.nv ? d.nv + 'º círculo' : ehSw(f) ? 'À vontade' : 'Truque'} de ${esc(d.esc)}${d.rit ? ' (ritual)' : ''}</p>
` +
          ` <div class="mini">` +
          `<div><label>Tempo</label>${esc(d.t)}</div><div><label>Alcance</label>${esc(d.a)}</div><div><label>Duração</label>${d.conc ? 'Concentração, ' : ''}${esc(d.dur)}</div>` +
          `</div>${spTexto(f, d)}`
        : `<p class="mute" style="margin:0">${ehSw(f) ? 'Poder personalizado.' : 'Magia personalizada.'}</p>`
    }
` +
      ` <div class="info">${d && SVN[d.kind] ? `Salvaguarda de ${AN[SVN[d.kind]]} · CD ${st.dc}` : d && d.kind === 'ATQ' ? `Ataque mágico ${sg(st.atk)}` : `CD ${st.dc} · ataque ${sg(st.atk)}`}${dm ? ` · ${d && d.kind === 'CURA' ? 'cura' : d && d.kind === 'TEMP' ? 'PV temporários' : 'dano'} ${esc(dm)}${d && d.tipo ? ' ' + esc(d.tipo) : ''}` : ''}${d && d.raios ? ` · ${tier(c.lvl)} raio(s)` : ''}</div>${d && d.ef && efTxt(d.ef) ? `<div class="info">🎭 ${esc(efTxt(d.ef))}</div>` : ''}
` +
      ` ${c.casters.length > 1 && !sp.tag ? `<div><label for="mg-cls">Conjurar como</label><select id="mg-cls" data-mcls="${i}">${c.casters.map(x => `<option value="${x.c}"${(sp.cls || defCls(f, c)) === x.c ? ' selected' : ''}>${esc(x.n)}</option>`).join('')}</select>` + `</div>` : ''}
` +
      ` <div>` +
      `<label for="mg-ab">Atributo usado nesta magia</label><select id="mg-ab" data-mab="${i}"><option value="">Padrão da classe</option>${A.map(a => `<option value="${a}"${sp.ab === a ? ' selected' : ''}>${AN[a]}</option>`).join('')}</select>` +
      `<p class="mute" style="font-size:13px;margin:4px 0 0">Para magias de talentos (Iniciado em Magia, Toque Feérico…) que usam outro atributo.</p>` +
      `</div>
 <div style="border-top:1px solid var(--line);padding-top:10px"><label>Usos sem gastar espaço</label>` +
      `<p class="mute" style="font-size:13px;margin:0 0 6px">Para magias de talentos, espécie ou itens que podem ser lançadas algumas vezes de graça.</p>` +
      (`<div class="row" style="gap:8px"><input id="mu-max" type="number" min="0" max="20" inputmode="numeric" value="${sp.usos ? +sp.usos.max || 0 : 0}"` +
        ` aria-label="Quantidade de usos" style="max-width:90px">`) +
      `<select id="mu-r" aria-label="Quando recupera" style="max-width:220px">${[
        ['longo', 'por descanso longo'],
        ['curto', 'por descanso curto'],
        ['dia', 'por dia (alvorada)'],
        ['nunca', 'não recupera']
      ]
        .map(([k, n]) => `<option value="${k}"${((sp.usos && sp.usos.r) || 'longo') === k ? ' selected' : ''}>${n}</option>`)
        .join('')}</select>` +
      `<button class="btn sm" data-a="musalva" data-v="${i}">Salvar</button></div></div>
 <div class="row" style="justify-content:flex-end">` +
      `<button class="btn" data-a="fechamodal">Fechar</button><button class="btn pri" data-a="cast" data-v="${i}">${+sp.nv ? termoDoModo('conjurar', f) : 'Usar'}</button>` +
      `</div>`
  );
}
/* Metamagia: escolha antes de conjurar; gasta os Pontos de Feitiçaria ao conjurar */
const METAL = () => {
  try {
    const G = ESC.G || {};
    const g = Array.isArray(G) ? G.find(x => x.id === 'metamagia') : G.metamagia;
    return (g && g.o) || [];
  } catch (e) {
    return [];
  }
};
const META_CUSTO = (k, f, nv) => {
  const v14 = f.sis === '2014';
  return { elevada: v14 ? 3 : 2, acelerada: 2, buscadora: v14 ? 2 : 1, duplicada: v14 ? Math.max(1, +nv || 0) : 1 }[k] || 1;
};
function metaDe(f) {
  return [...new Set([...((f.esc || {}).metamagia || []), ...((f.esc || {}).metamagia24 || [])])].filter(k => METAL().some(x => x[0] === k));
}
function metaHTML(f, sp) {
  const L = metaDe(f);
  if (!L.length || !nvCl(f, 'feiticeiro')) return '';
  CB.meta = new Set();
  const c = calc(f),
    R_ = allRes(f, c).find(x => x.id === 'pontos'),
    liv = R_ ? R_.max - (+(f.res || {}).pontos || 0) : 0;
  return (
    `<div style="margin:10px 0 4px"><small class="mute">Metamagia (${liv} ponto${liv === 1 ? '' : 's'})</small>` +
    `<div class="chips" style="margin-top:4px">${L.map(k => {
      const x = METAL().find(y => y[0] === k);
      return (
        `<button class="chip" data-a="metasel" data-v="${k}" data-n="${+sp.nv || 0}" title="${esc(x[3])}">${esc(x[1].replace('Magia ', ''))} ·` +
        ` ${META_CUSTO(k, f, sp.nv)}</button>`
      );
    }).join('')}</div>` +
    `</div>`
  );
}
function metaGasta(f, nv) {
  const S = CB.meta;
  CB.meta = null;
  if (!S || !S.size) return null;
  const c = calc(f),
    R_ = allRes(f, c).find(x => x.id === 'pontos'),
    liv = R_ ? R_.max - (+(f.res || {}).pontos || 0) : 0,
    L = [...S],
    tot = L.reduce((a, k) => a + META_CUSTO(k, f, nv), 0);
  if (tot > liv) {
    sesAvisoTxt('Pontos de Feitiçaria insuficientes para ' + L.map(k => METAL().find(x => x[0] === k)[1]).join(' + ') + ' (' + tot + ' de ' + liv + ').');
    return false;
  }
  f.res = f.res || {};
  f.res.pontos = (+f.res.pontos || 0) + tot;
  if (S.has('acelerada') && CB.mag && CB.mag.g) CB.mag.g = { ...CB.mag.g, tp: 'bo' };
  // Elevada: a próxima salvaguarda pedida (svPedir) dá desvantagem ao alvo; Estendida (2024): vantagem para manter esta concentração (doCast)
  CB.metaElevada = S.has('elevada') ? Date.now() : 0;
  CB.metaEstendida = S.has('estendida') && f.sis !== '2014';
  sesAvisoTxt(
    '✨ Metamagia: ' +
      L.map(k => METAL().find(x => x[0] === k)[1]).join(' + ') +
      ' (−' +
      tot +
      ' ponto' +
      (tot > 1 ? 's' : '') +
      '). ' +
      L.map(k =>
        METAL()
          .find(x => x[0] === k)[3]
          .replace(/^[^:]*: /, '')
      ).join(' ')
  );
  return true;
}
function castMenu(i, pronto) {
  const f = F(),
    c = calc(f),
    sp = f.magias[i],
    nv = +sp.nv,
    d = spDef(f, sp.nome);
  if (!pronto) {
    const Q = tipoPergunta(d);
    if (Q && !(CB.tpE && CB.tpE.i === i && CB.tpE.ok)) {
      CB.tpE = null;
      modal(
        `<h3>✦ ${esc(sp.nome)}</h3><p>${magOp(d) ? magOp(d).q : MAG_DEFESC[d.n.toLowerCase()] ? 'Proteger contra qual tipo?' : 'Qual tipo de dano?'}</p>` +
          `<div class="chips">${Q.map(t => `<button class="chip" data-a="magtipo" data-v="${i}" data-k="${t}">${t}</button>`).join('')}</div>` +
          `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
          `</div>`
      );
      return;
    }
    if (!Q) CB.tpE = null;
  }
  {
    const tk = tokDaFicha(),
      e = ecoLig(tk) ? ecoDe(tk) : {};
    if (e.rai && e.rai.q > 0 && e.rai.n === sp.nome && (iniVezTok(tk) || SES.souMestre)) {
      CB.mag = null;
      CB.rai = e.rai;
      doCast(i, 'free', e.rai.lv);
      return;
    }
  }
  if (!pronto) {
    const tk = tokDaFicha(),
      lig = ecoLig(tk),
      tp = ecoMagTp(d),
      of = (d && (d.kind === 'ATQ' || SVN[d.kind])) || (!d && sp.dano);
    if (!(lig && tp === 're' && !cbMinhaVez() && iniLigada()) && (of || (lig && tp)) && !cbPode(() => castMenu(i))) return;
    if (
      !(lig && tp === 're' && !cbMinhaVez() && iniLigada()) &&
      tk &&
      d &&
      (d.kind === 'ATQ' ||
        ((SVN[d.kind] || (d.kind === 'AUTO' && d.dado && !MAG_EXTRA.has(d.n.toLowerCase()) && !LAMX[d.n.toLowerCase()] && !destruicaoDe(d.n))) &&
          !areaSp(f, d, sp) &&
          !zonaDe(d, sp))) &&
      !atkConf(d.kind === 'ATQ' || MP.alvos.size ? alcMagia(d) : null, tk, () => castMenu(i), { varios: d.kind !== 'ATQ' })
    )
      return;
    const seg = g => {
      CB.mag = { i, g };
      const e = lig ? ecoDe(tk) : {},
        v14 = f.sis === '2014';
      const av =
        !lig || !g || g.tp === 're' || !cbMinhaVez()
          ? ''
          : !v14 && nv && e.mgs
            ? 'Você já gastou um espaço de magia neste turno. Na regra 2024, só dá para conjurar ' +
              'uma magia com espaço por turno (truques e magias sem espaço continuam livres).'
            : v14 && ((e.mgb && nv) || (g.tp === 'bo' && e.mgs))
              ? 'Quem conjura uma magia de ação bônus só pode conjurar, no mesmo turno, truques com tempo de 1 ação.'
              : '';
      if (av) {
        modal(
          `<h3>✦ Segunda magia no turno</h3><p>${av}</p><div class="row" style="justify-content:flex-end;gap:8px">` +
            `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="castja" data-v="${i}">Conjurar mesmo assim</button>` +
            `</div>`
        );
        return;
      }
      castMenu(i, true);
    };
    ecoPede(lig ? tp : null, seg, { src: tk || undefined });
    return;
  }
  const cgIt = sp.def && sp.def.carga ? (f.itens || []).find(x => x.n === sp.def.carga) : null;
  if (!nv && !(sp.usos && +sp.usos.max) && !cgIt) {
    doCast(i, 'free', 0);
    return;
  }
  const op = ehSw(f) ? swOpcoesPontos(f, c, i, nv) : []; /* SW5e: um botão por círculo, pago com pontos */
  c.slots.forEach((q, j) => {
    const L = j + 1,
      left = q - (+f.slots[L] || 0);
    if (L >= nv && left > 0)
      op.push(`<button class="btn" data-a="docast" data-v="${i}" data-k="slot" data-l="${L}">Espaço de ${L}º <span class="mute">(${left})</span></button>`);
  });
  if (c.pact && c.pact.lv >= nv && c.pact.q - (+f.pactUsed || 0) > 0)
    op.push(
      `<button class="btn" data-a="docast" data-v="${i}" data-k="pact" data-l="${c.pact.lv}">Pacto ${c.pact.lv}º <span class="mute">(${c.pact.q - (+f.pactUsed || 0)})</span>` +
        `</button>`
    );
  if (d && d.rit) op.push(`<button class="btn" data-a="docast" data-v="${i}" data-k="free" data-rit="1" data-l="${nv}">Como ritual (+10 min)</button>`);
  if (cgIt)
    op.unshift(
      `<button class="btn pri" data-a="docast" data-v="${i}" data-k="carga" data-l="${nv}" ${+cgIt.cg >= custoDaCarga(sp) ? '' : 'disabled'}>` +
        `Usar ${custoDaCarga(sp)} carga${custoDaCarga(sp) > 1 ? 's' : ''} <span` +
        ` style="opacity:.8">(${+cgIt.cg || 0}/${cgIt.max} · ${esc(cgIt.n)})</span>` +
        `</button>`
    );
  {
    const rk =
        f.sis !== '2014' &&
        (resDaMagiaGratis(f, c, sp.nome) ||
          ((sp.cls || defCls(f, c)) === 'clerigo' && +sp.nv >= 1 && +sp.nv <= 5 && allRes(f, c).some(x => x.id === 'interv') ? 'interv' : null)),
      q = rk ? resLivre(f, c, rk) : 0;
    if (rk && allRes(f, c).some(x => x.id === rk))
      op.unshift(
        `<button class="btn pri" data-a="docast" data-v="${i}" data-k="res" data-r="${rk}" data-l="${nv}" ${q > 0 ? '' : 'disabled'}>Grátis <span` +
          ` style="opacity:.8">(${q} até o descanso longo)</span>` +
          `</button>`
      );
  }
  if (sp.usos && +sp.usos.max) {
    const lf = +sp.usos.max - (+sp.usos.u || 0);
    op.unshift(
      `<button class="btn pri" data-a="docast" data-v="${i}" data-k="uso" data-l="${nv}" ${lf > 0 ? '' : 'disabled'}>Uso sem espaço <span style="opacity:.8">(${lf}/${sp.usos.max})</span>` +
        `</button>`
    );
  }
  modal(
    `<h3>Conjurar ${esc(sp.nome)}</h3><p class="mute" style="margin:0">${d && d.up ? `Em círculo maior: +${esc(d.up)} por círculo acima do ${nv}º.` : ehSw(f) ? 'Escolha o círculo: cada um custa círculo + 1 pontos.' : 'Escolha de onde sai a energia.'}</p>
` +
      ` ${metaHTML(f, sp)}<div class="row">${op.join('') || '<span style="color:var(--acc);font-weight:700">' + (ehSw(f) ? 'Sem pontos suficientes.' : 'Sem espaços disponíveis.') + '</span>'}</div>${SES && d && (SVN[d.kind] || (zonaDe(d, sp) && cbOn('zon'))) && areaSp(f, d, sp) ? `<label class="row" style="gap:8px;cursor:pointer;margin:2px 0"><input type="checkbox" id="cm-area"${areaAuto() ? ' checked' : ''} data-cmarea` + ` style="width:20px;min-height:20px"> 🎯 Mirar a área no mapa <span class="mute" style="font-size:12px">(${esc(areaSp(f, d, sp).lab)})</span>` + `</label>` : ''}
` +
      ` <div class="row" style="justify-content:space-between">` +
      `<button class="btn ghost" data-a="docast" data-v="${i}" data-k="free" data-l="${nv}">${ehSw(f) ? 'Sem gastar pontos' : 'Sem gastar espaço'}</button>` +
      `<button class="btn" data-a="fechamodal">Cancelar</button></div>`
  );
}
/* Explosão Repulsiva: o acerto empurra o alvo 3 m (2014: cada raio da Rajada Mística; 2024: truque de bruxo com ataque).
   Vira o efeito do acerto (extra.ef em rollD20 → condPede → empurra). */
function explosaoRepulsiva(f, sp, tk) {
  if (!SES || !tk) return null;
  const inv = (f.inv || []).map(k => k.split('#')[0]),
    nome = semAc(sp.nome || '').toLowerCase(),
    rajada = nome === 'rajada mistica' || nome === 'eldritch blast';
  const vale = (inv.includes('repuls') && rajada) || (inv.includes('repuls24') && +sp.nv === 0 && (sp.cls === 'bruxo' || rajada));
  return vale ? { src: tk.id, emp: 1, mt: 3 } : null;
}
function doCast(i, modo, lv) {
  const cmA = CB.cmA != null ? CB.cmA : $('#cm-area') ? $('#cm-area').checked : null;
  CB.cmA = null;
  const f = F(),
    c = calc(f),
    sp = f.magias[i],
    // "Usar de novo" enquanto concentra (166-magia-de-novo): sem contramágica, invocação, zona nem nova concentração
    deNovo = CB.deNovo && CB.deNovo.nome === sp.nome ? CB.deNovo : null,
    d = (() => {
      const q0 = spDef(f, sp.nome),
        q = q0 && deNovo && deNovo.d ? { ...q0, ...deNovo.d } : q0,
        e = CB.tpE && CB.tpE.i === i ? CB.tpE.t : null;
      CB.tpE = null;
      if (!q) return q;
      if (e) return { ...q, tipo: e, tpE: e };
      if (/aleat/i.test(q.tipo || '')) return { ...q, tipo: TP_CAOS[rnd(8) - 1] };
      if (/proj[ée]til/i.test(q.tipo || '')) return { ...q, tipo: 'perfurante' };
      return q;
    })(),
    nv = +sp.nv;
  CB.deNovo = null;
  lv = +lv || nv;
  if (modo === 'slot') f.slots[lv] = (+f.slots[lv] || 0) + 1;
  if (modo === 'pact') f.pactUsed = (+f.pactUsed || 0) + 1;
  if (modo === 'pontos' && !swGastaPontos(f, c, sp, lv)) return; /* SW5e */
  if (modo === 'slot' || modo === 'pact') protecaoArcanaAoConjurar(f, c, spDef(f, sp.nome), lv); /* Abjurador (190-subclasses-mesa) */
  const cgX = modo === 'carga' && sp.def && sp.def.carga ? (f.itens || []).find(x => x.n === sp.def.carga) : null;
  if (modo === 'carga') {
    if (!cgX || !(+cgX.cg >= custoDaCarga(sp))) {
      show({ label: sp.nome, total: '—', det: 'Sem cargas.' });
      return;
    }
    cgX.cg = +cgX.cg - custoDaCarga(sp);
  }
  if (!CB.semConj && SES && !deNovo) conjReage(tokDaFicha());
  const tkE = tokDaFicha(),
    gE = CB.mag && CB.mag.i === i ? CB.mag.g : null,
    raC = CB.rai,
    ecoAnt = tkE && ecoK(tkE) ? ecoDe(tkE) : null;
  CB.mag = null;
  CB.rai = null;
  if (tkE) {
    efAtacou(tkE, [], true);
    if (gE) {
      ecoGasta(gE, tkE);
      if (gE.tp !== 're' && ecoAnt) {
        const p = {};
        if (nv && (modo === 'slot' || modo === 'pact')) p.mgs = 1;
        if (gE.tp === 'bo') p.mgb = 1;
        if (Object.keys(p).length) ecoSet(tkE, p);
      }
    }
  }
  if (!deNovo) {
    const vn = String(sp.nome || '').toLowerCase();
    if (SES && /forma et[ée]rea|etereidade|etherealness/.test(vn)) {
      const mt = aoeMeuTok();
      if (mt)
        mpDadosSalva(mt, { plano: 'etereo' }).then(() =>
          sesAvisoTxt(
            '👻 Você está no Plano Etéreo: vê o Plano Material desbotado e só criaturas etéreas ' +
              '(ou quem enxerga o invisível) te veem. Volte em seu token → 🌀 Plano.'
          )
        );
    }
    if (SES && /^encontrar montaria$|^find steed$/.test(vn)) corcelCria(f, lv);
    if (SES && /^dissipar magia$|^dispel magic$/.test(vn)) dissiparMagia(f, c, sp, lv); // 167-dissipar-reviver
    if (SES && /^revivificar$|^revivify$/.test(vn)) revivificar(sp);
    if (SES && invChave(vn)) invCria(f, lv, invChave(vn), null, sp.nome);
    if (SES && /^animar objetos$|^animate objects$/.test(vn) && f.sis !== '2014' && $('#mapa')) setTimeout(() => modal(animarObjetosHTML(f, lv, sp.nome)), 80);
    if (SES && /^piscar$|^blink$/.test(vn)) {
      const mt = aoeMeuTok();
      if (mt)
        mpDadosSalva(mt, { piscar: { on: true, sis: f.sis === '2014' ? '2014' : '2024' } }).then(() =>
          sesAvisoTxt(
            '👻 Piscar ativo: no fim de cada turno seu o app rola ' +
              (f.sis === '2014' ? '1d6 (4+)' : '1d20 (11+)') +
              ' para ver se você some para o Plano Etéreo até o seu próximo turno. Desligue no seu token.'
          )
        );
    }
    if (SES && /ver o invis|enxergar (o )?invis|see invis|vis[ãa]o da verdade|true seeing/.test(vn)) {
      const mt = aoeMeuTok();
      if (mt)
        mpDadosSalva(mt, { vinv: { on: true, r: /verdade|true/.test(vn) ? 36 : 0, de: sp.nome } }).then(() =>
          sesAvisoTxt(
            '👁 ' +
              sp.nome +
              ': você agora enxerga criaturas invisíveis' +
              (/verdade|true/.test(vn) ? ' a até 36 m' : '') +
              '. Para desligar, toque no seu token → “Vê invisível”.'
          )
        );
    }
  }
  const ef = efMagia(f, d, sp),
    efC = efTemX(ef) ? ef.cond || [] : null,
    efQ = (ef && ef.quando) || 'falha';
  efEu(ef, sp.nome);
  let aviso = '';
  if (ef && efTxt(ef)) aviso += ' · 🎭 ' + efTxt(ef);
  if (d && d.conc && !deNovo) {
    if (f.conc && f.conc !== sp.nome) aviso = ' · encerrou ' + f.conc;
    f.conc = sp.nome;
    f.concNv = lv;
    f.concEstendida = CB.metaEstendida ? sp.nome : '';
    CB.metaEstendida = false;
    // dano extra preso a esta concentração (Marca do Caçador, Bruxaria...): conjurar de novo liga, mesmo se foi desligado à mão
    DMGX(f, c).forEach(o => {
      if (o.conc && f.dmgX && semAc(o.conc).toLowerCase() === semAc(sp.nome).toLowerCase()) delete f.dmgX[o.id];
    });
  }
  const st = spStats(f, c, sp),
    efM = efC ? efMolde(ef, d, sp, st, d ? d.kind : '') : null;
  /* efeito que se repete por nível do espaço: guarda quantas vezes no molde, antes de calcular o dano */
  if (efM && ef.retN) efM.ret = String(ef.retN * Math.max(1, +lv || 1));
  const dm = dmgExpr(sp, d, c, st, lv),
    lab = sp.nome + (nv && lv > nv ? ` (${lv}º)` : '');
  const kind = ef && ef.kd != null ? ef.kd : d ? d.kind : sp.dano ? 'AUTO' : '';
  if (kind === 'TEMP' && dm) {
    const r = rollExpr(dm),
      g = tempGanha(f, r.total, sp.nome);
    save(f);
    if (efC && ef.eu && SES && tkE) condPede([tkE.id], efC, sp.nome, efM);
    closeModal();
    renderFicha();
    show({ label: lab + ' · PV temporários', total: g.ok ? '+' + r.total : r.total, det: r.det + ' · ' + g.txt + aviso });
    return;
  }
  save(f);
  closeModal();
  const frEra = SES && FR.ab && view === 'sessao';
  if (frEra) frFecha();
  renderFicha();
  {
    const LX = LAMX[String((d && d.n) || sp.nome).toLowerCase()];
    if (LX) {
      lamEscolhe(f, c, LX, lab, st.ab, aviso, (d && d.n) || sp.nome);
      return;
    }
  }
  const nRai = kind !== 'ATQ' ? 1 : d.raios ? tier(c.lvl) : /^raio ardente$/i.test(d.n || sp.nome) ? 3 + Math.max(0, lv - 2) : 1,
    iRai = raC ? nRai - raC.q + 1 : 1;
  if (nRai > 1 && tkE && ecoLig(tkE)) {
    const q = raC ? raC.q - 1 : nRai - 1;
    ecoSet(tkE, { rai: q > 0 ? { n: sp.nome, q, lv } : undefined });
    if (q > 0)
      setTimeout(
        () => sesAvisoTxt('✨ ' + sp.nome + ': falta' + (q > 1 ? 'm ' : ' ') + q + ' raio(s). Toque na magia de novo para o próximo, sem gastar nada.'),
        300
      );
  }
  if (kind === 'ATQ') {
    const XM = DMGX(f, c).filter(o => o.mag && dxOn(f, o)),
      BM = bonAtk({ pA: XM }),
      repulsiva = explosaoRepulsiva(f, sp, tkE);
    rollD20('Ataque mágico · ' + lab + (nRai > 1 ? ` (raio ${iRai} de ${nRai})` : '') + (BM.txt ? ' (' + BM.txt + ')' : ''), st.atk + BM.v, {
      ...(st.adv ? { adv: true } : {}),
      ataque: true,
      cbOk: true,
      ecoOk: true,
      src: tkE ? tkE.id : undefined,
      fxMag: true,
      tipo: (d && d.tipo) || '',
      crit: 20,
      cond: efC && efQ !== 'sempre' ? efC : repulsiva ? [] : null,
      ef: efM || repulsiva,
      efn: sp.nome,
      alc: { ...alcMagia(d), mag: 1 },
      after: dm ? { label: 'Dano · ' + lab, expr: dm, tipo: (d && d.tipo) || '', fl: 'ms' + ignDe(f, { mag: 1 }) } : null
    });
    if (efC && efQ === 'sempre' && SES && MP.alvos && MP.alvos.size) condPede([...MP.alvos], efC, sp.nome, efM);
    return;
  }
  if (kind === 'CURA' && dm) {
    try {
      // Curandeiro (2024): 1 nos dados de cura vira 2 (rola de novo, aqui como piso)
      const r = rollExpr(dm, false, f.sis !== '2014' && temTal(f, ['curandeiro']) ? 2 : 0),
        vd = skDe(f, 'clerigo') === 'vida' && nvCl(f, 'clerigo') >= (f.sis === '2014' ? 1 : 3) && +lv >= 1 ? 2 + +lv : 0,
        cv = vd && nvCl(f, 'clerigo') >= 6,
        tot = r.total + vd,
        dv = vd ? ' +' + vd + ' (Discípulo da Vida)' : '';
      const A_ = curaAlvos();
      if (+lv >= 1 && (modo === 'slot' || modo === 'pact')) calice(f, c); // Forma Estrelada (190-subclasses-mesa)
      if (A_.length) {
        MP.dnPend = { alvos: A_, v: tot, cura: 1, tipo: '', de: sp.nome, nv: lv, ...(cv ? { cv: 2 + +lv } : {}) };
        show({ label: lab + ' · cura', total: tot, det: r.det + dv + aviso, aplica: true });
      } else show({ label: lab + ' · cura', total: tot, det: r.det + dv + aviso, after: { kind: 'heal', v: tot } });
    } catch (e) {}
    return;
  }
  if (efC && ef.eu && SES) {
    const al =
        ef.eu === 2
          ? []
          : [...MP.alvos].filter(id => {
              const t = MP.toks.get(id);
              return t && ladoDe(t) === (tkE ? ladoDe(tkE) : 'ali');
            }),
      me = tkE ? [tkE.id] : [];
    condPede(al.length ? al : me, efC, sp.nome, efM);
    if (al.length) alvoSet([...MP.alvos].filter(id => !al.includes(id)));
  } else if (efC && (efQ === 'sempre' || !SVN[kind]) && kind !== 'ATQ' && SES && MP.alvos && MP.alvos.size) {
    condPede([...MP.alvos], efC, sp.nome, efM);
  }
  const svC = efC && efQ === 'falha' && SVN[kind] ? efC : null;
  const usaAr = cmA !== null ? cmA : areaAuto(),
    zM = deNovo ? null : zonaMolde(f, d, sp, st, kind, dm),
    zT = !deNovo && zonaDe(d, sp) && cbOn('zon');
  const ar = usaAr && (SVN[kind] || zT) && SES && $('#mapa') ? areaSp(f, d, sp) : null;
  if (
    ar &&
    aoeIniciar({
      ...ar,
      mg: 1,
      frEra,
      canto: f.sis === '2014' && RX_CANTO.test((d && d.n) || sp.nome),
      nome: lab,
      z: zM,
      sv: SVN[kind],
      cd: st.dc,
      cond: svC,
      ef: svC ? efM : null,
      dano: dm ? { expr: dm, tipo: (d && d.tipo) || '', metade: metadeDe(nv, d && d.n, d), mg: 1, ig: ignDe(f, { mag: 1 }) } : null,
      inst: /instant/i.test((d && d.dur) || ''),
      estorna: () => {
        if (tkE && ecoAnt && ecoAnt.k === ecoK(tkE)) mpDadosSalva(tkE, { eco: ecoAnt });
        const g = F();
        if (!g) return;
        if (modo === 'slot') g.slots[lv] = Math.max(0, (+g.slots[lv] || 0) - 1);
        if (modo === 'pact') g.pactUsed = Math.max(0, (+g.pactUsed || 0) - 1);
        if (modo === 'carga') {
          const y = (g.itens || []).find(x => x.n === sp.def.carga);
          if (y) y.cg = Math.min(+y.max, (+y.cg || 0) + custoDaCarga(sp));
        }
        save(g);
        if (FR.ab || view === 'ficha') renderFicha();
      }
    })
  ) {
    if (aviso) sesAvisoTxt(aviso.replace(/^ · /, ''));
    return;
  }
  if (SVN[kind] && SES && MP.alvos && MP.alvos.size) {
    svPedir({
      mg: 1,
      at: SVN[kind],
      cd: st.dc,
      nome: lab,
      cond: svC,
      ef: svC ? efM : null,
      dano: dm ? { expr: dm, tipo: (d && d.tipo) || '', metade: metadeDe(nv, d && d.n, d), mg: 1, ig: ignDe(f, { mag: 1 }) } : null
    }).then(ok => {
      if (ok)
        show({
          label: lab,
          total: '🛡',
          det:
            'Salvaguarda de ' +
            AN[SVN[kind]] +
            ' CD ' +
            st.dc +
            ' pedida a ' +
            MP.alvos.size +
            ' alvo(s). ' +
            (dm ? 'O dano rola' : 'O resultado aparece') +
            ' no painel do mapa.' +
            aviso
        });
    });
    return;
  }
  if (SVN[kind]) {
    const s = `CD ${st.dc} · salvaguarda de ${AN[SVN[kind]]}`;
    if (dm) {
      try {
        const r = rollExpr(dm);
        show({
          label: lab + ' · ' + s,
          total: r.total,
          det: r.det + (metadeDe(nv, d && d.n, d) === true ? ` · metade: ${Math.floor(r.total / 2)}` : '') + aviso
        });
      } catch (e) {}
    } else show({ label: lab, total: 'CD ' + st.dc, det: 'Salvaguarda de ' + AN[SVN[kind]] + aviso });
    return;
  }
  if (dm && d && destruicaoConjurada(f, sp, lv)) {
    show({
      label: 'Conjurou ' + lab,
      total: '✦',
      det: 'O próximo acerto corpo a corpo leva +' + esc(dm) + (d.tipo ? ' de ' + esc(d.tipo) : '') + ' e o efeito.' + aviso
    });
    return;
  }
  if (dm && d && MAG_EXTRA.has(d.n.toLowerCase())) {
    show({
      label: 'Conjurou ' + lab,
      total: '✦',
      det: '+' + esc(dm) + (d.tipo ? ' de ' + esc(d.tipo) : '') + ' nos seus acertos: ligue em Bônus de combate, na aba Combate.' + aviso
    });
    return;
  }
  if (dm) {
    try {
      const al = SES ? [...MP.alvos].filter(id => MP.toks.has(id)) : [],
        mis = /^mísseis mágicos/i.test((d && d.n) || sp.nome) && al.length > 1;
      let r,
        vs = {};
      if (mis) {
        const nd = 2 + lv,
          L = [];
        let tot = 0;
        for (let k = 0; k < nd; k++) {
          const q = rollExpr('1d4+1');
          L.push(q.total);
          tot += q.total;
          const id = al[k % al.length];
          vs[id] = (vs[id] || 0) + q.total;
        }
        r = { total: tot, det: nd + ' dardos [' + L.join(', ') + '] divididos entre os alvos' };
      } else r = rollExpr(dm);
      if (al.length) MP.dnPend = { alvos: al, v: r.total, vs, tipo: tipoFl((d && d.tipo) || '', 'ms' + ignDe(f, { mag: 1 })), de: sp.nome };
      show({ label: lab + (d && d.tipo ? ' · ' + d.tipo : ''), total: r.total, det: r.det + aviso, aplica: al.length > 0 });
    } catch (e) {
      show({ label: lab, total: '✦', det: 'Conjurada' + aviso });
    }
    return;
  }
  show({ label: 'Conjurou', total: '✦', det: esc(lab) + (modo === 'slot' || modo === 'pact' ? ` · espaço de ${lv}º gasto` : '') + aviso });
}
/* Conjurador de Guerra (2014 e 2024): vantagem nas salvaguardas de CON para manter a concentração */
function conjuradorDeGuerra(f, V) {
  if (temTal(f, ['guerra', 'guerra14']) && !V.v.includes('Conjurador de Guerra')) V.v.push('Conjurador de Guerra');
  // Magia Estendida (2024): vantagem para manter a concentração na magia estendida
  if (f.conc && f.concEstendida === f.conc && !V.v.includes('Magia Estendida')) V.v.push('Magia Estendida');
  return V;
}
function rollConc(dc) {
  const f = F(),
    c = calc(f),
    vm = vanM(conjuradorDeGuerra(f, { v: [], d: [] }), modo === 1, modo === -1),
    a = rnd(20),
    b = vm ? rnd(20) : null,
    nat = vm === 1 ? Math.max(a, b) : vm === -1 ? Math.min(a, b) : a,
    t = nat + c.sv.con,
    ok = t >= dc;
  const nome = f.conc;
  if (!ok) {
    f.conc = '';
    save(f);
    renderFicha();
  }
  show({
    label: `Concentração (CD ${dc})`,
    total: t,
    det: `d20[${a}${b ? ',' + b : ''}] ${sg(c.sv.con)} · ` + (ok ? 'manteve ' + esc(nome) : 'perdeu ' + esc(nome)),
    nat
  });
}
