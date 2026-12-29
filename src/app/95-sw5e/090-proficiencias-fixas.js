/* ================= PERÍCIAS E FERRAMENTAS FIXAS DO SW5E =================
   O que o arquétipo ou a espécie dá sem perguntar: aplicaEscolhas (40-ficha/130) põe na ficha e tira se a fonte sair.
   O que é "à escolha" está em gruposDeDentroSw (10-nucleo/026). Perícias pela chave (arca = Tecnologia, hist = Saber, reli = Pilotagem);
   ferramentas pelo nome do catálogo. O arquétipo com companheiro usa a mesma linha. */
const ferramentaSw = (...nomes) => nomes.map(n => 'ferramenta:' + n);
const SW_FIXAS_DO_ARQUETIPO = {
  /* berserker e consular */
  armored_approach: ferramentaSw('Implementos de Armormecânico'),
  beastmaster_approach: daPericia('ades'),
  way_of_technology: daPericia('arca'),
  /* engenheiro */
  armormech_engineering: ferramentaSw('Implementos de Armormecânico'),
  armstech_engineering: ferramentaSw('Implementos de Armeiro'),
  gadgeteer_engineering: ferramentaSw('Implementos de Engenhoqueiro'),
  artificer_engineering: ferramentaSw('Implementos de Artífice'),
  astrotech_engineering: ferramentaSw('Implementos de Astrotécnico'),
  audiotech_engineering: ferramentaSw('Implementos de audiotécnico'),
  biochem_engineering: [...daPericia('medi'), ...ferramentaSw('Kit de bioquímico', 'Kit de envenenador')],
  biotech_engineering: ferramentaSw('Implementos de Biotécnico'),
  construction_engineering: ferramentaSw('Implementos de construtor'),
  cybertech_engineering: ferramentaSw('Implementos de Cibertécnico'),
  /* guerreiro, guardião e monge */
  demolitions_specialist: ferramentaSw('Kit de demolição'),
  aqinos_form: [...daPericia('arca'), ...ferramentaSw('Implementos de Astrotécnico')],
  trickster_order: daPericia('atua'),
  /* operativo */
  lethality_practice: ferramentaSw('Kit de disfarce', 'Kit de envenenador'),
  performance_practice: daPericia('atua'),
  saboteur_practice: ferramentaSw('Implementos de Astrotécnico'),
  sawbones_practice: daPericia('medi'),
  scrapper_practice: ferramentaSw('Kit de envenenador'),
  shadow_killer_practice: ferramentaSw('Kit de envenenador'),
  /* erudito */
  physician_pursuit: ferramentaSw('Kit de bioquímico'),
  archaeologist_pursuit: [...daPericia('hist'), ...ferramentaSw('Kit de arqueólogo')],
  chef_pursuit: ferramentaSw('Kit de cozinheiro'),
  detective_pursuit: daPericia('inve'),
  geneticist_pursuit: ferramentaSw('Implementos de geneticista'),
  occultist_pursuit: daPericia('hist', 'natu'),
  slicer_pursuit: [...daPericia('arca'), ...ferramentaSw('Kit de slicer')],
  zoologist_pursuit: daPericia('ades'),
  /* batedor e sentinela */
  artillerist_technique: ferramentaSw('Kit de artilheiro'),
  mechanist_technique: ferramentaSw('Implementos de Astrotécnico'),
  teleportation_technique: ferramentaSw('Implementos de Faz-Tudo'),
  triage_technique: daPericia('medi'),
  path_of_the_corsair: ferramentaSw('Kit de demolição'),
  path_of_witchcraft: daPericia('ades')
};
const SW_FIXAS_DA_ESPECIE = {
  anzellan: ferramentaSw('Implementos de Faz-Tudo'),
  balosar: ferramentaSw('Kit de especiarias'),
  bothan: daPericia('intu', 'enga'),
  cathar: daPericia('perc', 'furt'),
  cerean: daPericia('perc'),
  chadra_fan: ferramentaSw('Implementos de Faz-Tudo'),
  defel: ferramentaSw('Kit de sucateiro'),
  duros: ferramentaSw('Implementos de agrimensor'),
  ewok: daPericia('natu', 'sobr'),
  ithorian: ferramentaSw('Kit de bioanálise'),
  jawa: ferramentaSw('Implementos de Faz-Tudo'),
  kubaz: ferramentaSw('Kit de slicer'),
  lurmen: ferramentaSw('Kit de bioanálise'),
  pyke: ferramentaSw('Kit de especiarias'),
  rodian: daPericia('sobr', 'furt'),
  ugnaught: ferramentaSw('Implementos de Faz-Tudo')
};
/* todo arquétipo do SW5e dá isto no 3º nível */
const swProficienciasFixas = ficha => [
  ...(ficha.classes || []).filter(({ n }) => +n >= 3).flatMap(({ sk }) => SW_FIXAS_DO_ARQUETIPO[swChaveDoArquetipo(sk).replace(/_companion$/, '')] || []),
  ...(SW_FIXAS_DA_ESPECIE[ficha.especie] || [])
];
