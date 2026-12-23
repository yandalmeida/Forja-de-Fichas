# Gerador do Mercado Noturno (livro básico, "A Nova Economia de Rua"): o mestre sorteia que tipo de mercado abriu hoje e o que há nas bancas.
# Como usar: 1d6 duas vezes (resultados diferentes) escolhe duas categorias; para cada uma, 1d10 diz quantos tipos de artigo há;
# cada tipo sai de um d100 na coluna da categoria (sem repetir). Os nomes e preços seguem a tabela do livro; as descrições das
# categorias são palavras nossas.
NOTURNO_CAT=[
 ['comida','Comida e drogas','Comida processada, legumes frescos, animais vivos e, às vezes, drogas de rua.'],
 ['eletronica','Eletrônica pessoal','Aparelhos de todo tipo; nas bancas mais escondidas aparece até Black ICE.'],
 ['armas','Armas e blindagens','O necessário para causar estrago na rua.'],
 ['cyber','Cyberware','Cibertecnologia de rua, quase sempre roubada ou arrancada de alguém. Quando sai uma opção de cyberware, o cyberware base que ela pede '
  'também está à venda. O mercado não instala: o vendedor manda o item para o ripperdoc do comprador, que instala sem cobrar.'],
 ['moda','Vestuário e moda','A moda de rua mais quente do momento, com algum cromo para enfeitar. Fashionware pode ser instalado no Mercado da Meia-Noite.'],
 ['sobrevivencia','Equipamento de sobrevivência','O equipamento prático para atravessar o Tempo do Vermelho.'],
]
# 20 linhas (d100: 0-5, 6-10, ..., 96-100); colunas na ordem de NOTURNO_CAT
NOTURNO=[
 ['Conservas 10eb (Barato)','Agente 100eb (Premium)','Pistola Média 50eb (Oneroso)','Cybereye 100eb (Premium)','Mendigo chique','Máscara respiratória antifumaça 20eb (Cotidiano)'],
 ['Embalados 10eb (Barato)','Programa ou hardware de 100eb ou menos','Pistola Pesada ou Muito Pesada 100eb (Premium)','Conjunto Cyberaudio 500eb (Caro)','Cores de gangue','Protetores auriculares com amortecedor automático 1.000eb (Muito Caro)'],
 ['Congelados 10eb (Barato)','Gravador de áudio 100eb (Premium)','Submetralhadora 100eb (Premium)','Ligação Neural 500eb (Caro)','Chique genérico','Binóculos 50eb (Oneroso)'],
 ['Sacos de cereais 20eb (Cotidiano)','Detector de escutas 500eb (Caro)','Submetralhadora Pesada 100eb (Premium)','Cyberbraço 500eb (Caro)','Boêmio','Carrinho de transporte 20eb (Cotidiano)'],
 ['Kibble 10eb (Barato)','Analisador químico 1.000eb (Muito Caro)','Escopeta 500eb (Caro)','Cyberperna 100eb (Premium)','Roupa de lazer','Lanterna 20eb (Cotidiano)'],
 ['Bolsas de Prepak 20eb (Cotidiano)','Computador 50eb (Oneroso)','Fuzil de Assalto 500eb (Caro)','Cyberware externo de exatamente 1.000eb','Couro nômade','Fita adesiva 20eb (Cotidiano)'],
 ['Drogas de rua de 20eb ou menos','Cyberdeck 500eb (Caro)','Fuzil de Precisão 500eb (Caro)','Cyberware externo de 500eb ou menos','Asia Pop','Colchão inflável e saco de dormir 20eb (Cotidiano)'],
 ['Álcool de má qualidade 10eb (Barato)','Celular descartável 50eb (Oneroso)','Arcos ou bestas 100eb (Premium)','Cyberware interno de exatamente 1.000eb','Brilho urbano','Kit de arrombamento 20eb (Cotidiano)'],
 ['Álcool 20eb (Cotidiano)','Guitarra ou outro instrumento 500eb (Caro)','Lança-granadas e lança-mísseis 500eb (Caro)','Cyberware interno de 500eb ou menos','Roupa de negócios','Algemas 50eb (Oneroso)'],
 ['Álcool de qualidade excelente 100eb (Premium)','Programa ou hardware de exatamente 500eb','Munição de 500eb ou menos','Opção de cyberolho de exatamente 1.000eb','Alta costura','Bolsa de medtech 100eb (Premium)'],
 ['Ração militar (MRE) 10eb (Barato)','Medscanner 1.000eb (Muito Caro)','Uma arma exótica à escolha do mestre','Opção de cyberolho de 500eb ou menos','Biomonitor 100eb (Premium)','Barraca e equipamento de acampamento 50eb (Oneroso)'],
 ['Frango vivo 50eb (Oneroso)','Rastreador 500eb (Caro)','Arma Branca Leve 50eb (Oneroso)','Opção de cyberaudio de exatamente 1.000eb','Pele química 100eb (Premium)','Corda (60 m) 20eb (Cotidiano)'],
 ['Peixe vivo 50eb (Oneroso)','Rádio comunicador 100eb (Premium)','Arma Branca Média 50eb (Oneroso)','Opção de cyberaudio de 500eb ou menos','Depilação EMP 10eb (Barato)','Techferramentas 100eb (Premium)'],
 ['Frutas frescas 50eb (Oneroso)','Techscanner 1.000eb (Muito Caro)','Arma Branca Pesada 100eb (Premium)','Opção de neuralware de exatamente 1.000eb','Tatuagem leve 100eb (Premium)','Bolsa de higiene pessoal 20eb (Cotidiano)'],
 ['Legumes frescos 50eb (Oneroso)','Óculos inteligentes 500eb (Caro)','Arma Branca Muito Pesada 100eb (Premium)','Opção de neuralware de 500eb ou menos','Lentes de contato 100eb (Premium)','Traje antirradiação 1.000eb (Muito Caro)'],
 ['Tubérculos 20eb (Cotidiano)','Detector de radar 500eb (Caro)','Blindagem de 100eb ou menos','Opção de cybermembro de exatamente 1.000eb','Relógio de pele 100eb (Premium)','Sinalizador 10eb (Barato)'],
 ['Porcos vivos 100eb (Premium)','Codificador/embaralhador 500eb (Caro)','Blindagem de exatamente 500eb','Opção de cybermembro de 500eb ou menos','Techcabelo 100eb (Premium)','Pistola de gancho 100eb (Premium)'],
 ['Frutas exóticas 100eb (Premium)','Scanner de rádio/toca-música 50eb (Oneroso)','Blindagem de exatamente 1.000eb','Fashionware à escolha do mestre','Chique genérico','Bolsa de tech 500eb (Caro)'],
 ['Legumes exóticos 100eb (Premium)','Reprodutor de neurodança 1.000eb (Muito Caro)','Acessórios de arma de 100eb ou menos','Borgware à escolha do mestre','Roupa de lazer','Pá ou machado 50eb (Oneroso)'],
 ['Drogas de rua de exatamente 50eb','Óculos de realidade virtual 100eb (Premium)','Acessórios de arma de 500eb ou mais','Qualquer cyberware à escolha do mestre','Cores de gangue','Airhypo 50eb (Oneroso)'],
]
NOTURNO_MEIANOITE='Mercado da Meia-Noite: só por convite, para clientes muito ricos ou poderosos, e organizado por um Fixer de nível 9 ou mais. Tem 1d10 + 5 itens raros à escolha do mestre.'
