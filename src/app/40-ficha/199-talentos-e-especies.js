/* ---------- Talentos e traços de espécie do D&D (bloco 5 da frente automacao-dnd) ----------
   Cada função diz onde é chamada. Os recursos de espécie vêm de REGRAS_DND.recursos (catalogos/regras.js) com o nome do traço
   e " (espécie)" no fim, a partir de TRACOS[...].rs (catalogos/tracos.js). */

/* o recurso de espécie com esse nome (sem o " (espécie)"), ou null */
function recursoDaEspecie(ficha, contas, nome) {
  return recursosDaFicha(ficha, contas || calcula(ficha)).find(r => r.n === nome + ' (espécie)') || null;
}
const restaUso = (ficha, recurso) => !!recurso && recurso.max - (+(ficha.res || {})[recurso.id] || 0) > 0;

/* o traço está nos traços da espécie da ficha e não foi removido por quem joga */
function tracoDaEspecieVale(ficha, nome) {
  const tracos = ficha && !ehCpr(ficha) && tracosDe(ficha);
  if (!tracos || !(tracos.tr || []).some(traco => traco[0] === nome)) return false;
  return !edicaoDaCaracteristica(ficha, 'e:' + ficha.especie + ':' + nome).off;
}

/* ================= Sorte do Halfling: um 1 natural no d20 rola de novo (e vale o novo) =================
   As salvaguardas pedidas na mesa já fazem isso (mod/mesa/903). Aqui: testes e ataques rolados pela ficha (rolaDados20, 10-nucleo/092)
   e os testes contra a morte (morteRola, 20-mesa/080, e act.rmorte, mod/ficha/900). */
const temSorteDoHalfling = ficha => tracoDaEspecieVale(ficha, 'Sortudo');

/* um d20 da ficha, já com a sorte; `notas` (lista) recebe o texto quando a sorte entra */
function d20DaFicha(ficha, notas) {
  const primeiro = sorteiaFace(20);
  if (primeiro !== 1 || !temSorteDoHalfling(ficha)) return primeiro;
  const novo = sorteiaFace(20);
  if (notas) notas.push('Sortudo (halfling): o 1 virou ' + novo);
  return novo;
}

/* para rolaDados20: quem rola (atacante, token do teste ou a ficha aberta) e a função que rola o d20 com a sorte */
function sorteDoHalfling(extra, src) {
  const token = src || (extra.presDe && MAPA.toks && MAPA.toks.get(extra.presDe));
  const ficha = token ? infoDoToken(token).f : extra.ataque ? null : fichaAberta();
  if (!ficha || !temSorteDoHalfling(ficha)) return null;
  const notas = [];
  return { rola: () => d20DaFicha(ficha, notas), texto: () => notas.join(' · ') };
}

/* Revelação Celestial (aasimar de 2024, 3º) e as transformações dos aasimares de 2014 (Volo): ação bônus por 1 minuto.
   Liga o dano extra (proficiência em 2024, nível em 2014; 1×/turno) e faz o efeito da forma:
   asas (voo), mortalha (CAR ou amedrontado para quem está a até 3 m) ou brilho (dano em quem está perto: botão Brilho Interior, 40-ficha/208). */
const FORMAS_CELESTIAIS = {
  asas: { n: 'Asas Celestiais', tipo: 'radiante', txt: 'voo igual ao deslocamento' },
  brilho: {
    n: 'Brilho Interior',
    tipo: 'radiante',
    txt: 'no fim de cada turno seu, quem estiver a até 3 m sofre dano radiante igual à proficiência (botão em Combate)'
  },
  mortalha: { n: 'Mortalha Necrótica', tipo: 'necrótico', txt: 'quem estiver a até 3 m faz CAR ou fica amedrontado até o fim do seu próximo turno' }
};

/* ================= danos extras (FONTES_DE_DANO_EXTRA, 10-nucleo/081) e o efeito deles no acerto ================= */
function danosDaEspecie({ ficha, contas, v14 }, add) {
  if (ficha.revelacao && (ficha.dmgX || {}).revelacao) {
    const forma = FORMAS_CELESTIAIS[ficha.revelacao] || FORMAS_CELESTIAIS.asas;
    const valor = v14 ? contas.lvl : contas.pb;
    add({ id: 'revelacao', n: 'Revelação Celestial', e: String(valor), tp: forma.tipo, q: '1×/turno, enquanto a transformação durar · ' + forma.tipo });
  }
  const furia = recursoDaEspecie(ficha, contas, 'Fúria dos Pequenos');
  if (furia)
    add({
      id: 'furiapeq',
      n: 'Fúria dos Pequenos',
      e: String(v14 ? contas.lvl : contas.pb),
      gasta: furia.id,
      q: '1×/turno, contra criatura maior que você · gasta 1 uso'
    });
  const gigante = recursoDaEspecie(ficha, contas, 'Ancestral Gigante');
  if (!gigante) return;
  const poderes = {
    fogo: { id: 'gigfogo', n: 'Ancestral Gigante (Fogo)', e: '1d10', tp: 'fogo', q: 'ao acertar · fogo · gasta 1 uso' },
    gelo: { id: 'giggelo', n: 'Ancestral Gigante (Gelo)', e: '1d6', tp: 'frio', q: 'ao acertar · frio e −3 m de deslocamento · gasta 1 uso' },
    colina: { id: 'gigcolina', n: 'Ancestral Gigante (Colina)', e: '', q: 'ao acertar · derruba criatura Grande ou menor · gasta 1 uso' }
  };
  const poder = poderes[ficha.espEsc];
  if (poder) add({ ...poder, gasta: gigante.id });
}
FONTES_DE_DANO_EXTRA.push(danosDaEspecie);
Object.assign(OPORTUNIDADES_DE_DANO, { revelacao: { t: 1 }, furiapeq: { t: 1 }, gigfogo: {}, giggelo: {}, gigcolina: {} });

/* efeito além do dano, quando a oportunidade é usada (situacaoAplica, mod/nucleo/080) */
function efeitoDaEspecieNoAcerto(extra, src, pendente) {
  if (!src || !pendente.alvos || !pendente.alvos.length) return;
  const alvos = pendente.alvos.slice();
  if (extra.id === 'giggelo') pedeCondicoes(alvos, [], 'Ancestral Gigante (Gelo)', { src: src.id, vp: -3, n: 1, q: 'ini', anc: 'src' });
  if (extra.id === 'gigcolina') {
    const ate_grande = alvos.filter(id => (+(MAPA.toks.get(id) || {}).tam || 1) <= 2);
    pedeCondicoes(ate_grande, ['caido'], 'Ancestral Gigante (Colina)', { src: src.id });
  }
}

/* ================= reações ao sofrer dano (reacaoFicha, 20-mesa/080) =================
   Resistência da Pedra (golias de 2014) e Ancestral Gigante da Pedra (2024): reduz 1d12 + CON.
   Ancestral Gigante da Tempestade (2024): quem causou o dano, a até 18 m, sofre 1d8 trovejante. */
function reacoesDaEspecie(ficha, contas, ataque) {
  const opcoes = [];
  const reduzComPedra = (nome, recurso) => ({
    n: nome,
    d: 'reduz o dano em 1d12 + CON · gasta 1 uso',
    res: recurso.id,
    fx: dano => {
      const rolagem = rolaExpressao('1d12' + comSinal(contas.m.con));
      return { v: Math.max(0, dano - rolagem.total), tx: 'reduziu ' + rolagem.total + ' · ' + rolagem.det };
    }
  });
  const pedra = recursoDaEspecie(ficha, contas, 'Resistência da Pedra');
  if (restaUso(ficha, pedra)) opcoes.push(reduzComPedra('Resistência da Pedra', pedra));
  const gigante = recursoDaEspecie(ficha, contas, 'Ancestral Gigante');
  if (!restaUso(ficha, gigante)) return opcoes;
  if (ficha.espEsc === 'pedra') opcoes.push(reduzComPedra('Ancestral Gigante (Pedra)', gigante));
  const fonte = ataque && ataque.s && MAPA.toks.get(ataque.s);
  const eu = tokenDaFichaAberta();
  if (ficha.espEsc === 'tempestade' && fonte && eu && metrosEntre(eu, fonte) <= 18.01)
    opcoes.push({
      n: 'Ancestral Gigante (Tempestade)',
      d: '1d8 trovejante em ' + nomeVisto(fonte) + ' · sofre o dano · gasta 1 uso',
      res: gigante.id,
      fx: dano => dano,
      apos: () => aplicaDanoDe(eu.id, fonte.id, rolaExpressao('1d8').total, 'trovejante', 'Ancestral Gigante (Tempestade)')
    });
  return opcoes;
}

/* ================= botões ================= */

/* botões nos recursos de espécie (botoesDaSubclasseNoRecurso, 40-ficha/198) */
function botoesDaEspecieNoRecurso(ficha, recurso, desligado) {
  const nome = String(recurso.n || '').replace(/ \(espécie\)$/, '');
  if (nome === recurso.n) return '';
  const botao = (acao, texto, titulo, extra) =>
    `<button class="btn sm" data-a="${acao}"${extra || ''}${desligado} title="${esc(titulo)}">${esc(texto)}</button>`;
  if (nome === 'Arma de Sopro')
    return (
      botao('soprousa', 'Soprar', 'Salvaguarda nos alvos marcados, dano do ancestral') +
      (temTalento(ficha, ['x_medo_dragao', 'md_rugido']) ? botao('rugidodragao', 'Rugir', 'Gasta o sopro: SAB ou amedrontado por 1 minuto') : '')
    );
  if (nome === 'Voo Dracônico') return botao('voodrac', 'Voar', 'Ação bônus: voo igual ao deslocamento por 10 minutos');
  if (nome === 'Voo da Gema') return botao('voodrac', 'Voar', 'Ação bônus: voo igual ao deslocamento por 1 minuto, pairando', ' data-v="Voo da Gema"');
  if (nome === 'Explosão de Adrenalina') return botao('adrenalina', 'Usar', 'Ação bônus: Disparada e PV temporários');
  if (nome === 'Passo Feérico') return botao('passoesp', 'Teleportar', 'Ação bônus: teletransporte de até 9 m', ' data-v="Passo Feérico"');
  if (nome === 'Ancestral Gigante' && ficha.espEsc === 'nuvem')
    return botao('passoesp', 'Teleportar', 'Ação bônus: teletransporte de até 9 m', ' data-v="Ancestral Gigante"');
  if (nome === 'Forma Grande') return botao('formagrande', 'Crescer', 'Ação bônus: Grande por 10 minutos');
  if (nome === 'Mãos Curativas') return botao('maoscurativas', 'Curar', 'Ação: cura quem você tocar (o aliado marcado ou você)');
  if (['Revelação Celestial', 'Alma Radiante', 'Consumo Radiante', 'Mortalha Necrótica'].includes(nome))
    return botao('revelacao', 'Transformar', 'Ação bônus por 1 minuto: forma celestial e dano extra');
  return '';
}

/* botões na linha do talento (talentosHTML, 40-ficha/060) */
const BOTOES_DE_TALENTO = {
  duravel: ['duravelcura', '🎲 Dado de vida', 'Ação bônus: gasta um dado de vida e recupera o resultado'],
  telecinetico: ['telempurra', 'Empurrão', 'Ação bônus: FOR ou é movido 1,5 m'],
  envenenador: ['envdose', 'Dose de veneno', 'Depois de acertar com a arma envenenada: CON ou 2d8 de veneno e envenenado'],
  lider14: ['lider14', 'Discurso', 'PV temporários (nível + CAR) para até 6 criaturas a até 9 m'],
  curandeiro14: ['curand14', 'Kit de curandeiro', 'Ação: cura 1d6 + 4 + dados de vida de quem você tocar'],
  e_noite: ['espnoite', 'Sumir', 'Ação bônus: invisível e resistente na penumbra ou no escuro'],
  e_dimensao: ['viagemdim', 'Teleportar', 'Depois de Atacar ou conjurar: teletransporte de até 9 m']
};
function botaoDoTalentoHTML(ficha, talento, indice) {
  const botao = !soLeitura && BOTOES_DE_TALENTO[talento.k];
  if (!botao) return '';
  return `<button class="btn sm" data-a="${botao[0]}" data-v="${indice}" title="${esc(botao[2])}">${esc(botao[1])}</button> `;
}

/* exported sorteDoHalfling, d20DaFicha, reacoesDaEspecie, efeitoDaEspecieNoAcerto, botoesDaEspecieNoRecurso, botaoDoTalentoHTML */
