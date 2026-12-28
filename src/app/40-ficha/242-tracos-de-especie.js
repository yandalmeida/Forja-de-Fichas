/* ================= TRAÇOS DE ESPÉCIE QUE ERAM SÓ TEXTO =================
   Contas, ajudas e botões ligados pelo nome do traço (tracoDaEspecieVale, 40-ficha/199): serve para as duas edições e some se quem joga
   tirar o traço. O que cada botão faz está em mod/ficha/242, pelo mesmo id. */
const comTraco = nome => ficha => tracoDaEspecieVale(ficha, nome);
const usosDoTraco = (ficha, nome, contas) => {
  const recurso = recursoDaEspecie(ficha, contas, nome);
  return recurso && restaUso(ficha, recurso) ? recurso : null;
};

/* ---- escolhas guardadas na ficha: ficha.magiaInterior, ficha.adaptacoes = { a: 1º nível, b: 5º nível } ---- */
const adaptouSe = (ficha, forma) => {
  const { a, b } = ficha.adaptacoes || {};
  return (a === forma && comTraco('Adaptação Animal (1º)')(ficha)) || (b === forma && nivelDaFicha(ficha) >= 5 && comTraco('Adaptação Animal (5º)')(ficha));
};
/* fontesFx (10-nucleo/050). dmgX.testeArmado: a vantagem que vale só no próximo teste (gastaTesteArmado) */
const TESTES_ARMADOS = { camufla: ['Camuflagem Svirfneblin', ['furt']], vigorosa: ['Presença Vigorosa', ['inti', 'pers']] };
function fontesDosTracos(ficha) {
  const fontes = [];
  const vantagens = pericias => ({ skv: Object.fromEntries(pericias.map(pericia => [pericia, 1])) });
  const armado = TESTES_ARMADOS[(ficha.dmgX || {}).testeArmado];
  if (armado) fontes.push([armado[0], vantagens(armado[1])]);
  if (ficha.magiaInterior && comTraco('Magia Interior')(ficha)) {
    const dons = { ardor: vantagens(['atua', 'enga', 'inti', 'pers']), mobilidade: { desl: 3 }, vigor: vantagens(['atle', 'acro']) };
    fontes.push(['Magia Interior', dons[ficha.magiaInterior] || {}]);
  }
  if (!ficha.adaptacoes) return fontes;
  if (adaptouSe(ficha, 'escalada')) fontes.push(['Escalada ágil', { escal: 'desl' }]);
  if (adaptouSe(ficha, 'aquatica')) fontes.push(['Adaptação aquática', { nado: 'desl' }]);
  if (adaptouSe(ficha, 'carapaca') && (ARMADURAS[ficha.armadura] || [])[2] !== 'p') fontes.push(['Carapaça', { ca: 1 }]);
  return fontes;
}

/* ---- armas naturais da espécie (armasDosLivros, 40-ficha/208) ----
   Lidas do traço: "Ataque desarmado de 1d6 + FOR perfurante", "Arma natural de 1d4 + FOR cortante" */
const ARMA_NO_TRACO = /^(?:ataque desarmado|arma natural) de (1d\d+)(?: \+ FOR)?,? (?:de )?(cortante|perfurante|concussão)/i;
function armasDosTracos(ficha, jaTem) {
  const { tr: tracos = [] } = (!ehSw(ficha) && tracosDe(ficha)) || {};
  const armas = [];
  tracos.forEach(([nome, texto]) => {
    const [, dado, tipo] = String(texto).match(ARMA_NO_TRACO) || [];
    if (dado && tracoDaEspecieVale(ficha, nome)) armas.push([nome, dado, tipo]);
  });
  if (/^tauren/.test(ficha.especie) && comTraco('Chifres')(ficha)) armas.push(['Chifres', '1d6', 'perfurante']);
  if (ficha.especie === 'dhampir24' && comTraco('Mordida Vampírica')(ficha)) armas.push(['Mordida Vampírica', '1d4', 'perfurante', 'con']);
  if (adaptouSe(ficha, 'apendices')) armas.push(['Apêndices que agarram', '1d6', 'concussão']);
  return armas.filter(([nome]) => !jaTem.some(arma => arma.nome === nome));
}

/* ---- ataque: alcance, longa distância e o que se soma ---- */
const usaArmaDeFogo = base => FOGO.includes(base);
/* a arma inteira: as do livro, as que a pessoa criou com nome de arma de fogo e os tiros do Renegado (armasDosFas, 216) */
const NOME_DE_ARMA_DE_FOGO = /pistola|mosquet|rifle|arcabuz|bacamarte|rev[óo]lver|carabina|escopeta|^tiro do (atirador|pistoleiro)/i;
const ehArmaDeFogo = arma => !!arma && !arma.swk && (usaArmaDeFogo(armaBase(arma)) || NOME_DE_ARMA_DE_FOGO.test(arma.nome || ''));
const ignoraLongoAlcance = (ficha, alcance) =>
  !!ficha && !ehCpr(ficha) && (comTraco('Olhos de Falcão')(ficha) || (usaArmaDeFogo(alcance.base) && comTraco('Maestria em Armas de Fogo')(ficha)));
/* Membros Longos: +1,5 m corpo a corpo, no seu turno (alcanceDoGolpe, mod/ficha/221) */
const alcanceDosTracos = (ficha, alcance) =>
  alcance.t === 'cac' && comTraco('Membros Longos')(ficha) && (!iniciativaLigada() || ehMinhaVez()) ? { ...alcance, n: alcance.n + 1.5 } : alcance;
/* quem não leva ataque de oportunidade de quem atacou (jogoDePes, 10-nucleo/092): Palma Trêmula, só de quem acertou */
const saiSemRevide = (ficha, acertou) => !!ficha && !ehCpr(ficha) && (comTraco('Ataque em Movimento')(ficha) || (acertou && comTraco('Palma Trêmula')(ficha)));

const NATURAIS = /^(garras|mordida|chifr|cascos|cauda|constri|ap[êe]ndices|tent[áa]culo|punho|golpe desarmado)/i;
FONTES_DE_DANO_EXTRA.push(({ ficha, contas }, add) => {
  const centelha = comTraco('Centelha Astral')(ficha) && recursoDaEspecie(ficha, contas, 'Centelha Astral');
  if (centelha)
    add({
      ...{ id: 'centelha', n: 'Centelha Astral', e: String(contas.pb), tp: 'energia', gasta: centelha.id },
      ...{ w: W => !NATURAIS.test((W.arma || {}).nome || ''), q: '1×/turno, com arma simples ou marcial · gasta 1 uso' }
    });
  const sucesso = comTraco('Feito para o Sucesso')(ficha) && recursoDaEspecie(ficha, contas, 'Feito para o Sucesso');
  if (sucesso)
    add({ id: 'feitosucesso', n: 'Feito para o Sucesso', e: '', hitD: '1d4', gastaAtk: sucesso.id, q: 'soma 1d4 ao ataque que errou por pouco · gasta 1 uso' });
});
OPORTUNIDADES_DE_DANO.centelha = { t: 1 };
SITUACAO_ERRO.feitosucesso = 1; // "errou por pouco" oferece o 1d4 (ajudasNoErro, 10-nucleo/080)
/* Equilibrar o Caos: o 9 ou menos vale 10. Mesmo formato de ajudasNoErro: { d, q, mx } */
function caosNoErro(ficha, natural, falta) {
  const recurso = natural > 1 && natural < 10 && comTraco('Equilibrar o Caos')(ficha) && usosDoTraco(ficha, 'Equilibrar o Caos');
  if (!recurso || 10 - natural < falta) return [];
  return [
    {
      d: { id: 'caos', n: 'Equilibrar o Caos', hit: 10 - natural, gastaAtk: recurso.id },
      q: recurso.max - (+(ficha.res || {})[recurso.id] || 0),
      mx: 10 - natural
    }
  ];
}

/* ---- salvaguardas que falharam (salvaguardaOpcoes, 20-mesa/130). Nenhum destes usa a reação ---- */
function resgatesDosTracos(ficha, contas, teste) {
  const opcoes = [];
  const falta = teste.cd - teste.tot;
  const sucesso = falta <= 4 && comTraco('Feito para o Sucesso')(ficha) && usosDoTraco(ficha, 'Feito para o Sucesso', contas);
  if (sucesso) opcoes.push({ n: 'Feito para o Sucesso', d: 'soma 1d4 · gasta 1 uso', soma: '1d4', res: sucesso.id });
  const [caos] = caosNoErro(ficha, teste.n, falta);
  if (caos) opcoes.push({ n: 'Equilibrar o Caos', d: `o ${teste.n} vale 10 · gasta 1 uso`, soma: String(caos.mx), res: caos.d.gastaAtk });
  if ((teste.cond || []).includes('inconsciente') && !(+ficha.letargia > 0) && comTraco('Resiliência à Letargia')(ficha))
    opcoes.push({
      ...{ n: 'Resiliência à Letargia', d: 'passa na salvaguarda · volta depois de 1d4 descansos longos', passa: 1 },
      paga(dados) {
        dados.letargia = rolaExpressao('1d4').total;
      }
    });
  return opcoes;
}

/* ---- Gêmeos Khenra: com o gêmeo à vista (dmgX.gemeo), o 1 rola de novo; sem ele, imune a amedrontado ---- */
const comGemeo = ficha => comTraco('Gêmeos Khenra')(ficha) && !!(ficha.dmgX || {}).gemeo;
const semGemeo = ficha => !!ficha && !ehCpr(ficha) && comTraco('Gêmeos Khenra')(ficha) && !(ficha.dmgX || {}).gemeo;
/* Vigor Amani: gastar a Inspiração devolve um dado de vida (muda a ficha recebida) */
function vigorAmani(ficha) {
  if (!comTraco('Vigor Amani')(ficha)) return;
  const gasto = (ficha.classes || []).findIndex((_, i) => +(ficha.hd || {})[i] > 0);
  if (gasto >= 0) ficha.hd = { ...ficha.hd, [gasto]: ficha.hd[gasto] - 1 };
}

const tracoComUso = (id, n, traco, dica) => ({ id, n, dica, quando: comTraco(traco), recurso: traco });
const tracoLivre = (id, n, traco, dica) => ({ id, n, dica, quando: comTraco(traco) });
ACOES_DOS_LIVROS.push(
  tracoComUso('passoestelar', 'Teletransportar', 'Passo Estelar', 'Ação bônus: até 9 m, para um lugar que você veja'),
  tracoComUso('saltocoelho', 'Saltar', 'Salto do Coelho', 'Ação bônus: 1,5 m por ponto de proficiência, sem provocar ataques de oportunidade'),
  tracoComUso('camufla', 'Usar', 'Camuflagem Svirfneblin', 'Vantagem no próximo teste de Furtividade'),
  tracoComUso('vigorosa', 'Usar', 'Presença Vigorosa', 'Vantagem no próximo teste de Intimidação ou Persuasão'),
  tracoComUso('sopmetalico', 'Soprar', 'Sopro Metálico', 'Quem você marcar no cone de 4,5 m: CON ou incapacitado; ou FOR ou empurrado 6 m e caído'),
  tracoComUso('rugidoleao', 'Rugir', 'Rugido Assustador', 'Ação bônus: inimigos a até 3 m fazem SAB ou ficam amedrontados até o fim do seu próximo turno'),
  tracoComUso('azerita', 'Usar', 'Surto de Azerita', 'No lugar de um ataque: marque quem está no cone de 4,5 m; aliados recuperam PV, os outros fazem DES'),
  tracoComUso(
    'toquetumulo',
    'Ferir e curar',
    'Toque do Túmulo',
    'Depois de causar dano no alvo marcado: d4s iguais à proficiência de necrótico, e você recupera o mesmo tanto'
  ),
  {
    ...tracoLivre(
      'magiainterior',
      'Magia Interior',
      'Magia Interior',
      'Escolhe o dom: ardor, mobilidade ou vigor. Trocar fora do descanso longo é ação bônus e gasta 1 uso'
    ),
    rotulo: ficha => 'Magia Interior: ' + ({ ardor: 'ardor', mobilidade: 'mobilidade', vigor: 'vigor' }[ficha.magiaInterior] || 'escolher')
  },
  tracoLivre('adaptaanimal', 'Adaptação Animal', 'Adaptação Animal (1º)', 'Escolha do 1º nível: planar, escalar ou nadar'),
  {
    ...tracoLivre('adaptaanimal5', 'Adaptação do 5º nível', 'Adaptação Animal (5º)', 'Outra do 1º nível, ou apêndices, carapaça, cuspe ácido'),
    quando: ficha => comTraco('Adaptação Animal (5º)')(ficha) && nivelDaFicha(ficha) >= 5
  },
  {
    id: 'cuspeacido',
    n: 'Cuspe ácido',
    dica: 'Ação: o alvo marcado, a até 9 m, faz DES ou sofre 2d10 de ácido (3d10 no 11º, 4d10 no 17º)',
    rotulo: ficha => 'Cuspe ácido (' + cuspesQueRestam(ficha, calcula(ficha)) + ')',
    quando: ficha => adaptouSe(ficha, 'cuspe')
  },
  {
    ...tracoLivre('gemeokhenra', 'Gêmeo', 'Gêmeos Khenra', 'Com o gêmeo à vista, o 1 no d20 rola de novo; sem ele, você é imune a medo'),
    rotulo: ficha => 'Gêmeo à vista: ' + ((ficha.dmgX || {}).gemeo ? 'sim' : 'não')
  },
  tracoLivre('chifresempurra', 'Chifres: empurrar', 'Chifres Marteladores', 'Ação bônus, depois de acertar corpo a corpo: FOR ou é empurrado 3 m'),
  tracoLivre('chifremartela', 'Chifres: empurrar', 'Chifres Martelantes', 'Ação bônus, depois de acertar corpo a corpo: empurra alguém a 1,5 m, até 3 m'),
  tracoLivre('investchifre', 'Investida Chifruda', 'Investida Chifruda', 'Ação bônus, depois da Disparada e de andar 6 m: ataque com os chifres'),
  tracoLivre('corridaperf', 'Corrida Perfurante', 'Corrida Perfurante', 'Ação bônus, depois da Disparada e de andar 6 m: ataque com os chifres'),
  tracoLivre('investemontanha', 'Investida da Montanha', 'Investida da Montanha', 'Ação: marque quem você atropela; FOR ou proficiência + FOR de dano e cai'),
  tracoLivre(
    'pisaoguerra',
    'Pisão de Guerra',
    'Pisão de Guerra',
    'No lugar de um ataque: os marcados a até 1,5 m fazem CON ou ficam atordoados até o fim do turno'
  ),
  tracoLivre('boteferal', 'Bote Feral: empurrar', 'Bote Feral', '1×/turno, depois de acertar desarmado: FOR ou é empurrado 1,5 m ou cai'),
  tracoLivre('casco', 'Defesa do Casco', 'Defesa do Casco', 'Ação: +4 na CA, vantagem em FOR e CON; caído, parado e sem reações'),
  tracoLivre('saidocasco', 'Sair do casco', 'Defesa do Casco', 'Ação bônus: volta ao normal'),
  tracoLivre(
    'arcanaabissal',
    'Sortear magias',
    'Arcana Abissal',
    'Depois de cada descanso longo: 1d6 para o truque, a magia de 1º (3º nível) e a de 2º (5º nível)'
  )
);
const cuspesQueRestam = (ficha, contas) => Math.max(1, contas.m.con) - (+(ficha.res || {}).cuspeacido || 0);

/* exported fontesDosTracos, armasDosTracos, ignoraLongoAlcance, alcanceDosTracos, saiSemRevide, resgatesDosTracos, comGemeo, semGemeo, vigorAmani */
