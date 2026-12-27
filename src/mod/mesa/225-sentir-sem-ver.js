/* ================= SENTIR SEM VER =================
   Três graus de percepção, do melhor para o pior:
   1. enxergar o invisível: percepção às cegas e visão verdadeira no alcance (visaoEspecie), Ver o Invisível (vinv no token, `vo` num efeito).
      O token aparece inteiro e o ataque não tem desvantagem (veInvisivel, mod/mesa/060);
   2. saber onde está: Sentido Divino, Detectar o Bem e o Mal, sentido sísmico, Sentidos Selvagens... A criatura continua invisível,
      o ataque continua com desvantagem, e só quem sente vê uma marca no lugar (desenhaPresencas);
   3. nada: a criatura não aparece.
   Efeito no token de quem sente: sn { m, q (SENTE_QUEM), cob (cobertura total bloqueia), tipo (diz o que é), chao (só quem está no chão) }.
   Efeito no alvo: loc { m, so }: quem pôs sabe onde ele está (até m metros, se tiver) e a invisibilidade dele não vale contra essa pessoa,
   a menos que seja so (só o lugar). Ex.: Ponta Mental. */

const tipoDaCriatura = token => String((infoDoToken(token).mon || {}).tipoM || 'Humanoide');
const SENTE_QUEM = {
  todos: () => true,
  divino: token => /^(celestial|corruptor|morto-vivo|enxame de mortos-vivos)/i.test(tipoDaCriatura(token)),
  mortos: token => /morto-vivo|mortos-vivos/i.test(tipoDaCriatura(token)),
  bemEMal: token => /^(aberra|celestial|corruptor|elemental|fada|fe[ée]rico|morto-vivo|enxame de mortos-vivos)/i.test(tipoDaCriatura(token)),
  vivos: token => !/^(constructo|droide|morto-vivo|enxame de mortos-vivos)/i.test(tipoDaCriatura(token)),
  /* Detectar Pensamentos: INT acima de 3 e algum idioma */
  pensantes(token) {
    const { mon } = infoDoToken(token);
    return !mon || (+(mon.at || {}).int > 3 && /[a-z]/i.test(String(mon.idi || '').replace(/^—$/, '')));
  },
  invisiveis: token => condicoesDe(token).includes('invisivel') && !estaEscondido(token),
  escondidos: token => condicoesDe(token).includes('invisivel')
};
const estaEscondido = token => efeitosDoToken(token).some(efeito => efeito.n === 'Escondido');

/* ---- o que a ficha sente o tempo todo, lido do texto das habilidades ----
   Só vale a frase que começa pelo sentido: "Em fúria, percepção às cegas..." e "Ação: ..." dependem de ligar, e ficam de fora. */
const SENTIDO_NO_TEXTO =
  /^\s*(?:você (?:ganha|tem) |visão no escuro de [\d,]+ m e )?(percepção às cegas|visão verdadeira|sentido sísmico)(?: de| até)? ([\d,]+) m/i;
const PRECISA_LIGAR = /ação|minuto|\bhora|fúria|\bki\b|ponto|forma/i;
const SABE_ONDE_ESTA = /sabe onde está qualquer criatura (escondida ou )?invisível a até ([\d,]+) m/i;
const NAO_VER_NAO_ATRAPALHA = /não ver o alvo não dá desvantagem|não sofre desvantagem por não ver o alvo/i;
/* visão no escuro e afins, também no começo da frase: "Visão no escuro de 18 m (ou +18 m)" soma 18 a quem já tem */
const VISAO_NO_ESCURO_NO_TEXTO = /^\s*(?:você (?:ganha|tem) )?visão no escuro(?: superior)?(?: de| até)? ([\d,]+) m(?:,? \(?ou \+([\d,]+) m)?/i;
const VISAO_DO_DIABO_NO_TEXTO = /^\s*visão do diabo(?: de| até)? ([\d,]+) m/i;
const VER_O_INVISIVEL_NO_TEXTO = /^\s*(?:você )?(?:vê|ver) (?:o |criaturas e objetos )?invisíve(?:l|is)(?: de| até| a)? ([\d,]+) m/i;
const emNumero = texto => +String(texto).replace(',', '.') || 0;
/* o que a frase diz de enxergar no escuro e o invisível; guarda o maior alcance de cada um */
function anotaVisaoDaFrase(sentidos, frase) {
  const escuro = VISAO_NO_ESCURO_NO_TEXTO.exec(frase);
  if (escuro) {
    sentidos.escuro = Math.max(sentidos.escuro, emNumero(escuro[1]));
    if (escuro[2]) sentidos.escuroMais = Math.max(sentidos.escuroMais, emNumero(escuro[2]));
  }
  const diabo = VISAO_DO_DIABO_NO_TEXTO.exec(frase);
  if (diabo) sentidos.diabo = Math.max(sentidos.diabo, emNumero(diabo[1]));
  const invisivel = VER_O_INVISIVEL_NO_TEXTO.exec(frase);
  if (invisivel) sentidos.vinv = Math.max(sentidos.vinv, emNumero(invisivel[1]));
}
function sentidosDosTextos(textos) {
  const sentidos = { ve: 0, chao: 0, sabe: 0, sabeEscondido: false, precisaVer: false, semPena: false, escuro: 0, escuroMais: 0, diabo: 0, vinv: 0 };
  textos.forEach(texto => {
    texto.split(/(?<!\d)[.;]|[.;](?!\d)/).forEach(frase => {
      const [comeco, ...resto] = frase.split(':');
      const candidatas = resto.length && !PRECISA_LIGAR.test(comeco) ? [comeco, ...resto] : [comeco];
      candidatas.forEach(parte => anotaVisaoDaFrase(sentidos, parte));
      const [, nome, metros] = candidatas.map(parte => SENTIDO_NO_TEXTO.exec(parte)).find(Boolean) || [];
      if (!nome) return;
      const onde = /s[íi]smico/i.test(nome) ? 'chao' : 've';
      sentidos[onde] = Math.max(sentidos[onde], emNumero(metros));
    });
    const sabe = SABE_ONDE_ESTA.exec(texto);
    if (sabe && emNumero(sabe[2]) >= sentidos.sabe)
      Object.assign(sentidos, { sabe: emNumero(sabe[2]), sabeEscondido: !!sabe[1], precisaVer: /\bcego\b/i.test(texto) });
    if (NAO_VER_NAO_ATRAPALHA.test(texto)) sentidos.semPena = true;
  });
  return sentidos;
}
const SENTIDOS_GUARDADOS = new Map();
function sentidosDaFicha(ficha) {
  if (!ficha || ehCpr(ficha)) return sentidosDosTextos([]);
  const forma = transformacaoAtiva(ficha) || {};
  const usados = lista => (lista || []).map(item => [item.mk || item.k || item.n || item.nome, item.eq, item.sint, item.ativa, item.fx]);
  const itens = [usados(ficha.itens), usados(ficha.defesa), usados(ficha.armas), ficha.defArm, ficha.defEsc];
  const chave = JSON.stringify([
    ficha.sis,
    ficha.classes,
    ficha.especie,
    ficha.espEsc,
    ficha.esc,
    ficha.inv,
    ficha.tal,
    ficha.feats,
    forma.vcega,
    forma.dv,
    itens
  ]);
  const guardado = SENTIDOS_GUARDADOS.get(ficha.id);
  if (guardado && guardado.chave === chave) return guardado.sentidos;
  const tracos = tracosDe(ficha) || {};
  const contas = calcula(ficha);
  const sentidos = sentidosDosTextos([
    ...(contas.auto || []).map(String),
    ...(tracos.tr || []).filter(([, , nivel]) => !nivel || contas.lvl >= nivel).map(([, texto]) => String(texto || '')),
    ...opcoesDeFeitico(ficha).map(({ t }) => t)
  ]);
  const estilos = ['blindfighting_style', 'blindfighting_mastery'].filter(estilo => temEscolhaSw(ficha, estilo)); // SW5e
  const dosEstilos = estilos.reduce((metros, estilo) => metros + (estilo === 'blindfighting_style' ? 3 : 1.5 * contas.pb), 0);
  sentidos.ve = Math.max(sentidos.ve, +tracos.vcega || 0, +forma.vcega || 0) + dosEstilos;
  SENTIDOS_GUARDADOS.set(ficha.id, { chave, sentidos });
  return sentidos;
}
/* os do monstro vêm da linha Sentidos */
function sentidosDoToken(token) {
  const { f: ficha, mon } = infoDoToken(token);
  if (ficha) return sentidosDaFicha(ficha);
  return sentidosDosTextos(mon ? String(mon.sent || '').split(/,\s+/) : []);
}

/* ---- quem sente quem ---- */
const sentidoAlcanca = (quem, alvo, { m, q, chao, cob }) =>
  quem.id !== alvo.id &&
  planoDe(quem) === planoDe(alvo) &&
  metrosEntre(quem, alvo) <= +m + 0.01 &&
  (SENTE_QUEM[q] || SENTE_QUEM.todos)(alvo) &&
  !(chao && alturaDe(alvo) > 0) &&
  !(cob && cobertura(quem, alvo) === 9);
/* { n: nome do sentido, tipo: o que a criatura é, se o sentido diz } ou null */
function presencaSentida(quem, alvo) {
  if (quem.id === alvo.id || planoDe(quem) !== planoDe(alvo) || condicoesDe(quem).includes('inconsciente')) return null;
  const metros = metrosEntre(quem, alvo);
  const marcado = efeitosDoToken(alvo).find(efeito => efeito.loc && efeito.src === quem.id && !(metros > +efeito.loc.m));
  if (marcado) return { n: marcado.n, tipo: '' };
  const ativo = efeitosDoToken(quem).find(efeito => efeito.sn && sentidoAlcanca(quem, alvo, efeito.sn));
  if (ativo) return { n: ativo.n, ef: ativo.id, tipo: ativo.sn.tipo ? tipoDaCriatura(alvo).split(' (')[0] : '' };
  const { chao, sabe, sabeEscondido, precisaVer } = sentidosDoToken(quem);
  if (chao && metros <= chao + 0.01 && !alturaDe(quem) && !alturaDe(alvo)) return { n: 'Sentido sísmico', tipo: '' };
  const condicoes = condicoesDe(quem);
  const atento = !condicoes.includes('surdo') && !(precisaVer && condicoes.includes('cego'));
  if (sabe && atento && metros <= sabe + 0.01 && SENTE_QUEM[sabeEscondido ? 'escondidos' : 'invisiveis'](alvo)) return { n: 'Sentidos aguçados', tipo: '' };
  return null;
}
/* o que esta pessoa sente, por qualquer token dela, e não vê no mapa */
function presencaParaMim(token) {
  if (!SESSAO || SESSAO.souMestre || token.oculto || andarDe(token) !== (MAPA.and || '') || tokenAparece(token)) return null;
  for (const meu of MAPA.toks.values()) {
    const presenca = tokenEhMeu(meu) && presencaSentida(meu, token);
    if (presenca) return presenca;
  }
  return null;
}
/* não ver o alvo não atrapalha este ataque: Sentidos Selvagens (2014), ou o alvo marcado pela Ponta Mental */
const estaMarcadoPor = (quem, alvo) => efeitosDoToken(alvo).some(efeito => efeito.loc && !efeito.loc.so && efeito.src === quem.id);
const atacaSemVer = (atacante, alvo) => estaMarcadoPor(atacante, alvo) || sentidosDoToken(atacante).semPena;
/* percepção às cegas alcança o token mesmo no escuro, se não houver parede no meio (tokenAparece, mod/mesa/030) */
const percebidoAsCegas = token =>
  [...MAPA.toks.values()].some(
    meu => tokenEhMeu(meu) && andarDe(meu) === andarDe(token) && metrosEntre(meu, token) <= visaoEspecie(meu) && cobertura(meu, token) !== 9
  );

/* ---- a marca no mapa: sem nome, imagem nem vida. Tocar nela marca (ou desmarca) a criatura como alvo ---- */
function presencaHTML(presenca) {
  return `<span class="presA" aria-hidden="true"></span><span class="tkn">${esc(presenca.tipo || 'Presença')}</span>`;
}
function desenhaPresencas(box, celula) {
  const sentidas = new Set();
  MAPA.toks.forEach(token => {
    const presenca = presencaParaMim(token);
    if (!presenca) return;
    sentidas.add(token.id);
    let marca = [...box.querySelectorAll('.presenca')].find(el => el.dataset.presenca === token.id);
    if (!marca) {
      marca = document.createElement('button');
      marca.type = 'button';
      marca.className = 'presenca';
      marca.dataset.presenca = token.id;
      marca.addEventListener('pointerdown', evento => evento.stopPropagation());
      marca.addEventListener('click', () => marcaAlvos(MAPA.alvos.has(token.id) ? [...MAPA.alvos].filter(id => id !== token.id) : [...MAPA.alvos, token.id]));
      box.appendChild(marca);
    }
    const lado = celula * Math.max(1, +token.tam || 1);
    const texto = `${presenca.n}: ${presenca.tipo || 'algo'} está aqui, mas você não vê. Toque para marcar como alvo.`;
    marca.innerHTML = presencaHTML(presenca);
    marca.title = texto;
    marca.setAttribute('aria-label', texto);
    marca.setAttribute('aria-pressed', String(MAPA.alvos.has(token.id)));
    marca.style.cssText = `left:${token.x}px;top:${token.y}px;width:${lado}px;height:${lado}px;font-size:${Math.max(9, celula * 0.2)}px`;
  });
  box.querySelectorAll('.presenca').forEach(el => sentidas.has(el.dataset.presenca) || el.remove());
}
