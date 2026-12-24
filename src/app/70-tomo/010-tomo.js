/* ================= TOMO DAS BRASAS =================
   A enciclopédia do conteúdo é um módulo (src/mod/tomo/): só é baixada quando alguém abre o Tomo pela primeira vez.
   Aqui ficam só a entrada da tela (chamada pelo roteador) e a ficha-modelo, que os testes e o módulo usam. */

/* Cyberpunk e SW5e têm telas próprias; no D&D, mostra um aviso enquanto o módulo chega e depois desenha o Tomo */
let tomoCarregado = false,
  holocronCarregado = false;
function desenhaTomo() {
  if (modoDoSite() === 'cpr') return cpTomo();
  if (modoDoSite() === 'sw5e') {
    // no SW5e, o Tomo é o Holocron (módulo src/mod/holocron/)
    if (!holocronCarregado) $('#v-tomo').innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Abrindo o Holocron…</p>';
    modulo('holocron').then(holocron => {
      holocronCarregado = true;
      if (view === 'tomo' && modoDoSite() === 'sw5e') holocron.desenhaHolocron();
    });
    return;
  }
  if (!tomoCarregado) $('#v-tomo').innerHTML = '<p class="mute" style="padding:48px 0;text-align:center">Abrindo o Tomo…</p>';
  modulo('tomo').then(tomo => {
    tomoCarregado = true;
    if (view === 'tomo') tomo.desenhaTomo();
  });
}

/* exported fichaDeExemplo */
/* ficha de um personagem só com classe, nível e atributos iguais: usada para mostrar a evolução da classe no Tomo e nos testes */
function fichaDeExemplo(c, n, sk, edicao, v) {
  const a = Object.fromEntries(ATRIBUTOS.map(k => [k, v]));
  const ficha = arrumaFicha({
    ...fichaDoRascunho({ ...novoRascunho(), sis: '20' + edicao }),
    id: '_tm',
    especie: 'humano',
    packs: Object.keys(NOME_DOS_PACOTES),
    pv: { atual: 1, temp: 0, bonus: 0 }
  });
  ficha.classes = [{ c, n, sk: sk || '' }];
  ficha.attr = a;
  ficha.tl = [];
  ficha.feats = [];
  ficha.inv = [];
  ficha.esc = {};
  ficha.res = {};
  ficha.itens = [];
  ficha.magias = [];
  return ficha;
}
