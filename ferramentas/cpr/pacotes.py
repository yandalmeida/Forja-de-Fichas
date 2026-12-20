# Dados do livro básico (cap. "Pronto para o futuro" e "Colocando o cyber no punk"), resumidos em português.
# Lido por gera.py com exec(): define CYBER e PACOTES.

# Cyberware: [chave, nome, parte (CP_PARTES), instalação, custo eb, Humanidade fixa (criação), dado depois da criação, resumo]
H0,H2,H3,H7,H14=(0,''),(2,'1d6/2'),(3,'1d6'),(7,'2d6'),(14,'4d6')
def cy(k,n,parte,inst,custo,h,tx):return [k,n,parte,inst,custo,h[0],h[1],tx]
CYBER=[
 # cibermoda (até 7 peças)
 cy('biomonitor','Biomonitor','Cibermoda','Loja',100,H0,'Mostra os sinais vitais sob a pele; pode ligar ao Agente.'),
 cy('chemskin','Pigmentação Química','Cibermoda','Loja',100,H0,'Muda a cor da pele de vez. +2 em Cuidados Pessoais junto com Techcabelo.'),
 cy('fios_emp','Fios de EMP','Cibermoda','Loja',10,H0,'Linhas prateadas desenhando circuitos pela pele.'),
 cy('tatuagem_luz','Tatuagem Luminosa','Cibermoda','Loja',100,H0,'Tatuagens coloridas que brilham sob a pele. +2 em Roupa e Estilo com três ou mais.'),
 cy('lentes_mut','Lentes de Contato Mutantes','Cibermoda','Loja',100,H0,'Lentes implantadas que mudam a cor dos olhos.'),
 cy('relogio','Relógio Subdérmico','Cibermoda','Loja',100,H0,'Relógio de LED sob a pele.'),
 cy('techcabelo','Techcabelo','Cibermoda','Loja',100,H0,'Cabelo artificial que emite luz colorida. +2 em Cuidados Pessoais junto com Pigmentação Química.'),
 # neuralware (base: Link Neural, 5 encaixes)
 cy('link_neural','Link Neural','Neural','Clínica',500,H7,'Sistema nervoso artificial: base de todo neuralware, com 5 encaixes.'),
 cy('grav_bd','Gravador de Braindance','Neural','Clínica',500,H7,'Grava as experiências do usuário num chip ou aparelho. Requer Link Neural.'),
 cy('soquete_chip','Soquete de Chipware','Neural','Clínica',500,H7,'Soquete na nuca para usar chipware. Requer Link Neural.'),
 cy('plugs','Plugues de Interface','Neural','Clínica',500,H7,'Plugues no pulso ou na cabeça para ligar em máquinas e cyberdecks. Requer Link Neural.'),
 cy('kerenzikov','Kerenzikov','Neural','Clínica',500,H14,'Speedware: +2 na Iniciativa. Só um speedware por vez. Requer Link Neural.'),
 cy('sandevistan','Sandevistan','Neural','Clínica',500,H7,'Speedware: com uma Ação, +3 na Iniciativa por 1 minuto; recarrega em 1 hora. Só um speedware por vez.'),
 cy('chip_quimico','Analisador Químico (chip)','Neural','—',500,H3,'Analisa a composição de substâncias. Requer Soquete de Chipware.'),
 cy('chip_olfato','Olfato Aprimorado (chip)','Neural','—',100,H7,'Usa Rastrear pelo cheiro. Requer Soquete de Chipware.'),
 cy('editor_dor','Editor de Dor (chip)','Neural','—',1000,H14,'Ignora as penalidades de Gravemente Ferido. Requer Soquete de Chipware.'),
 cy('chip_pericia','Chip de Perícia','Neural','—',500,H7,'Dá uma perícia no nível 3 (se for menor). Perícias ×2 custam 1.000 eb. Requer Soquete de Chipware.'),
 cy('chip_tato','Tato Aprimorado (chip)','Neural','—',100,H7,'Sente movimento até 20 m com a mão numa superfície. Requer Soquete de Chipware.'),
 cy('chip_memoria','Chip de Memória','Neural','—',10,H0,'Guarda dados que o cyberware pode ler e gravar.'),
 # ciberópticos (base: Cyberolho, 3 encaixes)
 cy('cyberolho','Cyberolho','Ciberóptico','Clínica',100,H7,'Olho artificial com 3 encaixes. Algumas opções vão em par, uma em cada olho.'),
 cy('antiofuscante','Antiofuscante','Ciberóptico','Loja',100,H2,'Imune a clarões. Em par.'),
 cy('chyron','Display Chyron','Ciberóptico','Loja',100,H2,'Tela pequena no campo de visão.'),
 cy('cor_mut','Cor Mutante','Ciberóptico','Loja',100,H2,'Cores e padrões que mudam no olho.'),
 cy('dardo_olho','Dardo Oculto','Ciberóptico','Clínica',500,H2,'Arma exótica de um tiro escondida no olho. Ocupa 3 encaixes.'),
 cy('imagem_apr','Imagem Aprimorada','Ciberóptico','Loja',500,H3,'+2 em Percepção, Leitura Labial e Ocultar/Revelar Objeto. Em par.'),
 cy('luz_baixa','Luz Baixa / Infravermelho / UV','Ciberóptico','Loja',500,H3,'Ignora penalidades de escuridão, fumaça e névoa. Em par, 2 encaixes em cada olho.'),
 cy('microscopica','Visão Microscópica','Ciberóptico','Clínica',100,H2,'Aumento de 400 vezes.'),
 cy('microvideo','Microvídeo','Ciberóptico','Clínica',500,H2,'Câmera no olho que grava áudio e vídeo. Ocupa 2 encaixes.'),
 cy('radiacao','Detector de Radiação','Ciberóptico','Clínica',1000,H3,'Mostra a radiação até 100 m como um brilho azul.'),
 cy('sensor_mira','Sensor de Mira','Ciberóptico','Clínica',500,H3,'+1 nos Tiros Mirados.'),
 cy('teleoptica','Lente de Aumento','Ciberóptico','Clínica',500,H3,'Enxerga detalhes a até 800 m. +1 em Tiros Mirados contra alvos a 51 m ou mais.'),
 cy('virtuality','Virtuality','Ciberóptico','Loja',100,H2,'Sobrepõe o ciberespaço à visão. Em par.'),
 # ciberáudio (base: Conjunto de Cyberáudio, 3 encaixes)
 cy('cyberaudio','Conjunto de Cyberáudio','Ciberáudio','Clínica',500,H7,'Base do ciberáudio, com 3 encaixes. Só um por pessoa.'),
 cy('audicao_amp','Audição Amplificada','Ciberáudio','Loja',100,H3,'+2 em Percepção pela audição.'),
 cy('grav_audio','Gravador de Áudio','Ciberáudio','Clínica',100,H2,'Grava áudio num chip ou Agente ligado.'),
 cy('det_escuta','Detector de Escutas','Ciberáudio','Loja',100,H2,'Apita a até 2 m de um grampo.'),
 cy('rastreador','Localizador','Ciberáudio','Clínica',100,H2,'Segue um localizador ligado a até 1,6 km.'),
 cy('agente_int','Agente Interno','Ciberáudio','Loja',100,H3,'Agente completo instalado por dentro; com Display Chyron, também tem imagem.'),
 cy('amortecedor','Amortecedor de Ruído','Ciberáudio','Loja',100,H2,'Imune a sons perigosamente altos.'),
 cy('radio_com','Rádio Comunicador','Ciberáudio','Loja',100,H2,'Fala por rádio a até 1 km.'),
 cy('radio_scanner','Rádio Scanner / Tocador','Ciberáudio','Clínica',50,H2,'Toca música ou sintoniza transmissões a até 1 km.'),
 cy('det_radar','Detector de Radar','Ciberáudio','Clínica',500,H2,'Apita com radar ativo a até 100 m.'),
 cy('codificador','Codificador / Decodificador','Ciberáudio','Loja',100,H2,'Embaralha o que você transmite e decifra o que recebe.'),
 cy('estresse_voz','Analisador de Estresse na Voz','Ciberáudio','Loja',100,H3,'+2 em Percepção Humana e Interrogatório.'),
 # interno (até 7)
 cy('audiovox','AudioVox','Interno','Clínica',500,H3,'Sintetizador de voz: +2 em Atuação e Tocar Instrumento cantando.'),
 cy('contraceptivo','Implante Contraceptivo','Interno','Loja',10,H0,'Evita gravidez.'),
 cy('anticorpos','Anticorpos Reforçados','Interno','Loja',500,H2,'Depois de estabilizado, cura TCO × 2 por dia de descanso.'),
 cy('cybervibora','Cybervíbora','Interno','Hospital',1000,H14,'Arma branca muito pesada escondida no esôfago.'),
 cy('guelras','Guelras','Interno','Hospital',1000,H7,'Respira debaixo d’água.'),
 cy('enxerto','Enxerto Muscular e Malha Óssea','Interno','Hospital',1000,H14,'+2 em TCO (máximo 10), com efeito em PV, Gravemente Ferido e Resistência à Morte.'),
 cy('oxigenio','Suprimento de Oxigênio','Interno','Hospital',1000,H2,'30 minutos de ar; leva 1 hora para encher de novo.'),
 cy('implante_sexual','Implante Sexual','Interno','Clínica',100,H7,'Desempenho garantido, a noite toda.'),
 cy('filtros','Filtros Nasais','Interno','Clínica',100,H2,'Imune a gases tóxicos e fumaças.'),
 cy('radar','Radar / Sonar Implantado','Interno','Clínica',1000,H7,'Varre o terreno a até 50 m, mas não através de cobertura.'),
 cy('aglutinador','Aglutinador de Toxinas','Interno','Clínica',100,H2,'+2 em Resistência à Tortura/Drogas.'),
 cy('vampiros','Vampiros','Interno','Clínica',500,H14,'Presas: arma branca leve de qualidade excelente, escondida na boca; aceita veneno.'),
 # externo (até 7)
 cy('coldre','Coldre Oculto','Externo','Clínica',500,H7,'Guarda dentro do corpo uma arma que possa ser escondida.'),
 cy('malha_sub','Malha Subdérmica','Externo','Hospital',500,H7,'PB 7 no corpo e na cabeça. Não soma com armadura vestida (vale a maior). Recupera 1 PB por dia de descanso.'),
 cy('armadura_sub','Armadura Subdérmica','Externo','Hospital',1000,H14,'PB 11 no corpo e na cabeça. Não soma com armadura vestida (vale a maior). Recupera 1 PB por dia de descanso.'),
 cy('bolso_sub','Bolso Subdérmico','Externo','Clínica',100,H3,'Bolsinho de 5 × 10 cm sob a pele, com fecho de pele sintética.'),
 # cibermembros
 cy('cyberbraco','Cyberbraço','Ciberbraço','Hospital',500,H7,'Braço artificial com 4 encaixes; vem com a Mão Padrão (sem custo de Humanidade nem encaixe).'),
 cy('mao_padrao','Mão Padrão','Ciberbraço','Clínica',100,H2,'Mão cibernética comum; pode ir num braço de carne.'),
 cy('soqueira','Soqueira Grande','Ciberbraço','Clínica',100,H3,'Juntas blindadas: arma branca média escondida. Pode ir num braço de carne.'),
 cy('deck_braco','Cyberdeck no Braço','Ciberbraço','Clínica',500,H3,'Cyberdeck instalado no Cyberbraço; ocupa 3 encaixes.'),
 cy('mao_gancho','Mão Gancho','Ciberbraço','Clínica',100,H3,'Dispara a mão com um cabo de até 30 m; não serve de arma. Requer Cyberbraço.'),
 cy('medscanner','Medscanner','Ciberbraço','Clínica',500,H7,'+2 em Primeiros Socorros e Medicamentos. Ocupa 2 encaixes do Cyberbraço.'),
 cy('lanca_gran_emb','Lança-Granadas Embutido','Ciberbraço','Clínica',500,H7,'Lança-granadas de um tiro escondido. Ocupa 2 encaixes do Cyberbraço.'),
 cy('branca_emb','Arma Branca Embutida','Ciberbraço','Clínica',500,H7,'Arma branca leve, média ou pesada escondida no braço. Ocupa 2 encaixes.'),
 cy('escudo_emb','Escudo Embutido','Ciberbraço','Clínica',500,H7,'Escudo balístico escondido; troca quando chega a 0 PV. Ocupa 3 encaixes.'),
 cy('dist_emb','Arma de Distância Embutida','Ciberbraço','Clínica',500,H7,'Arma de uma mão escondida no braço. Ocupa 2 encaixes.'),
 cy('troca_rapida','Encaixe de Troca Rápida','Ciberbraço','Clínica',100,H7,'Tira ou põe um Cyberbraço com uma Ação.'),
 cy('estripadores','Estripadores','Ciberbraço','Clínica',500,H3,'Garras de carbovidro: arma branca média escondida. Pode ir num braço de carne.'),
 cy('arranhadores','Arranhadores','Ciberbraço','Loja',100,H2,'Unhas de carbovidro: arma branca leve escondida. Pode ir num braço de carne.'),
 cy('camera_ombro','Câmera de Ombro','Ciberbraço','Clínica',500,H7,'Câmera de vídeo escondida no ombro. Ocupa 2 encaixes.'),
 cy('slice','Slice ’n Dice','Ciberbraço','Clínica',500,H3,'Chicote monofilamento no polegar: arma branca média escondida.'),
 cy('empunhadura','Empunhadura Subdérmica','Ciberbraço','Clínica',100,H3,'Usa arma inteligente sem Plugues de Interface. Requer Link Neural.'),
 cy('techscanner','Techscanner','Ciberbraço','Clínica',500,H7,'Diagnostica aparelhos com defeito: +2 em várias perícias de TEC. Ocupa 2 encaixes.'),
 cy('ferramentas_emb','Ferramentas Embutidas','Ciberbraço','Clínica',100,H3,'Chave de fenda, broca e outras ferramentas nos dedos.'),
 cy('wolvers','Wolvers','Ciberbraço','Clínica',500,H7,'Garras longas saindo das juntas: arma branca pesada escondida.'),
 cy('cyberperna','Cyberperna','Ciberperna','Hospital',100,H3,'Perna artificial com 3 encaixes; vem com o Pé Padrão. A maioria das opções vai nas duas pernas.'),
 cy('pe_padrao','Pé Padrão','Ciberperna','Clínica',100,H2,'Pé cibernético comum; pode ir numa perna de carne.'),
 cy('aderencia','Aderência Aprimorada','Ciberperna','Clínica',500,H3,'Sem penalidade de movimento ao escalar. Nas duas Cyberpernas.'),
 cy('salto','Salto Aprimorado','Ciberperna','Clínica',500,H3,'Sem penalidade de movimento ao saltar. Nas duas Cyberpernas, 2 encaixes.'),
 cy('patins','Patins Embutidos','Ciberperna','Clínica',500,H3,'+6 m na Ação de Correr. Nas duas Cyberpernas.'),
 cy('lamina_pe','Lâmina no Pé','Ciberperna','Clínica',500,H3,'Arma branca leve escondida no pé.'),
 cy('nadadeiras','Nadadeiras Embutidas','Ciberperna','Clínica',500,H3,'Sem penalidade de movimento ao nadar. Nas duas Cyberpernas.'),
 cy('protecao_ref','Proteção Reforçada','Outro','Clínica',1000,H3,'O cibermembro não para com pulsos EMP nem com ICE que não seja Black ICE.'),
 cy('cob_plastico','Cobertura de Plástico','Outro','Loja',100,H0,'Revestimento colorido para cibermembro; não ocupa encaixe.'),
 cy('cob_realskinn','Cobertura RealSkinn','Outro','Loja',500,H0,'Pele artificial para cibermembro; não ocupa encaixe.'),
 cy('cob_cromo','Cobertura Supercromo','Outro','Loja',1000,H0,'Metal brilhante: +2 em Roupa e Estilo; não ocupa encaixe.'),
 # borgware
 cy('ombro_art','Encaixe de Ombro Artificial','Outro','Hospital',1000,H14,'Mais dois Cyberbraços sob os primeiros.'),
 cy('frame_sigma','Frame Linear Sigma','Outro','Hospital',1000,H14,'Esqueleto reforçado: TCO vira 12. Requer TCO 6 e Enxerto Muscular.'),
 cy('frame_beta','Frame Linear Beta','Outro','Hospital',5000,H14,'Esqueleto reforçado: TCO vira 14. Requer TCO 8 e dois Enxertos Musculares.'),
 cy('multioptico','Suporte Multióptico','Outro','Hospital',1000,H14,'Até 5 Cyberolhos a mais.'),
 cy('matriz_sensores','Matriz de Sensores','Outro','Clínica',1000,H14,'Até 5 opções de ciberáudio a mais; não ocupa encaixe.')]

# Pacotes de Ratos de Rua (níveis prontos) e Edgerunners (as mesmas 20 perícias, níveis à escolha).
# per: chave → nível no Ratos de Rua ('rua' = Linguagem das Ruas, 'casa' = Especialista Local da sua casa).
# kit: grupos de itens; cada grupo é uma lista de opções (escolhe uma). Opção 'a:chave' = arma do catálogo; o resto vai para o equipamento.
# cyber: grupos de chaves de CYBER. Armadura: Armorjack Leve na cabeça e no corpo para todos.
B=lambda **k:k
BAS=['atletismo','briga','concentracao','oratoria','educacao','evasao','primeiros_socorros','perc_humana','rua','casa','percepcao','persuasao','furtividade']
def pc(niv,papel_per,kit,cyber):
    d=dict(zip(BAS,niv));d.update(papel_per);return {'per':d,'kit':kit,'cyber':cyber}
AL=[['Agente']]
PACOTES={
 'rockerboy':pc([2,6,2,2,2,6,6,6,2,4,2,6,2],{'composicao':6,'armas_curtas':6,'armas_brancas':6,'cuidados':4,'instrumento':6,'malandragem':6,'roupa_estilo':4},
  [['a:pistola_mp'],['Munição básica de pistola muito pesada ×50'],['a:branca_pesada','Granada de luz (flashbang)'],['Granada de gás lacrimogêneo ×2'],
   ['Agente'],['Computador'],['Guitarra elétrica (ou outro instrumento)','Detector de escutas'],['Tinta fluorescente ×5'],['Amplificador de bolso'],['Rádio scanner / tocador'],['Câmera de vídeo'],
   ['Roupa Básica Elegante: jaqueta, 3 joias, 4 partes de cima'],['Roupa de Lazer: joia, óculos espelhados, calçado'],['Urbano Vistoso: parte de baixo, parte de cima']],
  [['grav_audio'],['chemskin'],['cyberaudio'],['techcabelo']]),
 'solo':pc([2,2,2,2,2,6,6,2,2,2,6,2,2],{'automatica':6,'armas_curtas':6,'interrogatorio':6,'armas_brancas':6,'res_tortura':6,'fuzil':6,'estrategia':6},
  [['a:fuzil_assalto'],['a:pistola_mp'],['a:branca_pesada','Escudo balístico'],['Munição básica de pistola muito pesada ×30'],['Munição básica de fuzil ×70'],
   ['Agente'],['Roupa de Lazer: 2 calçados, 3 jaquetas, óculos espelhados, 2 partes de baixo, 2 partes de cima']],
  [['biomonitor'],['link_neural'],['sandevistan','wolvers']]),
 'netrunner':pc([2,2,2,2,6,6,2,2,2,2,2,2,6],{'tec_basica':6,'ocultar':6,'criptografia':6,'cibertec':6,'eletronica':6,'armas_curtas':6,'pesquisa':6},
  [['a:pistola_mp'],['Munição básica de pistola muito pesada ×50'],
   ['Agente'],['Cyberdeck (7 encaixes)'],['Óculos virtuais'],['Programa: Armor'],['Programa: Sword'],['Programa: See Ya','Programa: Eraser'],['Programa: Sword','Programa: Vrizzbolt'],['Programa: Worm','Programa: Sword'],
   ['Roupa Básica Elegante: 10 partes de cima'],['Roupa de Lazer: 2 calçados, joia, 2 partes de baixo'],['Urbano Vistoso: jaqueta']],
  [['plugs'],['link_neural'],['lentes_mut']]),
 'tech':pc([2,2,2,2,6,6,6,2,2,2,2,2,2],{'tec_basica':6,'cibertec':6,'eletronica':6,'tec_terrestre':6,'fuzil':6,'ciencia':6,'armeiro':6},
  [['a:escopeta','a:fuzil_assalto'],['Munição básica de escopeta ×100','Munição básica de fuzil ×100'],['Granada de luz (flashbang)'],
   ['Agente'],['Máscara de gás'],['Celular descartável'],['Fita adesiva ×5'],['Lanterna'],['Sinalizador ×6'],['Bolsa de ferramentas Tech'],
   ['Roupa Básica Elegante: 8 partes de baixo, 10 partes de cima'],['Roupa de Lazer: 2 calçados']],
  [['cyberolho'],['microscopica'],['relogio'],['ferramentas_emb']]),
 'medtech':pc([2,2,2,6,6,6,2,6,2,2,2,2,2],{'tec_basica':6,'cibertec':4,'deducao':6,'medicamentos':6,'res_tortura':4,'ciencia':6,'fuzil':6},
  [['a:escopeta','a:fuzil_assalto'],['Munição básica de escopeta ×100','Munição básica de fuzil ×100'],['Munição incendiária de escopeta ×10','Munição incendiária de fuzil ×10'],['Granada de fumaça ×2'],['Escudo balístico'],
   ['Agente'],['Airhypo'],['Lanterna'],['Algemas'],['Tinta fluorescente'],['Bolsa Medtech'],
   ['Roupa Básica Elegante: 3 jaquetas'],['Roupa de Lazer: calçado, 3 partes de baixo, 5 partes de cima']],
  [['biomonitor'],['cyberolho'],['filtros','aglutinador'],['teleoptica']]),
 'midia':pc([2,2,2,6,2,6,2,6,2,6,6,6,2],{'suborno':6,'composicao':6,'deducao':6,'armas_curtas':6,'pesquisa':4,'leitura_labial':4,'fotografia':4},
  [['a:pistola_p','a:pistola_mp'],['Munição básica de pistola pesada ×50','Munição básica de pistola muito pesada ×50'],
   ['Agente'],['Gravador de áudio'],['Binóculos'],['Celular descartável ×2','Arma de gancho'],['Lanterna'],['Computador'],['Rádio scanner / tocador'],['Codificador / decodificador'],['Câmera de vídeo'],
   ['Roupa Básica Elegante: calçado, parte de baixo, parte de cima'],['Roupa de Lazer: jaqueta'],['Urbano Vistoso: óculos espelhados']],
  [['audicao_amp','estresse_voz'],['cyberaudio'],['tatuagem_luz']]),
 'policial':pc([2,6,2,6,2,6,2,2,2,2,2,2,2],{'automatica':6,'criminologia':6,'deducao':6,'armas_curtas':6,'interrogatorio':6,'fuzil':6,'rastrear':6},
  [['a:escopeta','a:fuzil_assalto'],['a:pistola_p'],['Munição básica de escopeta ×100','Munição básica de fuzil ×100'],['Munição básica de pistola pesada ×30'],['Escudo balístico','Granada de fumaça ×2'],
   ['Agente'],['Lanterna'],['Algemas ×2'],['Rádio comunicador'],['Sinalizador ×10'],
   ['Roupa Básica Elegante: jaqueta, 2 partes de baixo, 3 partes de cima'],['Roupa de Lazer: 2 calçados, 2 jaquetas, 2 partes de baixo, óculos espelhados, 2 partes de cima']],
  [['coldre'],['bolso_sub']]),
 'executivo':pc([2,2,2,6,6,6,2,6,2,2,2,6,2],{'contabilidade':6,'burocracia':6,'negocios':6,'deducao':6,'armas_curtas':6,'leitura_labial':6,'cuidados':4},
  [['a:pistola_mp'],['Munição básica de pistola muito pesada ×50'],
   ['Rádio comunicador ×4'],['Codificador / decodificador'],['Traje de Negócios: calçado, paletó, parte de baixo, óculos espelhados, parte de cima, 2 joias']],
  [['biomonitor','techcabelo'],['cyberaudio'],['agente_int'],['aglutinador','filtros']]),
 'fixer':pc([2,2,2,6,2,6,2,6,4,6,2,4,2],{'suborno':6,'negocios':6,'falsificacao':6,'armas_curtas':6,'arrombamento':4,'malandragem':6,'negociacao':6},
  [['a:pistola_p','a:pistola_mp'],['a:pistola_p','a:pistola_mp'],['a:branca_leve'],['Munição básica de pistola pesada ×100','Munição básica de pistola muito pesada ×100'],
   ['Agente'],['Detector de escutas'],['Computador'],['Celular descartável ×2'],
   ['Roupa Básica Elegante: lentes de contato, joia'],['Roupa de Lazer: óculos espelhados'],['Urbano Vistoso: calçado, jaqueta, parte de baixo, parte de cima']],
  [['cyberaudio'],['agente_int'],['bolso_sub'],['estresse_voz','audicao_amp']]),
 'nomade':pc([2,6,2,2,2,6,6,2,2,2,4,2,6],{'lidar_animais':6,'dirigir':6,'armas_curtas':6,'armas_brancas':6,'rastrear':6,'negociacao':6,'sobrevivencia':6},
  [['a:pistola_p','a:pistola_mp'],['Munição básica de pistola pesada ×100','Munição básica de pistola muito pesada ×100'],['a:branca_pesada','a:pistola_p'],
   ['Agente'],['Máscara de gás'],['Fita adesiva'],['Lanterna'],['Arma de gancho'],['Cama inflável e saco de dormir'],['Bolsa Medtech'],['Rádio comunicador ×2'],['Corda'],['Bolsa de ferramentas Tech'],['Equipamento de acampamento'],
   ['Boêmio: joia'],['Couro Nômade: 4 partes de cima, 2 partes de baixo, 2 calçados, jaqueta, chapéu']],
  [['plugs','wolvers'],['link_neural']])}
# Humanidade perdida no pacote, segundo o livro (o teste confere com a soma do catálogo)
HUM_LIVRO={'rockerboy':9,'solo':14,'netrunner':14,'tech':12,'medtech':12,'midia':10,'policial':10,'executivo':12,'fixer':16,'nomade':14}
_cy={c[0]:c for c in CYBER}
for k,P in PACOTES.items():
    assert len(P['per'])==20,(k,len(P['per']))
    assert all(sum(o in _cy for o in g)==len(g) for g in P['cyber']),k
    assert sum(min(_cy[o][5] for o in g) for g in P['cyber'])==HUM_LIVRO[k],(k,sum(min(_cy[o][5] for o in g) for g in P['cyber']))
    P['hum']=HUM_LIVRO[k]
_per={p[0] for p in PER}|{'rua','casa'};_x2={p[0] for p in PER if p[4]};_ar={a[0] for a in ARMAS}
for k,P in PACOTES.items():
    assert set(P['per'])<=_per,(k,set(P['per'])-_per)
    _c=sum(v*(2 if q in _x2 else 1) for q,v in P['per'].items());assert _c==86,(k,_c)
    assert all(o[2:] in _ar for g in P['kit'] for o in g if o.startswith('a:')),k
