/* ---------- dano e cura que chegam na minha ficha ---------- */

/* grava a ficha e atualiza a cópia dela na mesa, a tela da ficha e o mapa */
function fichaMudouNaMesa(ficha) {
  salvaFicha(ficha);
  const membro = membrosDaMesa.find(x => x.user_id === usuarioLogado.id);
  if (membro) membro.ficha = clone(ficha);
  const aberta = (view === 'ficha' || FICHA_RAPIDA.ab) && fichaAberta();
  if (aberta && aberta.id === ficha.id) desenhaFicha();
  desenhaMapaTokens();
}
/* o número que sobe do token, na minha tela e na dos outros */
function numeroParaTodos(token, txt, cor) {
  numeroFlutuante(token.id, txt, cor);
  mandaParaMesa('fx', { tok: token.id, txt, cor });
}

/* Forma Selvagem de 2014: a fera tem PV próprios. Devolve o dano que passa para o druida (null = a forma aguentou tudo) */
function danoNaFormaSelvagem(token, dano, de) {
  const ficha = minhaFicha();
  const fera = ficha && ficha.sis === '2014' && ficha.forma && window.BESTAS && window.BESTAS[ficha.forma.i];
  if (!fera || !(dano > 0)) return dano;
  const [nome, , , , pvMaximo] = fera;
  const pvDaForma = +ficha.forma.pv || 0;
  if (dano < pvDaForma) {
    ficha.forma.pv = pvDaForma - dano;
    fichaMudouNaMesa(ficha);
    numeroParaTodos(token, '−' + dano, '#ef4444');
    mostraRolagem({
      label: 'Dano na forma de ' + nome + (de ? ' · de ' + de : ''),
      total: '−' + dano,
      det: esc(nome + ': ' + ficha.forma.pv + '/' + pvMaximo + ' PV')
    });
    return null;
  }
  const resto = dano - pvDaForma;
  ficha.forma = null;
  salvaFicha(ficha);
  formaNoToken(ficha, null);
  avisaNaMesa('A forma de ' + nome + ' caiu a 0 PV: você volta ao normal' + (resto > 0 ? ' e o resto do dano (' + resto + ') passa para você.' : '.'));
  if (resto > 0) return resto;
  desenhaMapaTokens();
  return null;
}

function recebePvTemporario(token, v, de) {
  const ficha = minhaFicha();
  if (!ficha) return;
  ficha.pv = ficha.pv || { atual: calcula(ficha).pv, temp: 0 };
  if (!ganhaPvTemporario(ficha, v, de).ok) return;
  fichaMudouNaMesa(ficha);
  numeroFlutuante(token.id, '+' + v + ' temp.', '#60a5fa');
}

/* o que sobra do dano depois de reduções, resistências e Proteção Arcana: { v, notas } */
function danoQuePassa(token, ficha, contas, v, tipo) {
  const doHeroi = reducaoDosLivros(ficha, tipo); // Vigor do Herói (40-ficha/208)
  const doPrestigio = reducaoDoPrestigio(ficha, tipo); // Endurecido, Reorganização Estrutural (40-ficha/217)
  const cambaleou = cambaleia(ficha, contas); // Cambalear e Balançar (40-ficha/211)
  const daMaestria = reducaoDaMaestria(ficha, contas, tipo); // Maestria de Defesa, SW5e (mod/ficha/223)
  const reducao = Math.min(v, daMaestria + reducaoDeDano(ficha, contas) + redPesada(ficha, contas, tipo) + doHeroi + doPrestigio + cambaleou);
  const defesas = defesasDoToken(MAPA.toks.get(token.id) || token);
  const resultado = protecaoArcanaAbsorve(ficha, contas, danoDepoisDasDefesas(defesas, tipo, Math.max(0, v - reducao)));
  const notas = resultado.txt ? [esc(resultado.txt)] : [];
  if (reducao)
    notas.push(
      esc(
        reducaoDeDano(ficha, contas)
          ? redNome(ficha)
          : doHeroi
            ? 'Vigor do Herói'
            : doPrestigio
              ? 'Corpo resistente'
              : cambaleou
                ? 'Cambalear e Balançar'
                : daMaestria
                  ? 'Maestria de Defesa'
                  : 'Armadura pesada'
      ) +
        ' −' +
        reducao
    );
  return { v: resultado.v, notas };
}

function curaNosPv(token, ficha, contas, v) {
  const antes = +ficha.pv.atual || 0;
  ganhaPv(ficha, contas.pv, v); // o que sobra alivia o poço do Cruzado (40-ficha/251)
  if (ficha.pv.atual > 0) ficha.morte = { s: 0, f: 0 };
  const condicoes = (token.dados || {}).cond || [];
  if (antes === 1 && condicoes.includes('inconsciente') && podeMexerNoToken(token))
    salvaDadosDoToken(token, { cond: condicoes.filter(k => k !== 'inconsciente') });
}

/* dano massivo mata na hora; dano em quem já está a 0 PV conta falha contra a morte (crítico conta duas) */
function falhasContraAMorte(ficha, dano, pvAntes, pvMaximo, critico, notas) {
  const { morte } = ficha;
  const limite = falhasQueMatam(ficha); // cinco para o Furioso Imortal (40-ficha/230)
  if (dano - pvAntes >= pvMaximo) {
    morte.f = limite;
    notas.push('💀 dano massivo: morte instantânea');
  } else if (pvAntes === 0 && morte.f < limite) {
    if (morte.s >= 3) morte.s = 0;
    morte.f = Math.min(limite, morte.f + (critico ? 2 : 1));
    notas.push('💀 ' + (critico ? 'duas falhas' : 'uma falha') + ' contra a morte (' + morte.f + '/' + limite + ')');
  }
}

/* tira o dano dos PV temporários e depois dos PV; notas recebe o que aconteceu, para mostrar */
function danoNosPv(token, ficha, contas, v, critico, ataque, notas) {
  const dosTemporarios = Math.min(+ficha.pv.temp || 0, v);
  const sofrido = v - dosTemporarios;
  const dano = sofrido - guardaNoPoco(ficha, sofrido, notas); // Cruzado (mod/ficha/251)
  const antes = +ficha.pv.atual || 0;
  const morte = (ficha.morte = ficha.morte || { s: 0, f: 0 });
  const cairia = antes > 0 && dano >= antes;
  const salvouDaQueda = cairia && efeitoSalva0(token); // Proteção contra a Morte e afins: fica com 1 PV
  const queda = !salvouDaQueda && cairia && dano - antes < contas.pv ? quedaSegura(ficha, contas) || forcaDoTumulo(ficha, contas, dano, critico) : null; // 40-ficha/202
  if (salvouDaQueda) efeitoSalvou(token, salvouDaQueda);
  if (queda) notas.push(esc(queda.tx));
  if (dano > 0 && !salvouDaQueda) falhasContraAMorte(ficha, dano, antes, contas.pv, critico, notas);
  ficha.pv.temp = (+ficha.pv.temp || 0) - dosTemporarios;
  ficha.pv.atual = Math.max(salvouDaQueda ? 1 : queda ? queda.hp : 0, antes - dano);
  if (ficha.pv.atual === 0 && antes > 0 && ataque && ataque.nl && morte.f < falhasQueMatam(ficha)) {
    if (ficha.sis === '2014') morte.s = 3;
    else {
      ficha.pv.atual = 1;
      salvaDadosDoToken(MAPA.toks.get(token.id) || token, { cond: [...new Set([...((token.dados || {}).cond || []), 'inconsciente'])] });
    }
    if (ficha.conc) ficha.conc = '';
    notas.push('desacordado, dano não letal');
  }
  if (ficha.pv.atual === 0 && ficha.conc) ficha.conc = '';
  respostaAoFerimento(token, ataque, sofrido);
  guardaReacaoAdiada(ficha, contas, v); // 40-ficha/211
  devolveDanoDoJuramento(token, ataque, sofrido, ficha, contas); // Conquista e Redenção (40-ficha/213)
  devolveSofrimentoMutuo(token, ataque, sofrido); // Maldição de Sangue (40-ficha/209)
}

/* CD para manter a concentração depois do dano; 0 = não precisa testar */
function cdDaConcentracao(ficha, dano) {
  if (!(dano > 0) || !ficha.conc || temTalento(ficha, ['de_ferro']) || concentracaoFoca(ficha) || cacadorImplacavel(ficha)) return 0;
  return Math.min(ficha.sis === '2014' ? 999 : 30, Math.max(10, Math.floor(dano / 2)));
}

/* dano (ou cura) v do tipo dado na minha ficha. critico: veio de um crítico · ataque: dados de quem atacou (nl: não letal) */
function danoNaFicha(token, dano, tipo, de, cura, critico, ataque) {
  const doCyberpunk = minhaFicha();
  if (doCyberpunk && ehCpr(doCyberpunk)) {
    if (!cura && ataque && ataque.cp) return cpDanoAtaqueFicha(token, doCyberpunk, dano, de, ataque.cp);
    return cpDanoNaFicha(token, doCyberpunk, dano, de, cura);
  }
  if (!cura) dano = danoNaFormaSelvagem(token, dano, de);
  if (dano === null) return;
  if (cura && tipo === 'temp') return recebePvTemporario(token, dano, de);
  if (!cura && reacaoSegura(token, dano, tipo, de, critico, ataque)) return;
  const ficha = minhaFicha();
  if (ficha && cura && (ficha.morte || {}).f >= 3 && curaMorto(token, de)) return;
  if (!ficha) {
    avisaNaMesa('Recebeu ' + dano + ' de ' + (cura ? 'cura' : 'dano') + ', mas escolha seu personagem na sessão para aplicar.');
    return;
  }
  const contas = calcula(ficha);
  const { v: valor, notas } = cura ? { v: dano, notas: [] } : danoQuePassa(token, ficha, contas, dano, tipo);
  ficha.pv = ficha.pv || { atual: contas.pv, temp: 0 };
  const fotoDeAntes = fichaFoto(ficha);
  const pvDeAntes = +ficha.pv.atual || 0;
  if (cura)
    curaNosPv(token, ficha, contas, valor + curaAMais(ficha, contas, de)); // 40-ficha/249
  else danoNosPv(token, ficha, contas, valor, critico, ataque, notas);
  if (!cura) drenaVida(token, de, valor); // mod/ficha/219
  if (!cura) guardiaoSofre(token, valor, tipo); // mod/ficha/240
  if (!cura) devolveOPensamento(token, ficha, { ataque, de, dano: valor, tipo }); // mod/ficha/243
  if (!cura) apagaImagemDeslocada(token, valor); // mod/mesa/238
  registraNoResumo({
    tok: token.id,
    v: cura ? (+ficha.pv.atual || 0) - pvDeAntes : valor,
    cura: !!cura,
    s: COMBATE.fonte,
    ko: !cura && pvDeAntes > 0 && !(+ficha.pv.atual > 0),
    oid: COMBATE.ref || null
  });
  if (COMBATE.ref) guardaDesenhosDoMestre(COMBATE.ref, fotoDeAntes, fichaFoto(ficha));
  else if (SESSAO.souMestre) anotaDanoNoPersonagem({ own: { a: fotoDeAntes, d: fichaFoto(ficha) }, nm: ficha.nome || 'Você', v: valor, cura: !!cura });
  fichaMudouNaMesa(ficha);
  const texto = (cura ? '+' : '−') + valor;
  numeroParaTodos(token, texto, cura ? '#22c55e' : '#ef4444');
  const cd = cura ? 0 : cdDaConcentracao(ficha, valor);
  const pv = `${esc(ficha.nome || '')}: ${ficha.pv.atual}/${contas.pv} PV${ficha.pv.temp ? ' (+' + ficha.pv.temp + ' temp.)' : ''}`;
  mostraRolagem({
    label: (cura ? 'Cura recebida' : 'Dano recebido') + (de ? ' · de ' + de : ''),
    total: texto,
    det: [pv, ...notas, ...(cd ? ['concentrando em ' + esc(ficha.conc)] : [])].join(' · '),
    after: cd ? pedeTesteDeConcentracao(cd, ficha.conc, de) : null // mod/mesa/240
  });
}
