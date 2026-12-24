/* ================= MAGIAS DE 1º A 9º CÍRCULO: o que faltava na mesa =================
   Levantamento de 24/12/2026 (docs/frentes/automacao-dnd-levantamento.md, seção 3). O que cabe numa tabela foi direto para ela:
   efeitos em EFEITO_MAGIA (20-mesa/060, bloco "magias que faltavam"), "Usar de novo" em MAGIA_DE_NOVO (40-ficha/166).
   Aqui fica o que precisa de conta própria:
   - resolveMagiaQueFaltava(conj): chamada por conjuraMagia (mod/ficha/161) depois de pagar e preparar a magia; devolve true
     quando a magia já foi resolvida aqui (Transferência de Vida, Palavra de Poder: Curar) e o resto do fluxo não deve rodar.
   - ataqueMagicoBarrado(conj): Globo de Invulnerabilidade e Campo Antimagia também barram ataques mágicos (antes só salvaguardas).
   - danoNaFalhaRepetida(token, efeito): dano de quem falha na salvaguarda repetida (Assassino Fantasmagórico, Imolação, Esquecimento).
   - palavraDePoderQueFaltava(...): Palavra de Poder: Dor, lida junto das outras palavras de poder (mod/mesa/060). */

/* dano de quem falha na salvaguarda repetida no fim do turno: { e: dados por nível base, b: nível base, up: dados por nível acima, tp } */
const DANO_NA_FALHA_REPETIDA = {
  'assassino fantasmagórico': { e: 4, b: 4, d: 10, tp: 'psíquico' },
  imolação: { e: 4, b: 5, d: 6, tp: 'fogo', fixo: 1 },
  esquecimento: { e: 5, b: 9, d: 10, tp: 'psíquico', v14: { e: 4 } }
};

/* a expressão do dano repetido conforme o espaço usado (o Assassino sobe 1d10 por círculo; a Imolação não sobe) */
function danoRepetidoDaMagia(nome, circulo, em2014) {
  const regra = DANO_NA_FALHA_REPETIDA[String(nome || '').toLowerCase()];
  if (!regra) return null;
  const base = em2014 && regra.v14 ? { ...regra, ...regra.v14 } : regra;
  const acima = base.fixo ? 0 : Math.max(0, (+circulo || base.b) - base.b);
  return { e: base.e + acima + 'd' + base.d, tp: base.tp };
}

function resolveMagiaQueFaltava(conj) {
  const nome = String((conj.d && conj.d.n) || conj.magia.nome || '')
    .toLowerCase()
    .trim();
  const dano = danoRepetidoDaMagia(nome, conj.lv, conj.ficha.sis === '2014');
  if (dano && conj.efM && conj.efM.rep) conj.efM.rep.dn = dano;
  if (/^transfer[êe]ncia de vida$|^life transference$/.test(nome)) return transferenciaDeVida(conj);
  if (/^palavra de poder: curar$|^power word heal$/.test(nome)) return palavraDePoderCurar(conj);
  if (/^curar$|^heal$/.test(nome)) curarTiraCondicoes(conj);
  if (/^regenerar$|^regenerate$/.test(nome)) regenerarPorTurno(conj);
  if (/^faca de gelo$|^ice knife$/.test(nome)) facaDeGeloExplode(conj);
  return false;
}

/* alvo de uma magia de toque ou de um alvo só: o único marcado ou, sem marca, quem conjurou */
function alvoUnicoDaMagia(conj) {
  const marcados = SESSAO ? [...MAPA.alvos].filter(id => MAPA.toks.has(id)) : [];
  if (marcados.length === 1) return MAPA.toks.get(marcados[0]);
  return conj.token || null;
}

/* Transferência de Vida (3º): você sofre o dano necrótico (que nada reduz) e o alvo recupera o dobro */
function transferenciaDeVida(conj) {
  const rolagem = rolaExpressao(conj.dm || '4d8');
  const cura = rolagem.total * 2;
  const alvo = alvoUnicoDaMagia(conj);
  const eu = conj.token;
  const det = rolagem.det + ' · você sofre ' + rolagem.total + ' necrótico; o alvo recupera ' + cura + ' PV';
  mostraRolagem({ label: conj.lab, total: cura, det: det + (conj.aviso || '') });
  if (!SESSAO || !eu) return true;
  aplicaDanoDe(eu.id, eu.id, rolagem.total, '', conj.magia.nome, false, true); // sem tipo: resistência não reduz
  if (alvo && alvo.id !== eu.id) aplicaDanoDe(eu.id, alvo.id, cura, '', conj.magia.nome, true, true);
  else avisaNaMesa('✨ ' + esc(conj.magia.nome) + ': marque (🎯) quem recebe a cura.');
  return true;
}

/* condições que cada cura tira (2014 e 2024) */
const CONDICOES_DA_CURA = {
  curar: { 2014: ['cego', 'surdo'], 2024: ['cego', 'surdo', 'envenenado'] },
  palavra: { 2014: ['enfeiticado', 'amedrontado', 'paralisado', 'atordoado'], 2024: ['enfeiticado', 'amedrontado', 'paralisado', 'envenenado', 'atordoado'] }
};
function tiraCondicoesDaCura(alvo, qual, conj) {
  if (!SESSAO || !alvo) return;
  const lista = CONDICOES_DA_CURA[qual][conj.ficha.sis === '2014' ? 2014 : 2024];
  condicoesDe(alvo)
    .filter(c => lista.includes(c))
    .forEach(c => restauraCondicao(alvo.id, c, conj.magia.nome));
}

/* Curar (6º): além dos 70 PV (rolados pela cura de sempre), tira Cego e Surdo (2024: também Envenenado) */
function curarTiraCondicoes(conj) {
  setTimeout(() => tiraCondicoesDaCura(alvoUnicoDaMagia(conj), 'curar', conj), 300);
}

/* Palavra de Poder: Curar (9º): o alvo recupera todos os PV e perde várias condições */
function palavraDePoderCurar(conj) {
  const alvo = alvoUnicoDaMagia(conj);
  const pv = alvo ? infoDoToken(alvo).pv : null;
  const cura = pv ? Math.max(0, pv[1] - pv[0]) : 0;
  mostraRolagem({ label: conj.lab, total: cura || '✦', det: 'Recupera todos os PV e perde condições; se estiver caído, pode se levantar com a reação.' });
  if (!SESSAO || !alvo) return true;
  if (cura) aplicaDanoDe(conj.token ? conj.token.id : null, alvo.id, cura, '', conj.magia.nome, true, true);
  tiraCondicoesDaCura(alvo, 'palavra', conj);
  return true;
}

/* Regenerar (7º): além da cura de agora, 1 PV no começo de cada turno do alvo por 1 hora */
function regenerarPorTurno(conj) {
  const alvo = alvoUnicoDaMagia(conj);
  if (!SESSAO || !alvo) return;
  const molde = { src: conj.token ? conj.token.id : null, per: { q: 'ini', e: '1', cura: 1 }, n: 600, q: 'ini', anc: 'alvo' };
  pedeCondicoes([alvo.id], [], conj.magia.nome, molde);
}

/* Faca de Gelo (1º): acertando ou errando, o gelo explode; quem estiver a até 1,5 m do alvo (e ele) faz DES contra 2d6 de frio */
function facaDeGeloExplode(conj) {
  if (!SESSAO) return;
  const alvo = [...MAPA.alvos].map(id => MAPA.toks.get(id)).find(Boolean);
  if (!alvo) return;
  const perto = [...MAPA.toks.values()].filter(t => t.id === alvo.id || metrosEntre(t, alvo) <= 1.5).map(t => t.id);
  const dados = 2 + Math.max(0, (+conj.lv || 1) - 1);
  pedeSalvaguarda({
    mg: 1,
    at: 'des',
    cd: conj.st.dc,
    nome: conj.magia.nome + ' (explosão)',
    alvos: perto,
    dano: { expr: dados + 'd6', tipo: 'frio', metade: true, mg: 1 }
  });
}

/* Globo de Invulnerabilidade e Campo Antimagia também valem contra ataques mágicos: tira os protegidos dos alvos marcados.
   Devolve true quando não sobra ninguém para atacar (o ataque nem é rolado). Chamada por ataqueDaMagia (mod/ficha/161). */
function ataqueMagicoBarrado(conj) {
  if (!SESSAO || !MAPA.alvos || !MAPA.alvos.size) return false;
  const circulo = +conj.lv || 0;
  const marcados = [...MAPA.alvos].filter(id => MAPA.toks.has(id));
  const barrados = marcados.map(id => [id, barreiraContraMagia(MAPA.toks.get(id), circulo, conj.token)]).filter(([, b]) => b);
  if (!barrados.length) return false;
  const nomes = barrados.map(([id, b]) => esc(nomeVisto(MAPA.toks.get(id))) + ' (' + b + ')').join(', ');
  avisaNaMesa('🛡 ' + nomes + ': o ataque mágico não os atinge.');
  const sobram = marcados.filter(id => !barrados.some(([b]) => b === id));
  if (!sobram.length) {
    mostraRolagem({ label: conj.lab, total: '🛡', det: 'A magia não atinge: ' + nomes + '.' });
    return true;
  }
  marcaAlvos(sobram);
  return false;
}

/* quem falha na salvaguarda repetida sofre o dano de novo (efeito.rep.dn, posto por resolveMagiaQueFaltava). Roda no aparelho
   do mestre (efeitoSalvaguardaResolve, mod/mesa/070). */
function danoNaFalhaRepetida(token, efeito) {
  const dano = efeito && efeito.rep && efeito.rep.dn;
  if (!dano || !token) return;
  const rolagem = rolaExpressao(dano.e);
  avisaNaMesa('💥 ' + esc(efeito.n) + ': ' + esc(nomeVisto(token)) + ' sofre ' + rolagem.total + ' de ' + esc(dano.tp) + '.');
  aplicaDanoDe(efeito.src, token.id, rolagem.total, dano.tp, efeito.n, false, true);
}

/* Palavra de Poder: Dor (7º): alvo com 100 PV ou menos (e que não seja imune a Enfeitiçado) sofre a dor; senão, nada.
   Devolve o mesmo formato de resolvePericiaPassiva ({ c, M } ou null), ou undefined quando a palavra não é desta lista. */
function palavraDePoderQueFaltava(chave, token, de, molde, hp) {
  if (chave !== 'dor') return undefined;
  const nome = esc(infoDoToken(token).nome);
  if (hp > 100) {
    avisaNaMesa('🎭 ' + de + ': ' + nome + ' tem mais de 100 PV. Sem efeito.');
    return null;
  }
  if (imuneCondicao(token, 'enfeiticado')) {
    avisaNaMesa('🛡 ' + de + ': ' + nome + ' é imune a Enfeitiçado. Sem efeito.');
    return null;
  }
  return { c: [], M: molde };
}

/* exported resolveMagiaQueFaltava, ataqueMagicoBarrado, danoNaFalhaRepetida, palavraDePoderQueFaltava */
