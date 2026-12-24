/* ================= IMPORTAR FICHA DE UM PDF =================
   Tudo acontece no aparelho de quem importa: o PDF não é enviado para lugar nenhum.
   1) pdfLe tira do arquivo os campos preenchidos e os textos com a posição de cada um
   2) pdfEntende transforma isso num rascunho (nomes em português ou inglês)
   3) a pessoa confere o rascunho na tela e só então a ficha é criada */
const FOLHA_DO_PDF = { D: null, R: null };
const soLetrasENumeros = s => tiraAcentos(s).replace(/[^a-z0-9]/g, '');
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
const PERICIAS_NO_PDF = {
  acrobatics: 'acro',
  animalhandling: 'ades',
  animal: 'ades',
  arcana: 'arca',
  athletics: 'atle',
  deception: 'enga',
  history: 'hist',
  insight: 'intu',
  intimidation: 'inti',
  investigation: 'inve',
  medicine: 'medi',
  nature: 'natu',
  perception: 'perc',
  performance: 'atua',
  persuasion: 'pers',
  religion: 'reli',
  sleightofhand: 'pres',
  stealth: 'furt',
  survival: 'sobr'
};
const PI_SKO = ['acro', 'ades', 'arca', 'atle', 'enga', 'hist', 'intu', 'inti', 'inve', 'medi', 'natu', 'perc', 'atua', 'pers', 'reli', 'pres', 'furt', 'sobr'];
const NOMES_DOS_ATRIBUTOS_NO_PDF = {
  for: ['str', 'strength', 'forca', 'for'],
  des: ['dex', 'dexterity', 'destreza', 'des'],
  con: ['con', 'constitution', 'constituicao'],
  int: ['int', 'intelligence', 'inteligencia'],
  sab: ['wis', 'wisdom', 'sabedoria', 'sab'],
  car: ['cha', 'charisma', 'carisma', 'car']
};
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
  'hill dwarf=anao_colina|mountain dwarf=anao_montanha|dwarf=anao|high elf=elfo_alto|wood ' +
  'elf=elfo_floresta|drow=elfo_drow|dark elf=elfo_drow|sea elf=elfo_marinho|shadar-kai=shadar_kai|astral ' +
  'elf=elfo_astral|half-elf=meio_elfo|half elf=meio_elfo|elf=elfo|lightfoot halfling=halfling_pesleves|lightfoot=halfling_pesleves|stout ' +
  'halfling=halfling_robusto|halfling=halfling|variant human=humano_var|human=humano|chromatic ' +
  'dragonborn=draconato_cromatico|metallic dragonborn=draconato_metalico|gem dragonborn=draconato_gema|dragonborn=draconato|forest ' +
  'gnome=gnomo_floresta|rock gnome=gnomo_rochas|deep gnome=gnomo_profundo|svirfneblin=gnomo_profundo|gnome=gnomo|half-orc=meio_orc|half ' +
  'orc=meio_orc|orc=orc|tiefling=tiefling|protector aasimar=aasimar_protetor|scourge ' +
  'aasimar=aasimar_flagelo|fallen aasimar=aasimar_caido|aasimar=aasimar|goliath=golias|lizardfolk=povo_lagarto|triton=tritao|yuan-ti=yuanti|air ' +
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
const PI_ARMA = tabelaDeNomes(
  'dagger=Adaga|javelin=Azagaia|quarterstaff=Bordão|greatclub=Clava grande|club=Clava|sickle=Foice ' +
    'curta|spear=Lança|mace=Maça|handaxe=Machadinha|light hammer=Martelo leve|dart=Dardo|crossbow, ' +
    'light=Besta leve|light crossbow=Besta leve|shortbow=Arco curto|sling=Funda|halberd=Alabarda|whip=Chicote|scimitar=Cimitarra|shortsword=Espada ' +
    'curta|longsword=Espada longa|greatsword=Espada grande|glaive=Glaive|battleaxe=Machado ' +
    'de batalha|greataxe=Machado grande|maul=Malho|flail=Mangual|warhammer=Martelo de ' +
    'guerra|morningstar=Maça estrela|war pick=Picareta de guerra|rapier=Rapieira|trident=Tridente|longbow=Arco ' +
    'longo|crossbow, hand=Besta de mão|hand crossbow=Besta de mão|crossbow, heavy=Besta ' +
    'pesada|heavy crossbow=Besta pesada|pike=Pique|lance=Lança de montaria|blowgun=Zarabatana|musket=Mosquete|pistol=Pistola'
);
const PI_ARMADURA = tabelaDeNomes(
  'meia armadura=meia|armadura de placas=placas|cota de malha=malha|camisao de malha=camisao|studded ' +
    'leather=couro_batido|padded=acolchoada|leather=couro|hide armor=gibao|hide=gibao|chain ' +
    'shirt=camisao|scale mail=brunea|breastplate=peitoral|half plate=meia|half-plate=meia|ring ' +
    'mail=aneis|chain mail=malha|splint=talas|plate=placas'
);
const ITENS_NO_PDF = tabelaDeNomes(
  "backpack=mochila|rope=corda|rations=racoes|waterskin=odre|torch=tocha|bedroll=saco|healer's " +
    "kit=kitcura|thieves' tools=ladrao|crowbar=pecabra|hooded lantern=lanterna|lantern, " +
    'hooded=lanterna|oil=oleo|quiver=aljava|arrows=flechas|arrow=flechas|crossbow bolts=virotes|bolts=virotes|component ' +
    "pouch=componentes|arcane focus=foco|holy symbol=simbolo|spellbook=grimorio|lute=alaude|acid=acido|alchemist's " +
    'fire=fogoalq|antitoxin=antitoxina|holy water=aguabenta|caltrops=estrepes|ball bearings=esferas|chain=corrente|manacles=algemas|grappling ' +
    "hook=arpeu|tent=barraca|blanket=cobertor|climber's kit=escalada|tinderbox=pederneira|mirror=espelho|candle=vela|book=livro|ink=tinta|magnifying " +
    'glass=lupa|spyglass=luneta|disguise kit=disfarce|forgery kit=falsificacao|herbalism ' +
    "kit=herbalismo|poisoner's kit=venenos|smith's tools=ferreiro|alchemist's supplies=alquimista|flute=flauta|drum=tambor|lyre=lira|explorer's " +
    "pack=pac_explorador|dungeoneer's pack=pac_masmorra|priest's pack=pac_sacerdote|scholar's " +
    'pack=pac_estudioso|potion of healing=p_cura|potion of greater healing=p_maior|potion ' +
    'of superior healing=p_superior|potion of supreme healing=p_suprema|bag of holding=m_bolsa_s|ring ' +
    'of protection=m_anel_prot|cloak of protection=m_manto_prot|cloak of elvenkind=m_capa_elfica|cloak ' +
    'of displacement=m_capa_deslocamento|boots of elvenkind=m_botas_elficas|boots of speed=m_botas_velocidade|winged ' +
    'boots=m_botas_aladas|bracers of archery=m_luvas_arqueiro|bracers of defense=m_bracadeiras|gauntlets ' +
    'of ogre power=m_manoplas|headband of intellect=m_tiara|amulet of health=m_amuleto|goggles ' +
    'of night=m_oculos_noite|eyes of the eagle=m_lentes_aguia|hat of disguise=m_chapeu_disfarce|stone ' +
    'of good luck=m_pedra|luckstone=m_pedra|brooch of shielding=m_broche_escudo|immovable ' +
    'rod=m_cajado_def|wand of magic missiles=m_varinha_mm|wand of web=m_varinha_teia'
);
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
const IDIOMAS_NO_PDF = tabelaDeNomes(
  'comun=Comum|common=Comum|common sign language=Língua de Sinais Comum|dwarvish=Anão|draconic=Dracônico|elvish=Élfico|giant=Gigante|gnomish=Gnômico|goblin=Goblin|halfling=Halfling|orc=Orc|orcish=Orc|abyssal=Abissal|celestial=Celestial|deep ' +
    "speech=Dialeto Subterrâneo|infernal=Infernal|primordial=Primordial|sylvan=Silvestre|undercommon=Subcomum|druidic=Druídico|thieves' " +
    'cant=Gíria de Ladrão'
);
/* abreviações usadas nos nomes de campo das folhas */
const PI_SKA = {
  acro: ['acro'],
  ades: ['anhan', 'animhand', 'animalhand'],
  arca: [],
  atle: ['ath', 'athl'],
  enga: ['decep'],
  hist: ['hist'],
  intu: ['ins'],
  inti: ['intim'],
  inve: ['invest', 'inv'],
  medi: ['med'],
  natu: ['nat'],
  perc: ['per', 'perc'],
  atua: ['perf', 'perform'],
  pers: ['pers'],
  reli: ['relig', 'rel'],
  pres: ['soh', 'sleight', 'sleightofhands', 'maos'],
  furt: ['ste'],
  sobr: ['surv']
};
/* outros nomes em português (traduções diferentes da do site) */
const PI_WPT = tabelaDeNomes(
  'florete=Rapieira|sabre=Cimitarra|alfanje=Cimitarra|gládio=Espada curta|montante=Espada ' +
    'grande|espada larga=Espada grande|espada bastarda=Espada longa|machado grande de ' +
    'batalha=Machado grande|machado de mao=Machadinha|porrete=Clava|tacape=Clava grande|cajado=Bordão|bastão=Bordão|marreta=Malho|martelo ' +
    'de arremesso=Martelo leve|martelo pequeno=Martelo leve|estrela da manha=Maça estrela|maça-estrela=Maça ' +
    'estrela|lança longa=Pique|lança de justa=Lança de montaria|dardo de arremesso=Azagaia|foice=Foice ' +
    'curta|besta pequena=Besta de mão|arco composto=Arco longo|punhal=Adaga|faca=Adaga'
);
const TIPOS_DE_DANO_ABREVIADOS = tabelaDeNomes(
  'perf=perfurante|cort=cortante|corte=cortante|conc=concussão|contundente=concussão|cont=concussão|impacto=concussão|raio=elétrico|gelo=frio|gelido=frio|energetico=energia|forca=energia|radiante=radiante|pier=perfurante|slash=cortante|bludg=concussão|b=concussão|p=perfurante|s=cortante'
);
const PACOTES_NO_PDF = tabelaDeNomes(
  'pacote de aventureiro=pac_masmorra|kit de aventureiro=pac_masmorra|pacote de explorador ' +
    'de masmorras=pac_masmorra|kit de explorador=pac_explorador|pacote de erudito=pac_estudioso|cantil=odre|odre ' +
    'de agua=odre|corda de canhamo=corda|corda de seda=corda|corda=corda|saco de dormir=saco|lampiao ' +
    'coberto=lanterna|lanterna=lanterna|tochas=tocha|racoes de viagem=racoes|racao de ' +
    'viagem=racoes|racoes=racoes|racao=racoes|ferramenta de ladrao=ladrao|ferramentas ' +
    'de ladino=ladrao|kit de ladrao=ladrao|bolsa de componente=componentes|foco arcano=foco|simbolo ' +
    'sagrado=simbolo|livro de magias=grimorio|kit de primeiros socorros=kitcura|kit de ' +
    'curandeiro=kitcura|oleo=oleo|agua benta=aguabenta|fogo alquimico=fogoalq|gazua=arpeu|gancho ' +
    'de escalada=arpeu|capa de protecao=m_manto_prot|manto da protecao=m_manto_prot|luvas ' +
    'do ladrao=m_luvas_ladrao|luvas de ladino=m_luvas_ladrao|gloves of thievery=m_luvas_ladrao|botas ' +
    'elficas=m_botas_elficas|capa elfica=m_capa_elfica|manto elfico=m_capa_elfica|bolsa ' +
    'de armazenamento=m_bolsa_s|bolsa de carga=m_bolsa_s|bolsa do porte=m_bolsa_s'
);
const TALENTOS_EM_PORTUGUES = tabelaDeNomes(
  'marca do sentinela=mk_sentinela|matador de mago=matamagos|mestre-atirador=atirador|mestre ' +
    'atirador=atirador|robusto=vigoroso|resistente=vigoroso|durao=vigoroso|vigilante=alerta|atacante ' +
    'selvagem=atacante|briguento de taverna=brigao|brigao=brigao|artesao=artifice|perito=habilidoso|franco-atirador=atirador|atirador ' +
    'de elite=atirador|mestre em armas grandes=armasgrandes|mestre de armas de aste=haste|mestre ' +
    'em armas de haste=haste|mestre em escudos=escudo|mestre do escudo=escudo|matador ' +
    'de conjuradores=matamagos|conjurador de batalha=guerra|mente agucada=mente|lider ' +
    'inspirador=lider|especialista em bestas=besteiro|tocado por fadas=fadas|tocado pela ' +
    'fada=fadas|tocado pelas sombras=sombras'
);
const PI_ESTILO = [
  ['arquearia', 'arquearia', 'arquearia|archery'],
  ['defesa', 'defesa', 'defesa|defense|defensivo|1 ca|1 na ca'],
  ['duelo', 'duelo', 'duelismo|dueling|duelling|duelo'],
  ['armasduas', 'grandes', 'combate com armas grandes|luta com armas grandes|armas grandes|great weapon fighting'],
  ['protecao', 'protecao', 'protecao|protection'],
  ['intercepta', 'intercep', 'interceptacao|interception'],
  ['cego', 'cegas', 'luta as cegas|combate as cegas|blind fighting'],
  ['arremesso', 'arremessoE', 'armas de arremesso|combate com arremesso|thrown weapon fighting'],
  ['duasmaos', 'duasarmas', 'combate com duas armas|luta com duas armas|duas armas|two-weapon fighting|two weapon fighting'],
  ['desarmado', 'desarmado', 'luta desarmada|combate desarmado|unarmed fighting']
];
const FERRAMENTAS_NO_PDF = tabelaDeNomes(
  'ferramentas de herbalismo=herbalismo|kit de herbalismo=herbalismo|jogos de dados=dados|ferramenta ' +
    "do ladrao=ladrao|ferramentas do ladrao=ladrao|ferramentas de ladrao=ladrao|thieves' " +
    'tools=ladrao|thieves tools=ladrao|ferr. de ladrao=ladrao|ferram. de ladrao=ladrao|ferramenta ' +
    "de ladrao=ladrao|disguise kit=disfarce|forgery kit=falsificacao|herbalism kit=herbalismo|poisoner's " +
    "kit=venenos|navigator's tools=navegador|alchemist's supplies=alquimista|brewer's " +
    "supplies=cervejeiro|calligrapher's supplies=caligrafo|carpenter's tools=carpinteiro|cartographer's " +
    "tools=cartografo|cobbler's tools=sapateiro|cook's utensils=cozinheiro|glassblower's " +
    "tools=vidreiro|jeweler's tools=joalheiro|leatherworker's tools=coureiro|mason's tools=pedreiro|painter's " +
    "supplies=pintor|potter's tools=oleiro|smith's tools=ferreiro|tinker's tools=funileiro|weaver's " +
    "tools=tecelao|woodcarver's tools=entalhador|dice set=dados|playing card set=cartas|playing " +
    'cards=cartas|dragonchess set=xadrez|lute=alaude|flute=flauta|lyre=lira|drum=tambor|bagpipes=gaita|horn=trompa|viol=viola|vehicles ' +
    '(land)=vterrestre|vehicles (water)=vaquatico'
);
const TIPOS_DE_DANO_EM_INGLES = tabelaDeNomes(
  'slashing=cortante|piercing=perfurante|bludgeoning=concussão|acid=ácido|lightning=elétrico|fire=fogo|cold=frio|force=energia|necrotic=necrótico|psychic=psíquico|radiant=radiante|thunder=trovejante|poison=veneno'
);
/* rótulos impressos na folha, para os PDFs sem campos */
const ROTULOS_DA_FICHA = [
  ['nome', /^(character ?name|nome do personagem|personagem)$/],
  ['jogador', /^(player ?name|nome do jogador|jogador)$/],
  ['classe', /^(class ?(&|and|e|\/)? ?level|classe? ?(&|e|\/)? ?n[ií]vel|class|classe)$/],
  ['nivel', /^(level|n[ií]vel)$/],
  ['sub', /^(subclass|subclasse)$/],
  ['especie', /^(race|species|ra[cç]a|esp[eé]cie)$/],
  ['bg', /^(background|antecedente)$/],
  ['alin', /^(alignment|alinhamento|tend[eê]ncia)$/],
  ['ca', /^(armou?r ?class|ac|ca|classe de armadura)$/],
  ['pvmax', /^(hit point maximum|max(imum)? (hp|hit points)|hp max|pv m[aá]x(imo|imos)?|pontos de vida m[aá]ximos|m[aá]ximo de pontos de vida|max)$/],
  ['pvatual', /^(current hit points|current hp|hit points|pontos de vida|pontos de vida atuais|pv atuais?|pv)$/],
  ['pb', /^(proficiency bonus|b[oô]nus de profici[eê]ncia)$/],
  ['desl', /^(speed|deslocamento)$/]
];

function pdfLib() {
  const U = window.PDF_URL || ['lib/pdf.min.js', 'lib/pdf.worker.min.js'],
    abs = u => new URL(u, document.baseURI).href;
  return (FOLHA_DO_PDF.lib =
    FOLHA_DO_PDF.lib ||
    import(abs(U[0]))
      .then(m => {
        m.GlobalWorkerOptions.workerSrc = abs(U[1]);
        return m;
      })
      .catch(e => {
        FOLHA_DO_PDF.lib = null;
        throw e;
      }));
}
async function pdfLe(arq) {
  if (arq.size > 25e6) throw { m: 'Esse PDF é grande demais (limite de 25 MB). Salve só as páginas da ficha.' };
  let lib;
  try {
    lib = await pdfLib();
  } catch (e) {
    throw { m: 'Não consegui carregar o leitor de PDF. Confira sua conexão e tente de novo.' };
  }
  let doc;
  const t = lib.getDocument({
    data: new Uint8Array(await arq.arrayBuffer()),
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
    verbosity: 0
  });
  try {
    doc = await t.promise;
  } catch (e) {
    throw {
      m:
        e && e.name === 'PasswordException'
          ? 'Esse PDF tem senha. Salve uma cópia sem senha e tente de novo.'
          : 'Esse arquivo não abriu como PDF. Ele pode estar incompleto ou com defeito.'
    };
  }
  const D = { c: {}, marca: {}, t: [], n: doc.numPages };
  try {
    for (let p = 1; p <= Math.min(doc.numPages, 16); p++) {
      const g = await doc.getPage(p);
      (D.w = D.w || {})[p] = g.view[2] - g.view[0];
      (await g.getAnnotations()).forEach(a => {
        if (a.subtype !== 'Widget' || !a.fieldName) return;
        let v = a.fieldValue;
        if (a.fieldType === 'Btn') {
          if (a.pushButton) return;
          const on = a.radioButton ? v != null && v === a.buttonValue : v && v !== 'Off' && (!a.exportValue || v === a.exportValue || a.checkBox);
          if (on) D.marca[soLetrasENumeros(a.fieldName)] = 1;
          else if (!(soLetrasENumeros(a.fieldName) in D.marca)) D.marca[soLetrasENumeros(a.fieldName)] = 0;
          return;
        }
        if (Array.isArray(v)) v = v.join(', ');
        v = String(v == null ? '' : v)
          .replace(/\r\n?/g, '\n')
          .replaceAll('\u0000', '')
          .trim()
          .slice(0, 12000);
        const k = soLetrasENumeros(a.fieldName) || soLetrasENumeros(a.alternativeText);
        if (!k) return;
        if (v && !D.c[k]) D.c[k] = { n: a.fieldName.trim(), v, r: a.alternativeText || '' };
      });
      (await g.getTextContent()).items.forEach(i => {
        const s = String(i.str || '')
          .replace(/[\ue000-\uf8ff]+/g, '◆')
          .normalize('NFC')
          .trim();
        if (s && D.t.length < 6000 && !D.t.some(z => z.p === p && z.s === s && Math.abs(z.x - i.transform[4]) < 2 && Math.abs(z.y - i.transform[5]) < 2))
          D.t.push({ p, s, x: i.transform[4], y: i.transform[5], w: i.width || 0, h: Math.abs(i.transform[3]) || i.height || 8, f: i.fontName || '' });
      });
    }
  } finally {
    try {
      t.destroy();
    } catch (e) {}
  }
  return D;
}
/* linhas do texto, de cima para baixo, juntando os pedaços vizinhos */
function linhasDoPdf(T) {
  const lista = [];
  T.slice()
    .sort((a, b) => a.p - b.p || b.y - a.y || a.x - b.x)
    .forEach(i => {
      let l = lista.find(z => z.p === i.p && Math.abs(z.y - i.y) < Math.max(2.5, i.h * 0.35));
      if (!l) lista.push((l = { p: i.p, y: i.y, i: [] }));
      l.i.push(i);
    });
  const o = [];
  lista.forEach(l => {
    l.i.sort((a, b) => a.x - b.x);
    let g = null;
    l.i.forEach(i => {
      if (g && i.x - (g.x + g.w) < Math.max(4, i.h * 0.9)) {
        if (!g.rot && i.f !== g.f && /[a-zà-ú\d◆]/i.test(i.s)) g.rot = g.s.trim();
        g.s += (i.x - (g.x + g.w) > i.h * 0.12 ? ' ' : '') + i.s;
        g.w = i.x + i.w - g.x;
      } else o.push((g = { ...i }));
    });
  });
  return o.filter(g => {
    if (!g.s.includes('◆')) return true;
    g.s = g.s
      .replace(/\s*◆\s*/g, ' ')
      .replace(/\s+([,.;])/g, '$1')
      .trim();
    if (g.rot) g.rot = g.rot.replace(/\s*◆\s*/g, ' ').trim();
    return g.s;
  });
}
/* folha de 2024 em duas páginas que muita gente preenche: quando ela é impressa em PDF os campos somem, mas cada caixa fica sempre no mesmo lugar.
   nome,página,x,y,largura,altura (* = marcação); as 28 linhas de magia ficam a 21 pontos uma da outra */
const PI_MOLDE =
  'charactername,1,29,751,212,16|background,1,29,727,115,16|class,1,151,727,86,16|race,1,29,704,116,16|subclass,1,151,704,86,16|level,1,249,733,33,27|xp,1,251,710,29,16|ac,1,311,721,27,26|hpcurrent,1,361,704,53,18|hptemp,1,423,735,48,14|hpmax,1,423,704,48,15|hd,1,480,735,44,15|hdtotal,1,480,704,44,15|profbonus,1,57,624,28,21|strbonus,1,45,549,25,22|strscore,1,79,552,17,13|dexbonus,1,45,430,25,22|dexscore,1,80,433,17,13|conbonus,1,44,281,25,22|conscore,1,79,285,17,13|intbonus,1,145,625,25,22|intscore,1,180,629,17,13|wisbonus,1,145,452,25,22|wisscore,1,181,456,17,13|chabonus,1,145,276,25,22|chascore,1,180,279,17,13|strsaveprof*,1,31,514,7,7|dexsaveprof*,1,31,395,7,7|consaveprof*,1,31,247,7,7|intsaveprof*,1,131,591,7,7|wissaveprof*,1,131,417,7,7|chasaveprof*,1,131,242,7,7|strsave,1,40,513,20,12|dexsave,1,40,394,20,12|consave,1,40,247,20,12|intsave,1,140,590,20,12|wissave,1,140,417,20,12|chasave,1,140,241,20,12|athprof*,1,31,491,7,7|acroprof*,1,31,373,7,7|sohprof*,1,31,358,7,7|stealthprof*,1,31,344,7,7|arcanaprof*,1,131,568,7,7|histprof*,1,131,553,7,7|investprof*,1,131,540,7,7|natureprof*,1,131,525,7,7|religprof*,1,131,511,7,7|anhanprof*,1,131,395,7,7|insightprof*,1,131,380,7,7|medprof*,1,131,366,7,7|perprof*,1,131,352,7,7|survprof*,1,131,337,7,7|decepprof*,1,131,219,7,7|intimprof*,1,131,204,7,7|perfprof*,1,131,190,7,7|persprof*,1,131,175,7,7|acrobatics,1,40,374,20,12|athletics,1,40,493,20,12|arcana,1,140,570,20,12|deception,1,140,221,20,12|history,1,140,555,20,12|performance,1,140,192,20,12|intimidation,1,140,206,20,12|investigation,1,140,541,20,12|sleightofhand,1,40,359,20,12|medicine,1,140,368,20,12|nature,1,140,527,20,12|perception,1,140,353,20,12|insight,1,140,382,20,12|persuasion,1,140,177,20,12|religion,1,140,512,20,12|stealth,1,40,345,20,12|survival,1,140,339,20,12|anhan,1,140,397,20,12|inspiration*,1,66,188,11,11|initiative,1,230,636,74,16|speed,1,320,636,73,16|size,1,410,636,73,16|wpn1name,1,232,576,104,14|wpn1atkbonus,1,341,576,55,14|wpn1damage,1,400,576,72,14|wpn1notes,1,477,576,103,14|wpn2name,1,232,554,104,14|wpn2atkbonus,1,341,554,55,14|wpn2damage,1,400,554,72,14|wpn2notes,1,477,554,103,14|wpn3name,1,232,534,104,14|wpn3atkbonus,1,341,534,55,14|wpn3damage,1,400,534,72,14|wpn3notes,1,477,534,103,14|wpn4name,1,232,512,104,14|wpn4atkbonus,1,341,512,55,14|wpn4damage,1,400,512,72,14|wpn4notes,1,477,512,103,14|wpn5name,1,232,492,104,14|wpn5atkbonus,1,341,492,55,14|wpn5damage,1,400,492,72,14|wpn5notes,1,477,492,103,14|wpn6name,1,232,471,104,14|wpn6atkbonus,1,341,471,55,14|wpn6damage,1,400,471,72,14|wpn6notes,1,477,471,103,14|classfeatures,1,228,221,357,220|weapons,1,27,68,190,41|tools,1,27,27,190,39|speciestraits,1,227,27,173,169|feats,1,412,27,173,169|passiveperception,1,505,636,73,16|arcanaexp*,1,133,575,6,6|histexp*,1,133,559,6,6|investexp*,1,133,546,6,6|natureexp*,1,133,531,6,6|religexp*,1,133,517,6,6|anhanexp*,1,133,401,6,6|insightexp*,1,133,386,6,6|medexp*,1,133,372,6,6|perexp*,1,133,358,6,6|survexp*,1,133,343,6,6|decepexp*,1,133,225,6,6|intimexp*,1,133,210,6,6|perfexp*,1,133,196,6,6|persexp*,1,133,182,6,6|stealthexp*,1,33,350,6,6|sohexp*,1,33,364,6,6|acroexp*,1,33,379,6,6|athexp*,1,33,498,6,6|spellcastingability,2,29,749,99,14|spellcastingmod,2,28,714,32,21|spellsavedc,2,28,690,32,21|spellattackbonus,2,28,666,32,21|appearance,2,410,673,173,77|backstoryandpersonality,2,410,510,173,136|alignment,2,410,484,173,15|languajes,2,410,409,173,46|equipment,2,410,214,173,170|checkattune1*,2,420,193,9,9|attune1,2,430,189,150,14|checkattune2*,2,420,173,9,9|attune2,2,430,169,150,14|checkattune3*,2,420,154,9,9|attune3,2,430,150,150,14|cp,2,414,87,29,18|sp,2,448,87,29,18|ep,2,482,87,29,18|gp,2,517,87,29,18|pp,2,551,87,29,18';
function piMolde(D) {
  const G = linhasDoPdf(D.t),
    ac = (p, re) => D.t.find(g => g.p === p && re.test(g.s)) || G.find(g => g.p === p && re.test(g.s.trim()));
  let P0 = 0,
    a,
    b;
  for (let p = 1; p <= D.n && !P0; p++) {
    a = ac(p, /^INITIATIVE$/);
    b = ac(p, /^TOOLS$/);
    if (a && b && ac(p, /WEAPONS & DAMAGE CANTRIPS/) && ac(p, /PASSIVE PERCEPTION/)) P0 = p;
  }
  if (!P0) return false;
  const e = (a.y - b.y) / 607;
  if (!(e > 0.4 && e < 2.5)) return false;
  const O = { 1: { x: a.x - 249 * e, y: a.y - 662 * e } },
    c = ac(P0 + 1, /^COINS$/);
  if (c) O[2] = { x: c.x - 487 * e, y: c.y - 125 * e };
  const lista = PI_MOLDE.split('|').map(z => {
    const [n, p, x, y, w, h] = z.split(',');
    return { n: n.replace('*', ''), m: /\*/.test(n), p: +p, x: +x, y: +y, w: +w, h: +h };
  });
  for (let i = 0; i < 28; i++) lista.push({ n: 'spellname' + String(i + 1).padStart(2, '0'), p: 2, x: 61, y: 608 - 21 * i, w: 99, h: 16 });
  const ch = [];
  D.t.forEach(i => {
    const q = i.p - P0 + 1,
      o = O[q];
    if (!o || /^(TOOLS|Alignment|E|P)$/.test(i.s)) return;
    ch.push({ p: q, s: i.s, w: i.w / e, x: (i.x - o.x) / e, y: (i.y - o.y) / e, h: i.h / e });
  });
  const C = {},
    M = {};
  lista.forEach(z => {
    const d = z.m ? 2 : 1,
      I = ch.filter(
        i =>
          i.p === z.p &&
          i.x >= z.x - d &&
          i.x < z.x + z.w &&
          i.y >= z.y - (z.m ? 3 : 2) &&
          i.y < z.y + z.h - (z.m ? 0 : 1) &&
          (!z.m || (i.s.length < 3 && !/[a-z0-9]{2}/i.test(i.s)))
      );
    if (z.m) {
      M[z.n] = I.length ? 1 : 0;
      return;
    }
    if (!I.length) return;
    let t = '',
      ab = 0;
    linhasDoPdf(I.map(i => ({ ...i })))
      .sort((p, q) => q.y - p.y || p.x - q.x)
      .forEach((g, k) => {
        const s = g.s.trim();
        t += !k ? s : (ab > 0 || (/^[a-zà-ú(]/.test(s) && !/[.:;]$/.test(t)) ? ' ' : '\n') + s;
        ab = (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length;
      });
    C[z.n] = { n: z.n, v: t, r: '' };
  });
  if (Object.keys(C).length < 12) return false;
  D.c = C;
  D.marca = M;
  D.molde = 1;
  return true;
}
/* nomes de magia que aparecem em outras traduções → nome em inglês */
const MAGIAS_EM_PORTUGUES = tabelaDeNomes(
  'estabilizar=spare the dying|ataque certeiro=true strike|palavra do esplendor=word ' +
    'of radiance|palavra de esplendor=word of radiance|barreira de chamas=wall of fire|nuvem ' +
    'de fumaca=fog cloud|chamas verde=green-flame blade|chamas verdes=green-flame blade|criar ' +
    'chamas=produce flame|criar chama=produce flame|produzir chama=produce flame|explosao ' +
    'de feiticaria=sorcerous burst|explosao feiticeira=sorcerous burst|lamina da chama ' +
    'esverdeada=green-flame blade|lamina da chama verde=green-flame blade|lamina de fogo ' +
    'verde=green-flame blade|lamina estrondosa=booming blade|lamina retumbante=booming ' +
    'blade|golpe trovejante=thunderclap|trovoada=thunderclap|chicote eletrico=lightning ' +
    'lure|isca relampago=lightning lure|chicote de relampagos=lightning lure|escudo=shield|escudo ' +
    'magico=shield|destruicao lancinante=searing smite|destruicao ardente=searing smite|branding ' +
    'smite=shining smite|destruicao marcante=shining smite|convocar montaria=find steed|convocar ' +
    'corcel=find steed|contramagia=counterspell|contrafeitico=counterspell|espiritos guardioes=spirit ' +
    'guardians|guardioes espirituais=spirit guardians|esfera caustica=vitriolic sphere|esfera ' +
    'acida=vitriolic sphere|encantar pessoa=charm person|enfeiticar pessoa=charm person|segurar ' +
    'pessoa=hold person|paralisar pessoa=hold person|segurar monstro=hold monster|paralisar ' +
    'monstro=hold monster|explosao mistica=eldritch blast|destruicao mistica=eldritch ' +
    'blast|rajada eldritch=eldritch blast|maos magicas=mage hand|maos magica=mage hand|golpe ' +
    'certeiro=true strike|ataque certeiro=true strike|chama divina=sacred flame|curar ' +
    'feridas=cure wounds|cura de ferimentos=cure wounds|palavra de cura=healing word|palavra ' +
    'curadora=healing word|raio guia=guiding bolt|arma espiritual=spiritual weapon|teia=web|passo ' +
    'da nevoa=misty step|passo nebuloso=misty step|despedacar=shatter|estilhacar=shatter|relampago=lightning ' +
    'bolt|voar=fly|voo=fly|acelerar=haste|rapidez=haste|lentidao=slow|banir=banishment|metamorfose=polymorph|porta ' +
    'dimensional=dimension door|muralha de fogo=wall of fire|cone de gelo=cone of cold|missil ' +
    'magico=magic missile|misseis magicos=magic missile|maos flamejantes=burning hands|toque ' +
    'chocante=shocking grasp|toque gelido=chill touch|raio congelante=ray of frost|dardo ' +
    "de fogo=fire bolt|riso histerico de tasha=tasha's hideous laughter|marca do predador=hunter's " +
    'mark|passos largos=longstrider|bom fruto=goodberry|bons frutos=goodberry|curar ferimentos ' +
    'em massa=mass cure wounds'
);
function piDistancia(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    p = q;
  }
  return p[b.length];
}
/* acha a magia mesmo com outro nome em português, sem acento, no singular ou com uma letra trocada */
function piMagiaF(s, nv) {
  const t = tiraAcentos(s).replace(/[’']/g, "'").trim(),
    ok = n => {
      const g = n && MAGIAS_DND.porNome[n.toLowerCase()];
      return g && (nv == null || g.nv === nv) ? g.n : '';
    },
    a = MAGIAS_EM_PORTUGUES[t] && ok(achaMagia(MAGIAS_EM_PORTUGUES[t]));
  if (nv == null) return achaMagia(s) || a || '';
  const e = ok(achaMagia(s)) || a;
  if (e) return e;
  const z = x =>
      tiraAcentos(x)
        .replace(/[^a-z ]/g, '')
        .split(' ')
        .filter(w => !/^(d[aoe]s?|em|contra|a|o)$/.test(w))
        .map(w => w.replace(/s$/, ''))
        .join(''),
    q = z(s);
  let m = null;
  MAGIAS_DND.lista.forEach(g => {
    if (g.nv !== nv) return;
    const d = piDistancia(q, z(g.n));
    if (d <= (q.length > 8 ? 2 : q.length > 5 ? 1 : 0) && (!m || d < m.d)) m = { d, n: g.n };
  });
  return m ? m.n : '';
}
function leLinhaDeTraco(D, rot, q) {
  const x = rot(q.t, q.rot).match(/^([^:\n]{3,60}): ([\s\S]{12,})$/);
  if (x && /^(sentidos?|senses?)$/i.test(x[1]) && !x[2].replace(/(percep[cç][aã]o passiva|passive perception)\W*\d*\W*/i, '').trim()) return false;
  if (!x || /^(sentidos?|senses?|desafio|challenge)/i.test(x[1])) return true;
  (D.car = D.car || []).push({
    n: x[1].trim(),
    t: x[2]
      .replace(/ · /g, ' ')
      .replace(/\bresit/gi, m => m[0] + 'esist')
      .replace(/(\bimun[^.;]*?),?\s+e\s+(?=(?:sou |tenho )?resist)/gi, '$1; ')
      .trim()
  });
  return false;
}
function leCaixaMarcada(D, ca, put, PK) {
  D.t.forEach(i => {
    if (i.p !== ca.q.p || !PK(i.s)) return;
    const m = i.x + i.w / 2,
      v = D.t
        .filter(
          z =>
            z.p === i.p &&
            i.y - z.y > 2 &&
            i.y - z.y < i.h * 2.2 &&
            Math.abs(z.x + z.w / 2 - m) < Math.max(14, i.w / 2) &&
            /^(1?d20)?\s*[+−–-]\s?\d+$/.test(z.s)
        )
        .sort((p, q) => Math.abs(p.x + p.w / 2 - m) - Math.abs(q.x + q.w / 2 - m))[0];
    if (v)
      put(
        soLetrasENumeros(i.s),
        v.s
          .replace(/^1?d20/, '')
          .replace(/[−–]/g, '-')
          .replace(/\s/g, ''),
        i.s
      );
  });
}
function leAtributoDaTabela(put, TK, AL) {
  AL.forEach(({ i, a }) => {
    const prox = Math.min(...AL.filter(z => Math.abs(z.i.y - i.y) < 3 && z.i.x > i.x + 2).map(z => z.i.x), i.x + 92),
      N = TK.filter(
        z => i.y - z.y > 2 && i.y - z.y < i.h * 2.6 && z.x >= i.x - 12 && z.x < prox - 5 && /^\(?[+−–-]?\d{1,2}\)?(\s*\([+−–-]?\d+\))?$/.test(z.s)
      ).sort((p, q) => p.x - q.x);
    const y0 = N.length ? Math.max(...N.map(z => z.y)) : 0,
      V = N.filter(z => y0 - z.y < 3).map(z => z.s.replace(/[−–]/g, '-'));
    if (!V.length) return;
    const v = V[0].match(/^(\d+)\s*\(([+-]\d+)\)/);
    put(a, v ? v[1] : V[0]);
    put(a + 'mod', v ? v[2] : V[1]);
    if (!v && V[2]) put(a + 'save', V[2]);
  });
}
function numerosDaLinha(i) {
  const W = i.s.split(/\s+/);
  if (
    W.length < 2 ||
    !(
      W.every(w => /^[+−–-]?\d{1,2}$/.test(w)) ||
      W.every(w => /^(mod|save|salv|st)\.?$/i.test(w) || ATRIBUTOS.some(a => NOMES_DOS_ATRIBUTOS_NO_PDF[a].includes(tiraAcentos(w))))
    )
  )
    return [i];
  let q = 0;
  return W.map(w => {
    const j = i.s.indexOf(w, q);
    q = j + w.length;
    return { ...i, s: w, x: i.x + (i.w * j) / i.s.length, w: (i.w * w.length) / i.s.length };
  });
}
function achaClasseNoBloco(S, todos, pega, cls) {
  if (!cls) {
    const N = [...Object.entries(CLASSES_NO_PDF), ...Object.keys(CLASSES).map(k => [CLASSES[k].n, k])],
      T = S.flatMap(z => [z.t, ...z.L.map(q => q.t)]).join(' '),
      K = {};
    for (const m of T.matchAll(/n[ií]vel de ([A-Za-zÀ-ú]+)/gi)) {
      const a = achaNoTexto(m[1], N);
      if (a) K[a.k] = (K[a.k] || 0) + 1;
    }
    const ks = Object.keys(K);
    if (ks.length === 1) {
      const nd = pega('n[ií]vel de desafio|nd|challenge(?: rating)?|cr'),
        pb = primeiroNumero((todos.find(o => /profici/i.test(o.q.t)) || { q: { t: '' } }).q.t.replace(/^\D+/, '')),
        n = nd && primeiroNumero(nd.v) >= 1 && primeiroNumero(nd.v) <= 20 ? primeiroNumero(nd.v) : pb ? (pb - 2) * 4 + 1 : 1;
      cls = CLASSES[ks[0]].n + ' ' + n;
    }
  }
  return cls;
}
function tituloEhAEspecie(C, z) {
  return (
    C.race &&
    z.t &&
    piDistancia(
      tiraAcentos(z.t).replace(/[^a-z]/g, ''),
      tiraAcentos(C.race.v)
        .split(' ')
        .pop()
        .replace(/[^a-z]/g, '')
    ) < 3
  );
}
function siglaDaMoeda(b) {
  return /^(ouro|pecas de ouro|po|gold|gp)$/.test(b)
    ? 'gp'
    : /^(prata|pecas de prata|silver|sp)$/.test(b)
      ? 'sp'
      : /^(cobre|pecas de cobre|copper|cp)$/.test(b)
        ? 'cp'
        : /^(platina|pecas de platina|platinum|pp)$/.test(b)
          ? 'pp'
          : '';
}
function leMagiasDaSecao(D, ORD, busca, L) {
  const o = ORD.findIndex(x => busca.includes(x)),
    d = busca.match(/(\d)\s*[ºo°]?\s*(?:circulo|nivel)|(?:circulo|nivel|level)\s*(\d)|(\d)(?:st|nd|rd|th)/),
    n = /truque|cantrip/.test(busca) ? 0 : o >= 0 ? o + 1 : d ? +(d[1] || d[2] || d[3]) : null;
  L.forEach(q =>
    q.t.split(/\n/).forEach(l => {
      const m = l.replace(/^[\s•*·–-]+/, '').match(/^(?:\(([A-Za-zÀ-ú]{2,6})\)\s*)?([^(\[]+)/);
      (m && n == null && /,/.test(m[2]) ? m[2].split(',') : [m && m[2]]).forEach(x => {
        if (x && x.trim().length > 2) D.mag.push({ s: m[1] || '', n: x.trim().replace(/[.:]$/, ''), nv: n });
      });
    })
  );
}
function linhasQueSobraram(usa, ca, z) {
  return z.L.filter(
    q =>
      !usa.has(q) &&
      !(
        z === ca.z &&
        !tiraAcentos(q.t)
          .replace(/d20/g, '')
          .replace(new RegExp('\\b(' + [...PERICIAS.map(x => tiraAcentos(x[1])), ...Object.keys(PERICIAS_NO_PDF)].join('|') + ')\\b', 'g'), '')
          .replace(/\b(for|str|des|dex|con|int|sab|wis|car|cha|mod|save|salv|st)\b/g, '')
          .match(/[a-z]/)
      )
  );
}
function rotuloETexto(t, r) {
  return r
    ? r.replace(/[\s.:;]+$/, '') +
        ': ' +
        t
          .slice(r.length)
          .replace(/^[\s.:;–-]+/, '')
          .replace(/\t/g, ' · ')
    : t.replace(/^([^.:\n\t]{2,48}?(?:\([^)]*\))?)\.\s+/, '$1: ').replace(/\t/g, ' · ');
}
function leMoedasNaOrdem(S, put) {
  {
    const mo = S.map(z => z.t)
      .join('\n')
      .match(/moedas?\s+de\s+ouro,\s*prata\s+e\s+cobre[^\n]*?(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*$/im);
    if (mo) {
      put('po', mo[1]);
      put('pp', mo[2]);
      put('pc', mo[3]);
    }
  }
}
function leTabelaDeAtributosDoBloco(D, ca, put) {
  {
    const TK = D.t.filter(i => i.p === ca.q.p).flatMap(i => numerosDaLinha(i)),
      AL = TK.map(i => ({ i, a: ATRIBUTOS.find(a => NOMES_DOS_ATRIBUTOS_NO_PDF[a].includes(tiraAcentos(i.s).replace(/[.:]/g, '').trim())) })).filter(x => x.a);
    if (TK.some(z => /^[✅✔✓☑●★]/.test(z.s) && AL.some(x => Math.abs(x.i.y - z.y) < 3)))
      AL.forEach(({ i, a }) => {
        const px = Math.min(...AL.filter(z => Math.abs(z.i.y - i.y) < 3 && z.i.x > i.x + 2).map(z => z.i.x), i.x + 60);
        D.marca[a + 'saveprof'] = TK.some(z => /^[✅✔✓☑●★]/.test(z.s) && Math.abs(z.y - i.y) < 3 && z.x > i.x && z.x < px) ? 1 : 0;
      });
    leAtributoDaTabela(put, TK, AL);
  }
}
function procuraRotuloNoBloco(todos, usa, re, so) {
  const r = new RegExp('^(?:' + re + ')\\s*(?:[.:]\\s*|\\s(?=[+\\d]))(\\S[\\s\\S]*)$', 'i'),
    r2 = new RegExp('^(?:' + re + ')\\s*[.:]?$', 'i');
  for (const o of todos) {
    if ((so && o.z !== so) || usa.has(o.q)) continue;
    const m = o.q.rot && r2.test(o.q.rot) ? [0, o.q.t.slice(o.q.rot.length).trim()] : o.q.t.match(r);
    if (m && !m[1]) continue;
    if (m) {
      usa.add(o.q);
      return { v: m[1].replace(/\t/g, ' ').trim(), ...o };
    }
  }
  return null;
}
/* ficha escrita como bloco de estatísticas (Homebrewery, GM Binder, documento próprio): "Rótulo. valor", tabela de atributos e seções com título */
function piBloco(D) {
  if (!D.t.length) return false;
  const med = D.t.map(i => i.h).sort((a, b) => a - b)[D.t.length >> 1],
    G = linhasDoPdf(D.t)
      .map(g => ({ ...g, c: g.x >= ((D.w || {})[g.p] || 595) / 2 - 4 ? 1 : 0 }))
      .sort((a, b) => a.p - b.p || a.c - b.c || b.y - a.y || a.x - b.x),
    S = [{ t: '', L: [] }];
  let S_ = S[0],
    ul = null,
    P = null,
    maximo = {},
    md = {};
  G.forEach(g => {
    const k = g.p + '|' + g.c;
    maximo[k] = Math.max(maximo[k] || 0, g.w);
    md[k] = Math.max(md[k] || 0, g.x + g.w);
  });
  G.forEach(g => {
    const t = g.s.trim(),
      mesma = ul && ul.p === g.p && ul.c === g.c;
    if (g.h >= med * 1.2 && t.length < 70) {
      if (mesma && ul.tit && Math.abs(ul.h - g.h) < 1 && ul.y - g.y < g.h * 1.4 && !S_.L.length) S_.t += ' ' + t;
      else S.push((S_ = { t, L: [], h: g.h, p: g.p }));
      P = null;
      ul = { ...g, tit: 1 };
      return;
    }
    const cheia = ul && !ul.tit && ul.x + ul.w + g.w * (t.split(' ')[0].length / t.length) > (md[ul.p + '|' + ul.c] || 0) - 12,
      novo = g.rot && g.rot.length < 49 && ((/[.:]$/.test(g.rot) && (!P || /[.!?:;)]$/.test(P.t))) || !cheia);
    if (mesma && !ul.tit && Math.abs(ul.y - g.y) < 3 && P && !g.rot) P.t += '\t' + t;
    else if (
      P &&
      !(ul && ul.tit) &&
      (mesma
        ? (g.x > P.x + 4 && ul.y - g.y < g.h * 1.7 && !(novo && Math.abs(ul.y - g.y) < 3)) ||
          (!novo &&
            !/^\([A-Za-zÀ-ú]{2,6}\)\s/.test(t) &&
            (cheia || (P.t.length > 60 && /^[a-zà-ú]/.test(t) && !/[.;:!?]$/.test(P.t))) &&
            ul.y - g.y < g.h * 1.7)
        : /^[a-zà-ú]/.test(t)) &&
      !/\t/.test(P.t)
    )
      ((P.t += (ul.w < (maximo[ul.p + '|' + ul.c] || 0) * 0.45 ? '\n' : ' ') + t), (P.x = mesma ? P.x : g.x));
    else S_.L.push((P = { t, x: g.x, y: g.y, p: g.p, rot: g.rot && g.rot.length < 49 ? g.rot : '' }));
    ul = g;
  });
  const todos = S.flatMap(z => z.L.map(q => ({ z, q }))),
    usa = new Set(),
    pega = (re, so) => procuraRotuloNoBloco(todos, usa, re, so);
  const ca = pega('classe de armadura|armou?r class|c\\.?a\\.?|ac'),
    pv = ca && pega('pontos de vida(?: m[aá]ximos)?|pv(?: m[aá]ximos?)?|(?:max(?:imum)? )?hit points|hp');
  if (!ca || !pv) return false;
  const antes = ca.z.L.slice(0, ca.z.L.indexOf(ca.q)).filter(q => !/^\W*$/.test(q.t)),
    nv = pega('n[ií]vel|classes? e n[ií]vel|classes?|level|class(?:es)?(?: & level)?');
  let cls = nv && achaNoTexto(nv.v, [...Object.entries(CLASSES_NO_PDF), ...Object.keys(CLASSES).map(k => [CLASSES[k].n, k])]) ? nv.v : '';
  if (!cls) {
    const q = antes.find(q => piClasses(q.t, 0, '', '2024').length && /\d/.test(q.t));
    if (q) cls = q.t;
  }
  let tsub = '';
  if (!cls && nv && /^\d/.test(nv.v)) {
    const N = [...Object.entries(CLASSES_NO_PDF), ...Object.keys(CLASSES).map(k => [CLASSES[k].n, k])],
      lista = S.filter(z => z !== ca.z && z.t && achaNoTexto(z.t, N)),
      K = [...new Set(lista.map(z => achaNoTexto(z.t, N).k))];
    if (K.length === 1) {
      cls = CLASSES[K[0]].n + ' ' + primeiroNumero(nv.v);
      tsub = lista[0].t;
    }
  } /* ficha sem a classe escrita: tira de "nível de <classe>" nos textos (uma classe só), nível pelo ND ou pelo bônus de proficiência */
  cls = achaClasseNoBloco(S, todos, pega, cls);
  if (!cls) return false;
  const C = {},
    put = (k, v, n) => {
      v = String(v == null ? '' : v).trim();
      if (v && !C[k]) C[k] = { n: n || k, v, r: '' };
    };
  /* atributos: o valor fica embaixo do nome; ao lado dele, modificador e salvaguarda */
  leTabelaDeAtributosDoBloco(D, ca, put);
  if (ATRIBUTOS.filter(a => C[a]).length < 4) return false;
  const nome =
    ca.z.t ||
    (
      S.slice(0, S.indexOf(ca.z))
        .filter(z => z.t)
        .sort((a, b) => b.h - a.h)[0] || {}
    ).t ||
    '';
  put('charactername', nome.replace(/\s+/g, ' '));
  antes.forEach(q => {
    usa.add(q);
    const L = q.t.split(/[,;]/);
    if (L[0] && !C.race) put('race', L[0]);
    const al = L.find(x => /neutr|leal|ca[oó]tic|lawful|chaotic/i.test(x));
    if (al)
      put(
        'alignment',
        al
          .trim()
          .replace(/^(bom|boa|mau|m[aá]|maligno|neutro)\s+e\s+(leal|ca[oó]tico|neutro)\b/i, '$2 e $1')
          .split(/\s+e\s+(?!bo|ma|neutr)/i)[0]
      );
  });
  put('class', cls);
  if (tsub) put('subclass', tsub);
  put('ac', ca.v);
  put('hpmax', pv.v);
  const g = (k, re) => {
    const x = pega(re);
    if (x) put(k, x.v);
    return x;
  };
  g('hpcurrent', 'pontos de vida atua(?:is|l)|pv atua(?:is|l)|current (?:hit points|hp)');
  g('hptemp', 'pontos de vida tempor[aá]rios|pv temp(?:or[aá]rios)?|temp(?:orary)? (?:hit points|hp)');
  g('speed', 'deslocamento|velocidade|speed');
  g('profbonus', '(?:modificador|b[oô]nus) de profici[eê]ncia|proficiency bonus|profici[eê]ncia');
  g('initiative', 'iniciativa|initiative');
  g('race_', '');
  g('background', 'antecedente|background');
  g('subclass', 'subclasse|subclass');
  g('playername', 'jogador|player(?: name)?');
  if (
    !C.race ||
    !achaNoTexto(
      C.race.v,
      PI_ESPECIE.split('|').map(x => x.split('='))
    )
  ) {
    const x = pega('esp[eé]cie|ra[cç]a|race|species');
    if (x) C.race = { n: 'race', v: x.v, r: '' };
  }
  if (C.speed && /v[oôó]o|fly|nata[cç]|swim|escalad|climb/i.test(C.speed.v)) put('classesecdesl', C.speed.v, 'Deslocamento');
  const id = pega('idiomas|l[ií]nguas|languages');
  if (id) put('languages', id.v);
  const se = todos.find(o => /percep[cç][aã]o passiva|passive perception/i.test(o.q.t));
  if (se && se.z === ca.z) put('passiveperception', (se.q.t.match(/(?:percep[cç][aã]o passiva|passive perception)\D{0,4}(\d+)/i) || [])[1]);
  const pares = (v, f) => {
    for (const m of String(v).matchAll(/([A-Za-zÀ-ú][A-Za-zÀ-ú' ]*?)\s*\(?([+−–-]\s?\d+)\)?/g)) f(m[1].trim(), m[2].replace(/[−–]/g, '-').replace(/\s/g, ''));
  };
  const pe = pega('per[ií]cias|habilidades|skills');
  if (pe)
    pares(pe.v, (k, v) => {
      k = k.replace(/^(e|and)\s+/i, '');
      put(soLetrasENumeros(k), v, k);
    });
  {
    const fe = pega('ferramentas?|tools?');
    if (fe) put('tools', fe.v);
  }
  leMoedasNaOrdem(S, put);
  {
    const PK = x => PERICIAS_NO_PDF[soLetrasENumeros(x)] || (PERICIAS.find(z => tiraAcentos(z[1]) === tiraAcentos(x).trim()) || [])[0];
    leCaixaMarcada(D, ca, put, PK);
  }
  const sv = pega('salvaguardas|testes de resist[eê]ncia|resist[eê]ncias? \\(saves?\\)|saving throws|saves');
  if (sv)
    pares(sv.v, (k, v) => {
      const a = ATRIBUTOS.find(a => NOMES_DOS_ATRIBUTOS_NO_PDF[a].includes(tiraAcentos(k)));
      if (a) put(a + 'save', v);
    });
  D.def = {
    res: (pega('resist[eê]ncias?(?: a dano)?|damage resistances?|resistances?', ca.z) || {}).v || '',
    imu: ['imunidades?(?: a (?:dano|condi[cç][oõ]es))?', '(?:damage|condition) immunit(?:y|ies)', 'immunities']
      .map(r => (pega(r, ca.z) || {}).v || '')
      .filter(Boolean)
      .join(', ')
  };
  const cd = todos.find(o => /\b(cd|dc)\b[^.]{0,25}\d/i.test(o.z.t)) || S.filter(z => /\b(cd|dc)\b[^.]{0,25}\d/i.test(z.t)).map(z => ({ z }))[0];
  if (cd) {
    put('spellsavedc', (cd.z.t.match(/\b(?:cd|dc)\b\D{0,25}(\d+)/i) || [])[1]);
    put('spellattackbonus', (cd.z.t.match(/(?:acerto|ataque|attack|hit)\D{0,12}(\+\d+)/i) || [])[1]);
  }
  /* seções */
  const rot = (t, r) => rotuloETexto(t, r);
  let nw = 0,
    ne = 0;
  D.mag = [];
  D.usos = [];
  const ORD = ['primeir', 'segund', 'terceir', 'quart', 'quint', 'sext', 'setim', 'oitav', 'non'];
  S.forEach((z, i) => {
    const busca = tiraAcentos(z.t),
      u = z.t.match(/(\d+)\s*\/\s*(\d+)/);
    if (u) D.usos.push({ t: busca, a: +u[1], b: +u[2] });
    let L = linhasQueSobraram(usa, ca, z);
    if (L.length)
      L = L.filter(q => {
        const m = q.t.trim().length < 60 &&
          !/\t/.test(q.t) &&
          !/[a-z]{4}/i.test(tiraAcentos(q.t)) && [...q.t.matchAll(/(\d[\d.,]*)\s*(po|pp|pc|pe|pl|gp|sp|cp|ep)\b/gi)];
        if (!m || !m.length) return true;
        m.forEach(x => put(x[2].toLowerCase(), x[1].replace(/[.,](?=\d{3}\b)/g, '').replace(/[.,]\d+$/, '')));
        return false;
      });
    {
      const d = [...z.t.matchAll(/(\d*d\d+)((?:\s*\+\s*\d+(?:\s*\([^)]*\))?)*)/g)].pop();
      if (d && z !== ca.z && /\bdano\b|damage|cortante|perfurante|contundente/i.test(z.t)) {
        const nome = z.t.split(/[.:]\s|\s\d*d\d/)[0].trim(),
          pt = [...d[2].matchAll(/\+\s*(\d+)(?:\s*\(([^)]*)\))?/g)],
          at = pt.find(x => x[2]),
          b = pt.filter(x => x !== at && pt.length > 1).reduce((a, x) => a + +x[1], 0);
        nw++;
        put('wpn' + nw + 'name', nome + (b && b < 4 && !/\+\d/.test(nome) ? ' +' + b : ''));
        put('wpn' + nw + 'damage', d[1] + (pt.length ? '+' + pt.reduce((a, x) => a + +x[1], 0) : '') + ' ' + z.t.slice(d.index + d[0].length));
        const it = L.filter(q => /^\d{1,3}\s*x?\s+\S.{2,45}$/.test(q.t));
        put(
          'wpn' + nw + 'notes',
          (at && /des|dex/i.test(at[2]) ? 'Acuidade. ' : '') +
            L.filter(q => !it.includes(q) && /[a-z]/i.test(q.t))
              .map(q => q.t)
              .join(' ') +
            ' Dano: ' +
            z.t.slice(nome.length).replace(/^[\s.:]+/, '')
        );
        it.forEach(q => {
          put('eqname' + ne, q.t);
          ne++;
        });
        return;
      }
    }
    if (!L.length) return;
    if (
      /truque|cantrip|circulo|\b\d(?:st|nd|rd|th)?[- ]level|nivel \d|\bmagias?\b|\bspells?\b/.test(busca) &&
      !/metam|\b(cd|dc)\b/.test(busca) &&
      L.filter(q => q.t.length < 75).length > L.length * 0.7
    ) {
      leMagiasDaSecao(D, ORD, busca, L);
      return;
    }
    if (
      /inventar|equipament|equipment|inventory|itens|items|mochila|bolsa|backpack/.test(busca) ||
      (L[0] && /\t/.test(L[0].t) && /quantidade|\bqtd|\bqty|quantity/i.test(L[0].t))
    ) {
      const c = L.findIndex(q => /quantidade|\bqtd|\bqty|quantity/i.test(q.t) && /\t/.test(q.t)),
        cq = c >= 0 ? L[c].t.split('\t').findIndex(x => /quantidade|qtd|qty|quantity/i.test(x)) : -1,
        nh = c >= 0 ? L[c].t.split('\t').length : 0;
      L.forEach((q, j) => {
        if (j === c) return;
        const e = q.t.split('\t'),
          b = tiraAcentos(e[0])
            .replace(/\s*[-–]\s*\d+(?:[.,]\d+)?\s*kg\b.*$/i, '')
            .trim();
        if (cq > 0 && e.length > 1) {
          const v = (e.length > nh ? e[e.length - 1] : e[cq]) || e[e.length - 1] || '1';
          /* "Moedas de ouro, prata e cobre" com "2460,1,2" */ if (/^moedas? de ouro,? prata e cobre/.test(b)) {
            const n = String(v).split(/\s*,\s*/);
            put('gp', n[0] || '0');
            put('sp', n[1] || '0');
            put('cp', n[2] || '0');
            return;
          }
          const m = siglaDaMoeda(b);
          if (m) put(m, v);
          else {
            put('eqname' + ne, e[0]);
            put('eqqty' + ne, /\d/.test(v) ? v : '1');
            ne++;
          }
        } else if (cq > 0) put('classesecx' + j, rot(q.t, q.rot), 'Outros dados do PDF');
        else
          q.t.split(/\n/).forEach(x => {
            put('eqname' + ne, x.replace(/\t/g, ' '));
            ne++;
          });
      });
      return;
    }
    if (/^(acoes|acao|actions?|ataques?|attacks?|armas|weapons)( e .*)?$/.test(busca))
      L = L.filter(q => {
        const x = q.t.match(/([+−-]\d+)\s*(?:para\s+(?:acertar|atingir)|de acerto|no ataque|to hit)/i) || q.t.match(/(?:acerto|ataque|hit)\W{0,3}(\+\d+)/i),
          d = q.t.match(/\d+d\d+(?:\s*[+−-]\s*\d+)?[^.;\n]*/);
        if (!x || !d) return true;
        nw++;
        const nome = q.t.split(/[.:]\s/)[0],
          pr = nome.match(/\(([^)]*)\)/),
          nm2 = (q.rot || nome).split(/\s+(?:ataque|acerto|dano|hit|attack)\b|,/i)[0].replace(/[.:\s]+$/, '');
        /* dano com vários bônus (1d8+4+2+2) vira um só (1d8+8) */ const ds = d[0].match(/^(\d+d\d+)((?:\s*[+−-]\s*\d+(?![d\d]))*)/),
          sm = ds ? [...ds[2].matchAll(/([+−-])\s*(\d+)/g)].reduce((a, m) => a + (m[1] === '+' ? 1 : -1) * +m[2], 0) : 0;
        put('wpn' + nw + 'name', nm2.replace(/\s*\([^)]*\)/, ''));
        put('wpn' + nw + 'atkbonus', x[1].replace('−', '-'));
        put('wpn' + nw + 'damage', ds ? ds[1] + (sm ? (sm > 0 ? '+' : '') + sm : '') : d[0]);
        put('wpn' + nw + 'notes', (pr ? pr[1] + '. ' : '') + q.t.slice(nome.length + 2).trim());
        return false;
      });
    const esSec = tituloEhAEspecie(C, z);
    if (z === ca.z || esSec || /^(tracos|caracteristicas|habilidades)( d[aeo]s? .*)?$/.test(busca)) L = L.filter(q => leLinhaDeTraco(D, rot, q));
    if (!L.length) return;
    const tx = L.map(q => rot(q.t, q.rot)).join('\n');
    if (/^(talentos?|feats?)$/.test(busca)) put('talentos', tx, z.t);
    else put('classesec' + i, tx, z === ca.z ? 'Outros dados do PDF' : z.t || 'Começo do PDF');
  });
  D.c = C;
  D.bloco = 1;
  return true;
}
function leAtributosPorPerto(G, C, nz) {
  {
    const K = [];
    ATRIBUTOS.forEach(a =>
      G.forEach(r => {
        if (!NOMES_DOS_ATRIBUTOS_NO_PDF[a].includes(nz(r.s))) return;
        const N = G.filter(g => g.p === r.p && /^[+−-]?\d{1,2}$/.test(g.s) && Math.abs(g.x + g.w / 2 - r.x - r.w / 2) < 90 && Math.abs(g.y - r.y) < 80).map(
          g => ({ s: g.s.replace('−', '-'), dx: g.x + g.w / 2 - r.x - r.w / 2, dy: g.y - r.y })
        );
        N.forEach(x => {
          if (/^[+-]/.test(x.s) || +x.s < 3 || +x.s > 30) return;
          const md = Math.floor((+x.s - 10) / 2),
            par = N.some(y => y !== x && +y.s === md && Math.hypot(y.dx - x.dx, y.dy - x.dy) < 50);
          K.push({ a, r, v: x.s, dx: x.dx, dy: x.dy, par });
        });
      })
    );
    let m = null;
    K.forEach(k => {
      const V = K.filter(z => Math.abs(z.dx - k.dx) < 9 && Math.abs(z.dy - k.dy) < 7),
        q = new Set(V.map(z => z.a)).size * 10 + V.filter(z => z.par).length * 3 - Math.hypot(k.dx, k.dy) / 40;
      if (!m || q > m.q) m = { q, V };
    });
    if (m)
      m.V.forEach(z => {
        if (!C['at_' + z.a]) C['at_' + z.a] = z.v;
      });
  }
}
function leRotulosComDoisPontos(G, C, perto) {
  G.forEach(r => {
    const m = r.s.match(/^([^:]{2,40}):\s*(.+)$/),
      l = (m ? m[1] : r.s)
        .toLowerCase()
        .trim()
        .replace(/[:*]+$/, '')
        .trim();
    ROTULOS_DA_FICHA.forEach(([k, re]) => {
      if (C[k] || !re.test(l)) return;
      const num = ['ca', 'pvmax', 'pvatual', 'pb', 'nivel'].includes(k);
      if (m) {
        C[k] = m[2];
        return;
      }
      const v = perto(r, s => (num ? /^[+]?\d{1,3}$/.test(s) : /[a-zà-ú]/i.test(s) || (k === 'desl' && /\d/.test(s))));
      if (v) C[k] = v.s;
    });
  });
}
function rotuloMaisPerto(G, ehRot, r, ok, rx, ry) {
  let m = null,
    d = 1e9;
  G.forEach(g => {
    if (g === r || g.p !== r.p || !ok(g.s)) return;
    if (ehRot(g)) return;
    const dy = g.y - r.y,
      ov = Math.min(g.x + g.w, r.x + Math.max(r.w, 30)) - Math.max(g.x, r.x),
      dx = g.x - (r.x + r.w);
    let c;
    if (Math.abs(dy) < 6 && dx > -3 && dx < rx) c = dx;
    else if (Math.abs(dy) <= ry && ov > -14) c = Math.abs(dy) * 1.6 + (dy < 0 ? 3 : 0);
    else return;
    if (c < d) {
      d = c;
      m = g;
    }
  });
  return m;
}
/* PDF sem campos: acha o rótulo impresso e o valor mais perto dele */
function piRotulos(D) {
  const G = linhasDoPdf(D.t),
    C = {},
    nz = s =>
      tiraAcentos(s)
        .replace(/[:*]+$/, '')
        .replace(/\s+/g, ' ')
        .trim(),
    ehRot = g =>
      ROTULOS_DA_FICHA.some(r =>
        r[1].test(
          g.s
            .toLowerCase()
            .replace(/[:*]+$/, '')
            .trim()
        )
      ) ||
      Object.values(NOMES_DOS_ATRIBUTOS_NO_PDF).some(a => a.includes(nz(g.s))) ||
      PERICIAS_NO_PDF[soLetrasENumeros(g.s)] ||
      /^(saving throws|skills|salvaguardas|per[ií]cias|equipment|equipamento|inspiration|inspira[cç][aã]o|initiative|iniciativa|experience points|pontos de experi[eê]ncia|personality traits|ideals|bonds|flaws)$/i.test(
        g.s
      );
  const perto = (r, ok, rx = 170, ry = 34) => rotuloMaisPerto(G, ehRot, r, ok, rx, ry);
  leRotulosComDoisPontos(G, C, perto);
  /* atributos: em cada folha o valor fica sempre na mesma posição em relação ao rótulo; vale a posição que serve para mais atributos */
  leAtributosPorPerto(G, C, nz);
  G.forEach(r => {
    const k =
      PERICIAS_NO_PDF[soLetrasENumeros(r.s.replace(/\(.*\)/, ''))] || (PERICIAS.find(x => tiraAcentos(x[1]) === nz(r.s.replace(/\(.*\)/, ''))) || [])[0];
    if (!k || C['sk_' + k]) return;
    const v = G.filter(g => g.p === r.p && Math.abs(g.y - r.y) < 4 && /^[+−-]\d{1,2}$/.test(g.s) && Math.abs(g.x - r.x) < 120).sort(
      (a, b) => Math.abs(a.x - r.x) - Math.abs(b.x - r.x)
    )[0];
    if (v) C['sk_' + k] = v.s.replace('−', '-');
  });
  return { C, G };
}
