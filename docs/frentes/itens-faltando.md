# Itens mágicos oficiais que faltam na Forja (levantamento de 27/12/2026, conta 1)

Comparação dos nomes em inglês do catálogo do site (`TALENTOS_E_ITENS.I`: `livros.js` ITM, `itens_srd.js`, `equipamento.js`, `warcraft.js`)
com a lista de itens mágicos oficiais (com raridade) do 5etools. Variantes contam como uma família só (+1/+2/+3, cores do Couro de Dragão,
tipos de resistência, etapas da Fúria do Dragão). Só os nomes servem de referência: textos sempre com palavras próprias.

**Resultado:** 1153 famílias de itens oficiais; o site tem 309; **faltam 844** (532 em livros, 284 em aventuras, o resto em parceiros).

## Por que faltam

1. **O catálogo nunca foi feito livro a livro.** A base veio do SRD (5e-bits, licença aberta: `ferramentas/equipamento/gera.py`), que só tem os
   itens liberados pela Wizards. O resto entrou à mão, em listas escolhidas (`livros.js` ITM): os mais conhecidos do Guia do Mestre e
   alguns de Xanathar, Tasha e Fizban. Por isso até o Guia do Mestre está pela metade.
2. **Aventuras e livros de cenário não têm caminho de entrada.** Não há pacote para aventura (Curse of Strahd, Storm King's Thunder...) e
   quase nenhum item delas foi listado. O Escudo do Dragão de Prata foi o primeiro (`pk:'cos'`, sem nome de pacote).
3. **Alguns existem com nome em inglês diferente ou sem ele.** 39 itens do site não têm nome em inglês (poções do pacote extra e itens
   do Warcraft: Pena de Aviana = Aviana's Feather, Elixir de Sangue de Troll = Troll's Blood Elixir...), então a busca em inglês não os acha.
   Contrariam a regra do CLAUDE.md e aparecem aqui como "faltando" no Warcraft.
4. **Cada item custa trabalho de verdade.** A regra do site pede texto próprio e automação no combate (campos de escolha, não texto),
   então não dá para copiar uma lista: cada item precisa de efeito, dano, salvaguarda, cargas e um teste.

## Andamento

- **Bloco 1 — Guia do Mestre: feito** (27/12, conta 1, 2026.12.31-h): 102 itens em `src/catalogos/itens_oficiais.js` (chaves `dm_`), nomes em inglês
  em `en_magicos.json`, dano extra das armas em `ARMAS_ESPECIAIS` (40-ficha/197). Teste: `testes/itens_oficiais.py`.
- **Bloco 2 — Tasha e Xanathar: feito** (27/12, conta 1): 51 itens (chaves `tc_` e `xg_`): focos +1/+2/+3, Ferramenta Multiuso, grimórios,
  fragmentos de feiticeiro, tatuagens, artefatos e itens comuns de Xanathar.
- **Bloco 3 — Fizban e Book of Many Things: feito** (27/12, conta 1): 105 itens (chaves `fz_` e `bm_`): as quatro etapas dos itens de dragão
  (foco, ornamento, vaso), cinturões, Mangual de Tiamat, Lança do Dragão; cartas do Baralho de Muitas Mais Coisas (com poderes e salvaguardas),
  baralhos, armas e armaduras novas. 
- **Bloco 4 — livros de cenário: feito** (27/12, conta 1): 132 itens (chaves `eg_` Wildemount, `gr_` Ravnica, `eb_` Eberron e Forge of the
  Artificer `ef_`, `th_` Theros, `sx_` Strixhaven): selos de guilda (com a magia), runas-chave (invocam a criatura quando ela existe no bestiário),
  armas vestígio de Wildemount, armas dos deuses de Theros, cartilhas de Strixhaven.
- **Bloco 5 — Bigby, Chains of Asmodeus, Warcraft e ICC: feito** (27/12, conta 1): 84 itens (chaves `bg_`, `ca_`, `ic_`): runas dos
  gigantes, artefatos dos arquiduques (`pk:'coa'`, novo nome em `NOME_DOS_PACOTES`), os 20 Aros Cinzentos do Veredito (4 níveis × 5) e as armas de
  Icecrown. **Cuidado:** o relatório dava como faltando 10 itens do Warcraft que já existiam em `src/catalogos/warcraft.js` com outro nome; antes de
  criar, procure pelo nome em português também. Os que já existiam ganharam só o nome em inglês.
  Os códigos de livro dos blocos anteriores foram corrigidos (`ebr` para Eberron, `ef24` para Forge of the Artificer), para o Tomo mostrar o livro.
- **Bloco 6 — Arcana Unleashed: feito** (27/12, conta 1): 78 itens (chaves `au_`, `pk:'au24'`), incluindo Deadfall. Os itens em degraus
  (ídolos, cajados de crânios, bastões de flor, varinhas celestiais, adagas de fechaduras, armas das ondas) entram um por degrau.
- **Bloco 7 — aventuras I: feito** (27/12, conta 1, branch `claude/itens-aventuras`, no lote ainda sem publicar): 69 itens de Princes of the
  Apocalypse (`ap_`, `pk:'pota'`), Tales from the Yawning Portal (`ty_`, `pk:'tftyp'`), Storm King's Thunder (`sk_`, `pk:'skt'`) e Witchlight
  (`wl_`, `pk:'wbw'`). Aventura nova ganha nome em `NOME_DOS_PACOTES` e entra em `AVENTURAS_OFICIAIS` (010-inicio-app): selo de oficial, sem
  botão de livro na ficha. Teste em `testes/itens_oficiais.py`.
- **Bloco 8 — aventuras II: feito** (27/12, conta 1, no lote): 63 itens de Acquisitions Incorporated (`ai_`, `pk:'aci'`), Dungeon of the Mad Mage
  (`mm_`, `wdmm`), Call of the Netherdeep (`cn_`, `cotn`) e Dragon Heist (`dh_`, `wdh`). Ficaram de fora "Mithral +1 Armor" e "Vicious +1 Weapon":
  são combinações de itens que o site já tem (Armadura de Mitral, armadura +1, Arma Cruel). Bônus de salvaguarda de um atributo só fica em texto
  (o `fx.sv` vale para todas).
- **Bloco 9 — aventuras III: feito** (27/12, conta 1, no lote): 73 itens de Descent into Avernus (`av_`), Shattered Obelisk (`ob_`), Icewind Dale
  (`id_`), Netheril's Fall (`nf_`), Infernal Machine Rebuild (`im_`), Livro dos Monstros (`mn_`, `pk:'mm'`), Tomb of Annihilation (`ta_`) e
  Adventures in Faerûn (`fr_`, `pk:'fr24'`).
- **Bloco 10 — aventuras IV: feito** (27/12, conta 1, no lote): 74 itens de Tyranny of Dragons (máscaras dos dragões, `td_`), Curse of Strahd
  (`cs_`), Out of the Abyss (`oa_`), Candlekeep (`ck_`), Kwalish (`lk_`), Saltmarsh (`gs_`), Hellfire Club (`st_`), Honor Among Thieves (`ht_`),
  Phandelver (`lm_`), Volo (`vg_`), Vecna (`vr_`) e aventuras menores (`vt_`, `gv_`, `is_`). Cada aventura tem nome em `NOME_DOS_PACOTES` e está em
  `AVENTURAS_OFICIAIS`.
- **Bloco 11 — aventuras V: feito** (27/12, conta 1): os 32 últimos (Spelljammer, Dragonlance, Planescape, Ravenloft, Lorwyn, Essentials Kit e
  aventuras curtas). Ficou de fora "Silvered Ammunition": o site já tem a Arma Prateada. **Com isso, todos os itens do relatório estão no site**,
  menos as quatro combinações que o site já cobre (Mithral +1, Vicious +1, Silvered Ammunition) e os falsos faltando do Warcraft.
  `testes/itens_oficiais.py` confere que todo item novo mostra o nome do livro.
- **Nomes em inglês:** os 14 itens do Warcraft que estavam sem ele já têm. As 25 poções Buck-A-Batch (pacote `pm`) continuam sem: o nome exato
  depende do PDF original, que não está no Drive conectado.
- Como continuar: novo bloco = novas chaves no mesmo arquivo (prefixo do livro: `xg_`, `tc_`, `fz_`...), nome em inglês no `en_magicos.json`,
  `python3 ferramentas/equipamento/gera.py`, e rodar `testes/itens_do_srd.py` (confere magias, criaturas e condições citadas) e `testes/itens_oficiais.py`.

## Sugestão de ordem (blocos para dividir entre contas)

1. Guia do Mestre 2024 e 2014 (99 famílias): os que mais aparecem em mesa (Capa da Invisibilidade, Pedras Mensageiras, Anel de Resistência por
   tipo, Instrumentos dos Bardos, Espada da Vingança, Lâmina da Lua, artefatos como Olho e Mão de Vecna).
2. Xanathar e Tasha (75): itens comuns, tatuagens mágicas e os focos de classe (+1/+2/+3 Grimório Arcano, Amuleto do Devoto...).
3. Fizban e Book of Many Things (94).
4. Cenários (Wildemount, Eberron, Ravnica, Theros, Strixhaven).
5. Aventuras, quando o grupo for jogar a aventura.
6. Nomes em inglês dos 39 itens sem ele (rápido).

## Lista por livro (nome oficial em inglês)

### Livros do mestre

**Dungeon Master's Guide (2024) (XDMG)** — 99: +3 Wraps of Unarmed Power; Adamantine Weapon; Alchemy Jug; Apparatus of Kwalish; Axe of the Dwarvish Lords; Baba Yaga's Dancing Broom; Bead of Nourishment; Bead of Refreshment; Blackrazor; Book of Exalted Deeds; Book of Vile Darkness; Cap of Water Breathing; Cast-Off Armor; Cauldron of Rebirth; Charlatan's Die; Cloak of Billowing; Cloak of Invisibility; Clothes of Mending; Cube of Summoning; Dark Shard Amulet; Demonomicon of Iggwilv; Dread Helm; Driftglobe; Ear Horn of Hearing; Efreeti Chain; Elixir of Health; Energy Bow; Enspelled Armor (Level 2); Enspelled Staff (Level 7); Enspelled Weapon (Level 1); Ersatz Eye; Eye of Vecna; Hag Eye; Hand of Vecna; Hat of Many Spells; Hat of Vermin; Heward's Handy Spice Pouch; Horn of Silent Alarm; Instrument of Illusions; Instrument of Scribing; Instrument of the Bards, Cli Lyre; Iron Bands of Bilarro; Keoghtom's Ointment; Lock of Trickery; Lute of Thunderous Thumping; Manual of Clay Golems; Manual of Flesh Golems; Manual of Iron Golems; Manual of Stone Golems; Moonblade; Mystery Key; Orb of Direction; Orb of Time; Perfume of Bewitching; Pipe of Smoke Monsters; Pole of Angling; Pole of Collapsing; Pot of Awakening; Potion of Comprehension; Potion of Fire Breath; Potion of Invulnerability; Potion of Longevity; Potion of Pugilism; Prosthetic Limb; Quarterstaff of the Acrobat; Quiver of Ehlonna; Rival Coin; Rod of Resurrection; Rope of Mending; Saddle of the Cavalier; Scroll of Protection (Fey); Scroll of Titan Summoning (Kraken); Sending Stones; Shield of Expression; Shield of the Cavalier; Silvered Weapon; Smoldering Armor; Spirit Board; Staff of Adornment; Staff of Birdcalls; Staff of Flowers; Staff of the Adder; Sword of Answering; Sword of Kas; Sword of Vengeance; Sylvan Talon; Talking Doll; Tankard of Sobriety; Tentacle Rod; Thunderous Greatclub; Tome of the Stilled Tongue; Veteran's Cane; Walloping Ammunition; Wand of Conducting; Wand of Orcus; Wand of Pyrotechnics; Wave; Whelm; Woodcutter's Axe

### Suplementos de regras

**The Book of Many Things (BMT)** — 78: +1 Fate Dealer's Deck; +1 Wraps of Unarmed Prowess; Antimagic Armor; Armor of Fungal Spores; Armor of Weightlessness; Armor of the Fallen; Balance Card; Baleful Talon; Blasted Goggles; Bloodrage Greataxe; Bloodseeker Ammunition; Boomerang Shield; Bow of Conflagration; Bow of Melodies; Breastplate of Balance; Card Sharp's Deck; Clockwork Armor; Comet Card; Crown of Whirling Comets; Deck of Dimensions; Deck of Many More Things; Deck of Miscellany; Deck of Oracles; Deck of Wild Cards; Deck of Wonder; Donjon Card; Donjon's Sundering Sphere; Dried Leech; Euryale Card; Euryale's Aegis; Fabulist Gem; Fate Cutter Shears; Fates Card; Feywrought Armor; Flames Card; Fool Card; Fool's Blade; Forcebreaker Weapon; Gem Card; Glimmering Moonbow; Gloomwrought Armor; Grasping Whip; Hammer of Runic Focus; House of Cards; Jester Card; Jester's Mask; Key Card; Knight Card; Moon Card; Plate of Knight's Fellowship; Puzzle Card; Ring of Puzzler's Wit; Rod of Hellish Flames; Rogue Card; Ruin Card; Ruinous Flail; Sage Card; Shield of the Tortoise; Shrieking Greaves; Skull Card; Skull Helm; Sling of Giant Felling; Spindle of Fate; Star Card; Starshot Crossbow; Stonemaker War Pick; Sun Card; Sun Staff; Sword of the Planes; Talons Card; Telescopic Transporter; Throne Card; Tidecaller Trident; Void Card; Voidwalker Armor; Warrior's Passkey; Weapon of Throne's Command; Winged Ammunition

**Tasha's Cauldron of Everything (TCE)** — 34: +3 All-Purpose Tool; Alchemical Compendium; Astral Shard; Astromancy Archive; Atlas of Endless Horizons; Baba Yaga's Mortar and Pestle; Baba Yaga's Pestle; Bell Branch; Coiling Grasp Tattoo; Concertina; Crook of Rao; Crystalline Chronicle; Duplicitous Manuscript; Eldritch Claw Tattoo; Elemental Essence Shard; Far Realm Shard; Feywild Shard; Fulminating Treatise; Ghost Step Tattoo; Guardian Emblem; Heart Weaver's Primer; Illuminator's Tattoo; Libram of Souls and Flesh; Lifewell Tattoo; Luba's Tarokka of Souls; Lyre of Building; Masquerade Tattoo; Mighty Servant of Leuk-o; Outer Essence Shard; Planecaller's Codex; Protective Verses; Shadowfell Brand Tattoo; Shadowfell Shard; Teeth of Dahlver-Nar

**Bigby Presents: Glory of the Giants (BGG)** — 27: Adze of Annam; Armor of Safeguarding; Bigby's Beneficent Bracelet; Bloodshed Blade; Crown of the Wrath Bringer; Delver's Claws; Elven Thrower; Glowrune Pigment; Harp of Gilded Plenty; Helm of Perfect Potential; Lash of Immolation; Longbow of the Healing Hearth; Lucent Destroyer; Mistral Mantle; Nimbus Coronet; Orb of Skoraeus; Prehistoric Figurine of Wondrous Power, Kyanite Pteranodon; Reaper's Scream; Ring of Amity; Sanctum Amulet; Shield of the Blazing Dreadnought; Staff of the Rooted Hills; Stonebreaker's Breastplate; Thunderbuss; War Horn of Valor; Wyrmreaver Gauntlets; Zephyr Armor

**Fizban's Treasury of Dragons (FTD)** — 16: +3 Dragonhide Belt; Amethyst Lodestone; Crystal Blade; Dragon Wing Bow; Dragonlance; Emerald Pen; Flail of Tiamat; Gold Canary Figurine of Wondrous Power; Platinum Scarf; Potion of Dragon's Majesty; Ruby Weave Gem; Sapphire Buckler; Topaz Annihilator; Wakened Dragon Vessel; Wakened Dragon-Touched Focus; Wakened Scaled Ornament

**Eberron: Forge of the Artificer (EFA)** — 9: Boots of the Winding Path; Dazzling Weapon; Helm of Awareness; Manifold Tool; Mind Sharpener; Repeating Shot; Repulsion Shield; Returning Weapon; Spell-Refueling Ring

**Monster Manual (2014) (MM)** — 8: Drow +1 Armor; Drow +1 Weapon; Drow +2 Armor; Drow +2 Weapon; Drow +3 Armor; Drow +3 Weapon; Heartstone; Soul Bag

**Volo's Guide to Monsters (VGM)** — 4: Mind Blade; Mind Carapace Armor; Mind Lash; Shield of Far Sight

**Xanathar's Guide to Everything (XGE)** — 4: Adamantine Ammunition; Unbreakable Arrow; Wand of Scowls; Wand of Smiles

**Mordenkainen's Tome of Foes (MTF)** — 2: Greater Silver Sword; Infernal Tack

### Cenários

**Explorer's Guide to Wildemount (EGW)** — 46: Acheron Blade; Amulet of the Drunkard; Arcane Cannon; Battering Shield; Blade of Broken Mirrors (Dormant); Bloodaxe; Breathing Bubble; Brooch of Living Essence; Butcher's Bib; Coin of Delving; Corpse Slayer; Danoth's Visor (Dormant); Dispelling Stone; Duskcrusher; Dust of Deliciousness; Goggles of Object Reading; Grimoire Infinitus (Dormant); Grovelthrash (Dormant); Hide of the Feral Guardian (Dormant); Hunter's Coat; Infiltrator's Key (Dormant); Lash of Shadows (Dormant); Last Stand Armor; Luxon Beacon; Mace of the Black Crown (Dormant); Needle of Mending; Nightfall Pearl; Orb of the Veil; Potion of Maximum Power; Potion of Possibility; Reincarnation Dust; Ring of Obscuring; Ring of Temporal Salvation; Rod of Retribution; Ruin's Wake (Dormant); Silken Spite (Dormant); Spell Bottle; Staff of Dunamancy; Staff of the Ivory Claw; Stormgirdle (Dormant); The Bloody End (Dormant); Verminshroud (Dormant); Vox Seeker; Weapon of Certain Death; Will of the Talon (Dormant); Wreath of the Prism (Dormant)

**Guildmasters' Guide to Ravnica (GGR)** — 32: Azorius Guild Signet; Azorius Keyrune; Boros Guild Signet; Boros Keyrune; Dimir Guild Signet; Dimir Keyrune; Golgari Guild Signet; Golgari Keyrune; Gruul Guild Signet; Gruul Keyrune; Izzet Guild Signet; Izzet Keyrune; Mizzium Apparatus; Mizzium Armor; Mizzium Mortar; Moodmark Paint; Orzhov Guild Signet; Orzhov Keyrune; Peregrine Mask; Pyroconverger; Rakdos Guild Signet; Rakdos Keyrune; Rakdos Riteknife; Selesnya Guild Signet; Selesnya Keyrune; Simic Guild Signet; Simic Keyrune; Skyblinder Staff; Spies' Murmur; Sunforger; Sword of the Paruns; Voyager Staff

**Eberron: Rising from the Last War (ERLW)** — 23: Arcane Propulsion Arm; Armblade; Belashyrra's Beholder Crown; Cleansing Stone; Common Glamerweave; Docent; Dyrrn's Tentacle Whip; Earworm; Everbright Lantern; Imbued Wood (Fernian Ash); Keycharm; Kyrzin's Ooze; Living Armor; Living Gloves; Orb of Shielding (Irian Quartz); Scribe's Pen; Shiftweave; Speaking Stone; Spellshard; Uncommon Glamerweave; Ventilating Lungs; Wand Sheath; Wheel of Wind and Water

**Mythic Odysseys of Theros (MOT)** — 13: Akmon, Hammer of Purphoros; Dekella, Bident of Thassa; Ephixis, Bow of Nylea; Flying Chariot; Helm of the Gods; Khrusor, Spear of Heliod; Mastix, Whip of Erebos; Molten Bronze Skin; Potion of Aqueous Form; Pyxis of Pandemonium; Siren Song Lyre; Sling Bullets of Althemone; Two-Birds Sling

**Strixhaven: A Curriculum of Chaos (SCC)** — 9: Bottle of Boundless Coffee; Cuddly Strixhaven Mascot; Lorehold Primer; Masque Charm; Prismari Primer; Quandrix Primer; Silverquill Primer; Strixhaven Pennant; Witherbloom Primer

**Netheril's Fall (NF)** — 8: Arcane Battery; Brooch of the Elements; Fork of Eddy Summoning; Hat of Vortexes; Magen Handbell; Mask of Changed Appearance; Mythallar Bracelet; Mythallar Cloak

**Forgotten Realms: Adventures in Faerûn (FRAiF)** — 7: Calimemnon Crystal; Crown of Horns; Harper Pin; Mechanical Wonder (Flying); Orb of Damara; Tome of the Dragon; Windskiff

**Astral Adventurer's Guide (AAG)** — 3: Fish Suit; Spelljamming Helm; Wildspace Orrery

**Sigil and the Outlands (SatO)** — 3: Mimir; Portal Compass; Sensory Stone

**Journeys through the Radiant Citadel (JttRC)** — 1: Hammock of Worlds

**Forgotten Realms: Heroes of Faerûn (FRHoF)** — 1: Thayan Spell Tattoo

### Parceiros e licenciados (Warcraft, Critical Role, Acquisitions Inc., Stranger Things...)

**Arcana Unleashed (AU)** — 65: Aquatic Wave-Swept Weapon; Arcane Chatelaine; Arcanist's Bestiary; Ascendant Wave-Swept Weapon; Barnacled Wave-Swept Weapon; Bellows of Strangulation; Blemished Idol of Good Fortunes; Blood Amulet; Boon Companions' Bands; Budding Blossom Rod; Chattering Staff of Skulls; Conjurer's Canopy; Crusading Wand of Celestial Prowess; Diamond Staff; Dictation Quill; Dispelling Ammunition; Dissuader; Dream Weaver; Elocutionist's Lexicon; Ensorcelled Missive; Evergreen Fertilizer; Flowering Blossom Rod; Goading Ammunition; Golden Idol of Good Fortunes; Grave Reaper; Heliacal Wand of Celestial Prowess; Homeward Compass; Lucky Foot; Lunar Wand of Celestial Prowess; Mage Breaker; Mage's Manacle; Many Keyholes Dagger; Namer's Needle; Necklace of the Beastly Familiar (Mammoth); Ominous Staff of Skulls; Orb of Divination Detection; Orb of Sorcery; Potion of Dragon's Breath; Potion of Tirelessness; Prismatic Rune; Psionic Rod of the Honed Mind; Pulverizing Staff of Skulls; Queen Ehlissa's Marvelous Nightingale; Ring of Dedicated Focus; Scholar's Anchoring Bangle; Secret Keeper's Circlet; Somniferous Blossom Rod; Spell Component Ring; Spell Duelist's Trophy; Spell-Slinger's Puppet; Staff of the Lost; Sweeping Broom; Tarnished Idol of Good Fortunes; Ten Keyholes Dagger; Thespian's Playbill; Thief's Thimble; Three Keyholes Dagger; Tramontane Armor; Tranquil Rod of the Honed Mind; Universal Pantograph; Vigilant Rod of the Honed Mind; Wand of Freshness; Wand of Slumber; Wand of Teeth; Workshop Wrecker

**Chains of Asmodeus (CoA)** — 26: Accounting and Valuation of All Things; Amulet of Appearance; Amulet of Betrayal; Amulet of Duplicity; Amulet of the Inferno; Bracers of Asmodeus; Canian Fork; Condensed Order; Demonbone Polearm; Gauntlets of Rage; Infernal Amulet; Infernal Plate Armor; Knife of Stolen Resistance; Ranseur of Torture; Ring of Collecting; Ring of Treachery; Ring of the Copycat; Ruby Rod of Asmodeus; Scourge of Shadow; Skull of Selfish Knowledge; Stygian Spear; Sword of Retribution; True-Ice Shards (Dagger); Vial of Greed; Weapon of Agonizing Paralysis; Wrought-Iron Tower

**World of Warcraft: Icecrown Citadel (ICC)** — 26: Ashen Band of Courage; Ashen Band of Destruction; Ashen Band of Endless Courage; Ashen Band of Endless Destruction; Ashen Band of Endless Might; Ashen Band of Endless Vengeance; Ashen Band of Endless Wisdom; Ashen Band of Might; Ashen Band of Unmatched Courage; Ashen Band of Unmatched Destruction; Ashen Band of Unmatched Might; Ashen Band of Unmatched Vengeance; Ashen Band of Unmatched Wisdom; Ashen Band of Vengeance; Ashen Band of Wisdom; Bauble of True Blood; Bloodvenom Blade; Fragment of Frozen Bone; Invincible's Reins; Light's Vengeance; Ring of Maddening Whispers; Shadow's Edge; Shadowmourne; Sundial of Eternal Dusk; Thrice Fanged Signet; Tiny Abomination in a Jar

**Acquisitions Incorporated (AI)** — 24: Cartographer's Map Case; Chronolometer; Coin of Decisionry; Dimensional Loop; Documancy Satchel; Elder Cartographer's Glossography; Failed Experiment Wand; Far Gear; Living Loot Satchel; Mithral +1 Armor; Obviator's Lenses; Occultant Abacus; Orrery of the Wanderer; Piercer; Portfolio Keeper; Rotor of Return; Sending Stone; Spyglass of Clairvoyance; Timepiece of Travel; Travel Alchemical Kit; Vicious +1 Weapon; Voting Kit; Wheel of Stars; Whisper Jar

**Critical Role: Call of the Netherdeep (CRCotN)** — 14: Earring of Message; Jewel of Three Prayers (Dormant); Medal of Muscle; Medal of Wit; Medal of the Conch; Medal of the Horizonback; Medal of the Maze; Medal of the Meat Pie; Medal of the Wetlands; Ring of Red Fury; Ruidium Armor; Ruidium Shield; Ruidium Weapon; Teleportation Tablet

**Arcana Unleashed: Deadfall (AUD)** — 13: Crystal Ball of Ominous Portent; Eyes of Deceit; Life-Sapping Blade; Ring of Candor; Robe of Thayan Arcana; Scarlet Spellbook; Sniper's Bracelet; Spell-Fueling Armor; Spirit-Binding Censer; Staff of the Spirit Aegis; Thayan Sword; Trick Weapon; Wand of Enthralling

**World of Warcraft (WoW)** — 10: Crown of the Ogre King; Experimental Goblin Jetpack; Judgment Armor; Life-Staff of the Web Lair; Potion of Mana; Potion of Rejuvenation; Rod of the Sleepwalker; Staff of Light and Shadow; Troll's Blood Elixir; Vithrak, Gaze of the Deadman

**Infernal Machine Rebuild (IMR)** — 8: Blood of the Lycanthrope Antidote; Bridle of Capturing; Crown of the Forest; Ioun Stone of Vitality; Mummy Rot Antidote; Ruinblade; The Infernal Machine of Lum the Mad; Thessaltoxin Antidote

**Stranger Things: Welcome to the Hellfire Club (WttHC)** — 5: Cap of Vanishing; Pipes of Pestilence; Poison Soaked Kukri; Speaking Stones; Spiked Shield

**HAT-LMI (HAT-LMI)** — 5: Helm of Disjunction; Hither-Thither Staff; Horn of Beckoning Death; Red Wizard Blade; Tablet of Reawakening

**NERDS Restoring Harmony: Adventure Together (NRH-AT)** — 2: Amulet of Harmony; Prismatic Well

**Ravenloft: The Horrors Within (RHW)** — 2: Ebonbane; Harkon's Bite

### Aventuras

**Princes of the Apocalypse (PotA)** — 18: Balloon Pack; Bottled Breath; Claws of the Umber Hulk; Devastation Orb of Air; Devastation Orb of Earth; Devastation Orb of Fire; Devastation Orb of Water; Drown; Ironfang; Lost Crown of Besilmer; Orcsplitter; Reszur; Seeker Dart; Storm Boomerang; Tinderstrike; Weird Tank; Windvane; Wingwear

**TftYP (TftYP)** — 17: Amulet of Protection from Turning; Balance of Harmony; Bracelet of Rock Magic; Eagle Whistle; Hell Hound Cloak; Javelin of Backbiting; Loadstone; Mirror of the Past; Night Caller; Potion of Mind Control (beast); Robe of Summer; Shatterspike; Spear of Backbiting; Stone of Ill Luck; Tloques' Berserker Battleaxe; Wand of Entangle; Waythe

**Storm King's Thunder (SKT)** — 17: Banner of the Krig Rune; Blod Stone; Claw of the Wyrm Rune; Conch of Teleportation; Gavel of the Venn Rune; Gurt's Greataxe; Ingot of the Skold Rune; Korolnor Scepter; Navigation Orb; Opal of the Ild Rune; Orb of the Stein Rune; Pennant of the Vind Rune; Potion of Giant Size; Robe of Serpents; Rod of the Vonindod; Shard of the Ise Rune; Wyrmskull Throne

**The Wild Beyond the Witchlight (WBtW)** — 17: Black Chromatic Rose; Blue Chromatic Rose; Bobbing Lily Pad; Dust of Corrosion; Eldritch Staff; Green Chromatic Rose; Iggwilv's Cauldron; Ornithopter of Flying; Pixie Dust; Potion of Advantage; Red Chromatic Rose; Scissors of Shadow Snipping; Snicker-Snack; Steel; White Chromatic Rose; Witchlight Vane; Witchlight Watch

**Waterdeep: Dungeon of the Mad Mage (WDMM)** — 15: Black Crystal Tablet; Blast Scepter; Chest of Preserving; Circlet of Human Perfection; Dagger of Blindsight; Dodecahedron of Doom; Helm of the Scavenger; Horned Ring; Orb of Gonging; Potion of Watchful Rest; Professor Orb; Propeller Helm; Shield of the Uven Rune; Tearulai; Vanrak's Mithral Shirt

**Waterdeep: Dragon Heist (WDH)** — 12: Azuredge; Badge of the Watch; Blackstaff; Bracer of Flying Daggers; Dragonstaff of Ahghairon; Feather of Diatryma Summoning; Knave's Eye Patch; Lord's Ensemble; Paper Bird; Ring of Truth Telling; Smokepowder; Stone of Golorr

**Baldur's Gate: Descent Into Avernus (BGDIA)** — 12: Battle Standard of Infernal Power; Blade of Avernus; Fane-Eater; Gauntlets of Flaming Fury; Hellfire Weapon; Helm of Devil Command; Infernal Puzzle Box; Matalotok; Obsidian Flint Dragon Plate; Shield of the Hidden Lord; Soul Coin; Sword of Zariel

**Phandelver and Below: The Shattered Obelisk (PaBTSO)** — 12: Bracers of Celerity; Cape of Enlargement; Flayer Slayer; Hew; Luminous War Pick; Mind Crystal (Subtle); Mindblasting Cap; Mindguard Crown; Mudslick Tower; Netherese Ring of Protection; Potion of Psionic Fortitude; Ring of the Orator

**Icewind Dale: Rime of the Frostmaiden (IDRotF)** — 11: Abracadabrus; Cauldron of Plenty; Hook of Fisher's Delight; Lantern of Tracking (Fey); Orc Stone; Psi Crystal; Scroll of Tarrasque Summoning; Scroll of the Comet; Shield Guardian Amulet; Thermal Cube; Ythryn Mythallar

**Tomb of Annihilation (ToA)** — 7: Amulet of the Black Skull; Bookmark; Ghost Lantern; Mask of the Beast; Ring of Winter; Scorpion Armor; Staff of the Forgotten One

**Candlekeep Mysteries (CM)** — 7: Cracked Driftglobe; Gloves of Soul Catching; Nether Scroll of Azumar; Serpent Scale Armor; Serpent's Fang; Staff of Fate; Watchful Helm

**Lost Laboratory of Kwalish (LLK)** — 7: Blade of the Medusa; Deck of Several Things; Galder's Bubble Pipe; Heward's Hireling Armor; Leather Golem Armor; Polymorph Blade; Powered Armor

**Curse of Strahd (CoS)** — 6: Blood Spear; Gulthias Staff; Holy Symbol of Ravenkind; Icon of Ravenloft; Saint Markovia's Thighbone; Sunsword

**Ghosts of Saltmarsh (GoS)** — 6: Charm of Plant Command; Cursed Luckstone; Helm of Underwater Action; Pipe of Remembrance; Pressure Capsule; Sekolahian Worshiping Statuette

**Out of the Abyss (OotA)** — 6: Dawnbringer; Piwafwi (Cloak of Elvenkind); Piwafwi of Fire Resistance; Spell Gem (Ruby); Stonespeaker Crystal; Wand of Viscid Globs

**Hoard of the Dragon Queen (HotDQ)** — 5: Black Dragon Mask; Hazirawn; Insignia of Claws; Tankard of Plenty; Wand of Winter

**RoTOS (RoTOS)** — 4: Blue Dragon Mask; Green Dragon Mask; Red Dragon Mask; White Dragon Mask

**Lost Mine of Phandelver (LMoP)** — 4: Dragonguard; Lightbringer; Spider Staff; Staff of Defense

**Vecna: Eve of Ruin (VEoR)** — 3: Chime of Exile; Crown of Lies; Rod of Seven Parts

**Adventures in the Forgotten Realms: A Verdant Tomb (AitFR-AVT)** — 3: Chip of Creation; Keystone of Creation; Stone of Creation

**Keys from the Golden Vault (KftGV)** — 3: Constantori's Portrait; Shard Solitaire (Ruby); Shard of Xeluan

**Quests from the Infinite Staircase (QftIS)** — 3: Daoud's Wondrous Lanthorn; Heretic; Staff of Ruling

**Rise of Tiamat (RoT)** — 3: Draakhorn; Dragontooth Dagger; Mask of the Dragon Queen

**Dragonlance: Shadow of the Dragon Queen (DSotDQ)** — 3: Flying Citadel Helm; Kagonesti Forest Shroud; Mirror of Reflected Pasts

**Descent into the Lost Caverns of Tsojcanth (DitLCoT)** — 3: Demon Skin; Potion of Polychromy; Tasha's Creeping Keelboat

**Essentials Kit: Divine Contention (DC)** — 2: Gnomengarde Grenade; Ruinstone

**Lorwyn: First Light (LFL)** — 2: Reliquary of Dawn; Reliquary of Twilight

**NERDS Restoring Harmony: The Lost Tomb (NRH-TLT)** — 1: Amber Runestone

**Essentials Kit: Sleeping Dragon's Wake (SDW)** — 1: Bonecounter

**MisMV2 (MisMV2)** — 1: Chroapicosoa Fruit

**Van Richten's Guide to Ravenloft (VRGR)** — 1: Nepenthe

**MCV2DC (MCV2DC)** — 1: Nightbringer

**Adventures in the Forgotten Realms: The Hidden Page (AitFR-THP)** — 1: Planar Key

**Boo's Astral Menagerie (BAM)** — 1: Talarith

**Hunt for the Thessalhydra (HftT)** — 1: Winter's Dark Bite

**Player's Handbook (2014) (PHB)** — 1: Silvered Ammunition

