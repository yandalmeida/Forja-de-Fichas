import 'mod/ficha'; // precisa deste módulo carregado antes
/* GERADO por ferramentas/separa-pasta.js mesa: troca as funções provisórias da ponte (src/app/20-mesa/000-ponte.js) pelas de verdade.
   As outras funções e constantes do módulo também ficam no window, com o mesmo nome, e as variáveis (let) podem ser lidas e trocadas:
   os testes e o console chamam qualquer uma (etapa de transição). */
Object.assign(window, { AJK, AJV, ALM_IC, ANEL_COR, AREA_COR, AREA_F, ATQI, AURA_PRE, CB_GRP, CB_OPC, CENA_T, CLIMAS, CL_, COMPANHEIROS, COND_COR, CORES_MESA, COR_T, CSOLTA, CVI, DES_COR, DES_W, DFK, DIA_CAT, DNLK, ENC_XP, FXC, GATP, MESES_PAD, MORM, MOV, MO_FIXO, MP_SUB, MP_TAMV, NEV_RX, NUMX, OBJETOS_ANIMADOS, PREP_G, PREP_TAG, PVR, RES_DO_ATAQUE_BONUS, RP, RPT, RQK, RSK, SFXB, SFXG, SFX_MAX, SFX_MIME, SOM, SVC, SV_COND, TOV, TOV_MS, VIS_RX, VOOAV, ZFEZ, ZSV, ZVI, abreAtaqueDoToken, acAbre, acApto, acOpc, acQuem, acRapida, acUm, acUsa, ajFim, ajGrava, ajLe, ajPode, ajSegura, ajSo, ajSobra, ajUsa, ajudaFaz, alcArmaM, almAbre, almBusca, almEd, almEdHTML, almHTML, almItem, almLista, almPinta, almTemas, altFora, altMuda, alvoBarHTML, alvoDuplo, alvoNomes, alvoSet, alvoTem, ambModalHTML, ambO, andAuto, andBaixa, andGrava, andImg, andImgPrep, andModal, andNome, andO, andVai, andares, animarObjetosCria, animarObjetosHTML, animarObjetosStats, aoeAlvos, aoeBoxHTML, aoeBoxRender, aoeIniciar, aoeOrg, aoePos, aoeTapa, aoeVolta, aqrModal, areaGeo, areaPos, atkAviso, atkInfo, atkLinha, atkReage, auraDados, auraFontes, auraImune, auraPerto, auraPub, auraRaio, auraSvBonus, cbAnuncia, cbExtraHTML, cbMove, cbReacUsada, cbVezNome, cenaAnds, cenaCarrega, cenaPoeAnds, cenaSalva, cenas, cenasModalHTML, chatBoxHTML, chatEnvia, chatMsgsHTML, chatParaHTML, chatPh, chatQuem, chatRender, circuloDePoderProtege, climaAplica, climaHTML, climaLoop, cmOpc, cmPode, cmUsa, cobertura, companheiroComanda, companheiroCria, companheiroDoMeuToken, companheiroHTML, companheiroMon, concFoca, concMinha, concTesta, concVigia, condAneis, confSegue, conjReage, contaAtq, corcelAcao, corcelCav, corcelCria, corcelFey, corcelHTML, corcelTipoHTML, covEnt, covHTML, covModal, covObj, cpDanoNaFicha, cpEcoHTML, cpIniTok, cpMesaCard, cpRecArma, criticoDoAssassino, cruza, cruzaMuro, ctAt, ctCD, ctEscapa, ctHTML, ctMelhor, ctPerto, ctPreso, ctResolve, ctRola, ctSk, curaMorto, dFeito, dFeitoAdd, dSeg, danoAplica, danoAutor, danoDe, danoNaFicha, danoNoToken, danoProcessa, defGuarda, defNovaHTML, desApagaEm, desCria, desDe, desDist, desReage, desSVG, descansoDoGrupo, descansoDoGrupoConfere, desfProcessa, desmontar, diaBaixa, diaGrava, diaHTML, diaL, diaListaHTML, diaMd, diaPagHTML, diaPinta, difCorta, difExtra, dinAgenda, dinCfg, dinMask, dinMeus, dinPath, dinRender, dinSegs, dinVe, dinVe_, divPo, dnlGuarda, dnlLe, dragLimpa, dragPonto, dsfAplica, dsfBarra, dsfCom, dsfEnt, dsfFicha, dsfFicha0, dsfMarca, dsfModal, dsfOn, dsfPc, dsfPinta, dsfTres, ecoClasse, ecoClasseHTML, ecoHTML, ecoTemAc, efCardHTML, efDanoMuda, efDesvia, efDetalhe, efFimCombate, efModalHTML, efMonta, efPoe, efResta, efRevida, efSvProcessa, efTira, efTiraPat, efTurno, efTurno0, efVivo, efeitoDeQuemPassou, efeitosDepoisDe, efeitosPassamTempo, empurra, encAbre, encBuscaHTML, encCalc, encHTML, encMeioHTML, encMon, encNd, encPcs, encPinta, encResHTML, encTodos, esconde, feridoPorMatadorDeMagos, fichaFoto, flanco, fxArea, fxCores, fxDot, fxDraw, fxPlay, fxTick, gatBoxHTML, gatDispara, gatDown, gatModal, gatPlano, gatTem, gatVe, gats, geoTem, grpNome, grpSem, grpTx, guerraMags, igualJ, iluminado, imgAbaHTML, imgEnvia, imgGradeHTML, imgGrande, imgMetaAtualiza, imgTitCheca, imgVer, imuneCond, iniAnuncia, iniAvanca, iniDoTok, iniFimProcessa, iniHTML, iniInfo, iniModo, iniPos, iniRender, iniRola, iniTira, iniTokBt, invCria, invFormaHTML, invIni, invMon, invVigia, leAtq, leHTML, leVez, levaPreso, losPoly, luzes, magGasta, magPronta, magSolta, magUmAlvo, mapaAbaHTML, medoDe, mesaAplica, mesaFundoPuxa, mesaModalHTML, mesaTemaChk, metadeTx, minhasMesasHTML, miniDe, moApaga, moCarrega, moErro, moMata, moMorto, moPode, moRecebe, moRender, moSalva, moTick, moVarios, monAntes, monCast, monCh, monEspHTML, monInicio, monLivre, monMarca, monMgMarca, monMgVai, monMulti, monVolta, montCai, montCusto, montLivre, montPainel, montPainel0, montPode, montResp, montSync, montVigia, montar, mortePrompt, movArr, movCaixa, movConfere, movConta, movDist, movGrava, movK, movLim, movMarca, movRaio, movReage, movSegs, movSolta, movVale, mpAplicaVista, mpAreaBoxHTML, mpAreaCard, mpAreaCria, mpAreaEm, mpBarHTML, mpCarregaMeta, mpCarregaToks, mpCentro, mpDadosSalva, mpDesBoxHTML, mpDown, mpDragFim, mpErrTab, mpFerrFecha, mpFit, mpFloat, mpFlyHTML, mpFoca, mpFogBoxHTML, mpFogCel, mpFogGeo, mpFogLe, mpFogOk, mpFogPinta, mpFogRender, mpFogRet, mpFogSalva, mpFogStr, mpFogTapa, mpGradeBoxHTML, mpGradeRender, mpGrupos, mpH, mpImersivo, mpMapaModalHTML, mpMontar, mpMove, mpMundo, mpMurBoxHTML, mpMurosRender, mpNotaBoxHTML, mpNovoTok, mpObjsRender, mpPing, mpPingFx, mpReguaRender, mpRender, mpSalvaMapa, mpSelExtra, mpSelPos, mpSelRender, mpSend, mpSnap, mpSub, mpSubAb, mpSubFecha, mpTick, mpTokModalHTML, mpTokPos, mpToksRender, mpTransf, mpTrocaImg, mpUnsub, mpUp, mpW, mpZoomEm, mselArrasta, mselBoxHTML, mselFecha, mselItens, mselMove, mselObjEm, mselObjs, mselRender, mselSnap, mselSoltar, mselTog, mtTxt, murApagaEm, murDown, murUp, muroSegura, muros, nAtaques, naoAgiu, nickMembro, noAnd, notaModal, notaNova, notasRender, oaAvisa, oaCaixa, oaCard, oaMagia, oaMot, oaProx, oaQuem, oaRecebe, oaVivas, obApagou, obAplica, obAplica_, obGrava, obNota, obSo, obVolta, objBox, objetoAnimadoMon, paraDe, paredeCorta, pcMorto, pendHTML, piscarTick, podeTransf, podeVer, posAntes, ppResolve, prepAlvo, prepAvisa, prepCard, prepDe, prepFaz, prepHTML, prepLimpa, prepOps, prepSolta, prepTx, prepVale, ptsEnxuga, pvfAplica, quedaSegura, reaAberta, reaBts, reaCx, reaEscolhe, reaFecha, reaLivre, reaQuem, reaRoot, reacAplica, reacMon, reacMostra, reacOpc, reacPaga, reacPassa, reacResolve, reacSegura, reacTira, recMarca, relAtualiza, relGrava, relHTML, relTxt, renderSessao, renderSessaoBar, renderSessoes, revErrou, revFerido, revide, rgAvisos, rgForm, rgGrava, rgHTML, rgHb, rgLe, rgMudou, rgOpcoes, rgTx, rgXpTx, rlResta, rpAlc, rpApto, rpDono, rpGastaFicha, rpLiga, rpManda, rpMostra, rpOpc, rpOuve, rpPede, rpTick, rpUsa, rqGrava, rqLe, rsCalc, rsDesfaz, rsFecha, rsGarante, rsGrava, rsHTML, rsLe, rsPoe, rsReg, saqueModalHTML, saques, sconcRola, segue, semCrit, semFicha, semOport, semVer, sesAbrir, sesAviso, sesBloqHTML, sesBloqPuxa, sesCodigo, sesDock, sesFechaLocal, sesFeedHTML, sesFichas, sesFichasAtualiza, sesHora, sesLink, sesListaEm, sesListaPuxa, sesMesaHTML, sesMesaLista, sesPublica, sesPuxaChat, sesPuxaImg, sesPuxaMembros, sesPuxaRol, sesVaiLista, sfxAbre, sfxArquivo, sfxB64, sfxBaixa, sfxCala, sfxChips, sfxCx, sfxDecodifica, sfxDesenha, sfxFecha, sfxForm, sfxGanho, sfxGruposL, sfxInteiro, sfxKit, sfxListaHTML, sfxLoops, sfxMesa, sfxNovoHTML, sfxOuve, sfxPara, sfxParaB64, sfxPinta, sfxPuxa, sfxS, sfxSoa, sfxTodos, sfxVolAplica, sfxWav, snapOn, snapP, somAplica, somHTML, somPara, somVolAplica, sqChecaNovo, sqItensDoSistema, sqItensTxt, sqLe, sqMoeda, sqPegos, sqPend, sqRecebeModal, sqSw, svAj, svAjUsa, svAutoCond, svCirculo, svCobre, svCon, svDanoDe, svEvasao, svExtra, svModalHTML, svPainelHTML, svParte, svPedir, svProcessa, svPrompt, svRender, svRes, svResgata, svRolaMon, svs, tabModalHTML, tamLim, tamPos, tamSinc, temRecarga, temaFv, tkBibEdHTML, tkBibHTML, tkaPinta, tkgFiltra, tokAuras, tokCols, tokGravaDados, tokMonCria, tokPatch, tokRecebe, tovConfere, tovDe, tovMarca, tovSolta, tovVale, tpAA, tpAB, tpBox, tpBoxHTML, tpCel, tpDano, tpDestino, tpDown, tpRender, tps, tvBarra, tvLiga, tvManda, tvMira, tvOuve, usaEsc, vanAlc, vanAtk, veFonteDoMedo, veInv, verMembro, visEsp, vttLe, vttPoe, ytApi, ytId, zVez, zonaAnda, zonaAndou, zonaDisp, zonaGatilho, zonaMarca, zonaModalHTML, zonaPode, zonaQd, zonaSvProcessa, zonaTem, zonaTurno, zonaTxt, zonaVigia, zonas });
Object.defineProperty(window, 'DFN', { get: () => DFN, set: v => {
    DFN = v;
  }, configurable: true });
Object.defineProperty(window, 'RS', { get: () => RS, set: v => {
    RS = v;
  }, configurable: true });
Object.defineProperty(window, 'TKB_IMG', { get: () => TKB_IMG, set: v => {
    TKB_IMG = v;
  }, configurable: true });
Object.defineProperty(window, 'almTm', { get: () => almTm, set: v => {
    almTm = v;
  }, configurable: true });
Object.defineProperty(window, 'chatAberto', { get: () => chatAberto, set: v => {
    chatAberto = v;
  }, configurable: true });
Object.defineProperty(window, 'fogT', { get: () => fogT, set: v => {
    fogT = v;
  }, configurable: true });
Object.defineProperty(window, 'movT', { get: () => movT, set: v => {
    movT = v;
  }, configurable: true });
Object.defineProperty(window, 'reaEsc', { get: () => reaEsc, set: v => {
    reaEsc = v;
  }, configurable: true });
Object.defineProperty(window, 'reaTit', { get: () => reaTit, set: v => {
    reaTit = v;
  }, configurable: true });
Object.defineProperty(window, 'sesChat', { get: () => sesChat, set: v => {
    sesChat = v;
  }, configurable: true });
Object.defineProperty(window, 'sesChatLast', { get: () => sesChatLast, set: v => {
    sesChatLast = v;
  }, configurable: true });
Object.defineProperty(window, 'sesChatOff', { get: () => sesChatOff, set: v => {
    sesChatOff = v;
  }, configurable: true });
Object.defineProperty(window, 'sesNaoLidas', { get: () => sesNaoLidas, set: v => {
    sesNaoLidas = v;
  }, configurable: true });
Object.defineProperty(window, 'sfxN', { get: () => sfxN, set: v => {
    sfxN = v;
  }, configurable: true });
Object.defineProperty(window, 'tkImg', { get: () => tkImg, set: v => {
    tkImg = v;
  }, configurable: true });
Object.defineProperty(window, 'tovT', { get: () => tovT, set: v => {
    tovT = v;
  }, configurable: true });
Object.defineProperty(window, 'tvT', { get: () => tvT, set: v => {
    tvT = v;
  }, configurable: true });
window.mesaCarregada = true;
export const pronta = true;
