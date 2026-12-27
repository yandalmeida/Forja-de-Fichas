/* ================= MONTARIAS: o que os botões do cartão fazem (o cartão e as contas: 40-ficha/194) =================
   - O corcel do paladino (Encontrar Montaria / Find Steed) tem ficha de criatura completa, a mesma das criaturas da Oficina.
     2024: Corcel Sobrenatural, que cresce com o círculo usado; 2014: cavalo de guerra com Inteligência 6.
   - Qualquer montaria pode ser personalizada no editor de criatura da Oficina (a cópia fica em ficha.estabulo[id].mon) e voltar ao original.
   - "+ Montaria" acrescenta qualquer criatura do bestiário ou da Oficina, ou uma criada do zero.
   - "🎒 Itens" põe itens do inventário na montaria (barda, sela, ferraduras, alforjes).
   Textos com palavras próprias. */
const TIPO_DA_CRIATURA_DO_CORCEL = { cel: 'Celestial', fey: 'Fada', dem: 'Corruptor' };
const NOMES_EN_DO_CORCEL = { cel: 'Celestial Steed', fey: 'Fey Steed', dem: 'Fiend Steed' };

/* a ficha de que a janela fala: a do botão (data-f, quando vem da Oficina) ou a aberta */
const fichaDoBotao = botao => (botao && botao.dataset && botao.dataset.f && fichas[botao.dataset.f]) || fichaAberta();
/* muda a ficha da montaria: a aberta redesenha a ficha; a que veio da Oficina salva e redesenha a Oficina (mudaTokenDaFicha) */
function mudaFichaDaMontaria(ficha, fn) {
  if (fichaAberta() === ficha) return mudaFicha(fn);
  mudaTokenDaFicha(ficha.id, fn);
}
/* bônus de ataque e CD das magias do paladino, para a Investida do corcel e o Olhar Funesto */
function contaDaMagiaDoCorcel(ficha) {
  try {
    const contas = calcula(ficha),
      magia = (ficha.magias || []).find(m => /^(encontrar montaria|find steed)$/i.test(String(m.nome || '').trim())) || { cls: 'paladino' };
    return contaDaMagia(ficha, contas, magia);
  } catch (e) {
    return { atk: 0, dc: 10 };
  }
}

/* a ficha do corcel. nivel: o círculo usado (2 ou mais); tipo: cel, fey ou dem (só em 2024) */
function corcelMonstro(ficha, nivel, tipo) {
  nivel = Math.max(2, +nivel || 2);
  const dono = ficha.nome || 'Paladino';
  if (ficha.sis === '2014') return corcelDe2014(ficha, dono);
  const tipoValido = TIPOS_DE_CORCEL[tipo] ? tipo : 'cel',
    [nomeDoTipo, dano, nomeDaAcao, , textoDaAcao] = TIPOS_DE_CORCEL[tipoValido],
    conta = contaDaMagiaDoCorcel(ficha),
    pv = 5 + 10 * nivel;
  return {
    ...monstroVazio(),
    id: 'corcel_' + (ficha.id || 'f'),
    nome: 'Corcel ' + nomeDoTipo + ' de ' + dono,
    en: NOMES_EN_DO_CORCEL[tipoValido],
    tam: 'Grande',
    tipoM: TIPO_DA_CRIATURA_DO_CORCEL[tipoValido],
    ali: 'Neutro',
    ca: 10 + nivel,
    caN: 'armadura natural',
    pv,
    pvD: '',
    desl: '18 m' + (nivel >= 4 ? ', Voo 18 m' : ''),
    at: { for: 18, des: 12, con: 14, int: 6, sab: 12, car: 8 },
    nd: '—',
    sent: '', // a ficha de criatura já mostra a Percepção passiva
    idi: 'Telepatia de 1,5 km com quem o chamou; entende os idiomas que essa pessoa conhece',
    tr: [
      { n: 'Vínculo Vital', t: 'Quando você recupera PV com uma magia de 1º círculo ou maior, o corcel recupera a mesma quantidade, se estiver a até 1,5 km.' },
      { n: 'Montaria Leal', t: 'Age na sua iniciativa, logo depois de você, e obedece aos seus comandos. Você pode montá-lo como uma montaria controlada.' }
    ],
    ac: [
      {
        n: 'Investida Sobrenatural',
        atk: conta.atk,
        a: 'mag',
        al: 'alcance 1,5 m',
        dano: '1d8+' + nivel,
        td: dano,
        t: 'Ataque corpo a corpo com o seu bônus de ataque de magia: 1d8 + ' + nivel + ' de dano ' + dano + '.'
      }
    ],
    bo: [{ n: nomeDaAcao + ' (1×/descanso longo)', t: textoDaAcao.replace('a sua CD de magia', 'CD ' + conta.dc) }],
    re: [],
    le: [],
    leN: 0,
    r: 'Encontrar Montaria de ' + dono + ' (' + nivel + 'º círculo)'
  };
}
function corcelDe2014(ficha, dono) {
  return {
    ...monstroVazio(),
    id: 'corcel_' + (ficha.id || 'f'),
    nome: 'Corcel de ' + dono,
    en: 'Warhorse (Find Steed)',
    tam: 'Grande',
    tipoM: 'Celestial, Fada ou Corruptor (você escolhe)',
    ali: 'Neutro',
    ca: 11,
    caN: '',
    pv: 19,
    pvD: '3d10+3',
    desl: '18 m',
    at: { for: 18, des: 12, con: 13, int: 6, sab: 12, car: 7 },
    nd: '1/2',
    sent: '', // a ficha de criatura já mostra a Percepção passiva
    idi: 'Telepatia de 1,5 km com quem o chamou',
    tr: [
      {
        n: 'Investida Atropeladora',
        t: 'Se andar ao menos 6 m em linha reta e acertar os cascos, o alvo faz FOR CD 14 ou cai; caído, leva outro coice como ação bônus.'
      },
      { n: 'Magia Compartilhada', t: 'Uma magia sua que tenha só você como alvo também pode afetar o corcel, se ele estiver a até 1,5 m.' }
    ],
    ac: [{ n: 'Cascos', atk: 6, a: 'cac', al: 'alcance 1,5 m', dano: '2d6+4', td: 'contundente', t: 'Ataque corpo a corpo: 2d6 + 4 de dano contundente.' }],
    bo: [],
    re: [],
    le: [],
    leN: 0,
    r: 'Encontrar Montaria de ' + dono
  };
}

/* ---------- a ficha completa de uma montaria ----------
   original: a ficha sem personalização (a do corcel, a da criatura da loja ou a da acrescentada).
   pronta: a que vale na mesa, com a personalização e o que ela leva (barda, ferraduras...). */
function fichaOriginalDaMontaria(ficha, id) {
  if (id === 'corcel') return corcelMonstro(ficha, Math.max(2, +ficha.corcelLv || 2), ficha.corcelTipo || 'cel');
  if (MONTARIAS_DA_LOJA[id]) return monstroDoSrd(MONTARIAS_DA_LOJA[id]);
  const doEstabulo = (ficha.estabulo || {})[id];
  return doEstabulo && doEstabulo.mon ? clone(doEstabulo.mon) : null;
}
function fichaDaMontariaPronta(ficha, id) {
  const montaria = montariasDaFicha(ficha).find(m => m.id === id);
  if (!montaria) return null;
  const personalizada = ((ficha.estabulo || {})[id] || {}).mon,
    base = personalizada ? clone(personalizada) : fichaOriginalDaMontaria(ficha, id);
  if (!base) return null;
  const monstro = { ...monstroVazio(), ...base, at: { ...monstroVazio().at, ...(base.at || {}) } },
    comItens = montariaComItens(ficha, { ...montaria, monstro });
  monstro.nome = nomeDaMontaria(ficha, montaria)
    .replace(/ · \d+º círculo$/, '')
    .replace(/^\S+ (?=Corcel)/, '');
  monstro.ca = comItens.ca;
  if (comItens.caDe) monstro.caN = comItens.caDe.toLowerCase();
  monstro.desl = comItens.desl;
  if (comItens.itens.length) monstro.tr = [...(monstro.tr || []), { n: 'Equipamento', t: 'Leva ' + comItens.itens.map(item => item.n).join(', ') + '.' }];
  monstro.id = 'mont_' + id + '_' + (ficha.id || 'f');
  return monstro;
}
async function fichaDaMontaria(ficha, id) {
  if (id !== 'corcel') await dadosCarrega(); // o bestiário chega depois do site
  return fichaDaMontariaPronta(ficha, id);
}

/* ---------- a janela da ficha: troca de tipo do corcel, personalizar, voltar ao original e tirar do estábulo ---------- */
function botoesDaMontariaHTML(ficha, id) {
  const doEstabulo = (ficha.estabulo || {})[id] || {},
    alvo = `data-m="${esc(id)}" data-f="${esc(ficha.id)}"`;
  return (
    `<div class="row" style="gap:6px;flex-wrap:wrap;margin:0 0 10px">` +
    `<button class="btn sm" data-a="montperso" ${alvo}>✎ Personalizar</button>` +
    `<button class="btn sm ghost" data-a="montitens" ${alvo}>🎒 Itens</button>` +
    (doEstabulo.mon && !doEstabulo.extra
      ? `<button class="btn sm ghost" data-a="montoriginal" ${alvo} title="Desfaz a personalização">↺ Voltar ao original</button>`
      : '') +
    (doEstabulo.extra ? `<button class="btn sm ghost" data-a="monttira" ${alvo} style="color:var(--acc)">Tirar das montarias</button>` : '') +
    `</div>`
  );
}
/* as imagens do token: a montaria e você montado nela, cada uma normal e com armadura (vale quando ela leva uma barda).
   As antigas do editor de token (tokImgCorcel, tokImgMont) continuam valendo até serem trocadas aqui. */
const VAGAS_DE_IMAGEM_DA_MONTARIA = [
  ['img', 'Montaria', 'no mapa e no cartão'],
  ['imgArm', 'Montaria com armadura', 'quando ela leva uma barda'],
  ['imgMont', 'Você montado', 'seu token, do tamanho dela'],
  ['imgMontArm', 'Você montado com armadura', 'montado e ela com barda']
];
function imagemAtualDaVaga(ficha, id, campo) {
  const doEstabulo = (ficha.estabulo || {})[id] || {};
  if (campo === 'img') return doEstabulo.img || (id === 'corcel' && ficha.tokImgCorcel) || '';
  if (campo === 'imgMont') return doEstabulo.imgMont || ficha.tokImgMont || '';
  return doEstabulo[campo] || '';
}
function imagensDaMontariaHTML(ficha, id) {
  const vaga = ([campo, rotulo, ajuda]) => {
    const imagem = imagemSegura(imagemAtualDaVaga(ficha, id, campo)),
      propria = !!((ficha.estabulo || {})[id] || {})[campo];
    return (
      `<div class="row" style="gap:10px;align-items:center;flex-wrap:nowrap">` +
      (imagem
        ? `<img src="${imagem}" alt="${esc(rotulo)}" style="width:56px;height:56px;flex:none;border-radius:50%;object-fit:cover">`
        : `<div class="mute" style="width:56px;height:56px;flex:none;border-radius:50%;border:1px dashed var(--line);display:grid;place-items:center">♞</div>`) +
      `<div style="min-width:0"><div style="font-size:14px;font-weight:600">${rotulo}</div>` +
      `<div class="mute" style="font-size:12px;margin-bottom:4px">${ajuda}</div><div class="row" style="gap:4px">` +
      `<label class="btn sm ghost" style="cursor:pointer">${imagem ? 'Trocar' : '+ Imagem'}` +
      `<input type="file" accept="image/*" hidden data-montimg="${esc(ficha.id)}|${esc(id)}|${campo}" aria-label="${esc(rotulo)}"></label>` +
      (imagem
        ? `<button class="btn sm ghost" data-a="montimgrm" data-m="${esc(id)}" data-f="${esc(ficha.id)}" data-k="${campo}"` +
          `${propria ? '' : ' title="Imagem antiga do editor de token"'}>Tirar</button>`
        : '') +
      `</div></div></div>`
    );
  };
  return (
    `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:0 0 14px">` +
    VAGAS_DE_IMAGEM_DA_MONTARIA.map(vaga).join('') +
    `</div>`
  );
}
document.addEventListener('change', evento => {
  const campo = evento.target.dataset && evento.target.dataset.montimg,
    arquivo = campo && evento.target.files && evento.target.files[0];
  if (!arquivo) return;
  const [idDaFicha, id, chave] = campo.split('|');
  evento.target.value = '';
  comprimeImagem(arquivo, 200, 0.85)
    .then(endereco => fichas[idDaFicha] && trocaImagemDaMontaria(fichas[idDaFicha], id, chave, endereco))
    .catch(() => mostraAviso('Não foi possível abrir essa imagem.'));
});
/* as imagens antigas (uma do corcel, uma "montado" para todas) passam para as montarias, para cada uma poder ter a sua */
function passaImagensAntigas(ficha) {
  const estabulo = (ficha.estabulo = ficha.estabulo || {});
  if (ficha.tokImgCorcel && temCorcel(ficha)) {
    estabulo.corcel = estabulo.corcel || {};
    if (!estabulo.corcel.img) estabulo.corcel.img = ficha.tokImgCorcel;
  }
  if (ficha.tokImgMont)
    montariasDaFicha(ficha).forEach(m => {
      estabulo[m.id] = estabulo[m.id] || {};
      if (!estabulo[m.id].imgMont) estabulo[m.id].imgMont = ficha.tokImgMont;
    });
  delete ficha.tokImgCorcel;
  delete ficha.tokImgMont;
}
function trocaImagemDaMontaria(ficha, id, chave, endereco) {
  if (!VAGAS_DE_IMAGEM_DA_MONTARIA.some(v => v[0] === chave)) return;
  mudaFichaDaMontaria(ficha, f => {
    passaImagensAntigas(f);
    const doEstabulo = (f.estabulo[id] = f.estabulo[id] || {});
    if (endereco) doEstabulo[chave] = endereco;
    else delete doEstabulo[chave];
  });
  montariaMandaPvAoToken(ficha, id); // mod/mesa/156: o token no mapa troca de imagem
  if (typeof desenhaMapaTokens === 'function' && typeof SESSAO !== 'undefined' && SESSAO) desenhaMapaTokens(); // a imagem montado
  if (document.querySelector('#modalroot [data-montimg]')) abreJanela(fichaDaMontariaHTML(ficha, id));
}
function corcelFichaHTML(ficha) {
  return fichaDaMontariaHTML(ficha, 'corcel');
}
function fichaDaMontariaHTML(ficha, id) {
  const monstro = fichaDaMontariaPronta(ficha, id);
  if (!monstro) return '<p class="mute">Montaria não encontrada.</p>';
  const personalizada = !!((ficha.estabulo || {})[id] || {}).mon,
    tipos =
      id !== 'corcel' || ficha.sis === '2014' || personalizada
        ? ''
        : `<div class="row" style="gap:6px;margin:0 0 10px" role="group" aria-label="Tipo do corcel">` +
          Object.entries(TIPOS_DE_CORCEL)
            .map(
              ([k, x]) =>
                `<button class="btn sm${ficha.corcelTipo === k ? ' pri' : ''}" data-a="corcelescolhe" data-v="${k}" data-f="${esc(ficha.id)}"` +
                ` aria-pressed="${ficha.corcelTipo === k}">${x[3]} ${x[0]}</button>`
            )
            .join('') +
          `</div>`;
  const aviso =
    id === 'corcel' && personalizada && ficha.sis !== '2014'
      ? `<p class="mute" style="font-size:13px;margin:0 0 10px">Personalizado: não cresce mais com o círculo da magia. "Voltar ao original" desfaz.</p>`
      : '';
  return `<h3>♞ ${esc(monstro.nome)}</h3>${tipos}${botoesDaMontariaHTML(ficha, id)}${aviso}${imagensDaMontariaHTML(ficha, id)}${fichaDoMonstroHTML(monstro)}`;
}
async function abreFichaDaMontaria(ficha, id) {
  if (id !== 'corcel') await dadosCarrega();
  abreJanela(fichaDaMontariaHTML(fichas[ficha.id] || ficha, id));
}

/* ---------- personalizar: o editor de criatura da Oficina, guardando a cópia na ficha ---------- */
async function personalizaMontaria(ficha, id, nova) {
  if (id !== 'corcel') await dadosCarrega();
  const doEstabulo = (ficha.estabulo || {})[id] || {},
    base = nova
      ? { ...monstroVazio(), nome: 'Minha montaria', tam: 'Grande', tipoM: 'Fera', pvD: '3d10+3', desl: '18 m' }
      : doEstabulo.mon || fichaOriginalDaMontaria(ficha, id);
  if (!base) return;
  const vazio = monstroVazio();
  criacaoAberta = {
    ...vazio,
    ...clone(base),
    at: { ...vazio.at, ...(base.at || {}) },
    nome: nova ? base.nome : doEstabulo.nome || base.nome,
    tipo: 'mon',
    id: 'mont_' + id,
    paraMontaria: { f: ficha.id, m: id, nova: !!nova }
  };
  desenhaEditorDeCriacao(); // mod/oficina/090: o mesmo editor das criaturas, que confere o que o combate precisa
}
/* chamada pelo Salvar do editor (mod/oficina/900) quando a criatura é de uma montaria */
function guardaMontariaPersonalizada(criacao) {
  const { paraMontaria, tipo, id: _id, updatedAt, deleted, ...monstro } = clone(criacao),
    ficha = fichas[paraMontaria.f];
  criacaoAberta = null;
  fechaJanela();
  if (!ficha) return mostraAviso('Não achei a ficha dessa montaria.');
  mudaFichaDaMontaria(ficha, f => {
    const estabulo = (f.estabulo = f.estabulo || {});
    if (paraMontaria.nova) estabulo[paraMontaria.m] = { extra: true, fonte: 'novo', mon: monstro, nome: monstro.nome };
    else estabulo[paraMontaria.m] = { ...(estabulo[paraMontaria.m] || {}), mon: monstro, nome: monstro.nome };
    if (f.montarias && f.montarias[paraMontaria.m]) delete f.montarias[paraMontaria.m].dano; // ficha nova, PV cheios
  });
  mostraAviso('♞ ' + monstro.nome + ' salva na ficha.');
}

/* ---------- acrescentar uma criatura qualquer como montaria ---------- */
async function escolheMontariaNova(ficha) {
  const alvo = `data-f="${esc(ficha.id)}"`;
  abreJanela('<p class="mute">Carregando o bestiário…</p>');
  await dadosCarrega();
  const minhas = Object.values(CRIACOES)
      .filter(criacao => criacao && !criacao.deleted && criacao.tipo === 'mon' && criacaoDoModo(criacao))
      .sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt')),
    doLivro = Object.values(monstrosDoModo()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  // quem costuma servir de montaria (Grande ou maior, ou Fera Média) vem primeiro
  const prioridade = m => (/^(Grande|Enorme|Imenso)$/.test(m.tam) ? 0 : m.tipoM === 'Fera' ? 1 : 2);
  doLivro.sort((a, b) => prioridade(a) - prioridade(b));
  abreJanela(
    `<h3>♞ Nova montaria</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Escolha a criatura. Depois dá para personalizar` +
      ` a ficha dela e pôr barda, sela e outros itens.</p>` +
      `<button class="btn" data-a="montaddnova" ${alvo} style="width:100%;margin-bottom:10px">✎ Criar do zero</button>` +
      (minhas.length
        ? `<b>Suas criaturas da Oficina</b><div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 12px">` +
          minhas.map(m => `<button class="btn sm" data-a="montadd" ${alvo} data-h="${esc(m.id)}">${esc(m.nome || 'Sem nome')}</button>`).join('') +
          `</div>`
        : '') +
      `<b>${nomeDoBestiario()}</b><input id="mont-q" type="search" placeholder="🔎 Nome, tipo ou tamanho (grifo, fera, enorme)"` +
      ` aria-label="Procurar criatura" style="margin-top:6px">` +
      `<div id="mont-l" style="max-height:45vh;overflow:auto;margin-top:6px">` +
      doLivro
        .map(
          m =>
            `<div class="row montc" data-n="${esc(tiraAcentos((m.nome + ' ' + m.en + ' ' + m.tipoM + ' ' + m.tam).toLowerCase()))}"` +
            ` style="gap:6px;justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line)">` +
            `<span style="min-width:0"><b>${esc(m.nome)}</b> <span class="mute" style="font-size:12px">${esc(m.tam)} · ${esc(m.tipoM)} · ` +
            `${esc(m.desl)}</span></span><button class="btn sm" data-a="montadd" ${alvo} data-id="${esc(m.id)}">Escolher</button></div>`
        )
        .join('') +
      `</div><div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
}
document.addEventListener('input', evento => {
  if (evento.target.id !== 'mont-q') return;
  const palavras = tiraAcentos(evento.target.value.toLowerCase()).split(/\s+/).filter(Boolean);
  document.querySelectorAll('#mont-l .montc').forEach(linha => {
    linha.hidden = !palavras.every(p => linha.dataset.n.includes(p));
  });
});
function acrescentaMontaria(botao) {
  const daOficina = botao.dataset.h,
    base = daOficina ? CRIACOES[daOficina] : monstroDoSrd(botao.dataset.id);
  if (!base) return;
  const { tipo, id: _id, updatedAt, deleted, ...monstro } = clone(base),
    id = 'mx_' + uid();
  fechaJanela();
  mudaFichaDaMontaria(fichaDoBotao(botao), ficha => {
    (ficha.estabulo = ficha.estabulo || {})[id] = {
      extra: true,
      fonte: daOficina ? 'oficina:' + daOficina : 'livro:' + botao.dataset.id,
      mon: monstro,
      nome: monstro.nome
    };
  });
  mostraAviso('♞ ' + monstro.nome + ' entrou nas montarias da ficha (aba Combate).');
}
function tiraMontaria(ficha, id) {
  const nome = (((ficha && ficha.estabulo) || {})[id] || {}).nome || 'A montaria';
  fechaJanela();
  mudaFichaDaMontaria(ficha, f => {
    if (f.estabulo) delete f.estabulo[id];
    if (f.montarias) delete f.montarias[id];
    (f.itens || []).forEach(item => {
      if (item.mont === id) delete item.mont; // o que ela levava volta para o personagem
    });
  });
  mostraAviso(nome + ' saiu das montarias. Os itens dela voltaram para o seu inventário.');
}
function voltaMontariaAoOriginal(fichaAlvo, id) {
  mudaFichaDaMontaria(fichaAlvo, ficha => {
    const doEstabulo = (ficha.estabulo || {})[id];
    if (!doEstabulo || doEstabulo.extra) return;
    delete ficha.estabulo[id];
    if (ficha.montarias && ficha.montarias[id]) delete ficha.montarias[id].dano;
  });
  abreFichaDaMontaria(fichaAlvo, id);
}

/* ---------- itens na montaria ---------- */
const ehDeMontaria = item => /^srd_(barda_|sela_|alforjes|freio_redea|racao_animal)/.test(item.k || '') || /ferradura|^barda|^sela /i.test(item.n || '');
function itensDaMontariaHTML(ficha, id) {
  const montaria = montariasDaFicha(ficha).find(m => m.id === id);
  if (!montaria) return '<p class="mute">Montaria não encontrada.</p>';
  const itens = (ficha.itens || []).map((item, i) => ({ item, i })).filter(({ item }) => !MONTARIAS_DA_LOJA[item.k]),
    // primeiro o que é feito para montaria (barda, sela, ferraduras), depois o resto
    ordem = ({ item }) => (item.mont === id ? 0 : ehDeMontaria(item) ? 1 : 2);
  itens.sort((a, b) => ordem(a) - ordem(b) || String(a.item.n).localeCompare(String(b.item.n), 'pt'));
  const x = montaria.monstro ? montariaComItens(ficha, montaria) : null;
  return (
    `<h3>🎒 Itens de ${esc(nomeDaMontaria(ficha, montaria))}</h3>` +
    `<p class="mute" style="font-size:14px;margin:0 0 6px">O que vai na montaria não pesa para você. Barda muda a CA dela, ferraduras mudam o` +
    ` deslocamento e a sela militar ajuda a não cair.</p>` +
    (x
      ? `<p style="margin:0 0 10px"><b>CA ${x.ca}</b> · ${esc(x.desl)} · carga ${kgDaMontaria(x.carga)}/${kgDaMontaria(x.capacidade)} kg` +
        (x.carga > x.capacidade ? ' <b style="color:var(--acc)">· pesada demais</b>' : '') +
        `</p>`
      : '') +
    (itens.length
      ? itens
          .map(({ item, i }) => {
            const aqui = item.mont === id,
              outra = !aqui && itemNaMontaria(ficha, item);
            return (
              `<div class="row" style="gap:8px;justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)">` +
              `<span style="min-width:0">${esc(item.n)}${+item.q > 1 ? ` <span class="mute">×${item.q}</span>` : ''}` +
              (outra ? ' <span class="mute" style="font-size:13px">· em outra montaria</span>' : '') +
              (item.kg ? ` <span class="mute" style="font-size:13px">· ${kgDaMontaria((+item.kg || 0) * (+item.q || 1))} kg</span>` : '') +
              `</span><button class="chip ${aqui ? 'on' : ''}" data-a="montitem" data-m="${esc(id)}" data-f="${esc(ficha.id)}" data-v="${i}" aria-pressed="${aqui}">` +
              `${aqui ? '✓ Na montaria' : 'Pôr'}</button></div>`
            );
          })
          .join('')
      : '<p class="mute">O inventário está vazio. Compre barda, sela ou alforjes na loja (Montarias e veículos).</p>') +
    `<div class="row" style="justify-content:space-between;margin-top:12px">` +
    (fichaAberta() === ficha ? `<button class="btn sm ghost" data-a="ljabre">💰 Loja</button>` : '<span></span>') +
    `<button class="btn pri" data-a="fechamodal">Pronto</button></div>`
  );
}
function poeItemNaMontaria(fichaAlvo, i, id) {
  mudaFichaDaMontaria(fichaAlvo, ficha => {
    const item = (ficha.itens || [])[i];
    if (!item) return;
    if (item.mont === id) delete item.mont;
    else item.mont = id;
  });
  montariaMandaPvAoToken(fichaAlvo, id); // a barda pode trocar a imagem do token
  if (typeof desenhaMapaTokens === 'function' && typeof SESSAO !== 'undefined' && SESSAO) desenhaMapaTokens(); // a imagem montado com armadura
  abreJanela(itensDaMontariaHTML(fichaAlvo, id));
}
/* o botão "♞ Montaria" do inventário: com uma montaria, põe ou tira; com várias, pergunta qual */
function itemParaMontaria(i) {
  const ficha = fichaAberta(),
    item = ficha && (ficha.itens || [])[i];
  if (!item) return;
  const montarias = montariasDaFicha(ficha);
  if (itemNaMontaria(ficha, item) || montarias.length === 1) {
    mudaFicha(f => {
      if (f.itens[i].mont) delete f.itens[i].mont;
      else f.itens[i].mont = montarias[0].id;
    });
    return montarias.forEach(m => montariaMandaPvAoToken(fichaAberta(), m.id)); // a barda pode trocar a imagem do token
  }
  abreJanela(
    `<h3>♞ Em qual montaria vai ${esc(item.n)}?</h3><div class="row" style="gap:6px;flex-wrap:wrap">` +
      montarias
        .map(m => `<button class="btn" data-a="montitem" data-m="${esc(m.id)}" data-v="${i}" data-fecha="1">${esc(nomeDaMontaria(ficha, m))}</button>`)
        .join('') +
      `</div><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button></div>`
  );
}

/* dano (sinal -1) ou cura (+1) com o valor do campo da linha; guarda só o dano sofrido, sem passar dos PV máximos */
function mudaPvDaMontaria(id, sinal) {
  const campo = document.getElementById('montq-' + id),
    valor = Math.max(0, Math.floor(+(campo && campo.value) || 0));
  if (!valor) return;
  const montaria = montariasDaFicha(fichaAberta()).find(m => m.id === id);
  if (!montaria || !montaria.max) return;
  mudaFicha(ficha => {
    const guardado = ((ficha.montarias = ficha.montarias || {})[id] = ficha.montarias[id] || {});
    guardado.dano = Math.min(montaria.max, Math.max(0, (+guardado.dano || 0) - sinal * valor));
  });
  montariaMandaPvAoToken(fichaAberta(), id); // mod/mesa/156: o token no mapa acompanha
}
