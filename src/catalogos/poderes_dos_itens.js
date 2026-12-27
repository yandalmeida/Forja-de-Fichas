/* poderes_dos_itens.js: poderes que o combate usa para itens que antes eram só texto (frente itens-no-combate).
   Cada chave é um item de window.LIVROS.ITM; os poderes daqui se somam aos que o item já tem, e as cargas só entram se o item não tiver.
   Formato dos poderes igual ao de itens_srd.js (ef 'magia', 'sv', 'cura'...). Entrega 1: itens que lançam magia. */
(() => {
  const PODERES = {
  // entrega 1: itens que lançam magia
  anel_tres_desejos:{cargas:3,pw:[{id:'pi_anel_tres_desejos0',n:'Desejo',ac:'ac',ef:'magia',cg:1,mg:{nv:9}}]},
  anel_chuva_esp:{pw:[{id:'pi_anel_chuva_esp0',n:'Luz',ac:'ac',ef:'magia',mg:{nv:0}},{id:'pi_anel_chuva_esp1',n:'Fogo das Fadas',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:1}}]},
  elmo_brilho:{pw:[{id:'pi_elmo_brilho0',n:'Bola de Fogo',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}},{id:'pi_elmo_brilho1',n:'Luz do Dia',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}},{id:'pi_elmo_brilho2',n:'Muralha de Fogo',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}},{id:'pi_elmo_brilho3',n:'Raio Solar',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:6}}]},
  colar_bolas:{pw:[{id:'pi_colar_bolas0',n:'Bola de Fogo',ac:'ac',ef:'magia',max:1,rest:'',mg:{nv:3}}]},
  p_animal:{pw:[{id:'pi_p_animal0',n:'Amizade Animal',ac:'ac',ef:'magia',max:1,rest:'',mg:{nv:1}}]},
  oleo_etereo:{pw:[{id:'pi_oleo_etereo0',n:'Etereidade',ac:'ac',ef:'magia',max:1,rest:'',mg:{nv:7}}]},
  p_clarividencia:{pw:[{id:'pi_p_clarividencia0',n:'Clarividência',ac:'ac',ef:'magia',max:1,rest:'',mg:{nv:3}}]},
  p_mente:{pw:[{id:'pi_p_mente0',n:'Detectar Pensamentos',ac:'ac',ef:'magia',max:1,rest:'',mg:{nv:2,cd:13}}]},
  dm_olho_vecna:{cargas:8,pw:[{id:'pi_dm_olho_vecna0',n:'Clarividência',ac:'ac',ef:'magia',cg:2,mg:{nv:3}},{id:'pi_dm_olho_vecna1',n:'Coroa da Loucura',ac:'ac',ef:'magia',cg:1,mg:{nv:2}},{id:'pi_dm_olho_vecna2',n:'Desintegrar',ac:'ac',ef:'magia',cg:4,mg:{nv:6}},{id:'pi_dm_olho_vecna3',n:'Dominar Monstro',ac:'ac',ef:'magia',cg:5,mg:{nv:8}}]},
  dm_mao_vecna:{cargas:8,pw:[{id:'pi_dm_mao_vecna0',n:'Dedo da Morte',ac:'ac',ef:'magia',cg:5,mg:{nv:7}},{id:'pi_dm_mao_vecna1',n:'Sono',ac:'ac',ef:'magia',cg:1,mg:{nv:1}},{id:'pi_dm_mao_vecna2',n:'Lentidão',ac:'ac',ef:'magia',cg:2,mg:{nv:3}},{id:'pi_dm_mao_vecna3',n:'Teletransporte',ac:'ac',ef:'magia',cg:3,mg:{nv:7}}]},
  dm_varinha_orcus:{cargas:7,pw:[{id:'pi_dm_varinha_orcus0',n:'Animar Mortos',ac:'ac',ef:'magia',cg:1,mg:{nv:3}},{id:'pi_dm_varinha_orcus1',n:'Praga',ac:'ac',ef:'magia',cg:2,mg:{nv:4}},{id:'pi_dm_varinha_orcus2',n:'Círculo da Morte',ac:'ac',ef:'magia',cg:3,mg:{nv:6}},{id:'pi_dm_varinha_orcus3',n:'Dedo da Morte',ac:'ac',ef:'magia',cg:3,mg:{nv:7}},{id:'pi_dm_varinha_orcus4',n:'Falar com os Mortos',ac:'ac',ef:'magia',cg:1,mg:{nv:3}}]},
  dm_tabuleiro_espiritos:{cargas:3,pw:[{id:'pi_dm_tabuleiro_espiritos0',n:'Augúrio',ac:'ac',ef:'magia',cg:1,mg:{nv:2}},{id:'pi_dm_tabuleiro_espiritos1',n:'Comunhão',ac:'ac',ef:'magia',cg:1,mg:{nv:5}},{id:'pi_dm_tabuleiro_espiritos2',n:'Falar com os Mortos',ac:'ac',ef:'magia',cg:1,mg:{nv:3}},{id:'pi_dm_tabuleiro_espiritos3',n:'Contatar Outro Plano',ac:'ac',ef:'magia',cg:1,mg:{nv:5}}]},
  dm_p_compreensao:{pw:[{id:'pi_dm_p_compreensao0',n:'Compreender Idiomas',ac:'ac',ef:'magia',max:1,rest:'',mg:{nv:1}}]},
  tc_ramo_sinos:{cargas:3,pw:[{id:'pi_tc_ramo_sinos0',n:'Proteção contra o Bem e o Mal',ac:'ac',ef:'magia',cg:1,mg:{nv:1}}]},
  tc_lira:{pw:[{id:'pi_tc_lira0',n:'Consertar',ac:'ac',ef:'magia',mg:{nv:0}},{id:'pi_tc_lira1',n:'Fabricar',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}},{id:'pi_tc_lira2',n:'Mover Terra',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:6}},{id:'pi_tc_lira3',n:'Invocar Constructo',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}}]},
  tc_tat_mascara:{pw:[{id:'pi_tc_tat_mascara0',n:'Disfarçar-se',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:1}}]},
  bm_armadura_caidos:{pw:[{id:'pi_bm_armadura_caidos0',n:'Falar com os Mortos',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}},{id:'pi_bm_armadura_caidos1',n:'Animar Mortos',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}]},
  bm_armadura_feerica:{cargas:3,pw:[{id:'pi_bm_armadura_feerica0',n:'Enfeitiçar Pessoa',ac:'ac',ef:'magia',cg:1,mg:{nv:1}}]},
  bm_armadura_sombria:{cargas:3,pw:[{id:'pi_bm_armadura_sombria0',n:'Acalmar Emoções',ac:'ac',ef:'magia',cg:1,mg:{nv:2}}]},
  bm_arma_trono:{cargas:5,pw:[{id:'pi_bm_arma_trono0',n:'Comando',ac:'ac',ef:'magia',cg:1,mg:{nv:1}},{id:'pi_bm_arma_trono1',n:'Imobilizar Pessoa',ac:'ac',ef:'magia',cg:2,mg:{nv:2}}]},
  eg_oculos_leitura:{pw:[{id:'pi_eg_oculos_leitura0',n:'Identificar',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:1}}]},
  eg_couro_guardiao:{pw:[{id:'pi_eg_couro_guardiao0',n:'Falar com Animais',ac:'ac',ef:'magia',mg:{nv:1}}]},
  eg_agulha_reparo:{pw:[{id:'pi_eg_agulha_reparo0',n:'Consertar',ac:'ac',ef:'magia',mg:{nv:0}}]},
  eg_cajado_dunamancia:{cargas:10,pw:[{id:'pi_eg_cajado_dunamancia0',n:'Lentidão',ac:'ac',ef:'magia',cg:3,mg:{nv:3}},{id:'pi_eg_cajado_dunamancia1',n:'Velocidade',ac:'ac',ef:'magia',cg:3,mg:{nv:3}}]},
  eb_verme_orelha:{pw:[{id:'pi_eb_verme_orelha0',n:'Compreender Idiomas',ac:'ac',ef:'magia',mg:{nv:1}},{id:'pi_eb_verme_orelha1',n:'Detectar Pensamentos',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}}]},
  eb_pedra_falante:{pw:[{id:'pi_eb_pedra_falante0',n:'Enviar Mensagem',ac:'ac',ef:'magia',mg:{nv:3}}]},
  eb_pulmoes:{pw:[{id:'pi_eb_pulmoes0',n:'Lufada de Vento',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}}]},
  th_pyxis:{pw:[{id:'pi_th_pyxis0',n:'Bênção',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:1}}]},
  bg_orbe_skoraeus:{pw:[{id:'pi_bg_orbe_skoraeus0',n:'Mesclar-se às Rochas',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}},{id:'pi_bg_orbe_skoraeus1',n:'Moldar Rochas',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}}]},
  au_idolo_manchado:{pw:[{id:'pi_au_idolo_manchado0',n:'Augúrio',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}}]},
  au_idolo_oxidado:{pw:[{id:'pi_au_idolo_oxidado0',n:'Augúrio',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}}]},
  au_idolo_dourado:{pw:[{id:'pi_au_idolo_dourado0',n:'Augúrio',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}},{id:'pi_au_idolo_dourado1',n:'Adivinhação',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}}]},
  au_bastao_broto:{pw:[{id:'pi_au_bastao_broto0',n:'Druidismo',ac:'ac',ef:'magia',mg:{nv:0}},{id:'pi_au_bastao_broto1',n:'Crescimento de Plantas',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}]},
  au_bastao_flor:{pw:[{id:'pi_au_bastao_flor0',n:'Druidismo',ac:'ac',ef:'magia',mg:{nv:0}},{id:'pi_au_bastao_flor1',n:'Crescimento de Plantas',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}]},
  au_bastao_sono:{pw:[{id:'pi_au_bastao_sono0',n:'Sono',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:1}},{id:'pi_au_bastao_sono1',n:'Crescimento de Plantas',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}]},
  au_cajado_cranios_agourento:{pw:[{id:'pi_au_cajado_cranios_agourento0',n:'Toque Arrepiante',ac:'ac',ef:'magia',mg:{nv:0}}]},
  au_cajado_cranios_tagarela:{pw:[{id:'pi_au_cajado_cranios_tagarela0',n:'Toque Arrepiante',ac:'ac',ef:'magia',mg:{nv:0}}]},
  au_cajado_cranios_esmagador:{pw:[{id:'pi_au_cajado_cranios_esmagador0',n:'Toque Arrepiante',ac:'ac',ef:'magia',mg:{nv:0}}]},
  au_varinha_cruzada:{cargas:7,pw:[{id:'pi_au_varinha_cruzada0',n:'Raio Guiador',ac:'ac',ef:'magia',cg:1,mg:{nv:1}}]},
  au_varinha_lunar:{cargas:7,pw:[{id:'pi_au_varinha_lunar0',n:'Raio Guiador',ac:'ac',ef:'magia',cg:1,mg:{nv:1}},{id:'pi_au_varinha_lunar1',n:'Raio Lunar',ac:'ac',ef:'magia',cg:2,mg:{nv:2}}]},
  au_varinha_solar:{cargas:7,pw:[{id:'pi_au_varinha_solar0',n:'Raio Guiador',ac:'ac',ef:'magia',cg:1,mg:{nv:1}},{id:'pi_au_varinha_solar1',n:'Raio Lunar',ac:'ac',ef:'magia',cg:2,mg:{nv:2}},{id:'pi_au_varinha_solar2',n:'Raio Solar',ac:'ac',ef:'magia',cg:3,mg:{nv:6}}]},
  au_bastao_mente_vigilante:{pw:[{id:'pi_au_bastao_mente_vigilante0',n:'Detectar Pensamentos',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}}]},
  au_bastao_mente_psionico:{pw:[{id:'pi_au_bastao_mente_psionico0',n:'Detectar Pensamentos',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}},{id:'pi_au_bastao_mente_psionico1',n:'Ponta Mental',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}}]},
  au_bastao_mente_tranquilo:{pw:[{id:'pi_au_bastao_mente_tranquilo0',n:'Detectar Pensamentos',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}},{id:'pi_au_bastao_mente_tranquilo1',n:'Ponta Mental',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}},{id:'pi_au_bastao_mente_tranquilo2',n:'Acalmar Emoções',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:2}}]},
  au_incensario:{pw:[{id:'pi_au_incensario0',n:'Falar com os Mortos',ac:'ac',ef:'magia',cg:3,mg:{nv:3}},{id:'pi_au_incensario1',n:'Guardiões Espirituais',ac:'ac',ef:'magia',cg:3,mg:{nv:3}}]},
  ap_folego_engarrafado:{pw:[{id:'pi_ap_folego_engarrafado0',n:'Lufada de Vento',ac:'ac',ef:'magia',max:1,rest:'',mg:{nv:2}}]},
  ty_balanca:{pw:[{id:'pi_ty_balanca0',n:'Detectar o Bem e o Mal',ac:'ac',ef:'magia',mg:{nv:1}}]},
  ty_capa_cao:{pw:[{id:'pi_ty_capa_cao0',n:'Polimorfia',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}}]},
  sk_cetro_korolnor:{pw:[{id:'pi_sk_cetro_korolnor0',n:'Teletransporte',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:7}}]},
  ai_relogio:{pw:[{id:'pi_ai_relogio0',n:'Passos Longos',ac:'ac',ef:'magia',mg:{nv:1}}]},
  ai_roda:{pw:[{id:'pi_ai_roda0',n:'Luzes Dançantes',ac:'ac',ef:'magia',mg:{nv:0}},{id:'pi_ai_roda1',n:'Orientação',ac:'ac',ef:'magia',mg:{nv:0}},{id:'pi_ai_roda2',n:'Mensagem',ac:'ac',ef:'magia',mg:{nv:0}}]},
  ai_varinha_falha:{cargas:2,pw:[{id:'pi_ai_varinha_falha0',n:'Bola de Fogo',ac:'ac',ef:'magia',cg:1,mg:{nv:3,cd:15}},{id:'pi_ai_varinha_falha1',n:'Relâmpago',ac:'ac',ef:'magia',cg:1,mg:{nv:3,cd:15}}]},
  ai_luneta:{pw:[{id:'pi_ai_luneta0',n:'Clarividência',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}]},
  ob_capa_aumento:{cargas:3,pw:[{id:'pi_ob_capa_aumento0',n:'Aumentar/Reduzir',ac:'bo',ef:'magia',cg:1,mg:{nv:2}}]},
  ta_marcador:{pw:[{id:'pi_ta_marcador0',n:'Porta Dimensional',ac:'bo',ef:'magia',max:1,rest:'longo',mg:{nv:4}}]},
  ta_anel_inverno:{pw:[{id:'pi_ta_anel_inverno0',n:'Cone de Frio',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:5}},{id:'pi_ta_anel_inverno1',n:'Muralha de Gelo',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:6}},{id:'pi_ta_anel_inverno2',n:'Tempestade de Gelo',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}}]},
  oa_cristal_pedra:{pw:[{id:'pi_oa_cristal_pedra0',n:'Falar com os Mortos',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:3}}]},
  ck_globo_rachado:{pw:[{id:'pi_ck_globo_rachado0',n:'Luz',ac:'ac',ef:'magia',mg:{nv:0}}]},
  lk_cachimbo:{cargas:3,pw:[{id:'pi_lk_cachimbo0',n:'Encontrar Familiar',ac:'ac',ef:'magia',cg:1,mg:{nv:1}},{id:'pi_lk_cachimbo1',n:'Névoa Obscurecente',ac:'ac',ef:'magia',cg:1,mg:{nv:1}}]},
  gv_solitario:{pw:[{id:'pi_gv_solitario0',n:'Porta Dimensional',ac:'ac',ef:'magia',max:1,rest:'longo',mg:{nv:4}}]},
  };
  for (const chave in PODERES) {
    const item = window.LIVROS.ITM[chave];
    if (!item) continue;
    const novo = PODERES[chave];
    if (novo.cargas && !item.cargas) item.cargas = novo.cargas;
    item.pw = (item.pw || []).concat(novo.pw);
  }
})();
