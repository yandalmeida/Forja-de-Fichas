/* ---------- reações que protegem alguém (ou a si mesmo) do dano ----------
   Cada regra: nome da característica, quando vale e o que oferece. "s" é a situação:
   { token, alvo, f (ficha), contas, eu (o alvo sou eu), distancia, dano (it), q (dados do ataque), ca, atacante, nome, texto, nivel, oferece, recurso } */
const NOVA_ROLAGEM = 'o atacante rola de novo e vale o menor';

const reduzDano = expressao => v => {
  const rolagem = rolaExpressao(expressao);
  return { v: Math.max(0, v - rolagem.total), tx: 'reduziu ' + rolagem.total + ' · ' + rolagem.det };
};
/* Ancestrais Vingativos (Guardião Ancestral 14º): o atacante sofre em energia o que o Escudo Espiritual reduziu */
const comAncestraisVingativos = (s, reduz) => v => {
  const resultado = reduz(v);
  const vinga = s.atacante && v > resultado.v && daBase('barbaro', 'guardiao', 14, 14)(s.f);
  if (vinga) aplicaDanoDe(s.token.id, s.atacante.id, v - resultado.v, 'energia', 'Ancestrais Vingativos');
  return resultado;
};
/* a parte do dano que ficaria se o acerto não fosse crítico */
const danoSemCritico = (q, v) => (q && q.vt > 0 && q.vn != null ? Math.min(v, Math.floor((v * q.vn) / q.vt)) : v);
/* só o golpe crítico traz as duas contas: vt = total rolado, vn = o que seria sem o crítico */
const foiCritico = s => !!s.q && s.q.vt > 0 && s.q.vn != null;
function tiraOCritico(s, comoPaga) {
  const semCritico = v => ({ v: danoSemCritico(s.q, v), tx: 'o crítico virou acerto normal', cr0: 1 });
  s.oferece(9, 'o crítico vira acerto normal: ' + danoSemCritico(s.q, s.dano.v) + ' de dano', semCritico, comoPaga);
}
/* o atacante rola de novo. Com vantagem, a desvantagem anula e vale o primeiro dado */
function atacanteRolaDeNovo({ q, ca }, pior = true) {
  return v => {
    const novo = pior && q.m === 1 ? +q.a || sorteiaFace(20) : pior ? Math.min(q.n, sorteiaFace(20)) : sorteiaFace(20);
    const total = q.t - q.n + novo;
    const texto = 'novo dado ' + novo + ' (total ' + total + '): ';
    if (novo === 1 || (novo !== 20 && total < ca)) return { v: 0, tx: texto + 'o ataque errou' };
    const deixouDeSerCritico = q.n === 20 && novo < 20;
    if (!deixouDeSerCritico) return { v, tx: texto + 'ainda acerta' };
    return { v: danoSemCritico(q, v), tx: texto + 'ainda acerta; não é mais crítico', cr0: 1 };
  };
}
/* dá para fazer o atacante rolar com desvantagem? */
const cabeDesvantagem = s => !!s.q && s.ca != null && s.q.m !== -1;

function palavrasCortantes(situacao) {
  const { q: ataque, ca, nome } = situacao;
  const inspiracao = situacao.recurso(/^Inspiração de Bardo/i);
  const dado = inspiracao && String(inspiracao.r.roll || '').match(/1d(\d+)/);
  if (!dado || !(inspiracao.sobra > 0) || situacao.oferecidas.has(nome)) return;
  situacao.oferecidas.add(nome);
  const faces = +dado[1];
  const gasto = ' · gasta 1 Inspiração (' + inspiracao.sobra + ')';
  if (ataque && ca != null && ataque.n !== 20 && ataque.t - faces < ca)
    situacao.opcoes.push({
      n: nome + ' no ataque',
      ac: 1,
      d: '−1d' + faces + ' no total ' + ataque.t + ' contra CA ' + ca + gasto,
      res: inspiracao.id,
      fx: v => {
        const tirou = sorteiaFace(faces);
        const total = ataque.t - tirou;
        const errou = total < ca;
        return { v: errou ? 0 : v, tx: '−' + tirou + ' (total ' + total + '): ' + (errou ? 'o ataque errou' : 'ainda acerta') };
      }
    });
  situacao.opcoes.push({ n: nome + ' no dano', d: '−1d' + faces + ' no dano' + gasto, res: inspiracao.id, fx: reduzDano('1d' + faces) });
}

function claraoProtetor(s) {
  // Clarão Protetor Aprimorado (clérigo da Luz de 2024, 6º): quem era o alvo ganha 2d6 + SAB PV temporários
  const { f, contas, alvo } = s;
  const aprimorado = f.sis !== '2014' && nivelNaClasse(f, 'clerigo') >= 6 && subclasseDe(f, 'clerigo') === 'luz';
  const rola = atacanteRolaDeNovo(s);
  const comPvTemporarios = v => {
    const resultado = rola(v);
    const temporarios = sorteiaFace(6) + sorteiaFace(6) + contas.m.sab;
    if (temporarios > 0) danoAplica(alvo.id, temporarios, 'temp', 'Clarão Protetor Aprimorado', true, true);
    return { ...resultado, tx: resultado.tx + ' · ' + infoDoToken(alvo).nome + ' ganha ' + temporarios + ' PV temporários' };
  };
  s.oferece(9, NOVA_ROLAGEM + (aprimorado ? ' · o alvo ganha 2d6 + SAB PV temporários' : ''), aprimorado ? comPvTemporarios : rola, {
    gasta: /^Clarão Protetor/i
  });
}

function protecaoProjetada(s) {
  const protecao = s.recurso(/^Proteção Arcana/i);
  if (!protecao || !(protecao.sobra > 0)) return;
  s.oferecidas.add(s.nome);
  const absorve = Math.min(protecao.sobra, s.dano.v);
  s.opcoes.push({
    n: s.nome,
    d: 'a Proteção Arcana absorve ' + absorve + ' (tem ' + protecao.sobra + ')',
    res: protecao.id,
    rq: absorve,
    fx: v => ({ v: v - absorve, tx: 'absorveu ' + absorve })
  });
}

const REGRAS_DE_AJUDA = [
  {
    nome: /(^|[:·] ?)Interceptação$/i,
    vale: s => !s.eu && s.q && (usaEscudo(s.f) || (s.f.armas || []).some(w => w.ativa !== false)),
    ajuda(s) {
      const expressao = '1d10' + comSinal(s.contas.pb);
      s.oferece(1.5, 'reduz ' + expressao, reduzDano(expressao), { nome: 'Interceptação' });
    }
  },
  {
    nome: /(^|[:·] ?)Proteção$/i,
    vale: s => !s.eu && /escudo/i.test(s.texto) && cabeDesvantagem(s) && usaEscudo(s.f),
    ajuda: s => s.oferece(1.5, NOVA_ROLAGEM, atacanteRolaDeNovo(s), { nome: 'Proteção', mais: { prot: s.f.sis !== '2014' } })
  },
  {
    nome: /^Escudo Espiritual$/i,
    vale: s => !s.eu && (s.f.dmgX || {}).furia,
    ajuda(s) {
      // o de Warcraft usa o bônus de dano da Fúria (40-ficha/211)
      const doWarcraft = subclasseDe(s.f, 'barbaro') === 'ww24_guardiaoesp';
      const dados = (doWarcraft ? dadosDaFuria(s.f) : s.nivel >= 14 ? 4 : s.nivel >= 10 ? 3 : 2) + 'd6';
      s.oferece(9, 'reduz ' + dados, comAncestraisVingativos(s, reduzDano(dados)));
    }
  },
  {
    nome: /^Palavras (Cortantes|de Interrupção)$/i,
    vale: s => s.atacante && opostos(s.atacante, s.token) && metrosEntre(s.token, s.atacante) <= 18.01,
    ajuda: palavrasCortantes
  },
  {
    nome: /^Espiral Protetora$/i,
    vale: () => true,
    ajuda(s) {
      const dados = (s.nivel >= 10 ? 2 : 1) + 'd8';
      s.oferece(18, 'reduz ' + dados + ' · o tentáculo precisa estar a 3 m', reduzDano(dados));
    }
  },
  {
    nome: /^Maestria de Formação$/, // SW5e: tira a proficiência da jogada contra um aliado colado
    vale: s => !s.eu && s.q && s.ca != null && s.q.n !== 20 && s.q.t - s.contas.pb < s.ca,
    ajuda: s => s.oferece(1.5, '−' + s.contas.pb + ' no ataque: ele erra', () => ({ v: 0, tx: 'o ataque errou' }), { mais: { ac: 1 } })
  },
  {
    // guerreiro Cavaleiro Implacável (Novos Arquétipos, 15º): só para a montaria que ele monta
    nome: /^Cavaleiro Protetor$/i,
    vale: s => !s.eu && montariaDe(s.token) === s.alvo,
    ajuda: s => s.oferece(3, 'metade do dano na montaria: ' + Math.floor(s.dano.v / 2), v => ({ v: Math.floor(v / 2), tx: 'a montaria sofre metade' }))
  },
  { nome: /^Clarão Protetor$/i, vale: cabeDesvantagem, ajuda: claraoProtetor },
  {
    // clérigo do Ar (Novos Arquétipos): só contra ataque à distância com arma
    nome: /^Sopro Defletor$/i,
    vale: s => cabeDesvantagem(s) && s.q.c === false && !/;[^!]*s/.test(String((s.dano || {}).tipo || '')),
    ajuda: s => s.oferece(9, NOVA_ROLAGEM, atacanteRolaDeNovo(s), { gasta: /^Sopro Defletor/i })
  },
  {
    nome: /^Labareda Protetora$/i,
    vale: s => cabeDesvantagem(s) && (s.eu || s.nivel >= 6),
    ajuda: s => s.oferece(9, NOVA_ROLAGEM, atacanteRolaDeNovo(s), { gasta: /^Labareda Protetora/i })
  },
  {
    nome: /^(Proteção Entrópica|Evasiva Sombria)$/i,
    vale: s => s.eu && cabeDesvantagem(s),
    ajuda: s => s.oferece(0, NOVA_ROLAGEM, atacanteRolaDeNovo(s), { gasta: new RegExp('^' + s.nome, 'i') })
  },
  {
    nome: /^Sentinela na Porta da Morte$/i,
    vale: foiCritico,
    ajuda: s => tiraOCritico(s, { gasta: /^Sentinela na Porta/i })
  },
  {
    // item da Tasha, preso na armadura ou no escudo (poder.reage: 'critico')
    nome: /^Emblema Guardião$/,
    vale: s => foiCritico(s) && !!itemQueReage(s.f, 'critico'),
    ajuda: s => tiraOCritico(s, { recurso: itemQueReage(s.f, 'critico').recurso })
  },
  {
    nome: /^Escudo Rúnico$/i,
    vale: s => !s.eu && s.q && s.ca != null,
    ajuda: s => s.oferece(18, 'o atacante rola de novo e vale o novo', atacanteRolaDeNovo(s, false), { gasta: /^Escudo Rúnico/i })
  },
  {
    nome: /^Manobra de Proteção$/i,
    vale: s => s.q && s.ca != null && s.q.n !== 20,
    ajuda(s) {
      const comDado = v => {
        const dado = sorteiaFace(8);
        const errou = s.q.t < s.ca + dado;
        return { v: errou ? 0 : Math.floor(v / 2), tx: 'CA +' + dado + (errou ? ': o ataque errou' : ': ainda acerta, com resistência') };
      };
      s.oferece(1.5, '+1d8 na CA; se ainda acertar, metade do dano', comDado, { gasta: /^Manobra de Proteção/i });
    }
  },
  { nome: /^Proteção Projetada$/i, vale: s => !s.eu && s.distancia <= 9.01 && !s.oferecidas.has(s.nome), ajuda: protecaoProjetada },
  {
    nome: /^(Lealdade Divina|Aura do Guardião)$/i,
    vale: s => !s.eu,
    ajuda(s) {
      const alcance = /Aura/i.test(s.nome) ? (s.nivel >= 18 ? 9 : 3) : 1.5;
      s.oferece(alcance, 'você sofre os ' + s.dano.v + ' no lugar', () => ({ v: 0, tx: 'recebeu o dano no lugar' }), { mais: { toma: 1 } });
    }
  },
  {
    // Marca Maior da Proteção
    nome: /^Proteção Aprimorada$/,
    vale: cabeDesvantagem,
    ajuda: s => s.oferece(9, NOVA_ROLAGEM, atacanteRolaDeNovo(s), { gasta: /^Proteção Aprimorada/ })
  },
  {
    // Marca da Sentinela (talento de 2024 e espécie de 2014): os dois trocam de lugar e o ataque acerta quem protege
    nome: /^Guardião Vigilante$/,
    vale: s => !s.eu && !!s.q,
    ajuda: s =>
      s.oferece(
        1.5,
        'troca de lugar e o ataque acerta você' + (temMarcaMaior(s.f, 'sentinela') ? ' · e você ataca na mesma reação' : ''),
        () => ({ v: 0, tx: 'trocou de lugar e recebeu o golpe' }),
        {
          gasta: /^Guardião Vigilante/,
          // ac: vale já no acerto, antes do dano, para o golpe inteiro mudar de alvo (veneno e outros efeitos também)
          mais: { toma: 1, troca: 1, ac: 1 }
        }
      )
  },
  {
    // Protetor Tribal (Novos Arquétipos, 3º), em fúria e com escudo: a mesma troca, só contra ataque corpo a corpo
    nome: /^Fúria Protetora$/,
    vale: s => !s.eu && !!s.q && s.q.c !== false && !!(s.f.dmgX || {}).furia && usaEscudo(s.f),
    ajuda: s =>
      s.oferece(1.5, 'troca de lugar e o ataque acerta você', () => ({ v: 0, tx: 'trocou de lugar e recebeu o golpe' }), {
        mais: { toma: 1, troca: 1, ac: 1 }
      })
  }
];

const temGuardiaoVigilante = ficha => temTalento(ficha, ['mk_sentinela']) || ficha.especie === 'marca_sentinela';
/* características da ficha e os estilos de luta que vieram de talento */
function caracteristicasQueAjudam(f, nivel) {
  const lista = opcoesDeFeitico(f);
  const poeTalento = (chave, nome, texto) => {
    const jaTem = lista.some(x => new RegExp('(^|[:·] ?)' + nome + '$', 'i').test(x.n));
    if (temTalento(f, [chave]) && !jaTem) lista.push({ n: nome, t: texto, l: nivel });
  };
  poeTalento('intercepta', 'Interceptação', '');
  poeTalento('protecao', 'Proteção', 'escudo');
  if (temGuardiaoVigilante(f) && !lista.some(x => x.n === 'Guardião Vigilante')) lista.push({ n: 'Guardião Vigilante', t: '', l: nivel });
  if (temMarcaMaior(f, 'protecao')) lista.push({ n: 'Proteção Aprimorada', t: '', l: nivel });
  if (itemQueReage(f, 'critico')) lista.push({ n: 'Emblema Guardião', t: '', l: nivel });
  ajudasQueFaltavam(f).forEach(nome => lista.push({ n: nome, t: '', l: nivel })); // talentos, espécies e itens (40-ficha/232)
  if (ehSw(f) && swVezesEscolhida(f, 'formation_mastery')) lista.push({ n: 'Maestria de Formação', t: '', l: nivel });
  return lista;
}

/* o que "token" pode fazer por "alvo" com a reação, para o dano { v, q, cr } */
function opcoesDeAjuda(token, alvo, dano) {
  const { f: ficha, c: contas } = token.membro ? fichaDoMembro(token.membro) : {};
  if (!ficha || !contas || !(dano.v > 0)) return [];
  const recursos = recursosDaFicha(ficha, contas);
  const eu = token.id === alvo.id;
  const { q } = dano;
  const situacao = {
    token,
    alvo,
    f: ficha,
    contas,
    eu,
    dano,
    q,
    distancia: eu ? 0 : metrosEntre(token, alvo),
    ca: q && q.ca != null ? +q.ca : null,
    atacante: q && q.s && MAPA.toks.get(q.s),
    opcoes: [],
    oferecidas: new Set(),
    recurso(nome) {
      const r = recursos.find(z => nome.test(z.n) && +z.max > 0);
      return r ? { id: r.id, r, sobra: r.max - (+(ficha.res || {})[r.id] || 0) } : null;
    },
    /* alcance em metros · gasta: nome do recurso usado, ou recurso: o id dele (item) · mais: marcas para quem aplica a reação */
    oferece(alcance, texto, efeito, { nome = situacao.nome, gasta, recurso: idDoRecurso, mais } = {}) {
      if (situacao.distancia > alcance + 0.01 || situacao.oferecidas.has(nome)) return;
      situacao.oferecidas.add(nome);
      const recurso = gasta ? situacao.recurso(gasta) : idDoRecurso ? { id: idDoRecurso, sobra: itemQueReage(ficha, 'critico').restam } : null;
      if (recurso && recurso.sobra < 1) return;
      situacao.opcoes.push({
        n: nome,
        d: texto + (recurso ? ' · gasta 1 uso (' + recurso.sobra + ')' : ''),
        fx: efeito,
        res: recurso && recurso.id,
        ...(/o atacante rola de novo/.test(texto) ? { ac: 1 } : {}),
        ...(mais || {})
      });
    }
  };
  caracteristicasQueAjudam(ficha, contas.lvl).forEach(x => {
    Object.assign(situacao, { nome: String(x.n || ''), texto: x.t, nivel: +x.l || 1 });
    const regra = REGRAS_DE_AJUDA.find(r => r.nome.test(situacao.nome) && r.vale(situacao));
    if (regra) regra.ajuda(situacao);
  });
  return situacao.opcoes.filter(o => modoDaReacao(ficha, o.n) !== 'n');
}
