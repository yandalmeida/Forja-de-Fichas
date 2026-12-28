/* livros2.js */
/* Forja de Fichas — homebrews do Drive (Caçador de Sangue), talentos do Xanathar e do Tasha, Dádivas Sombrias de Ravenloft.
   Dados mecânicos e resumos curtos próprios. */
window.LIVROS2=(()=>{
const CLASSES={
 cacador:{n:'Caçador de Sangue',d:10,sv:['for','sab'],k:2,sk:['atle','acro','arca','intu','inve','sobr'],pk:'bh',
  f:[[1,'Perdição do Caçador','Vantagem para rastrear e lembrar informações sobre fadas, corruptores e mortos-vivos; não é surpreendido por eles enquanto rastreia. No 11º, vantagem em Intuição e Intimidação.'],
   [1,'Ritual Vermelho','Ação bônus: imbuí a arma com um ritual elemental (fogo, frio ou elétrico); reduz o PV máximo em um valor igual ao seu nível enquanto durar e os ataques causam +dado de ritual (1d4; 1d6 no 6º, 1d8 no 11º, 1d10 no 16º). Novos rituais no 6º, 11º e um esotérico no 14º.'],
   [2,'Estilo de Luta','Arquearia, Duelismo, Combate com Armas Grandes ou Combate com Duas Armas.'],
   [2,'Sangue Maldito','Maldições de sangue (1 no 2º; +1 no 5º, 9º, 13º, 16º e 20º). Pode amplificar sofrendo um dado de ritual. Usos: 1 (2 no 6º, 3 no 11º, 4 no 17º), voltam em descanso curto. CD = 8 + proficiência + SAB.'],
   [3,'Ordem do Caçador de Sangue','Escolha da ordem.'],
   [5,'Ataque Extra','Ataca duas vezes com a ação Atacar.'],
   [9,'Psicometria Sinistra','Medita 10 minutos sobre um objeto para descobrir pistas de um passado maligno.'],
   [10,'Velocidade Sombria','+3 m de deslocamento (aplicado automaticamente) e ataques de oportunidade contra você têm desvantagem.'],
   [14,'Alma Endurecida','Não pode ser amedrontado e tem vantagem contra encantamento mágico.'],
   [20,'Maestria Sanguinária','O Ritual Vermelho não reduz mais o PV máximo; abaixo de 1/4 dos PV, o dado de ritual é sempre máximo.']],
  sub:{
   espectros:{n:'Ordem do Caçador de Espectros',f:[[3,'Ritual da Alvorada','Ritual esotérico radiante; mortos-vivos atingidos sofrem + SAB de dano radiante (no 11º, qualquer criatura).'],[7,'Veias Sagradas','Maldições afetam criaturas sem sangue; mortos-vivos amaldiçoados podem não conseguir atacá-lo.'],[11,'Elevação Impulsiva','Ataque como ação bônus e vira espectro até o fim do próximo turno, atravessando criaturas e objetos.'],[15,'Visão da Sepultura','Vê através de escuridão mágica e vê o invisível a 9 m.'],[18,'Espírito Vingativo','Ao cair a 0 PV, sua alma continua lutando com seus atributos e armas.']],rs:[{n:'Elevação Impulsiva',max:'mod:sab',rest:'curto',nv:11}]},
   licantropo:{n:'Ordem do Licantropo',f:[[3,'Sentidos Aguçados','Vantagem em Percepção pelo olfato e audição.'],[3,'Transformação Híbrida','Ação: forma híbrida por 10 min. +metade da proficiência no dano corpo a corpo, vantagem em Força, resistência a dano físico não mágico e não prateado, +1 de CA sem armadura pesada, garras 1d6 (1d8 no 11º, 1d10 no 18º) com ataque bônus. Vulnerável a prata; Desejo de Sangue ao sofrer dano.'],[7,'Proeza do Perseguidor','+3 m de deslocamento e saltos maiores; garras mágicas com ritual ativo.'],[11,'Transformação Avançada','Transforma com ação bônus por 30 min; regeneração (1 + CON por turno abaixo da metade) e + metade da proficiência no ataque com garras.'],[15,'Vontade de Ferro','Vantagem para manter o controle; táticas de matilha.'],[18,'Maestria da Transformação Híbrida','Três usos por descanso e a Maldição do Rugido.']],rs:[{n:'Transformação Híbrida',max:'tab:3=2,18=3',rest:'curto',nv:3},{n:'Garras',max:0,roll:'1d6',nv:3}]},
   mutante:{n:'Ordem do Mutante',f:[[3,'Fórmulas','Aprende 3 fórmulas mutagênicas (+1 no 7º, 11º, 15º e 18º). Nível de mutação = nível ÷ 4, arredondado para cima.'],[3,'Criação de Mutagênicos','Num descanso curto cria um mutagênico; ação bônus para beber; dura até o próximo descanso, com efeito colateral.'],[7,'Criação Avançada','Cria 2 mutagênicos (3 no 15º).'],[11,'Metabolismo Estranho','Ação bônus: ignora o efeito colateral de um mutagênico por 1 minuto.'],[15,'Fisiologia Robusta','Imune a veneno e a envenenado.'],[18,'Mutação Exaltada','Um mutagênico conhecido fica ativo permanentemente.']],rs:[{n:'Mutagênicos',max:'tab:3=1,7=2,15=3',rest:'curto',nv:3},{n:'Metabolismo Estranho',max:1,rest:'curto',nv:11}]},
   almaprofana:{n:'Ordem da Alma Profana',fx:{pactoAlma:'sab'},f:[[3,'Patrono do Outro Mundo','Escolhe um patrono de bruxo (Arquifada, Corruptor, Grande Antigo, Imortal, Celestial ou Lâmina Maldita).'],[3,'Magia de Pacto','Magias de bruxo usando Sabedoria; espaços de pacto calculados automaticamente (1 espaço de 1º no 3º até 3 de 4º no 17º).'],[3,'Foco Ritual','Arma com ritual ativo é foco; o ritual ganha um bônus conforme o patrono.'],[7,'Frenesi Místico','Após conjurar um truque com a ação, ataque com arma como ação bônus.'],[7,'Arcana Mística','Uma magia do patrono 1x por descanso longo usando espaço de pacto.'],[11,'Canalização Diabólica','Ação: imbuí a arma com uma magia de bruxo que se aplica ao acertar.'],[15,'Arcana Revelada','Outra magia do patrono 1x por descanso longo.'],[18,'Sifão de Almas','Ao matar uma criatura de ND 15+, recupera um espaço.']],rs:[{n:'Arcana Mística',max:1,rest:'longo',nv:7},{n:'Arcana Revelada',max:1,rest:'longo',nv:15}]}
  }}
};
/* Talentos: Xanathar (raciais) e Tasha; cat 'racial' ou 'geral' */
const TAL={
 x_sorte_farta:{n:'Sorte Farta (halfling)',cat:'racial',pk:'xge',r:'Reação: quando um aliado rola 1 natural, ele pode rolar de novo.'},
 x_medo_dragao:{n:'Medo do Dragão (draconato)',cat:'racial',pk:'xge',a:['for','con','car'],r:'Troca o sopro por um rugido que amedronta.'},
 x_pele_dragao:{n:'Pele de Dragão (draconato)',cat:'racial',pk:'xge',a:['for','con','car'],r:'Sem armadura, CA 13 + DES; garras 1d4.'},
 x_magia_drow:{n:'Alta Magia Drow',cat:'racial',pk:'xge',r:'Detectar Magia à vontade, Levitação e Dissipar Magia 1x por dia.'},
 x_fortitude_ana:{n:'Fortitude Anã',cat:'racial',pk:'xge',a:['con'],r:'Ao usar Esquivar, gasta um dado de vida para se curar.'},
 x_precisao_elfica:{n:'Precisão Élfica',cat:'racial',pk:'xge',a:['des','int','sab','car'],r:'Com vantagem, rola três d20 em ataques com DES, INT, SAB ou CAR.'},
 x_desvanecer:{n:'Desvanecer (gnomo)',cat:'racial',pk:'xge',a:['des','int'],r:'Reação ao sofrer dano: fica invisível até o fim do próximo turno, ou até atacar, causar dano ou forçar uma salvaguarda (1×/descanso curto).',fx:{res:{n:'Desvanecer',max:1,rest:'curto'}}},
 x_teleporte_feerico:{n:'Teleporte Feérico (alto elfo)',cat:'racial',pk:'xge',a:['int','car'],r:'Passo Nebuloso 1x por descanso curto e idioma Silvestre.'},
 x_chamas_phlegethos:{n:'Chamas de Flegetos (tiefling)',cat:'racial',pk:'xge',a:['int','car'],r:'Rola de novo 1s em dano de fogo e fica envolto em chamas.'},
 x_constituicao_infernal:{n:'Constituição Infernal (tiefling)',cat:'racial',pk:'xge',a:['con'],r:'Resistência a frio e veneno e vantagem contra envenenamento.'},
 x_furia_orc:{n:'Fúria Orc (meio-orc)',cat:'racial',pk:'xge',a:['for','con'],r:'1×/descanso curto, ao acertar com uma arma: rola mais um dado de dano dela. Ao usar Resistência Implacável, a reação faz um ataque com arma.',fx:{res:{n:'Fúria Orc',max:1,rest:'curto'}}},
 x_prodigio:{n:'Prodígio (humano/meio-elfo/meio-orc)',cat:'racial',pk:'xge',esc:{pericias:1,espec:1},r:'Perícia, ferramenta, idioma e especialização em uma perícia.'},
 x_segunda_chance:{n:'Segunda Chance (halfling)',cat:'racial',pk:'xge',a:['des','con','car'],r:'Reação: faz um atacante rolar de novo, 1× até rolar iniciativa de novo ou terminar um descanso curto.',fx:{res:{n:'Segunda Chance',max:1,rest:'curto'}}},
 x_agilidade_atarracada:{n:'Agilidade Atarracada (anão/pequenos)',cat:'racial',pk:'xge',a:['for','des'],fx:{desl:1.5},r:'+1,5 m de deslocamento (aplicado automaticamente) e escapa de agarrões com facilidade.'},
 x_magia_elfo_floresta:{n:'Magia do Elfo da Floresta',cat:'racial',pk:'xge',r:'Truque de druida e Passos Longos e Passos sem Rastro 1x por dia.'},
 t_iniciado_artifice:{n:'Iniciado Artífice',cat:'geral',pk:'tce14',r:'Um truque e uma magia de 1º de artífice e proficiência numa ferramenta.'},
 t_chef:{n:'Chef',cat:'geral',pk:'tce14',a:['con','sab'],r:'Petiscos com PV temporários e cura extra no descanso curto.'},
 t_esmagador:{n:'Esmagador',cat:'geral',pk:'tce14',a:['for','con'],r:'Concussão empurra 1,5 m; crítico dá vantagem aos aliados.'},
 t_adepto_mistico:{n:'Adepto Místico',cat:'geral',pk:'tce14',r:'Uma invocação mística de bruxo.'},
 t_tocado_fadas:{n:'Tocado pelas Fadas',cat:'geral',pk:'tce14',a:['int','sab','car'],fx:{res:{n:'Passo Nebuloso grátis (talento)',max:1,rest:'longo'}},mag:{1:['Passo Nebuloso']},r:'Passo Nebuloso e uma magia de 1º de adivinhação ou encantamento.'},
 t_iniciado_luta:{n:'Iniciado em Luta',cat:'geral',pk:'tce14',r:'Um estilo de luta à escolha.'},
 t_atirador:{n:'Pistoleiro',cat:'geral',pk:'tce14',a:['des'],r:'Armas de fogo sem recarga nem desvantagem em corpo a corpo.'},
 t_adepto_metamagia:{n:'Adepto de Metamagia',cat:'geral',pk:'tce14',fx:{res:{n:'Pontos de Feitiçaria (talento)',max:2,rest:'longo'}},r:'Duas opções de Metamagia e 2 pontos de feitiçaria.'},
 t_perfurador:{n:'Perfurador',cat:'geral',pk:'tce14',a:['for','des'],r:'Rola de novo um dado perfurante; crítico ganha um dado extra.'},
 t_envenenador:{n:'Envenenador',cat:'geral',pk:'tce14',r:'Venenos ignoram resistência e você prepara doses potentes.'},
 t_tocado_sombras:{n:'Tocado pelas Sombras',cat:'geral',pk:'tce14',a:['int','sab','car'],fx:{res:{n:'Invisibilidade grátis (talento)',max:1,rest:'longo'}},mag:{1:['Invisibilidade']},r:'Invisibilidade e uma magia de 1º de ilusão ou necromancia.'},
 t_especialista:{n:'Especialista em Perícia',cat:'geral',pk:'tce14',a:'todos',esc:{pericias:1,espec:1},r:'+1 num atributo, uma perícia e especialização em outra.'},
 t_retalhador:{n:'Retalhador',cat:'geral',pk:'tce14',a:['for','des'],r:'Cortante reduz deslocamento; crítico dá desvantagem ao alvo.'},
 t_telecinetico:{n:'Telecinético',cat:'geral',pk:'tce14',a:['int','sab','car'],r:'Mão Mágica invisível e empurrão como ação bônus.'},
 t_telepatico:{n:'Telepático',cat:'geral',pk:'tce14',a:['int','sab','car'],r:'Telepatia e Detectar Pensamentos 1x por dia.'},
 // Dádivas Sombrias de Ravenloft (valem nos dois sistemas)
 d_besta:{n:'Aspecto da Besta',cat:'sombria',pk:'vrgr',fx:{res:{n:'Aspecto da Besta (garras)',max:'pb',rest:'longo'}},r:'Força predatória e garras; ganha características bestiais. Efeito colateral: desejo de caçar.'},
 d_bentico:{n:'Transformação Bêntica',cat:'sombria',pk:'vrgr',r:'Respira na água, natação e visão no escuro submersa. Efeito colateral: precisa ficar úmido.'},
 d_eco:{n:'O Eco',cat:'sombria',pk:'vrgr',fx:{res:{n:'Troca com o Eco',max:'pb',rest:'longo'}},r:'Um duplo seu em outro lugar; pode trocar de lugar com ele.'},
 d_sussurros:{n:'Sussurros Reunidos',cat:'sombria',pk:'vrgr',fx:{res:{n:'Sussurros (pergunta)',max:'pb',rest:'longo'}},r:'Vozes de espíritos respondem perguntas.'},
 d_sombra_viva:{n:'Sombra Viva',cat:'sombria',pk:'vrgr',fx:{res:{n:'Sombra Viva',max:'pb',rest:'longo'}},r:'Sua sombra ataca, protege e espia por você.'},
 d_nevoa:{n:'Andarilho da Névoa',cat:'sombria',pk:'vrgr',fx:{res:{n:'Passo da Névoa',max:'pb',rest:'longo'}},r:'Entra e sai das Brumas para se teleportar.'},
 d_segunda_pele:{n:'Segunda Pele',cat:'sombria',pk:'vrgr',r:'Muda de forma para outra aparência.'},
 d_simbiose:{n:'Ser Simbiótico',cat:'sombria',pk:'vrgr',fx:{res:{n:'Ser Simbiótico',max:'pb',rest:'longo'}},r:'Um ser vive em você: vantagem em salvaguardas e telepatia.'},
 d_toque_morte:{n:'Toque da Morte',cat:'sombria',pk:'vrgr',fx:{res:{n:'Toque da Morte',max:'pb',rest:'longo'}},r:'Toque que drena vida e causa dano necrótico.'},
 d_vigias:{n:'Vigias',cat:'sombria',pk:'vrgr',fx:{res:{n:'Vigias',max:'pb',rest:'longo'}},r:'Espíritos observadores avisam de perigos e espionam.'}
};
return{CLASSES,TAL};
})();

