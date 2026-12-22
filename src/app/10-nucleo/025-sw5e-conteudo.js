/* ================= SW5e: CONTEÚDO NO MOTOR DO D&D =================
   O catálogo window.SW5E (src/catalogos/sw5e.js, gerado por ferramentas/sw5e/gera.py) entra nas mesmas tabelas que a
   ficha e o assistente de criação de 2014 usam, como um "pacote" com pk:'sw5e' (o mesmo jeito dos livros de D&D):
   - classes em CL, R.FEAT/P14.FEAT (habilidades por nível), P14.ASI (níveis de aumento de atributo), P14.SUBNV (arquétipo no 3º);
   - arquétipos pelo loadPack (viram R.SUB[classe]['sw5e_<arquétipo>']);
   - espécies em P14.RACAS e os traços em TRACOS; antecedentes em P14.BGS e PROFS.BGX['2014'].
   O filtro por mundo (allowed, okPk, spOk) faz uma ficha de SW5e ver só o pacote sw5e e uma de D&D nunca vê-lo.
   Fica aqui, antes de 040-armazenamento, para que as fichas de SW5e já achem as suas classes quando forem arrumadas (norm).
   Os poderes de Força e de Tecnologia (pontos, não espaços de magia) chegam na etapa E2: por enquanto as classes não conjuram. */
function swRegistraConteudo(S){
  PACKS.sw5e='SW5e (livro básico)';
  for(const [chave,classe] of Object.entries(S.CLASSES)){
    CL[chave]={n:classe.n,d:classe.d,sv:classe.sv,k:classe.k,sk:classe.sk,pk:'sw5e',resumo:classe.r};
    R.FEAT[chave]=classe.f;
    P14.FEAT[chave]=classe.f;
    P14.SUBNV[chave]=3;
    P14.ASI[chave]=classe.asi;
    loadPack({id:'sw5e',nativo2024:true,sub:{[chave]:classe.sub}});
  }
  for(const [chave,especie] of Object.entries(S.RACAS)){
    P14.RACAS[chave]={n:especie.n,m:especie.m,a:especie.a,esc:especie.esc,sk:especie.sk,idi:especie.idi,nota:especie.nota,pk:'sw5e'};
    /* traços que o cálculo e a ficha já entendem: visão no escuro, resistências, armadura natural (CA base + DES) e armas naturais */
    window.TRACOS[chave]={tr:especie.tr,...(especie.dv?{dv:especie.dv}:{}),...(especie.res&&especie.res.length?{res:especie.res}:{}),
      ...(especie.caBase?{caBase:especie.caBase}:{}),...(especie.nat?{nat:especie.nat}:{})};
  }
  /* talentos: chave 'sw5e_<talento>' em TL.T, categoria geral (servem no aumento de atributo e no antecedente) */
  for(const [chave,t] of Object.entries(S.TALENTOS||{})){
    TL.T['sw5e_'+chave]={n:t.n,cat:'geral',pk:'sw5e',r:(t.req?'Pré-requisito: '+t.req+'. ':'')+t.r,...(t.a?{a:t.a}:{}),...(t.fx?{fx:t.fx}:{})};
  }
  for(const [chave,ant] of Object.entries(S.BGS)){
    const caracteristica=ant.caract?'Característica: '+ant.caract+(ant.caract_txt?'. '+ant.caract_txt:'')+' ':'';
    const talentos=(ant.talentos||[]).map(k=>'sw5e_'+k).filter(k=>S.TALENTOS&&S.TALENTOS[k.slice(5)]);
    const nomesTal=talentos.map(k=>S.TALENTOS[k.slice(5)].n).join(', ');
    P14.BGS[chave]={n:ant.n,sk:ant.sk,skQ:ant.skQ,pk:'sw5e',talentos,
      r:caracteristica+(ant.fer?'Ferramentas: '+ant.fer+'. ':'')+(nomesTal?'Talento (escolhido ao terminar a ficha): '+nomesTal+'.':'')};
    PROFS.BGX['2014'][chave]={idi:1,it:[['Roupas comuns',1,1.5]],po:0};
  }
}
/* idiomas da galáxia: os das espécies do catálogo e alguns muito falados; trocam com os de D&D no modo SW5e (070-sistema-regras) */
const SW_IDIOMAS={comuns:[],raros:['Huttês',"Mando'a",'Sith','Ryl']};
if(window.SW5E){
  swRegistraConteudo(window.SW5E);
  SW_IDIOMAS.comuns=[...new Set(Object.values(window.SW5E.RACAS).flatMap(e=>e.idi||[]))].sort((a,b)=>a.localeCompare(b));
}
