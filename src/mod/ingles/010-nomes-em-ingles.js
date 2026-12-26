/* ================= NOMES EM INGLÊS DO CONTEÚDO =================
   Tabelas "nome em inglês = chave do site" de classes, subclasses, espécies, antecedentes e talentos. Servem a duas coisas:
   - o leitor de PDF (mod/importar) reconhece fichas escritas em inglês;
   - as buscas do site (Tomo, lista de fichas, talentos, características da ficha) acham "Wizard", "Sentinel" ou "Hill Dwarf".
   As buscas da base chegam aqui por nomeEmInglesNaBusca (10-nucleo/031), que baixa este módulo na primeira vez. */
const tabelaDeNomes = (...a) =>
  Object.fromEntries(
    a
      .join('|')
      .split('|')
      .map(x => {
        const i = x.lastIndexOf('=');
        return [x.slice(0, i), x.slice(i + 1)];
      })
  );
/* nomes em inglês → chaves do site */
const CLASSES_NO_PDF = tabelaDeNomes(
  'barbarian=barbaro|bard=bardo|warlock=bruxo|cleric=clerigo|druid=druida|sorcerer=feiticeiro|fighter=guerreiro|rogue=ladino|wizard=mago|monk=monge|paladin=paladino|ranger=patrulheiro|artificer=artifice|blood ' +
    'hunter=cacador|mystic=mistico'
);
const PI_SUB = {
  barbaro:
    'berserker=furioso|wild heart=coracao|totem warrior=totemico|world tree=arvore|zealot=fanatico|ancestral ' +
    'guardian=guardiao|storm herald=arauto|beast=besta|wild magic=magiaselvagem|battlerager=batalha|giant=gigante',
  bardo:
    'dance=danca|glamour=glamour|lore=conhecimento|valor=bravura|swords=espadas|whispers=sussurros|creation=criacao|eloquence=eloquencia|spirits=espiritos|moon=lua',
  bruxo:
    'archfey=arquifada|celestial=celestial|fiend=corruptor|great old one=grande|hexblade=laminamaldita|genie=genio|fathomless=insondavel|undead=mortovivo|undying=imortal',
  clerigo:
    'life=vida|light=luz|trickery=enganacao|war domain=guerra|forge=forja|grave=sepultura|order ' +
    'domain=ordem|peace=paz|twilight=crepusculo|knowledge=conhecimento|nature domain=natureza|tempest=tempestade|arcana ' +
    'domain=arcano|death domain=morte',
  druida:
    'circle of the land=terra|circle of the moon=lua|circle of the sea=mar|circle of stars=estrelas|circle ' +
    'of the stars=estrelas|dreams=sonhos|shepherd=pastor|wildfire=fogoselvagem|spores=esporos',
  feiticeiro:
    'aberrant=aberrante|clockwork=mecanica|draconic=draconica|wild magic=selvagem|divine ' +
    'soul=almafavorecida|shadow=sombras|storm=tempestade|lunar=lunar|spellfire=fogomagico',
  guerreiro:
    'battle master=mestre|champion=campeao|eldritch knight=cavaleiro|psi warrior=psiquico|arcane ' +
    'archer=arqueiro|cavalier=cavaleiro|samurai=samurai|rune knight=runico|banneret=estandarte|purple ' +
    'dragon knight=purpura|echo knight=eco',
  ladino:
    'arcane trickster=trapaceiro|assassin=assassino|soulknife=alma|thief=ladrao|inquisitive=inquiridor|mastermind=mentor|scout=batedor|swashbuckler=espadachim|phantom=fantasma',
  mago:
    'abjuration=abjuracao|abjurer=abjurador|divination=adivinhacao|diviner=adivinho|evocation=evocacao|evoker=evocador|illusion=ilusao|illusionist=ilusionista|conjuration=conjuracao|enchantment=encantamento|necromancy=necromancia|transmutation=transmutacao|war ' +
    'magic=guerra|order of scribes=escribas|bladesing=cantante|chronurgy=cronurgia|graviturgy=graviturgia',
  monge:
    'mercy=misericordia|shadow=sombra|four elements=elementos|warrior of the elements=elementos|open ' +
    'hand=mao|drunken master=bebado|kensei=kensei|sun soul=almasolar|astral self=astral|long ' +
    'death=longamorte|ascendant dragon=dragao',
  paladino:
    'devotion=devocao|glory=gloria|ancients=ancioes|vengeance=vinganca|conquest=conquista|redemption=redencao|watchers=vigilantes|crown=coroa|oathbreaker=quebrador|noble ' +
    'genies=genios',
  patrulheiro:
    'beast master=feras|fey wanderer=feerico|gloom stalker=sombrio|gloom stalker=perseguidor|hunter=cacador|horizon ' +
    'walker=horizonte|monster slayer=exterminador|swarmkeeper=enxame|drakewarden=draco|winter ' +
    'walker=inverno',
  artifice: 'alchemist=alquimista|armorer=armeiro|artillerist=artilheiro|battle smith=ferreiro|cartographer=cartografo|reanimator=reanimador'
};
const PI_ESPECIE =
  'pallid elf=elfo_palido|lotusden halfling=halfling_lotusden|draconblood=draconato_draconblood|ravenite=draconato_ravenita|aetherborn=aetherborn|' +
  'khenra=khenra|glitchling=glitchling|viashino=viashino|hill dwarf=anao_colina|mountain dwarf=anao_montanha|dwarf=anao|high elf=elfo_alto|wood ' +
  'elf=elfo_floresta|drow=elfo_drow|dark elf=elfo_drow|sea elf=elfo_marinho|shadar-kai=shadar_kai|astral ' +
  'elf=elfo_astral|half-elf=meio_elfo|half elf=meio_elfo|elf=elfo|lightfoot halfling=halfling_pesleves|lightfoot=halfling_pesleves|stout ' +
  'halfling=halfling_robusto|halfling=halfling|variant human=humano_var|human=humano|chromatic ' +
  'dragonborn=draconato_cromatico|metallic dragonborn=draconato_metalico|gem dragonborn=draconato_gema|dragonborn=draconato|forest ' +
  'gnome=gnomo_floresta|rock gnome=gnomo_rochas|deep gnome=gnomo_profundo|svirfneblin=gnomo_profundo|gnome=gnomo|half-orc=meio_orc|half ' +
  'orc=meio_orc|orc=orc|tiefling=tiefling|protector aasimar=aasimar_protetor|scourge ' +
  'aasimar=aasimar_flagelo|fallen aasimar=aasimar_caido|aasimar=aasimar|goliath=golias|lizardfolk=povo_lagarto|triton=tritao|yuan-ti=yuanti|naga=naga|siren=siren|air ' +
  'genasi=genasi_ar|earth genasi=genasi_terra|fire genasi=genasi_fogo|water genasi=genasi_agua|hexblood=sangue_bruxo|reborn=renascido|fairy=fada|owlin=corujideo|satyr=satiro|leonin=leonino|tortle=tortuga|centaur=centauro|minotaur=minotauro|simic ' +
  'hybrid=hibrido_simic|changeling=metamorfo|warforged=forjado|beasthide=transmorfo_besta|longtooth=transmorfo_presas|swiftstride=transmorfo_passos|wildhunt=transmorfo_caca|wardforged=forjado|forjado ' +
  'belico=forjado|forjado=forjado|shifter=transmorfo_besta|custom lineage=linhagem|autognome=autognomo|plasmoid=plasmoide|thri-kreen=thrikreen';
const PI_ANTECEDENTE =
  'viajante=andarilho|acolyte=acolito|wayfarer=andarilho|guild artisan=artesao|artisan=artesao|entertainer=artista|charlatan=charlatao|criminal=criminoso|hermit=eremita|scribe=escriba|farmer=fazendeiro|guard=guarda|guide=guia|sailor=marinheiro|guild ' +
  'merchant=mercador_guilda|merchant=mercador|noble=nobre|sage=sabio|soldier=soldado|outlander=forasteiro|folk ' +
  'hero=heroi|urchin=orfao|spy=espiao|gladiator=gladiador|knight of the order=cavaleiro_ordem|knight=cavaleiro_bg|pirate=pirata_bg|city ' +
  'watch=vigia|clan crafter=artesao_cla|cloistered scholar=erudito|courtier=cortesao|faction ' +
  'agent=agente_faccao|far traveler=viajante|inheritor=herdeiro|mercenary veteran=mercenario|urban ' +
  'bounty hunter=cacador_urbano|uthgardt=uthgardt|waterdhavian noble=nobre_aguas|athlete=atleta_bg|anthropologist=antropologo|archaeologist=arqueologo|faceless=sem_rosto|fisher=pescador|marine=fuzileiro|shipwright=armador|smuggler=contrabandista|haunted ' +
  'one=assombrado|investigator=investigador_bg|feylost=perdido_feerico|witchlight hand=circense|rune ' +
  'carver=entalhador_runas|giant foundling=criado_gigantes|failed merchant=mercador_falido|gambler=apostador|plaintiff=litigante|rival ' +
  'intern=estagiario|celebrity adventurer=filho_famoso|grinner=sorridente';
const PI_TALENTO = tabelaDeNomes(
  'alert=alerta|crafter=artifice|healer=curandeiro|lucky=sortudo|musician=musico|savage ' +
    'attacker=atacante|skilled=habilidoso|tavern brawler=brigao|tough=vigoroso|actor=ator|athlete=atleta|charger=investida|chef=chef|crossbow ' +
    'expert=besteiro|crusher=esmagador|defensive duelist=duelista|dual wielder=duasarmas|durable=duravel|elemental ' +
    'adept=elemental|fey touched=fadas|fey-touched=fadas|grappler=agarrador|great weapon ' +
    'master=armasgrandes|heavily armored=blindado|heavy armor master=mestrepesada|inspiring ' +
    'leader=lider|keen mind=mente|lightly armored=leve|mage slayer=matamagos|medium armor ' +
    'master=mestremedia|moderately armored=moderado|mounted combatant=montado|observant=observador|piercer=perfurador|poisoner=envenenador|polearm ' +
    'master=haste|resilient=resiliente|ritual caster=ritualista|sentinel=sentinela|shadow ' +
    'touched=sombras|shadow-touched=sombras|sharpshooter=atirador|shield master=escudo|skill ' +
    'expert=especialista|skulker=furtivo|slasher=retalhador|speedy=veloz|spell sniper=atiradormagico|telekinetic=telecinetico|telepathic=telepatico|war ' +
    'caster=guerra|weapon master=mestrearmas|dungeon delver=masmorra14|linguist=linguista14|martial ' +
    'adept=artista14|mobile=movel14'
);
const PI_T14 = { brigao: 'taverna14', vigoroso: 'robusto14', besteiro: 'besta14', ritualista: 'ritual14', atacante: 'selvagem14' };
