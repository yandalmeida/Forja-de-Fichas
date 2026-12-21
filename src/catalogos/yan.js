/* yan.js */
/* Forja de Fichas — homebrew do Yan: Lâmina Wuju (Guerreiro, D&D 2024), versão revisada 5.
   Níveis já no formato 2024. Usos: 'tab:3=4,7=5,10=6' = valor por nível. Rolagens: {2lvl} = 2 × nível na classe. */
window.PACK_YAN={id:'yan',n:'Lâmina Wuju (homebrew)',nativo2024:true,sub:{
guerreiro:{
 wuju:{n:'Lâmina Wuju',fx:{iniVant:[10],wuju:[10]},
 f:[
  [3,'Treinamento Wuju','Pontos Wuju (4; 5 no 7º; 6 no 10º) voltam em descanso curto ou longo. Ritmo, Golpe Alfa, Cancelar e Estilo Wuju só com armas de Acuidade. Com armadura média ou pesada, ou escudo, nenhuma característica funciona e não dá para gastar Pontos Wuju (exceto Disciplina, Estilo de Luta Adicional e Reflexos).'],
  [3,'Disciplina Wuju','Proficiência em Acrobacia, Furtividade, Intuição ou Percepção (marque na aba de perícias).'],
  [3,'Ritmo (Golpe Duplo)','Cada acerto normal da ação Atacar dá 1 de Ritmo. Com 3 de Ritmo: ataque adicional com ação bônus ou contra-ataque com reação, só com o dano dos dados da arma, e o Ritmo zera. 1x por rodada; zera ao fim do combate.'],
  [3,'Golpe Alfa','1x por turno na ação Atacar, gasta 1 Ponto Wuju: teleporta até um alvo a 4,5 m e ataca, depois encadeia até 3 criaturas próximas com dano pela metade a cada uma (mínimo igual à proficiência ao acertar). Velocidade vira 0, sem ataques de oportunidade; não gera Ritmo.'],
  [7,'Meditação','Gasta 1 Ponto Wuju e 1 uso de Retomar o Fôlego. Meditar (ação): cura 2 × nível de Guerreiro e +2 de CA até o seu próximo turno. Cancelar (ação bônus): sem cura nem CA, mas faz um ataque com arma que soma modificadores.'],
  [7,'Estilo de Luta Adicional','Ganha outro talento de Estilo de Luta.'],
  [10,'Estilo Wuju','Ataques normais e o do Cancelar causam + metade da proficiência (aplicado automaticamente em armas de Acuidade). Ação bônus + 1 Ponto Wuju: por 1 rodada o extra vira a proficiência inteira, vale também no Golpe Alfa e ignora resistências.'],
  [10,'Reflexos Wuju','Vantagem em Iniciativa (aplicado automaticamente) e começa cada combate com 1 de Ritmo.'],
  [15,'Highlander','Ação bônus + 2 Pontos Wuju, por 3 rodadas: +3 m de Velocidade e imunidade a Agarrado, Contido e redução de Velocidade. Cada rodada com um inimigo morto soma +1 rodada.'],
  [18,'Mente e Corpo','Pensamento e Ação: com Highlander ativo, Meditar vira ação bônus; Meditar ativa o Estilo Wuju de graça, sobe o Ritmo para 2 e pausa a contagem do Highlander (1x por ativação). Caçada Implacável: ao derrubar um inimigo, recupera 1 Ponto Wuju (1x por turno).']
 ],
 rs:[
  {n:'Pontos Wuju',max:'tab:3=4,7=5,10=6',rest:'curto',nv:3},
  {n:'Ritmo',max:3,rest:'combate',nv:3},
  {n:'Meditar (cura)',max:0,roll:'{2lvl}',nv:7}
 ]}
}}};

