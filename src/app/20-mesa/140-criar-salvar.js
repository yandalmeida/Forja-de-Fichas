/* ---- criar / salvar ---- */
async function mpNovoTok(o, n) {
  const c = mpCentro(),
    cel = mpCel(),
    rows = [];
  for (let i = 0; i < (n || 1); i++) {
    const t = {
      id: uid(),
      sessao: SES.id,
      dono: o.dono || null,
      membro: o.membro || null,
      nome: o.nome || null,
      cor: o.cor || null,
      img: o.img || null,
      x: o.x != null ? o.x + i * cel * (+o.tam || 1) : c.x + i * cel * (+o.tam || 1),
      y: o.y != null ? o.y : c.y + (+o.oy || 0),
      tam: +o.tam || 1,
      oculto: !!o.oculto && !!SES.souMestre
    };
    if (o.dados && MP.v2 !== false) t.dados = clone(o.dados);
    if (MP.and && MP.v2 !== false) t.dados = { ...(t.dados || {}), and: MP.and };
    if (o.img2 && MP.v2 !== false) t.img2 = o.img2;
    if (n > 1 && o.nome) t.nome = o.nome + ' ' + (i + 1);
    mpSnap(t);
    rows.push(t);
  }
  const r = await SB.from('sessao_tokens').insert(rows);
  if (r && r.error) {
    if (/dados/i.test(r.error.message || '')) {
      MP.v2 = false;
      rows.forEach(t => delete t.dados);
      return mpNovoTok({ ...o, dados: null }, n);
    }
    if (mpErrTab(r.error)) {
      MP.off = true;
      renderSessao();
    } else
      sesAvisoTxt(
        /row-level|policy|permission/i.test(r.error.message || '') && !SES.souMestre
          ? 'Para jogadores criarem invocações, o mestre precisa rodar o arquivo supabase_mapa2.sql no Supabase.'
          : 'Não foi possível criar o token: ' + r.error.message
      );
    return false;
  }
  rows.forEach(t => {
    MP.imgs[t.id] = t.img || '';
    if (t.img2) MP.imgs2[t.id] = t.img2;
    const x = { ...t };
    delete x.img;
    delete x.img2;
    MP.toks.set(t.id, x);
  });
  mpToksRender();
  renderSessaoBar();
  return true;
}
function renderSessaoBar() {
  const fr = $('#fichaRap');
  if (fr) fr.classList.toggle('cheio', !!MP.cheio);
  if (view === 'sessao' && sesAba === 'mapa' && $('.mapabar')) {
    const tmp = document.createElement('div');
    tmp.innerHTML = mpBarHTML();
    $('.mapabar').replaceWith(tmp.firstElementChild);
    const f = $('#mpFly');
    if (f) f.innerHTML = mpFlyHTML();
  }
}
async function mpSalvaMapa(img, g = mpG()) {
  const now = Date.now();
  if (MP.and) {
    const o = MO.m.get(MP.and);
    if (!o || !(await andGrava({ id: o.id, dados: { ...o.dados, iv: now } }, img || ''))) throw new Error('o andar não foi salvo');
    mpRender();
    return;
  }
  let w = MP_DEF.w,
    h = MP_DEF.h;
  if (img) {
    const im = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('Imagem inválida'));
      i.src = img;
    });
    w = im.naturalWidth;
    h = im.naturalHeight;
  }
  const o = { sessao: SES.id, img: img || null, w, h, grade: g, v: now, iv: img ? now : 0 };
  const r = await SB.from('sessao_mapa').upsert(o);
  if (r && r.error) throw r.error;
  MP.meta = { v: now, iv: o.iv, w, h, grade: g };
  MP.img = img || null;
  MP.vw.ok = false;
  mpRender();
  mpSend('mapa', {});
}
function mpMapaModalHTML() {
  return (
    `<h3>${MP.and ? 'Imagem de ' + esc(andNome(MP.and)) : 'Mapa da sessão'}</h3><p class="mute" style="font-size:13px;margin:0 0 10px">Os` +
    ` tokens continuam onde estão. Depois ajuste a grade em <b>▦ Grade</b>.</p>
 <label class="btn pri" style="cursor:pointer;width:100%">Enviar` +
    ` imagem do mapa<input type="file" id="mp-f" accept="image/*" hidden>` +
    (`</label>
 <label class="btn" style="cursor:pointer;width:100%;margin-top:8px">Importar mapa com paredes<input type="file" id="mp-vtt"` +
      ` accept=".dd2vtt,.uvtt,.df2vtt,.json" hidden>`) +
    (`</label><p class="mute" style="font-size:13px;margin:6px 0 0">Aceita arquivos Universal VTT (.dd2vtt, .uvtt), como os do Dungeondraft` +
      ` e do Dungeon Alchemist. Grade, paredes, portas e luzes entram prontas e substituem as atuais.</p>
 ${sesImgs.length ? `<label style="margin-top:12px">Ou use uma imagem já enviada na sessão</label><div class="imggrid" style="grid-template-columns:repeat(auto-fill,minmax(110px,1fr));margin-top:6px;max-height:260px;overflow:auto">${sesImgs.map(x => `<button class="imgcard" data-a="mpdaimg" data-v="${x.id}" title="${esc(x.titulo || x.legenda || '')}">` + `<img src="${okImg(x.mini)}" alt="${esc(x.titulo || x.legenda || 'Imagem')}">${x.titulo ? `<span><b>${esc(x.titulo)}</b></span>` : ''}</button>`).join('')}</div>` : ''}
` +
      ` <button class="btn ghost" data-a="mpbranco" style="width:100%;margin-top:12px">Usar grade em branco</button>
 <p class="mute" id="mp-st"` +
      ` style="font-size:13px;margin:8px 0 0">`) +
    `</p>
 <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-a="fechamodal">Fechar</button>` +
    `</div>`
  );
}
/* ---- galeria de tokens genéricos ---- */
/* [pasta, nome, figura (TKA_P), tamanho, cor, cenário] */
const TKGEN = [
  ['Montarias', 'Cavalo', 'horse-head', 2, '#a8683a', 'campo'],
  ['Montarias', 'Pônei', 'horse-head', 1, '#d19a5b', 'mata'],
  ['Montarias', 'Camelo', 'camel', 2, '#d1a15f', 'campo'],
  ['Montarias', 'Elefante', 'elephant', 3, '#8d95a3', 'campo'],
  ['Montarias', 'Lobo atroz', 'wolf-howl', 2, '#7c8aa0', 'neve'],
  ['Montarias', 'Grifo', 'griffin-symbol', 2, '#d99a3d', 'campo'],
  ['Montarias', 'Pégaso', 'pegasus', 2, '#dfe6f2', 'neve'],
  ['Montarias', 'Carroça', 'old-wagon', 2, '#a86c38', 'campo'],
  ['Montarias', 'Barco', 'drakkar', 3, '#a9713f', 'mar'],
  ['Bestas', 'Lobo', 'wolf-head', 1, '#8894a6', 'mata'],
  ['Bestas', 'Urso', 'bear-head', 2, '#9a6236', 'mata'],
  ['Bestas', 'Javali', 'boar', 1, '#a05a38', 'mata'],
  ['Bestas', 'Aranha gigante', 'hanging-spider', 2, '#8a7aa8', 'cripta'],
  ['Bestas', 'Cobra', 'rattlesnake', 1, '#5fae4e', 'mata'],
  ['Bestas', 'Rato', 'rat', 0.5, '#9a938c', 'cripta'],
  ['Bestas', 'Morcego', 'bat', 0.5, '#8b7aa6', 'treva'],
  ['Bestas', 'Águia', 'eagle-head', 1, '#b9793a', 'campo'],
  ['Bestas', 'Coruja', 'barn-owl', 0.5, '#c79a55', 'mata'],
  ['Bestas', 'Gato', 'cat', 0.5, '#e0963c', 'salao'],
  ['Bestas', 'Cão', 'sitting-dog', 1, '#b98145', 'campo'],
  ['Bestas', 'Tubarão', 'shark-jaws', 2, '#8fb3c4', 'mar'],
  ['Bestas', 'Polvo gigante', 'octopus', 2, '#c0567c', 'mar'],
  ['Bestas', 'Crocodilo', 'croc-jaws', 2, '#6b9950', 'mata'],
  ['Bestas', 'Escorpião gigante', 'scorpion', 2, '#c46a35', 'campo'],
  ['Bestas', 'Sapo gigante', 'frog', 1, '#86ac3f', 'mata'],
  ['Bestas', 'Tigre', 'tiger-head', 2, '#e8832c', 'mata'],
  ['Bestas', 'Leão', 'lion', 2, '#dfa23a', 'campo'],
  ['Bestas', 'Macaco', 'monkey', 1, '#a9743f', 'mata'],
  ['Bestas', 'Corvo', 'raven', 0.5, '#6f7896', 'cripta'],
  ['Bestas', 'Urso-polar', 'polar-bear', 2, '#e3edf5', 'neve'],
  ['Bestas', 'Mamute', 'mammoth', 4, '#a07a58', 'neve'],
  ['Bestas', 'Hiena', 'hyena-head', 1, '#b99a5e', 'campo'],
  ['Bestas', 'Raposa', 'fox-head', 0.5, '#dd7a34', 'mata'],
  ['Bestas', 'Cervo', 'deer-head', 2, '#b98450', 'mata'],
  ['Bestas', 'Touro', 'charging-bull', 2, '#9a5a40', 'campo'],
  ['Bestas', 'Bode', 'goat', 1, '#c9bda6', 'pedra'],
  ['Bestas', 'Caranguejo gigante', 'sad-crab', 1, '#dc6a44', 'mar'],
  ['Bestas', 'Formiga gigante', 'ant', 1, '#a8583c', 'campo'],
  ['Bestas', 'Besouro gigante', 'scarab-beetle', 1, '#5c9aa0', 'cripta'],
  ['Bestas', 'Centopeia', 'centipede', 2, '#c0703c', 'cripta'],
  ['Bestas', 'Gorila', 'gorilla', 2, '#8c8a94', 'mata'],
  ['Bestas', 'Abutre', 'vulture', 1, '#b08a78', 'campo'],
  ['Bestas', 'Vespa gigante', 'wasp-sting', 1, '#e0b03c', 'campo'],
  ['Bestas', 'Dentes-de-sabre', 'saber-toothed-cat-head', 2, '#d0a060', 'neve'],
  ['Monstros', 'Dragão', 'spiked-dragon-head', 3, '#d1402f', 'fogo'],
  ['Monstros', 'Esqueleto', 'skeleton', 1, '#e2dac6', 'cripta'],
  ['Monstros', 'Zumbi', 'shambling-zombie', 1, '#8aa65a', 'cripta'],
  ['Monstros', 'Fantasma', 'ghost', 1, '#c6dcec', 'cripta'],
  ['Monstros', 'Ogro', 'ogre', 2, '#c07a4a', 'treva'],
  ['Monstros', 'Goblin', 'goblin-head', 1, '#7fa640', 'mata'],
  ['Monstros', 'Demônio', 'daemon-skull', 1, '#b0509a', 'fogo'],
  ['Monstros', 'Vampiro', 'vampire-dracula', 1, '#c93c46', 'treva'],
  ['Monstros', 'Olho flutuante', 'behold', 2, '#a26ad8', 'arcano'],
  ['Monstros', 'Troll', 'troll', 2, '#6f9a5c', 'mata'],
  ['Monstros', 'Gárgula', 'gargoyle', 1, '#9a9a94', 'cripta'],
  ['Monstros', 'Elemental do fogo', 'burning-embers', 2, '#ff8a2a', 'fogo'],
  ['Monstros', 'Elemental do ar', 'tornado', 2, '#c5d6e4', 'neve'],
  ['Monstros', 'Golem', 'rock-golem', 2, '#a89a86', 'pedra'],
  ['Monstros', 'Kraken', 'giant-squid', 4, '#b34a6c', 'mar'],
  ['Monstros', 'Verme gigante', 'leeching-worm', 3, '#c8678a', 'campo'],
  ['Monstros', 'Mímico', 'mimic-chest', 1, '#b9763a', 'cripta'],
  ['Monstros', 'Gosma', 'slime', 2, '#62c24e', 'cripta'],
  ['Monstros', 'Alienígena', 'alien-stare', 1, '#9ccf5a', 'arcano'],
  ['Monstros', 'Orc', 'orc-head', 1, '#7f9a4e', 'fogo'],
  ['Monstros', 'Kobold', 'horned-reptile', 1, '#c46a3c', 'cripta'],
  ['Monstros', 'Homem-lagarto', 'lizardman', 1, '#6fa260', 'mata'],
  ['Monstros', 'Lobisomem', 'werewolf', 1, '#9a8a7c', 'treva'],
  ['Monstros', 'Minotauro', 'minotaur', 2, '#a86a42', 'pedra'],
  ['Monstros', 'Ciclope', 'cyclops', 3, '#c48a5c', 'pedra'],
  ['Monstros', 'Gigante', 'giant', 3, '#b7a08a', 'neve'],
  ['Monstros', 'Centauro', 'centaur', 2, '#b9824c', 'campo'],
  ['Monstros', 'Harpia', 'harpy', 1, '#b98aa0', 'pedra'],
  ['Monstros', 'Medusa', 'medusa-head', 1, '#7aa86a', 'cripta'],
  ['Monstros', 'Hidra', 'hydra', 4, '#5c9c74', 'mar'],
  ['Monstros', 'Serpe', 'wyvern', 2, '#8a7ac0', 'campo'],
  ['Monstros', 'Múmia', 'mummy-head', 1, '#d8c79c', 'campo'],
  ['Monstros', 'Ceifador', 'grim-reaper', 1, '#a6b3c4', 'treva'],
  ['Monstros', 'Lich', 'crowned-skull', 1, '#b7e0a8', 'arcano'],
  ['Monstros', 'Gênio', 'djinn', 2, '#6ab0e0', 'arcano'],
  ['Monstros', 'Esfinge', 'greek-sphinx', 2, '#dcb45c', 'campo'],
  ['Monstros', 'Elemental da água', 'wave-crest', 2, '#5cb4d8', 'mar'],
  ['Monstros', 'Elemental da terra', 'earth-crack', 2, '#b08a5e', 'pedra'],
  ['Monstros', 'Diabrete', 'imp', 0.5, '#d0504a', 'fogo'],
  ['Monstros', 'Homem-cogumelo', 'mushroom-gills', 1, '#c88ac0', 'cripta'],
  ['Monstros', 'Planta carnívora', 'venus-flytrap', 2, '#7cb84a', 'mata'],
  ['Monstros', 'Árvore viva', 'tree-face', 3, '#8a9a4e', 'mata'],
  ['Monstros', 'Constructo', 'metal-golem-head', 1, '#b7a27c', 'pedra'],
  ['Monstros', 'Anjo', 'angel-wings', 1, '#f0e2b0', 'neve'],
  ['Monstros', 'Fada', 'fairy', 0.5, '#c8a0f0', 'mata'],
  ['Monstros', 'Sereia', 'mermaid', 1, '#62c0b4', 'mar'],
  ['Monstros', 'Homem-peixe', 'fish-monster', 1, '#5fa8a0', 'mar'],
  ['Monstros', 'Monte errante', 'shambling-mound', 2, '#7a9a4e', 'mata'],
  ['Monstros', 'Homem-fera', 'brute', 1, '#a8744e', 'fogo'],
  ['Monstros', 'Dinossauro', 'dinosaur-rex', 4, '#8ca04e', 'campo'],
  ['Pessoas', 'Guarda', 'crested-helmet', 1, '#c9a24c', 'salao'],
  ['Pessoas', 'Cavaleiro', 'black-knight-helm', 1, '#b3bfce', 'campo'],
  ['Pessoas', 'Mago', 'wizard-face', 1, '#7f9af0', 'arcano'],
  ['Pessoas', 'Bruxa', 'witch-face', 1, '#9a6ac9', 'mata'],
  ['Pessoas', 'Elfo', 'woman-elf-face', 1, '#8cc07a', 'mata'],
  ['Pessoas', 'Bandido', 'ninja-head', 1, '#b08a5c', 'treva'],
  ['Pessoas', 'Arqueiro', 'archer', 1, '#7eae62', 'mata'],
  ['Pessoas', 'Assassino', 'hooded-assassin', 1, '#8c7f9c', 'treva'],
  ['Pessoas', 'Nobre', 'throne-king', 1, '#e0b04a', 'salao'],
  ['Pessoas', 'Dama', 'queen-crown', 1, '#e08aae', 'salao'],
  ['Pessoas', 'Camponês', 'farmer', 1, '#c3a25c', 'campo'],
  ['Pessoas', 'Sacerdote', 'prayer', 1, '#e6c878', 'salao'],
  ['Pessoas', 'Mercador', 'cash', 1, '#d9a441', 'salao'],
  ['Pessoas', 'Pirata', 'pirate-captain', 1, '#c45a45', 'mar'],
  ['Pessoas', 'Bardo', 'violin', 1, '#c9743f', 'salao'],
  ['Pessoas', 'Ferreiro', 'blacksmith', 1, '#c98a52', 'fogo'],
  ['Pessoas', 'Criança', 'baby-face', 0.5, '#8ac4e8', 'campo'],
  ['Pessoas', 'Anão', 'dwarf-face', 1, '#cf8a4c', 'pedra'],
  ['Pessoas', 'Monge', 'monk-face', 1, '#d8a05c', 'pedra'],
  ['Pessoas', 'Bárbaro', 'barbarian', 1, '#c46a48', 'neve'],
  ['Pessoas', 'Cultista', 'executioner-hood', 1, '#b0505c', 'treva'],
  ['Pessoas', 'Soldado', 'swordman', 1, '#a9b4c2', 'campo'],
  ['Pessoas', 'Druida', 'deer-head', 1, '#84b060', 'mata'],
  ['Objetos', 'Baú', 'locked-chest', 1, '#b87a3e', 'cripta'],
  ['Objetos', 'Tesouro', 'open-treasure-chest', 1, '#e6b23c', 'cripta'],
  ['Objetos', 'Barril', 'barrel', 1, '#a86a36', 'salao'],
  ['Objetos', 'Caixa', 'wooden-crate', 1, '#b98a4e', 'salao'],
  ['Objetos', 'Tocha', 'primitive-torch', 0.5, '#f09a3a', 'cripta'],
  ['Objetos', 'Acampamento', 'camping-tent', 2, '#b9a06a', 'mata'],
  ['Objetos', 'Porta', 'wooden-door', 1, '#a66c3a', 'pedra'],
  ['Objetos', 'Armadilha', 'wolf-trap', 1, '#b4b7bd', 'mata'],
  ['Objetos', 'Pedra', 'stone-pile', 1, '#a39b90', 'campo'],
  ['Objetos', 'Árvore', 'oak', 2, '#6fa64a', 'campo'],
  ['Objetos', 'Arbusto', 'high-grass', 1, '#7cae4c', 'mata'],
  ['Objetos', 'Estátua', 'stone-bust', 1, '#c4beb2', 'pedra'],
  ['Objetos', 'Livro', 'spell-book', 0.5, '#c25a4a', 'arcano'],
  ['Objetos', 'Poção', 'potion-ball', 0.5, '#b070e0', 'arcano'],
  ['Objetos', 'Altar', 'sword-altar', 1, '#cfc4ae', 'cripta'],
  ['Objetos', 'Caixão', 'coffin', 1, '#9a6b48', 'cripta'],
  ['Objetos', 'Cadeira', 'wooden-chair', 0.5, '#b47c44', 'salao'],
  ['Objetos', 'Cama', 'bed', 1, '#8aa6d0', 'salao'],
  ['Objetos', 'Escada', 'ladder', 1, '#c39254', 'pedra'],
  ['Objetos', 'Portal', 'magic-portal', 2, '#a97af0', 'arcano'],
  ['Objetos', 'Pergaminho', 'scroll-unfurled', 0.5, '#ead9ae', 'salao'],
  ['Objetos', 'Chave', 'key', 0.5, '#e3b54a', 'cripta'],
  ['Objetos', 'Fogueira', 'campfire', 1, '#f09a3a', 'mata'],
  ['Objetos', 'Barco a vela', 'sailboat', 3, '#d9c9a8', 'mar'],
  ['Objetos', 'Cristal', 'crystal-cluster', 1, '#8ac0f0', 'arcano'],
  ['Objetos', 'Caldeirão', 'cauldron', 1, '#7cc05c', 'arcano'],
  ['Objetos', 'Balista', 'ballista', 2, '#b0804c', 'campo'],
  ['Objetos', 'Teia', 'spider-web', 2, '#d5d9e2', 'cripta'],
  ['Objetos', 'Armas', 'crossed-swords', 1, '#c4ccd8', 'pedra'],
  ['Objetos', 'Trono', 'stone-throne', 1, '#c8b48c', 'salao'],
  ['Objetos', 'Mesa', 'table', 1, '#b47c44', 'salao'],
  ['Objetos', 'Túmulo', 'tombstone', 1, '#aab2b4', 'cripta'],
  ['Marcadores', 'Alvo', 'archery-target', 0.5, '#e0463c', 'pedra'],
  ['Marcadores', 'Perigo', 'pirate-skull', 0.5, '#e8e2d4', 'treva'],
  ['Marcadores', 'Dúvida', 'uncertainty', 0.5, '#6ea0f0', 'arcano'],
  ['Marcadores', 'Atenção', 'hazard-sign', 0.5, '#f0b43a', 'fogo'],
  ['Marcadores', 'Estrela', 'round-star', 0.5, '#f2c84a', 'arcano'],
  ['Marcadores', 'Bandeira', 'flying-flag', 0.5, '#d8483c', 'campo'],
  ['Marcadores', 'X', 'cross-mark', 0.5, '#e8503e', 'pedra']
];
const TKGEN_CATS = [...new Set(TKGEN.map(x => x[0]))];
/* Arte dos tokens genéricos: cenário, luz e figura em relevo, desenhados na hora. As silhuetas são do game-icons.net (CC BY 3.0). */
const tkaMix = (a, b, k) => {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)),
    A_ = p(a),
    B_ = p(b);
  return (
    '#' +
    A_.map((v, i) =>
      Math.round(v + (B_[i] - v) * k)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
};
/* acaso fixo por semente: o mesmo token sai sempre igual */
const tkaSorte = s => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
};
const TKA_CENA = {
  campo: ['#f2c879', '#7c5a6b', '#2c2a3f', '#14131f'],
  mata: ['#b9d08b', '#3f6a52', '#16302b', '#0a1513'],
  treva: ['#e0705a', '#5d2340', '#22101f', '#0d060d'],
  cripta: ['#a9c3c9', '#3d4c63', '#191d2d', '#0a0b13'],
  fogo: ['#ffd27a', '#a8401f', '#3a120e', '#150504'],
  mar: ['#bfe6e0', '#2d7488', '#0e2d40', '#061420'],
  salao: ['#f1c07a', '#7a4a2c', '#2f1b14', '#130a07'],
  arcano: ['#d9b8ff', '#5c3c9e', '#1f1546', '#0b0719'],
  neve: ['#eef5fb', '#7e9bb8', '#34465f', '#172131'],
  pedra: ['#d8cdbb', '#6d655b', '#2a2724', '#100f0e']
};
function tkaCena(g, k, R_) {
  const [c0, c1, c2, c3] = TKA_CENA[k] || TKA_CENA.pedra,
    S = 256,
    lx = 88,
    ly = 78;
  let q = g.createRadialGradient(lx, ly, 4, lx + 20, ly + 36, 200);
  q.addColorStop(0, c0);
  q.addColorStop(0.3, tkaMix(c0, c1, 0.62));
  q.addColorStop(0.62, c1);
  q.addColorStop(1, c2);
  g.fillStyle = q;
  g.fillRect(0, 0, S, S);
  /* raios de luz */
  g.save();
  g.translate(lx, ly);
  g.globalAlpha = 0.1;
  g.fillStyle = '#fff';
  for (let i = 0; i < 11; i++) {
    const a = i * 0.571 + R_() * 0.3,
      w = 0.05 + R_() * 0.09;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a - w) * 300, Math.sin(a - w) * 300);
    g.lineTo(Math.cos(a + w) * 300, Math.sin(a + w) * 300);
    g.fill();
  }
  g.restore();
  /* relevo ao fundo, três camadas cada vez mais escuras */
  const serra = (y, amp, n, cor, tipo) => {
    g.fillStyle = cor;
    g.beginPath();
    g.moveTo(0, S);
    g.lineTo(0, y);
    const d = S / n;
    for (let i = 0; i <= n; i++) {
      const x = i * d,
        h = y - R_() * amp;
      if (tipo === 'pinho') {
        g.lineTo(x - d * 0.5, y + 6);
        g.lineTo(x - d * 0.28, h + amp * 0.55);
        g.lineTo(x - d * 0.36, h + amp * 0.55);
        g.lineTo(x - d * 0.12, h);
        g.lineTo(x + d * 0.12, h + amp * 0.55);
        g.lineTo(x + d * 0.04, h + amp * 0.55);
        g.lineTo(x + d * 0.28, y + 6);
      } else if (tipo === 'onda') g.quadraticCurveTo(x - d * 0.5, h - amp * 0.7, x, y);
      else if (tipo === 'arco') {
        g.lineTo(x - d * 0.36, y);
        g.lineTo(x - d * 0.36, y - amp * 0.8);
        g.arc(x, y - amp * 0.8, d * 0.3, Math.PI, 0, true);
        g.lineTo(x + d * 0.36, y);
      } else g.lineTo(x - d * R_() * 0.3, h);
    }
    g.lineTo(S, S);
    g.fill();
  };
  const T = { mata: 'pinho', neve: 'pinho', mar: 'onda', cripta: 'arco', salao: 'arco' }[k] || '';
  g.globalAlpha = 0.5;
  serra(150, T ? 46 : 62, T === 'arco' ? 4 : T === 'pinho' ? 8 : 6, tkaMix(c1, c2, 0.55), T);
  g.globalAlpha = 0.72;
  serra(182, T ? 40 : 44, T === 'arco' ? 3 : T === 'pinho' ? 6 : 5, c2, T);
  g.globalAlpha = 0.95;
  serra(220, T === 'arco' ? 0 : 20, T === 'pinho' ? 9 : 5, c3, T === 'arco' ? '' : T);
  /* poeira, brasas ou neve no ar */
  for (let i = 0; i < 46; i++) {
    g.globalAlpha = 0.12 + R_() * 0.4;
    g.fillStyle = c0;
    const r = 0.5 + R_() * R_() * 2.6;
    g.beginPath();
    g.arc(R_() * S, R_() * S, r, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
}
function tkaDesenha(ic, cor, cena, S_ = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = S_;
  const g = c.getContext('2d');
  g.scale(S_ / 256, S_ / 256);
  const R_ = tkaSorte(ic + cor + cena);
  g.save();
  g.beginPath();
  g.arc(128, 128, 128, 0, 7);
  g.clip();
  tkaCena(g, cena, R_);
  const d = (window.TKA_P || {})[ic];
  if (d) {
    const P = new Path2D(d),
      e = 186 / 512,
      o = 35,
      poe = (dx, dy) => {
        g.save();
        g.translate(o + dx, o + 4 + dy);
        g.scale(e, e);
      };
    const claro = tkaMix(cor, '#fff4dc', 0.74),
      meio = tkaMix(cor, '#ffffff', 0.2),
      fundo = tkaMix(cor, '#0b0710', 0.5);
    /* sombra no chão e halo atrás da figura */
    let q = g.createRadialGradient(128, 222, 4, 128, 222, 84);
    q.addColorStop(0, 'rgba(0,0,0,.6)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.save();
    g.translate(0, 155);
    g.scale(1, 0.3);
    g.fillRect(0, 0, 256, 512);
    g.restore();
    q = g.createRadialGradient(124, 118, 20, 124, 122, 112);
    q.addColorStop(0, 'rgba(255,240,210,.34)');
    q.addColorStop(1, 'rgba(255,240,210,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 256);
    /* contorno escuro com sombra projetada */
    poe(0, 0);
    g.shadowColor = 'rgba(0,0,0,.75)';
    g.shadowBlur = (14 * S_) / 256;
    g.shadowOffsetX = (4 * S_) / 256;
    g.shadowOffsetY = (7 * S_) / 256;
    g.lineJoin = 'round';
    g.strokeStyle = '#0b0608';
    g.lineWidth = 19;
    g.stroke(P);
    g.restore();
    /* espessura */
    poe(2.6, 3.6);
    g.fillStyle = '#0b0608';
    g.fill(P);
    g.restore();
    poe(1.3, 1.8);
    g.fillStyle = fundo;
    g.fill(P);
    g.restore();
    /* corpo com luz de cima */
    poe(0, 0);
    q = g.createLinearGradient(90, 10, 330, 510);
    q.addColorStop(0, claro);
    q.addColorStop(0.38, meio);
    q.addColorStop(0.72, cor);
    q.addColorStop(1, fundo);
    g.fillStyle = q;
    g.fill(P);
    g.clip(P);
    q = g.createRadialGradient(150, 110, 10, 170, 150, 300);
    q.addColorStop(0, 'rgba(255,250,235,.62)');
    q.addColorStop(0.5, 'rgba(255,240,210,.12)');
    q.addColorStop(1, 'rgba(0,0,0,.18)');
    g.fillStyle = q;
    g.fillRect(0, 0, 512, 512);
    /* pinceladas: textura de pelo, metal ou pedra conforme o acaso da figura */
    g.globalAlpha = 0.16;
    g.lineCap = 'round';
    for (let i = 0; i < 150; i++) {
      const x = R_() * 512,
        y = R_() * 512,
        l = 14 + R_() * 44,
        a = 0.9 + R_() * 0.7;
      g.strokeStyle = R_() < 0.5 ? '#fff3d6' : '#12070a';
      g.lineWidth = 1 + R_() * 3.4;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
    g.globalAlpha = 1;
    /* fio de luz na borda */
    g.strokeStyle = 'rgba(255,248,228,.8)';
    g.lineWidth = 5;
    g.translate(-3.5, -4.5);
    g.stroke(P);
    g.translate(7, 9);
    g.strokeStyle = 'rgba(10,4,8,.5)';
    g.lineWidth = 7;
    g.stroke(P);
    g.restore();
  }
  /* vinheta e aro gravado */
  let v = g.createRadialGradient(128, 120, 78, 128, 128, 130);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.62)');
  g.fillStyle = v;
  g.fillRect(0, 0, 256, 256);
  const aro = g.createLinearGradient(30, 20, 220, 240);
  aro.addColorStop(0, '#f6dfa8');
  aro.addColorStop(0.3, '#8d6a32');
  aro.addColorStop(0.52, '#e9cb85');
  aro.addColorStop(0.78, '#5b3f1c');
  aro.addColorStop(1, '#c79f55');
  g.strokeStyle = '#0a0605';
  g.lineWidth = 11;
  g.beginPath();
  g.arc(128, 128, 122.5, 0, 7);
  g.stroke();
  g.strokeStyle = aro;
  g.lineWidth = 6.5;
  g.beginPath();
  g.arc(128, 128, 123, 0, 7);
  g.stroke();
  g.strokeStyle = 'rgba(255,246,220,.5)';
  g.lineWidth = 1;
  g.beginPath();
  g.arc(128, 128, 119.4, 0, 7);
  g.stroke();
  g.restore();
  return c;
}
const TKG_CACHE = {};
function tkaURL(ic, cor, cena, S_ = 256) {
  const k = [ic, cor, cena, S_].join();
  if (TKG_CACHE[k]) return TKG_CACHE[k];
  try {
    const u = tkaDesenha(ic, cor, cena, S_).toDataURL('image/webp', 0.88);
    if (window.TKA_P) TKG_CACHE[k] = u;
    return u;
  } catch (e) {
    return null;
  }
}
const tkGenDe = (x, S_) => (x ? tkaURL(x[2], x[4], x[5], S_) : null),
  tkGenN = n => TKGEN.find(x => x[1] === n);
/* monstros: primeiro pelo nome, depois pelo tipo; dragões saem na cor deles */
const TKA_MON = [
    [/esqueleto/, 'Esqueleto'],
    [/zumbi/, 'Zumbi'],
    [/pseudodrag|serpe|wyvern/, 'Serpe'],
    [/meio-drag|drag(ao|oes)|draco/, 'Dragão'],
    [/kobold/, 'Kobold'],
    [/hobgoblin/, 'Soldado'],
    [/bugbear|goblin/, 'Goblin'],
    [/\borc/, 'Orc'],
    [/lobisomem/, 'Lobisomem'],
    [/minotauro|baphomet/, 'Minotauro'],
    [/vampir/, 'Vampiro'],
    [/mumia/, 'Múmia'],
    [/\blich/, 'Lich'],
    [/fantasma|espectro|aparicao|sombra\b|fogo-fatuo/, 'Fantasma'],
    [/livido|carnical|garras rastej/, 'Zumbi'],
    [/hidra/, 'Hidra'],
    [/medusa/, 'Medusa'],
    [/harpia|vrock/, 'Harpia'],
    [/centauro/, 'Centauro'],
    [/esfinge|lamia/, 'Esfinge'],
    [/unicornio/, 'Cavalo'],
    [/pegaso/, 'Pégaso'],
    [/hipogrifo|grifo|quimera|mantic/, 'Grifo'],
    [/urso-coruja/, 'Coruja'],
    [/quasit|diabrete|homunculo|mefite|\bimp\b/, 'Diabrete'],
    [/cao infernal|cao da morte|mastim|chacal|cao telep|\bcao\b|cachorro/, 'Cão'],
    [/worg|lobo inv|lobo atroz/, 'Lobo atroz'],
    [/aranha|ettercap|drider/, 'Aranha gigante'],
    [/\blobo/, 'Lobo'],
    [/urso-polar/, 'Urso-polar'],
    [/urso/, 'Urso'],
    [/dentes-de-sabre/, 'Dentes-de-sabre'],
    [/tigre|pantera/, 'Tigre'],
    [/\bleao/, 'Leão'],
    [/hiena|gnoll/, 'Hiena'],
    [/macaco|babuino/, 'Macaco'],
    [/gorila/, 'Gorila'],
    [/javali/, 'Javali'],
    [/mamute/, 'Mamute'],
    [/elefante|hipopot|rinocer/, 'Elefante'],
    [/camelo/, 'Camelo'],
    [/cavalo-marinho/, 'Polvo gigante'],
    [/cavalo|ponei|mula|pesadelo/, 'Cavalo'],
    [/cervo|alce/, 'Cervo'],
    [/touro|boi\b|gorgona|bulette/, 'Touro'],
    [/bode|cabra/, 'Bode'],
    [/raposa|doninha|texugo/, 'Raposa'],
    [/\brato|ratos/, 'Rato'],
    [/morcego/, 'Morcego'],
    [/coruja/, 'Coruja'],
    [/abutre/, 'Abutre'],
    [/corvo/, 'Corvo'],
    [/aguia|falcao|roca\b|stirge|cocatriz|bico-de/, 'Águia'],
    [/naga|couatl|cobra|serpente|basilisc/, 'Cobra'],
    [/caranguejo|chuul/, 'Caranguejo gigante'],
    [/escorpiao/, 'Escorpião gigante'],
    [/centopeia|remorhaz|behir/, 'Centopeia'],
    [/formiga|ankheg|insetos/, 'Formiga gigante'],
    [/besouro|monstro da ferrugem/, 'Besouro gigante'],
    [/vespa/, 'Vespa gigante'],
    [/sapo/, 'Sapo gigante'],
    [/crocodilo/, 'Crocodilo'],
    [/tubarao|orca|piranha/, 'Tubarão'],
    [/polvo|aboleth|grick|roper|otyugh/, 'Polvo gigante'],
    [/kraken/, 'Kraken'],
    [/sahuagin|merrow|tritao/, 'Homem-peixe'],
    [/lagarto|arquelon|tartaruga/, 'Homem-lagarto'],
    [/sauro|rex|tricera|pteran|tarrasque/, 'Dinossauro'],
    [/verme/, 'Verme gigante'],
    [/ogro|oni\b|ettin/, 'Ogro'],
    [/troll/, 'Troll'],
    [/ciclope/, 'Ciclope'],
    [/gigante (da|das|do|de) /, 'Gigante'],
    [/golem/, 'Golem'],
    [/gargula/, 'Gárgula'],
    [/armadura|guardiao prot/, 'Cavaleiro'],
    [/espada voadora/, 'Armas'],
    [/mimico/, 'Mímico'],
    [/gosma|pudim|geleia|cubo gel|boca balb/, 'Gosma'],
    [/elemental do fogo|azer|magmin|salamandra/, 'Elemental do fogo'],
    [/elemental da agua/, 'Elemental da água'],
    [/elemental da terra|xorn/, 'Elemental da terra'],
    [/elemental do ar|perseguidor inv/, 'Elemental do ar'],
    [/djin|efreet|genio/, 'Gênio'],
    [/fungo|cogumelo/, 'Homem-cogumelo'],
    [/monte errante|arbusto/, 'Monte errante'],
    [/arvore|\bent\b/, 'Árvore viva'],
    [/olho|observador/, 'Olho flutuante'],
    [/bruxa/, 'Bruxa'],
    [/deva\b|planetar|solar\b|anjo/, 'Anjo'],
    [/sprite|driade|pixie|fada/, 'Fada'],
    [/satiro/, 'Bode'],
    [/arquimago|\bmago|feiticeir/, 'Mago'],
    [/bandido|brutamontes/, 'Bandido'],
    [/pirata/, 'Pirata'],
    [/guarda/, 'Guarda'],
    [/cavaleiro/, 'Cavaleiro'],
    [/guerreiro|veterano|gladiador|soldado/, 'Soldado'],
    [/assassino|espiao|doppel/, 'Assassino'],
    [/batedor|arqueir|cacador/, 'Arqueiro'],
    [/cultista/, 'Cultista'],
    [/berserk|barbar/, 'Bárbaro'],
    [/druida/, 'Druida'],
    [/sacerdote|acolito|clerig/, 'Sacerdote'],
    [/nobre|\brei\b/, 'Nobre'],
    [/plebeu|campon|aldea/, 'Camponês'],
    [/\bgato/, 'Gato'],
    [/\banao/, 'Anão'],
    [/\belf/, 'Elfo'],
    [/monge/, 'Monge'],
    [/mercador|comerc/, 'Mercador'],
    [/bardo/, 'Bardo'],
    [/ferreiro/, 'Ferreiro']
  ],
  TKA_TIPO = {
    Aberração: 'Olho flutuante',
    Besta: 'Lobo',
    Celestial: 'Anjo',
    Constructo: 'Constructo',
    Dragão: 'Dragão',
    Elemental: 'Elemental do ar',
    Fada: 'Fada',
    Corruptor: 'Demônio',
    Gigante: 'Gigante',
    Gosma: 'Gosma',
    Humanoide: 'Camponês',
    Monstruosidade: 'Homem-fera',
    'Morto-vivo': 'Ceifador',
    Planta: 'Planta carnívora',
    Enxame: 'Formiga gigante'
  },
  TKA_DRAG = [
    [/negro/, '#6a6a7c', 'cripta'],
    [/azul/, '#4a86d8', 'campo'],
    [/verde/, '#4fa04e', 'mata'],
    [/branco/, '#dce8f2', 'neve'],
    [/latao/, '#d0a050', 'campo'],
    [/bronze/, '#b9803c', 'mar'],
    [/cobre/, '#c8703c', 'pedra'],
    [/dourado|ouro/, '#f0c040', 'salao'],
    [/prata/, '#c4ced8', 'neve']
  ];
function tkaMon(m, S_) {
  const n = semAc(m.nome || ''),
    t = String(m.tipoM || ''),
    q = TKA_MON.find(([r]) => r.test(n));
  let x = q && tkGenN(q[1]);
  if (x && x[1] === 'Dragão') {
    const c = TKA_DRAG.find(([r]) => r.test(n));
    return c ? tkaURL(x[2], c[1], c[2], S_) : tkGenDe(x, S_);
  }
  if (!x) {
    const k = Object.keys(TKA_TIPO).find(k => t.includes(k));
    x = tkGenN(TKA_TIPO[k] || 'Homem-fera');
  }
  return tkGenDe(x, S_);
}
/* as miniaturas são desenhadas aos poucos, só quando a grade está aberta */
function tkaPinta() {
  const L = [...document.querySelectorAll('img[data-tka]')].filter(e => e.offsetParent !== null);
  if (!L.length) return;
  const t = performance.now();
  for (const e of L) {
    const u = tkGenDe(TKGEN[+e.dataset.tka], 112);
    if (u) e.src = u;
    e.removeAttribute('data-tka');
    if (performance.now() - t > 14) break;
  }
  requestAnimationFrame(tkaPinta);
}
document.addEventListener(
  'toggle',
  e => {
    if (e.target.id === 'tk-gen' && e.target.open) tkaPinta();
  },
  true
);
/* h = monstro da Oficina ou do SRD. Fora de act: o clique manda o evento como segundo argumento */
async function tokMonCria(b, h) {
  const m = { ...MON0(), ...h, at: { ...MON0().at, ...(h.at || {}) } },
    snap = clone(m);
  delete snap.img;
  delete snap.updatedAt;
  const q = Math.max(1, Math.min(20, +($('#tk-q') || {}).value || 1)),
    pv = monPV(m);
  b.disabled = true;
  if (
    await mpNovoTok(
      {
        dono: SBuser.id,
        nome: m.nome,
        cor: $('#tk-c') ? $('#tk-c').value : null,
        img: okImg(m.img) || tkImg || tkaMon(m),
        tam: MP_TAMV[m.tam] || 1,
        oculto: !!($('#tk-o') && $('#tk-o').checked),
        dados: { mon: snap, hp: pv, max: pv, ca: +m.ca || 10, temp: 0, cond: [], pub: !SES.souMestre }
      },
      q
    )
  )
    closeModal();
  else b.disabled = false;
}
function tkGenHTML() {
  return (
    `<details id="tk-gen" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:600">🧩 Tokens genéricos (${TKGEN.length})</summary>` +
    `<div style="margin-top:6px"><div class="chips" style="gap:4px;margin-bottom:6px"><button class="chip on" data-a="tkgcat" data-v="">Todos</button>${TKGEN_CATS.map(c => `<button class="chip" data-a="tkgcat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>` +
    `<input id="tk-gq" type="search" placeholder="🔎 Procurar (ex.: cavalo, baú)" aria-label="Procurar token genérico" style="margin-bottom:6px">` +
    `<div class="tkgrid" id="tk-gl">${TKGEN.map((x, i) => `<div class="tkg" data-c="${esc(x[0])}" data-n="${esc(semAc(x[1]))}"><button data-a="tkgcria" data-i="${i}" title="Colocar ${esc(x[1])} no mapa">` + (`<img class="tkgi" data-tka="${i}" alt=""><span class="tkgn">${esc(x[1])}</span></button><button class="tkgs" data-a="tkgsalva" data-i="${i}"` + ` title="Guardar na sua biblioteca" aria-label="Guardar ${esc(x[1])} na biblioteca">⭐</button>`) + `</div>`).join('')}</div>` +
    `<p class="mute" style="font-size:12px;margin:6px 0 0">Usa a quantidade e o "ocultar" abaixo. ⭐ guarda na sua biblioteca para personalizar.</p>` +
    `</div></details>`
  );
}
function tkBibHTML() {
  const L = Object.values(HB)
    .filter(h => h && !h.deleted && h.tipo === 'tok')
    .sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  const P = [...new Set(L.map(h => h.pasta || 'Geral'))].sort();
  return (
    `<details id="tk-bib" style="margin-bottom:12px"${L.length ? ' open' : ''}><summary style="cursor:pointer;font-weight:600">⭐ Sua biblioteca` +
    ` (${L.length})</summary>` +
    (`<div style="margin-top:6px">${P.length > 1 ? `<div class="chips" style="gap:4px;margin-bottom:6px"><button class="chip on" data-a="tkbpasta" data-v="">Todas</button>${P.map(p => `<button class="chip" data-a="tkbpasta" data-v="${esc(p)}">📁 ${esc(p)}</button>`).join('')}</div>` : ''}
` +
      ` <div class="tkgrid" id="tk-bl">${L.map(h => `<div class="tkg" data-p="${esc(h.pasta || 'Geral')}"><button data-a="mptokbib" data-id="${esc(h.id)}" title="Colocar ${esc(h.nome)} no` + ` mapa">${h.img ? `<img class="tkgi" src="${okImg(h.img)}" alt="">` : `<span class="tkgi" style="background:${esc(h.cor || '#b3263a')}">${esc((h.nome || '?')[0])}</span>`}<span` + ` class="tkgn">${esc(h.nome || 'Token')}</span>` + `</button><button class="tkgs" data-a="tkbedit" data-id="${esc(h.id)}" title="Editar" aria-label="Editar ${esc(h.nome)}">✏</button>` + `</div>`).join('')}<div` +
      ` class="tkg">`) +
    `<button data-a="tkbedit" data-id="" title="Criar um token com sua imagem"><span class="tkgi" style="background:var(--panel2);color:var(--mute)">＋</span>` +
    (`<span class="tkgn">Novo</span></button></div></div>
 <p class="mute" style="font-size:12px;margin:6px 0 0">Seus tokens, com suas imagens,` +
      ` organizados em pastas. Também dá para guardar um token do mapa pelo card dele (⭐ Biblioteca).</p>`) +
    `</div></details>`
  );
}
function tkgFiltra() {
  const q = semAc(($('#tk-gq') || {}).value || '').trim(),
    cb = document.querySelector('#tk-gen [data-a=tkgcat].on'),
    c = cb ? cb.dataset.v : '';
  document.querySelectorAll('#tk-gl .tkg').forEach(x => (x.hidden = (!!c && x.dataset.c !== c) || (!!q && !x.dataset.n.includes(q))));
}
function tkBibEdHTML(id) {
  const h = id ? HB[id] : null,
    P = [
      ...new Set(
        Object.values(HB)
          .filter(x => x && !x.deleted && x.tipo === 'tok')
          .map(x => x.pasta || 'Geral')
      )
    ];
  TKB_IMG = h ? h.img || null : null;
  return (
    `<h3>${h ? 'Editar token' : 'Novo token na biblioteca'}</h3><div class="row" style="gap:10px;align-items:center;margin-bottom:8px">` +
    `<span id="tkb-prev">${TKB_IMG ? `<img src="${okImg(TKB_IMG)}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover">` : '<span class="tkgi" style="width:56px;height:56px;background:var(--panel2)">?</span>'}</span>` +
    `<label class="btn sm" style="cursor:pointer">🖼 ${TKB_IMG ? 'Trocar imagem' : 'Escolher imagem'}<input type="file" id="tkb-f" accept="image/*" hidden>` +
    `</label>${TKB_IMG ? '<button class="btn sm ghost" data-a="tkbsemimg">Sem imagem</button>' : ''}</div>
 <div class="mini">` +
    `<div style="grid-column:span 2"><label for="tkb-n">Nome</label><input id="tkb-n" maxlength="40" value="${esc(h ? h.nome : '')}">` +
    `</div><div><label for="tkb-p">Pasta</label><input id="tkb-p" maxlength="30" list="tkb-pl" value="${esc(h ? h.pasta || 'Geral' : 'Geral')}">` +
    `<datalist id="tkb-pl">${P.map(p => `<option value="${esc(p)}">`).join('')}<option value="Montarias"><option value="Invocações">` +
    `<option value="Monstros"><option value="Aliados"><option value="Objetos"></datalist></div></div>
 <div class="mini">` +
    `<div class="tamg"><label for="tkb-t">Tamanho</label>${tamSel('id="tkb-t"', h ? +h.tam || 1 : 1)}${tamCx(h ? +h.tam || 1 : 1)}</div>` +
    `<div><label for="tkb-pv">PV</label><input id="tkb-pv" type="number" min="0" value="${esc(h ? h.pv || '' : '')}">` +
    `</div><div><label for="tkb-ca">CA</label><input id="tkb-ca" type="number" min="0" value="${esc(h && h.ca != null ? h.ca : '')}">` +
    `</div><div><label for="tkb-c">Cor</label><input id="tkb-c" type="color" value="${esc((h && h.cor) || '#b3263a')}" style="min-height:40px">` +
    (`</div></div>
 <div class="row" style="justify-content:space-between;gap:8px;margin-top:12px">${h ? `<button class="btn ghost" data-a="tkbrm" data-id="${esc(h.id)}" style="color:var(--acc)">Apagar</button>` : '<span></span>'}<span` +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="mptoknovo">Voltar</button><button class="btn pri" data-a="tkbsalva" data-id="${esc(h ? h.id : '')}">Salvar</button>` +
    `</span></div>`
  );
}
let TKB_IMG = null;
function mpTokModalHTML() {
  const M = SES.souMestre,
    CPM = sesCpr(SES),
    sem = M ? sesMembros.filter(m => ![...MP.toks.values()].some(t => t.membro === m.user_id)) : [];
  const mons = CPM
    ? []
    : Object.values(HB)
        .filter(h => h && !h.deleted && h.tipo === 'mon' && hbDoModo(h)) // os inimigos da Oficina do SW5e só nas mesas de SW5e
        .sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
  return (
    `<h3>${M ? 'Novo token' : 'Nova invocação'}</h3>${M ? '' : '<p class="mute" style="font-size:13px;margin:0 0 10px">Para criaturas que você invoca ' + 'ou controla. Você pode mover e editar o token.</p>'}${CPM && M && window.CPR_INI ? `<label>Inimigos do livro</label><div class="row cpinil" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">${CPR_INI.map(x => `<button class="chip${MP.tkIni === x.k ? ' on' : ''}" data-a="cpInimigo" data-v="${x.k}" title="${esc(x.nota || '')}">${esc(x.n)} <span` + ` class="mute" style="font-size:11px">${{ capanga: 'capanga', tenente: 'tenente', mini: 'mini-chefe', chefe: 'chefe' }[x.nivel] || ''}</span>` + `</button>`).join('')}</div>` + `<div id="tk-inix" class="mute" style="font-size:13px;margin-bottom:8px">${MP.tkIni ? cpIniResumo(MP.tkIni) : 'Toque num inimigo para preencher PV, PB, REF, Evasão e armas.'}</div>` : ''}${CPM ? (M ? cpCobModalHTML() : '') + cpVeicModalHTML() : ''}${
      CPM
        ? ''
        : mons.length
          ? `<label>Monstros da Oficina</label>${(() => {
              const P = pastasDoTipo('mon');
              return P.length
                ? `<select id="tk-mp" aria-label="Pasta dos monstros" style="margin-bottom:6px"><option value="">Todas as pastas</option>${P.map(p => `<option value="${esc(p)}">${'\u00a0\u00a0'.repeat(p.split('/').length - 1)}📁 ${esc(p.split('/').pop())}</option>`).join('')}</select>`
                : '';
            })()}<input` +
            ` id="tk-mq" type="search" placeholder="🔎 Procurar monstro" aria-label="Procurar monstro" style="margin-bottom:6px">` +
            `<div class="row" id="tk-ml" style="gap:6px;flex-wrap:wrap;margin-bottom:12px;max-height:180px;overflow:auto">${mons.map(h => `<button class="btn sm" data-a="mptokmon" data-id="${esc(h.id)}" data-p="${esc(h.pasta || '')}" data-n="${esc(semAc(h.nome))}">${h.img ? `<img src="${okImg(h.img)}" alt="" style="width:22px;height:22px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:4px">` : ''}${esc(h.nome || 'Monstro')} <span` + ` class="mute" style="font-weight:500">ND ${esc(h.nd || '0')}</span>` + `</button>`).join('')}</div>` +
            `<p class="mute" style="font-size:12px;margin:-6px 0 12px">Usa a quantidade e o "ocultar" abaixo. Já vem com PV, CA e a ficha do monstro.</p>`
          : `<p class="mute" style="font-size:13px;margin:0 0 12px">Monstros que você criar na Oficina de Homebrew aparecem aqui.</p>`
    }${!CPM && Object.keys(srdm()).length ? `<details id="tk-srd" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:600">📖 ${nomeDoBestiario()} (${Object.keys(srdm()).length})</summary>` + `<div style="margin-top:6px"><input id="tk-sq" type="search" placeholder="🔎 Nome, tipo ou nd5" aria-label="Procurar monstro do SRD" style="margin-bottom:4px">` + `<span class="srdc mute" style="font-size:12px"></span><div id="tk-sl" style="max-height:240px;overflow:auto">${srdListaHTML('tok')}</div>${creditoDoBestiario()}</div>` + `</details>` : ''}${CPM ? tkBibHTML() : tkGenHTML() + tkBibHTML()}${sem.length ? `<label>Personagens da mesa</label><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px">${sem.map(m => `<button class="btn sm" data-a="mpaddmembro" data-u="${esc(m.user_id)}">${esc((m.ficha && m.ficha.nome) || m.nick || 'Jogador')}</button>`).join('')}</div>` : ''}
` +
    ` <label style="margin-top:4px">Criatura ou objeto</label>
 <div class="mini">` +
    `<div><label for="tk-n">Nome</label><input id="tk-n" placeholder="${CPM ? 'Ex.: Booster, Segurança corporativo, Drone' : 'Ex.: Goblin, Baú, Dragão'}">` +
    `</div><div><label for="tk-q">Quantidade</label><input id="tk-q" type="number" min="1" max="20" value="1" inputmode="numeric">` +
    `</div><div class="tamg"><label for="tk-t">Tamanho</label>${tamSel('id="tk-t"', 1)}${tamCx(1)}</div></div>
 <label style="margin-top:8px">Cor</label>` +
    (`<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center">${CORES_MESA.map((c, i) => `<button class="mtcor${i === 0 ? ' on' : ''}" data-a="tkcor" data-v="${c}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}<input` +
      ` type="color" id="tk-c" value="${CORES_MESA[0]}" aria-label="Outra cor" style="width:44px;height:36px;padding:2px;min-height:36px">`) +
    (`</div>
 <div class="row" style="gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap"><label class="btn sm" style="cursor:pointer">Imagem` +
      ` (opcional)<input type="file" id="tk-f" accept="image/*" hidden>`) +
    (`</label><span class="mute" id="tk-fs" style="font-size:13px"></span></div>
 ${M ? '<label class="row" style="gap:8px;cursor:pointer;margin:10px 0 0"><input type="checkbox" ' + 'id="tk-o" style="width:20px;min-height:20px"> Ocultar dos jogadores (só você vê)</label>' : ''}<div` +
      ` class="mini" style="margin-top:8px">`) +
    `<div><label for="tk-pv">PV (opcional)</label><input id="tk-pv" type="number" inputmode="numeric" min="1">` +
    `</div><div><label for="tk-ca">${CPM ? 'PB da armadura (opcional)' : 'CA (opcional)'}</label><input id="tk-ca" type="number" inputmode="numeric" min="0">` +
    (`</div>${CPM ? '<div><label for="tk-ref">REF (iniciativa)</label><input id="tk-ref" type="number" ' + 'inputmode="numeric" min="0" max="15"></div>' : ''}</div>
` +
      ` <div class="row" style="justify-content:flex-end;margin-top:12px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="mptokcria">Colocar no mapa</button>` +
    `</div>`
  );
}
let tkImg = null;
document.addEventListener('change', e => {
  if (e.target.id === 'cpq-w') modal(cpAtqModalHTML({ w: +e.target.value }));
  else if (e.target.id === 'cpq-i') modal(cpAtqModalHTML({ i: +e.target.value }));
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.mpg;
  if (!k || !SES || !SES.souMestre) return;
  if (!MP.meta) MP.meta = { w: MP_DEF.w, h: MP_DEF.h, grade: { ...MP_DEF.grade }, v: 0, iv: 0, local: true };
  const g = (MP.meta.grade = mpG());
  if (k === 'on') g.on = e.target.checked;
  else if (k === 'cor') g.cor = e.target.value;
  else g[k] = Math.max(0, +e.target.value || 0);
  if (k === 'cel') {
    g.cel = Math.max(15, g.cel);
    const v = $('#mpg-celv');
    if (v) v.textContent = g.cel;
    ['ox', 'oy'].forEach(q => {
      const el = $('#mpg-' + q);
      if (el) {
        el.max = g.cel;
        if (g[q] > g.cel) {
          g[q] = 0;
          el.value = 0;
        }
      }
    });
  }
  mpGradeRender();
  mpToksRender();
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'mp-f' && t.files && t.files[0]) {
    const st = $('#mp-st');
    try {
      if (st) st.textContent = 'Preparando o mapa…';
      let u = await imgComprime(t.files[0], 2400, 0.82);
      if (u.length > 3300000) u = await imgComprime(t.files[0], 1800, 0.72);
      if (u.length > 3300000) u = await imgComprime(t.files[0], 1400, 0.65);
      if (st) st.textContent = 'Enviando…';
      await mpSalvaMapa(u);
      closeModal();
    } catch (err) {
      if (st) st.textContent = 'Não foi possível usar essa imagem. ' + ((err && err.message) || '');
    }
  }
  if (t.id === 'tkb-f' && t.files && t.files[0]) {
    try {
      TKB_IMG = await imgComprime(t.files[0], 160, 0.8);
      const p = $('#tkb-prev');
      if (p) p.innerHTML = `<img src="${TKB_IMG}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover">`;
    } catch (err) {}
    return;
  }
  if (t.dataset && t.dataset.mpimg1 && t.files && t.files[0]) {
    const tk = MP.toks.get(t.dataset.mpimg1);
    if (!tk) return;
    try {
      const u = await imgComprime(t.files[0], 160, 0.8);
      mpTrocaImg(tk, u);
    } catch (err) {
      sesAvisoTxt('Não foi possível abrir essa imagem.');
    }
    return;
  }
  if (t.id === 'tk-f' && t.files && t.files[0]) {
    try {
      tkImg = await imgComprime(t.files[0], 160, 0.8);
      const s = $('#tk-fs');
      if (s) s.textContent = 'Imagem pronta.';
    } catch (err) {
      const s = $('#tk-fs');
      if (s) s.textContent = 'Não foi possível abrir essa imagem.';
    }
  }
  if (t.dataset && t.dataset.mpimg2 && t.files && t.files[0]) {
    const tk = MP.toks.get(t.dataset.mpimg2);
    if (!tk) return;
    try {
      const u = await imgComprime(t.files[0], 160, 0.8);
      MP.imgs2[tk.id] = u;
      mpDadosSalva(tk, {}, { i2: u });
    } catch (err) {
      sesAvisoTxt('Não foi possível abrir essa imagem.');
    }
    return;
  }
  if (t.dataset && t.dataset.luz) {
    MP['luz' + (t.dataset.luz === 'r' ? 'R' : 'R2')] = Math.max(0, +t.value || 0);
    return;
  }
  if (t.dataset && t.dataset.iev) {
    const o = MO.m.get(t.dataset.iev);
    if (o) {
      const v = t.value === '' ? 0 : +t.value || 0;
      t.blur();
      moSalva({ ...o, dados: { ...o.dados, v } });
    }
    return;
  }
  if (t.dataset && t.dataset.mpst) {
    const tk = MP.toks.get(t.dataset.id);
    if (!tk) return;
    const k = t.dataset.mpst,
      v = k === 'nome2' ? t.value.trim().slice(0, 40) || undefined : t.value === '' ? undefined : Math.max(0, +t.value || 0);
    const p = { [k]: v };
    if (k === 'max' && v !== undefined && (tk.dados || {}).hp === undefined) p.hp = v;
    mpDadosSalva(tk, p);
    return;
  }
  if (t.dataset && t.dataset.mppub) {
    const tk = MP.toks.get(t.dataset.mppub);
    if (tk) mpDadosSalva(tk, { pub: t.checked ? 1 : undefined });
    return;
  }
  if (t.id === 'hb-img' && t.files && t.files[0] && hbe) {
    try {
      hbe.img = await imgComprime(t.files[0], 160, 0.8);
      renderHbe();
    } catch (err) {}
    return;
  }
  if (t.dataset && t.dataset.cmarea !== undefined) {
    try {
      localStorage.areaAuto = t.checked ? '1' : '0';
    } catch (e) {}
    return;
  }
  if (t.dataset && t.dataset.ef && EFT) {
    EFT[t.dataset.ef] = t.value;
    if (t.value === '') delete EFT[t.dataset.ef];
    return;
  }
  if (t.dataset && t.dataset.mselplano !== undefined && t.value) {
    const v = t.value;
    mselItens()
      .T.filter(mpPode)
      .forEach(tk => mpDadosSalva(tk, { plano: v === 'material' ? undefined : v, piscarEt: undefined }));
    t.value = '';
    return;
  }
  if (t.dataset && t.dataset.mpplano) {
    const tk = MP.toks.get(t.dataset.mpplano);
    if (!tk) return;
    const v = t.value;
    mpDadosSalva(tk, { plano: v === 'material' ? undefined : v, piscarEt: undefined });
    return;
  }
  if (t.dataset && t.dataset.aurapre && t.value) {
    const tk = MP.toks.get(t.dataset.aurapre);
    if (!tk) return;
    const v = t.value;
    t.value = '';
    if (v === 'custom') {
      modal(
        `<h3>✨ Aura personalizada</h3><div class="mini"><div style="grid-column:span 2"><label for="au-n">Nome</label>` +
          `<input id="au-n" maxlength="40" placeholder="Ex.: Aura de Gelo"></div><div><label for="au-r">Raio (m)</label>` +
          `<input id="au-r" type="number" min="0.5" step="0.5" value="3"></div></div><div class="mini"><div><label for="au-c">Cor</label>` +
          `<input id="au-c" type="color" value="#38bdf8" style="min-height:40px"></div><div><label for="au-s">Bônus nas salvaguardas de aliados dentro</label>` +
          `<input id="au-s" type="number" min="0" max="10" value="0"></div><div><label for="au-d">Resistência para quem estiver dentro</label>` +
          `<select id="au-d"><option value="">Nenhuma</option>${DTIPOS.map(x => `<option>${x}</option>`).join('')}<option value="físico">dano físico</option>` +
          (`<option value="todos">todo dano</option></select></div></div><p class="mute" style="font-size:13px;margin:6px 0 0">Os bônus valem para` +
            ` você e os aliados dentro dela.</p>`) +
          `<div class="row" style="justify-content:flex-end;gap:8px;margin-top:10px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
          `<button class="btn pri" data-a="auracria" data-v="${esc(tk.id)}">Criar</button></div>`
      );
      return;
    }
    const p = AURA_PRE[+v];
    if (!p) return;
    const L = [...((tk.dados || {}).auras || [])];
    L.push({ n: p[0], r: p[1], cor: p[2], sv: p[3] || 0 });
    mpDadosSalva(tk, { auras: L });
    return;
  }
  if (t.dataset && t.dataset.mpbarra) {
    const tk = MP.toks.get(t.dataset.mpbarra);
    if (tk) mpDadosSalva(tk, { barra: t.checked ? true : undefined });
    return;
  }
  if (t.dataset && t.dataset.mpvinv) {
    const tk = MP.toks.get(t.dataset.mpvinv);
    if (!tk) return;
    const v = t.value;
    mpDadosSalva(tk, { vinv: v === '' ? undefined : { on: true, r: +v || 0 } });
    return;
  }
  if (t.dataset && t.dataset.mptam) {
    const tk = MP.toks.get(t.dataset.mptam);
    if (!tk) return;
    tk.tam = +t.value || 1;
    mpSnap(tk);
    mpToksRender();
    const r = await tokCols(tk.id, { tam: tk.tam, x: tk.x, y: tk.y });
    if (r && r.error) sesAvisoTxt('Não foi possível mudar o tamanho: ' + r.error.message);
  }
});

mpReset();
/* ---------- diário da campanha ----------
   cada página é um objeto da sessão (tipo dia). O título fica em dados; o texto, na coluna grande, só é baixado ao abrir a página.
   oculto = só o mestre e quem escreveu leem, e quem garante isso é o banco */
const DIA_CAT = ['Sessões', 'Missões', 'Personagens', 'Lugares', 'Mundo', 'Outros'];
const diaL = () => [...MO.m.values()].filter(o => o.tipo === 'dia' && o.dados).sort((a, b) => (+b.dados.ts || 0) - (+a.dados.ts || 0));
function diaMd(t) {
  const il = s =>
    esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(])_(.+?)_(?=[\s.,;:)!?]|$)/g, '$1<i>$2</i>');
  let h = '',
    li = 0;
  String(t || '')
    .split('\n')
    .forEach(l => {
      const m = l.match(/^\s*[-•]\s+(.*)/);
      if (m) {
        h += (li ? '' : '<ul>') + '<li>' + il(m[1]) + '</li>';
        li = 1;
        return;
      }
      if (li) {
        h += '</ul>';
        li = 0;
      }
      const c = l.match(/^#{1,3}\s+(.*)/);
      h += c ? '<h4>' + il(c[1]) + '</h4>' : l.trim() ? '<p>' + il(l) + '</p>' : '';
    });
  return h + (li ? '</ul>' : '');
}
function diaListaHTML() {
  const q = semAc(DIA.q).trim(),
    L = diaL().filter(o => !q || semAc(o.dados.t + ' ' + o.dados.c + ' ' + (o.dados.r || '')).includes(q)),
    G = [...DIA_CAT, ...new Set(L.map(o => o.dados.c).filter(c => !DIA_CAT.includes(c)))];
  return L.length
    ? G.map(c => {
        const X = L.filter(o => (o.dados.c || 'Outros') === c);
        return X.length
          ? `<h4>${esc(c)}</h4>${X.map(o => `<button class="diai${o.id === DIA.id ? ' on' : ''}" data-a="diaabre" data-v="${esc(o.id)}"><b>${esc(o.dados.t || 'Sem título')}</b>${o.oculto ? `<span class="diao">${o.dono === SES.mestre ? 'só o mestre' : 'reservada'}</span>` : ''}${o.dados.r ? `<small>${esc(o.dados.r)}</small>` : ''}</button>`).join('')}`
          : '';
      }).join('')
    : `<p class="mute" style="font-size:14px;margin:8px 4px">${q ? 'Nenhuma página com isso.' : 'Nenhuma página ainda. Escreva o resumo da última sessão, um personagem que a mesa ' + 'conheceu ou um segredo só seu.'}</p>`;
}
function diaPagHTML() {
  const M = SES.souMestre;
  if (DIA.ed) {
    const d = DIA.ed;
    return (
      `<div class="diaed"><label for="dia-t">Título</label><input id="dia-t" maxlength="100" value="${esc(d.t)}" placeholder="Ex.: Sessão 4, a ponte de Valdoro">` +
      `<div class="mini" style="margin-top:8px"><div><label for="dia-c">Seção</label><select id="dia-c">${[...new Set([...DIA_CAT, d.c])].map(c => `<option${c === d.c ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select>` +
      `</div><div><label for="dia-o">Quem lê</label><select id="dia-o"><option value=""${d.o ? '' : ' selected'}>A mesa toda</option>` +
      `<option value="1"${d.o ? ' selected' : ''}>${M ? 'Só o mestre' : 'Só eu e o mestre'}</option></select>` +
      (`</div></div><label for="dia-x" style="margin-top:8px">Texto</label><textarea id="dia-x" maxlength="60000" placeholder="Escreva à vontade.` +
        ` # vira título, - vira lista, **negrito** e _itálico_.">${esc(d.x)}</textarea>`) +
      (`<p class="mute" id="dia-st" role="status" style="font-size:13px;margin:6px 0 0"></p><div class="row" style="justify-content:space-between;gap:8px;margin-top:10px">${d.id ? `<button class="btn ghost" data-a="diaapaga" data-v="${esc(d.id)}" style="color:var(--acc)">Apagar</button>` : '<span></span>'}<span` +
        ` class="row" style="gap:8px">`) +
      `<button class="btn" data-a="diacancela">Cancelar</button><button class="btn pri" data-a="diasalva">Salvar</button>` +
      `</span></div></div>`
    );
  }
  const o = DIA.id && MO.m.get(DIA.id);
  if (!o) return `<div class="diavz"><p>Escolha uma página para ler${diaL().length ? '' : ' ou comece a primeira'}.</p></div>`;
  const d = o.dados,
    c = DIA.tx.get(o.id),
    ok = c && c.v === d.ts;
  return (
    `<article class="diap"><button class="btn sm ghost diavolta" data-a="diafecha">‹ Páginas</button><div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:nowrap">` +
    `<h3 style="margin:0">${esc(d.t || 'Sem título')}</h3>${moPode(o) && ok ? `<button class="btn sm" data-a="diaedita">Editar</button>` : ''}</div>` +
    `<p class="mute" style="font-size:13px;margin:4px 0 12px">${esc(d.c || '')} · ${esc(nickMembro(o.dono))} · ${new Date(+d.ts || 0).toLocaleDateString('pt-BR')}${o.oculto ? ' · <b style="color:var(--gold)">' + (o.dono === SES.mestre ? 'só o mestre lê' : 'só ' + esc(nickMembro(o.dono)) + ' e o mestre leem') + '</b>' : ''}</p>` +
    `<div class="diatx">${ok ? diaMd(c.x) || '<p class="mute">Página em branco.</p>' : DIA.car === 'erro' ? '<p>Não foi possível abrir a página. <button class="btn sm" data-a="diaabre" data-v="' + esc(o.id) + '">Tentar de novo</button></p>' : '<p class="mute">Abrindo…</p>'}</div>` +
    `</article>`
  );
}
function diaHTML() {
  if (MO.off) return '<div class="info" style="margin-top:12px">O diário precisa da parte nova da mesa no banco.</div>';
  if (!MO.last) setTimeout(() => moCarrega().then(diaPinta), 0);
  return (
    `<div class="diag${DIA.id || DIA.ed ? ' lendo' : ''}" id="dia"><aside class="dial"><div class="row" style="gap:8px;flex-wrap:nowrap">` +
    `<input type="search" id="dia-q" value="${esc(DIA.q)}" placeholder="Buscar" aria-label="Buscar no diário">` +
    `<button class="btn pri" data-a="dianova">Nova página</button></div><div id="diaL">${diaListaHTML()}</div>` +
    `</aside><section class="card diac" id="diaP" aria-live="polite">${diaPagHTML()}</section></div>`
  );
}
/* repinta sem mexer no que está sendo escrito */
function diaPinta(tudo) {
  if (view !== 'sessao' || sesAba !== 'diario') return;
  const l = $('#diaL'),
    p = $('#diaP'),
    g = $('#dia');
  if (!l || !p) return;
  const h = diaListaHTML();
  if (l._h !== h) {
    l.innerHTML = h;
    l._h = h;
  }
  if (DIA.id && !MO.m.has(DIA.id) && !DIA.ed) DIA.id = '';
  g.classList.toggle('lendo', !!(DIA.id || DIA.ed));
  if (tudo || !DIA.ed) {
    const o = DIA.id && MO.m.get(DIA.id),
      c = o && DIA.tx.get(o.id);
    if (o && !DIA.ed && (!c || c.v !== o.dados.ts) && DIA.car !== o.id + o.dados.ts && DIA.car !== 'erro') diaBaixa(o);
    const x = diaPagHTML();
    if (tudo || p._h !== x) {
      p.innerHTML = x;
      p._h = x;
    }
  }
}
async function diaBaixa(o) {
  const k = o.id + o.dados.ts,
    v = o.dados.ts;
  DIA.car = k;
  let r;
  try {
    r = await SB.from('sessao_objs').select('grande').eq('id', o.id).maybeSingle();
  } catch (e) {
    r = { error: e };
  }
  if (!SES) return;
  if (!r || r.error || !r.data) DIA.car = 'erro';
  else {
    DIA.tx.set(o.id, { v, x: r.data.grande || '' });
    if (DIA.car === k) DIA.car = '';
  }
  diaPinta();
}
async function diaGrava() {
  const d = DIA.ed,
    t = $('#dia-t').value.trim(),
    x = $('#dia-x').value,
    c = $('#dia-c').value,
    oc = !!$('#dia-o').value,
    st = $('#dia-st');
  if (!t) {
    st.textContent = 'Dê um título para a página.';
    $('#dia-t').focus();
    return;
  }
  const b = $('[data-a=diasalva]');
  b.disabled = true;
  st.textContent = 'Salvando…';
  const ex = d.id && MO.m.get(d.id),
    id = d.id || 'dia-' + uid(),
    ts = Date.now(),
    dados = { t, c, ts, r: x.replace(/[#*_]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90) },
    o = { id, sessao: SES.id, tipo: 'dia', dono: ex ? ex.dono : SBuser.id, oculto: oc, dados };
  let r;
  try {
    r = ex
      ? await SB.from('sessao_objs').update({ dados, oculto: oc, grande: x, atualizado: new Date().toISOString() }).eq('id', id)
      : await SB.from('sessao_objs').insert({ ...o, grande: x });
  } catch (e) {
    r = { error: e };
  }
  if (r && r.error) {
    b.disabled = false;
    st.textContent = 'Não foi possível salvar: ' + (r.error.message || r.error) + '. O texto continua aqui.';
    return;
  }
  MO.m.set(id, o);
  movMarca(id);
  DIA.tx.set(id, { v: ts, x });
  DIA.ed = null;
  DIA.id = id;
  if (!oc) mpSend('obj', { o });
  else if (ex && !ex.oculto) mpSend('objdel', { id });
  moRender();
  diaPinta(true);
}
document.addEventListener('input', e => {
  if (e.target.id === 'dia-q') {
    DIA.q = e.target.value;
    const l = $('#diaL');
    if (l) {
      l.innerHTML = diaListaHTML();
      l._h = null;
    }
  }
});
/* ---------- chat da sessão ---------- */
async function sesPuxaChat(ini) {
  if (!SES || sesChatOff) return;
  const q = SB.from('sessao_chat').select('*').eq('sessao', SES.id);
  let r;
  try {
    r = ini ? await q.order('id', { ascending: false }).limit(60) : await q.gt('id', sesChatLast).order('id', { ascending: true }).limit(60);
  } catch (e) {
    return;
  }
  if (!r || !SES) return;
  if (r.error) {
    if (/sessao_chat|relation|does not exist|schema cache/i.test(r.error.message || '')) {
      sesChatOff = true;
      chatRender();
    }
    return;
  }
  const L = (r.data || []).filter(x => +x.id > sesChatLast).sort((a, b) => a.id - b.id);
  if (!L.length) return;
  L.forEach(x => {
    sesChatLast = Math.max(sesChatLast, +x.id);
    sesChat.push(x);
  });
  sesChat = sesChat.slice(-150);
  if (!ini) {
    const out = L.filter(x => x.user_id !== SBuser.id);
    if (out.length && view !== 'sessao' && !chatAberto) {
      sesNaoLidas += out.length;
      const m = out[out.length - 1];
      const el = sesAvisoEl();
      el.innerHTML = `💬 <b>${esc(m.nick || 'Jogador')}</b>${m.para ? ' (privada)' : ''}: ${esc(String(m.texto).slice(0, 140))}`;
      el.className = 'show';
      clearTimeout(el._t);
      el._t = setTimeout(() => (el.className = ''), 6000);
    }
  }
  chatRender();
}
function chatMsgsHTML() {
  if (sesChatOff)
    return (
      '<p class="mute" style="margin:0;font-size:14px">O chat ainda não foi ativado no banco. ' +
      'Peça para quem cuida do Supabase rodar o arquivo <b>supabase_chat.sql</b>.</p>'
    );
  if (!sesChat.length) return '<p class="mute" style="margin:0;font-size:14px">Nenhuma mensagem ainda. Diga oi para a mesa!</p>';
  let ant = '';
  return sesChat
    .map(x => {
      const eu = x.user_id === SBuser.id,
        mesmo = ant === x.user_id + (x.para || '');
      ant = x.user_id + (x.para || '');
      const mestre = SES && x.user_id === SES.mestre;
      return (
        `<div class="cmsg${eu ? ' eu' : ''}${mesmo ? ' seq' : ''}${x.para ? ' priv' : ''}">${mesmo ? '' : `<div class="cq"><b>${mestre ? '👑 ' : ''}${esc(x.nick || 'Jogador')}</b>${x.personagem ? ` <span>${esc(x.personagem)}</span>` : ''}${x.para ? ` <span class="cpv">${eu ? 'privada para ' + esc(chatQuem(x.para)) : 'só para você'}</span>` : ''} <time>${sesHora(x.criada)}</time>` + `</div>`}<div` +
        ` class="cb">${chatTx(x.texto)}</div>` +
        `</div>`
      );
    })
    .join('');
}
/* para quem vai a próxima mensagem: '' = todos */
const chatQuem = u => (u === SES.mestre ? 'Mestre' : nickMembro(u));
function chatParaHTML() {
  const L = sesMembros.filter(m => m.user_id !== SBuser.id);
  if (chatPara && !L.some(m => m.user_id === chatPara)) chatPara = '';
  return L.length
    ? `<label class="cpara${chatPara ? ' on' : ''}">Para <select data-chatpara aria-label="Para quem vai a mensagem">` +
        `<option value="">todos</option>${L.map(m => `<option value="${esc(m.user_id)}"${chatPara === m.user_id ? ' selected' : ''}>${esc(chatQuem(m.user_id))}</option>`).join('')}</select>${chatPara ? '<small>só vocês dois leem</small>' : ''}</label>`
    : '';
}
document.addEventListener('change', e => {
  if (!e.target.matches || !e.target.matches('[data-chatpara]')) return;
  chatPara = e.target.value;
  document.querySelectorAll('.cpara').forEach(x => {
    x.outerHTML = chatParaHTML();
  });
  document.querySelectorAll('.chatf input').forEach(i => (i.placeholder = chatPh()));
});
const chatPh = () => (chatPara ? 'Mensagem privada para ' + chatQuem(chatPara) + '…' : 'Mensagem para a mesa…');
function chatBoxHTML(id) {
  return `<div class="chatbox"><div class="clist" id="${id}" aria-live="polite">${chatMsgsHTML()}</div>${sesChatOff ? '' : `${chatParaHTML()}<form class="chatf" autocomplete="off"><input name="m" maxlength="1000" placeholder="${esc(chatPh())}" aria-label="Mensagem">` + `<button class="btn pri" type="submit">Enviar</button></form>`}</div>`;
}
function chatRender() {
  ['sesChatL', 'dockChatL'].forEach(id => {
    const el = $('#' + id);
    if (!el) return;
    const perto = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    el.innerHTML = chatMsgsHTML();
    if (perto || el.dataset.ini !== '1') {
      el.scrollTop = el.scrollHeight;
      el.dataset.ini = '1';
    }
  });
  sesDock();
}
async function chatEnvia(txt, para) {
  txt = String(txt || '')
    .trim()
    .slice(0, 1000);
  if (!txt || !SES || sesChatOff) return;
  const mf = (sesMembros.find(m => m.user_id === SBuser.id) || {}).ficha_id;
  const r = await SB.from('sessao_chat').insert({
    sessao: SES.id,
    user_id: SBuser.id,
    nick: sesNick(),
    personagem: (fichas[mf] && fichas[mf].nome) || '',
    texto: txt,
    ...(para ? { para } : {})
  });
  if (r && r.error) {
    if (para) {
      sesAvisoTxt(
        'Mensagem privada não enviada: ' + (/row-level|policy/i.test(r.error.message || '') ? 'essa pessoa não está mais na mesa.' : esc(r.error.message || ''))
      );
      return;
    }
    if (/sessao_chat|relation|does not exist|schema cache/i.test(r.error.message || '')) {
      sesChatOff = true;
      chatRender();
    } else sesAvisoTxt('Mensagem não enviada: ' + r.error.message);
    return;
  }
  sesPuxaChat();
}
function sesDock() {
  if (view === 'inicio') retPinta();
  let fab = $('#chatFab'),
    dock = $('#chatDock');
  const on = !!(SES && SBuser && view !== 'sessao' && sesMundo(SES) === modoSis());
  if (!on) {
    if (fab) fab.hidden = true;
    if (dock) dock.hidden = true;
    document.body.classList.remove('comchat');
    return;
  }
  if (!fab) {
    fab = document.createElement('button');
    fab.id = 'chatFab';
    fab.dataset.a = 'chatdock';
    document.body.appendChild(fab);
  }
  document.body.classList.add('comchat');
  fab.hidden = false;
  fab.setAttribute('aria-label', 'Chat da sessão' + (sesNaoLidas ? `, ${sesNaoLidas} novas` : ''));
  fab.innerHTML = `💬${sesNaoLidas ? `<span>${sesNaoLidas > 9 ? '9+' : sesNaoLidas}</span>` : ''}`;
  if (!chatAberto) {
    if (dock) dock.hidden = true;
    return;
  }
  if (!dock) {
    dock = document.createElement('section');
    dock.id = 'chatDock';
    dock.setAttribute('aria-label', 'Chat da sessão');
    document.body.appendChild(dock);
  }
  if (dock.hidden || !dock.dataset.s || dock.dataset.s !== SES.id) {
    dock.dataset.s = SES.id;
    dock.innerHTML =
      `<div class="row" style="justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px"><b style="min-width:0;overflow-wrap:anywhere">💬` +
      ` ${esc(SES.nome)}</b>` +
      `<button class="x" data-a="chatdock" aria-label="Fechar chat">×</button></div>${chatBoxHTML('dockChatL')}`;
    dock.hidden = false;
    const l = $('#dockChatL');
    if (l) {
      l.scrollTop = l.scrollHeight;
      l.dataset.ini = '1';
    }
  }
}
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id !== 'mp-vtt' || !t.files || !t.files[0]) return;
  const st = $('#mp-st'),
    diz = x => {
      if (st) st.textContent = x;
    };
  t.disabled = true;
  try {
    const V = await vttPoe(t.files[0], diz);
    closeModal();
    show({
      label: 'Mapa importado',
      total: V.W + ' × ' + V.H,
      det:
        V.paredes.length +
        ' paredes, ' +
        V.portas.length +
        ' portas e ' +
        V.luzes.length +
        ' luzes.' +
        (V.paredes.length ? ' A visão dinâmica foi ligada.' : '')
    });
  } catch (err) {
    diz('Não foi possível importar: ' + (err instanceof SyntaxError ? 'não é um arquivo Universal VTT' : err.message || err) + '.');
  }
  t.disabled = false;
  t.value = '';
});
document.addEventListener('submit', e => {
  const f = e.target.closest('.chatf');
  if (!f) return;
  e.preventDefault();
  const i = f.querySelector('input');
  const t = i.value;
  i.value = '';
  chatEnvia(t, chatPara);
  i.focus();
});
async function verMembro(u) {
  if (!SES || !SB) {
    location.hash = 'sessao';
    return;
  }
  const m = sesMembros.find(x => x.user_id === u) || {};
  if (u === SBuser.id && m.ficha_id && fichas[m.ficha_id]) {
    openFicha(m.ficha_id);
    return;
  }
  view = 'ficha';
  ['inicio', 'nova', 'ficha', 'oficina', 'tomo', 'sessoes', 'sessao', 'novidades', 'conta'].forEach(v => ($('#v-' + v).hidden = v !== 'ficha'));
  document.body.dataset.view = 'ficha';
  $('#v-ficha').innerHTML = '<div class="info" style="margin-top:20px">Carregando ficha…</div>';
  try {
    const r = await SB.rpc('ficha_da_sessao', { p_sessao: SES.id, p_user: u });
    if (r.error) throw r.error;
    const d = r.data;
    if (!d || d.deleted) throw 0;
    RO = true;
    RO_INFO = { dono: m.nick || '', volta: 'sessao' };
    const f = norm(clone(d));
    f.id = RO_ID;
    fichas[RO_ID] = f;
    cur = RO_ID;
    if (mundoDe(f) !== modoSis()) {
      PF.sis = mundoDe(f);
      try {
        localStorage.setItem(PF_K, JSON.stringify(PF));
      } catch (e) {}
      document.documentElement.dataset.sis = modoSis();
    }
    document.body.classList.add('ro');
    tab = 'geral';
    renderFicha();
    scrollTo(0, 0);
  } catch (e) {
    RO_INFO = { volta: 'sessao' };
    $('#v-ficha').innerHTML =
      `<div class="info" style="margin-top:20px">Não foi possível abrir essa ficha.<br><button class="btn sm" data-a="versair" style="margin-top:8px">Voltar` +
      ` à sessão</button>` +
      `</div>`;
  }
}
