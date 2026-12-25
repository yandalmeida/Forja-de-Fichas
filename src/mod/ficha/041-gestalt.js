/* ---------- Gestalt: botões e a subida de nível em dois passos (as contas ficam em 10-nucleo/054) ---------- */

/* ligar com uma classe só pergunta qual é a segunda; com duas ou mais, reparte as que já existem */
function ligaGestalt() {
  const ficha = fichaAberta();
  if (ficha.classes.length < 2) return perguntaSegundaClasse(ficha);
  mudaFicha(f => {
    f.gest = 1;
    const lados = repartEmLados(f.classes.map(classe => +classe.n || 0));
    f.classes.forEach((classe, i) => (classe.lado = lados[i]));
    f.hd = {};
    acertaSalvaguardasDoGestalt(f);
    cabeNosPv(f);
  });
}
function desligaGestalt() {
  mudaFicha(f => {
    delete f.gest;
    delete f.gestEsp;
    f.classes.forEach(classe => delete classe.lado);
    f.hd = {};
    acertaSalvaguardasDoGestalt(f);
    cabeNosPv(f);
  });
}
const cabeNosPv = ficha => (ficha.pv.atual = Math.min(+ficha.pv.atual || 0, calcula(ficha).pv));
function perguntaSegundaClasse(ficha) {
  const nivel = nivelDaFicha(ficha);
  const livres = Object.entries(CLASSES).filter(([k, v]) => k !== ficha.classes[0].c && !v.prest && especieLiberada(ficha, v));
  abreJanela(
    `<h3>Personagem gestalt</h3><p class="mute">Regra opcional: você sobe em duas classes ao mesmo tempo e fica com as características das duas. ` +
      `A segunda entra no nível ${nivel}, o mesmo do personagem.</p><label for="gest-c">Segunda classe</label><select id="gest-c">` +
      livres.map(([k, v]) => `<option value="${k}">${esc(v.n)}</option>`).join('') +
      `</select><div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
      `<button class="btn pri" data-a="gestok">Ligar</button></div>`
  );
}

/* ---- subir e descer: cada nível do personagem são dois passos, um por lado ----
   passoDoGestalt devolve null fora do gestalt, ou:
   { lado: o que está atrás, alvo: nível a alcançar, ultimo: é o segundo passo?, jaDeuAumento, dadoDoOutro } */
function passoDoGestalt(ficha) {
  if (!ehGestalt(ficha)) return null;
  const alvo = nivelCompleto(ficha) + 1;
  const lados = ladosDaFicha(ficha);
  const lado = lados.find(l => nivelDoLado(l) < alvo);
  const jaSubiram = lados.filter(l => l !== lado && nivelDoLado(l) >= alvo).map(l => classeNoNivel(ficha, l, alvo));
  return {
    lado,
    alvo,
    ultimo: jaSubiram.length === lados.length - 1,
    jaDeuAumento: jaSubiram.some(({ c, n }) => daAumento(ficha, c, n)),
    dadoDoOutro: Math.max(0, ...jaSubiram.map(({ c }) => CLASSES[c].d))
  };
}
/* a classe, e o nível nela, que um lado ganhou num nível do personagem */
function classeNoNivel(ficha, lado, nivel) {
  const antes = niveisDoLado(lado).slice(0, nivel);
  const i = antes[antes.length - 1];
  return { c: ficha.classes[i].c, n: antes.filter(x => x === i).length };
}
const daAumento = (ficha, c, n) => REGRAS_DND.asiEm(c, n, ficha.sis) || (n === 19 && ficha.sis !== '2014');
/* confere a escolha da tela com o passo: só a classe do lado certo pode subir, e o aumento repetido não conta */
function preparaPassoDaSubida(ficha) {
  const passo = passoDoGestalt(ficha);
  const doLado = passo && passo.lado.map(({ i }) => i);
  if (passo && subidaDeNivel.ci >= 0 && !doLado.includes(subidaDeNivel.ci)) subidaDeNivel.ci = doLado[doLado.length - 1];
  subidaDeNivel.semAumento = !!passo && passo.jaDeuAumento;
  return passo;
}
/* depois de um passo, abre o outro lado sozinho */
function continuaGestalt(acao) {
  const ficha = fichaAberta();
  if (ficha && ehGestalt(ficha) && nivelDaFicha(ficha) !== nivelCompleto(ficha)) act[acao]();
}
Object.assign(act, {
  gest() {
    if (fichaAberta().gest) desligaGestalt();
    else ligaGestalt();
  },
  gestok() {
    const c = $('#gest-c').value;
    fechaJanela();
    mudaFicha(f => {
      const antes = calcula(f).pv;
      f.gest = 1;
      f.classes[0].lado = 0;
      f.classes.push({ c, n: nivelDaFicha(f), sk: '', sub: '', lado: 1 });
      f.hd = {};
      acertaSalvaguardasDoGestalt(f);
      f.pv.atual = Math.max(0, (+f.pv.atual || 0) + calcula(f).pv - antes);
    });
    mostraAviso('Gestalt ligado. Escolha a subclasse da segunda classe, se já tiver nível para isso.');
  },
  /* passa uma classe para o outro lado, sem deixar um lado vazio */
  gestlado(botao) {
    mudaFicha(f => {
      ladosDaFicha(f).forEach((lado, k) => lado.forEach(({ classe }) => (classe.lado = Math.min(1, k))));
      const classe = f.classes[+botao.dataset.v];
      const sozinha = f.classes.filter(x => x.lado === classe.lado).length < 2;
      if (sozinha) return mostraAviso('Cada lado precisa de pelo menos uma classe.');
      classe.lado = classe.lado ? 0 : 1;
      f.hd = {};
      acertaSalvaguardasDoGestalt(f);
      cabeNosPv(f);
    });
  }
});
