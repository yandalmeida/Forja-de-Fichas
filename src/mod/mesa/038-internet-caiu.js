/* ================= INTERNET QUE CAI =================
   Gravação da mesa que falha por falta de internet não se perde: insisteNaRede tenta de novo até conseguir, e um aviso no alto da tela conta o que
   falta salvar. A mudança continua valendo aqui enquanto isso, porque quem grava só solta a marca de "gravando" no fim (GRAVACOES_PENDENTES e
   MOVIMENTOS, 040). Erro de outro tipo (permissão, tabela faltando) volta na hora, como antes.
   faz(denovo) é chamada a cada tentativa: monte ali o que vai ao banco, com o valor de agora, para uma tentativa velha não desfazer uma mudança nova. */
const REDE = { faltam: 0, caiu: false, total: 0 };
const PRIMEIRA_PAUSA = 1000;
const MAIOR_PAUSA = 8000;
const ehQuedaDeRede = erro =>
  /failed to fetch|networkerror|load failed|network request failed|fetch failed|network connection/i.test(String((erro && erro.message) || erro || ''));
/* o banco já tinha a linha: a tentativa anterior chegou lá e só a resposta se perdeu */
const jaEstavaGravado = erro => !!erro && erro.code === '23505';

function mostraInternetCaiu() {
  let aviso = $('#redeAviso');
  if (!REDE.faltam && !REDE.caiu) {
    if (aviso) aviso.remove();
    return;
  }
  if (!aviso) {
    aviso = document.createElement('div');
    aviso.id = 'redeAviso';
    aviso.setAttribute('role', 'status');
    document.body.appendChild(aviso);
  }
  const mudancas = REDE.faltam === 1 ? '1 mudança guardada' : REDE.faltam + ' mudanças guardadas';
  aviso.innerHTML = `📡 <b>Sem internet.</b> ${REDE.faltam ? `${mudancas}: salvo sozinho quando ela voltar. Não feche a página.` : 'O que os outros fizerem aparece quando ela voltar.'}`;
}
/* espera a pausa, ou o navegador avisar que a internet voltou */
const pausaAteTentar = ms =>
  new Promise(segue => {
    const pronto = () => {
      clearTimeout(relogio);
      window.removeEventListener('online', pronto);
      segue();
    };
    const relogio = setTimeout(pronto, ms);
    window.addEventListener('online', pronto);
  });
async function insisteNaRede(faz) {
  let pausa = PRIMEIRA_PAUSA;
  let contada = false;
  for (;;) {
    let resposta;
    try {
      resposta = await faz(contada);
    } catch (erro) {
      resposta = { data: null, error: erro };
    }
    if (!resposta || !resposta.error || !ehQuedaDeRede(resposta.error)) {
      if (contada) {
        REDE.faltam--;
        redeVoltou();
      }
      return resposta;
    }
    if (!contada) {
      contada = true;
      REDE.faltam++;
      REDE.total++;
      mostraInternetCaiu();
    }
    await pausaAteTentar(pausa);
    pausa = Math.min(MAIOR_PAUSA, pausa * 1.6);
  }
}
/* linhas novas: na segunda tentativa, "já existe" quer dizer que deu certo */
const insereInsistindo = (tabela, linhas) =>
  insisteNaRede(async denovo => {
    const resposta = await SUPABASE.from(tabela).insert(linhas);
    return denovo && jaEstavaGravado(resposta.error) ? { data: null, error: null } : resposta;
  });

/* busca o que se perdeu enquanto estava fora: o tempo real não repete o que passou */
let relogioDaVolta = 0;
function redeVoltou() {
  mostraInternetCaiu();
  clearTimeout(relogioDaVolta);
  relogioDaVolta = setTimeout(() => {
    if (REDE.faltam || !SESSAO) return;
    if (REDE.total) avisaNaMesa('📡 A internet voltou. ' + (REDE.total === 1 ? 'A mudança foi salva.' : 'As ' + REDE.total + ' mudanças foram salvas.'));
    REDE.total = 0;
    OBJETOS_DA_MESA.full = 0; // a próxima leitura traz tudo, não só o que muda sempre
    carregaObjetosDaMesa();
    if (!MAPA.off) {
      carregaTokens();
      carregaMeta();
    }
    puxaMembros();
  }, 400);
}
window.addEventListener('offline', () => {
  REDE.caiu = !!SESSAO;
  mostraInternetCaiu();
});
window.addEventListener('online', () => {
  if (!REDE.caiu) return;
  REDE.caiu = false;
  redeVoltou();
});
window.addEventListener('beforeunload', evento => {
  if (REDE.faltam) evento.preventDefault(); // o navegador pergunta antes de jogar fora o que não foi salvo
});
