const TOKENS_GENERICOS = [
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
const TOKENS_PRONTOS_CATEGORIAS = [...new Set(TOKENS_GENERICOS.map(x => x[0]))];
/* Arte dos tokens genéricos: cenário, luz e figura em relevo, desenhados na hora. As silhuetas são do game-icons.net (CC BY 3.0). */
const misturaCores = (a, b, k) => {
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
const arteDeTokenSorte = s => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
};
const ARTE_DE_TOKEN_CENA = {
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
function arteDeTokenCena(pincel, cenario, sorteio) {
  const [corDoCeu, corDoMeio, corDoFundo, corDaFrente] = ARTE_DE_TOKEN_CENA[cenario] || ARTE_DE_TOKEN_CENA.pedra,
    tamanho = 256,
    lx = 88,
    ly = 78;
  let q = pincel.createRadialGradient(lx, ly, 4, lx + 20, ly + 36, 200);
  q.addColorStop(0, corDoCeu);
  q.addColorStop(0.3, misturaCores(corDoCeu, corDoMeio, 0.62));
  q.addColorStop(0.62, corDoMeio);
  q.addColorStop(1, corDoFundo);
  pincel.fillStyle = q;
  pincel.fillRect(0, 0, tamanho, tamanho);
  /* raios de luz */
  pincel.save();
  pincel.translate(lx, ly);
  pincel.globalAlpha = 0.1;
  pincel.fillStyle = '#fff';
  for (let i = 0; i < 11; i++) {
    const a = i * 0.571 + sorteio() * 0.3,
      w = 0.05 + sorteio() * 0.09;
    pincel.beginPath();
    pincel.moveTo(0, 0);
    pincel.lineTo(Math.cos(a - w) * 300, Math.sin(a - w) * 300);
    pincel.lineTo(Math.cos(a + w) * 300, Math.sin(a + w) * 300);
    pincel.fill();
  }
  pincel.restore();
  /* relevo ao fundo, três camadas cada vez mais escuras */
  const serra = (y, amp, n, cor, tipo) => {
    pincel.fillStyle = cor;
    pincel.beginPath();
    pincel.moveTo(0, tamanho);
    pincel.lineTo(0, y);
    const passo = tamanho / n;
    for (let i = 0; i <= n; i++) {
      const x = i * passo,
        h = y - sorteio() * amp;
      if (tipo === 'pinho') {
        pincel.lineTo(x - passo * 0.5, y + 6);
        pincel.lineTo(x - passo * 0.28, h + amp * 0.55);
        pincel.lineTo(x - passo * 0.36, h + amp * 0.55);
        pincel.lineTo(x - passo * 0.12, h);
        pincel.lineTo(x + passo * 0.12, h + amp * 0.55);
        pincel.lineTo(x + passo * 0.04, h + amp * 0.55);
        pincel.lineTo(x + passo * 0.28, y + 6);
      } else if (tipo === 'onda') pincel.quadraticCurveTo(x - passo * 0.5, h - amp * 0.7, x, y);
      else if (tipo === 'arco') {
        pincel.lineTo(x - passo * 0.36, y);
        pincel.lineTo(x - passo * 0.36, y - amp * 0.8);
        pincel.arc(x, y - amp * 0.8, passo * 0.3, Math.PI, 0, true);
        pincel.lineTo(x + passo * 0.36, y);
      } else pincel.lineTo(x - passo * sorteio() * 0.3, h);
    }
    pincel.lineTo(tamanho, tamanho);
    pincel.fill();
  };
  const T = { mata: 'pinho', neve: 'pinho', mar: 'onda', cripta: 'arco', salao: 'arco' }[cenario] || '';
  pincel.globalAlpha = 0.5;
  serra(150, T ? 46 : 62, T === 'arco' ? 4 : T === 'pinho' ? 8 : 6, misturaCores(corDoMeio, corDoFundo, 0.55), T);
  pincel.globalAlpha = 0.72;
  serra(182, T ? 40 : 44, T === 'arco' ? 3 : T === 'pinho' ? 6 : 5, corDoFundo, T);
  pincel.globalAlpha = 0.95;
  serra(220, T === 'arco' ? 0 : 20, T === 'pinho' ? 9 : 5, corDaFrente, T === 'arco' ? '' : T);
  /* poeira, brasas ou neve no ar */
  for (let i = 0; i < 46; i++) {
    pincel.globalAlpha = 0.12 + sorteio() * 0.4;
    pincel.fillStyle = corDoCeu;
    const r = 0.5 + sorteio() * sorteio() * 2.6;
    pincel.beginPath();
    pincel.arc(sorteio() * tamanho, sorteio() * tamanho, r, 0, 7);
    pincel.fill();
  }
  pincel.globalAlpha = 1;
}
/* um degradê com as cores de cada ponto: [[0, cor], [1, cor]] */
function degrade(gradiente, paradas) {
  paradas.forEach(([ponto, cor]) => gradiente.addColorStop(ponto, cor));
  return gradiente;
}
function pintaSombraEHalo(pincel) {
  pincel.fillStyle = degrade(pincel.createRadialGradient(128, 222, 4, 128, 222, 84), [
    [0, 'rgba(0,0,0,.6)'],
    [1, 'rgba(0,0,0,0)']
  ]);
  pincel.save();
  pincel.translate(0, 155);
  pincel.scale(1, 0.3);
  pincel.fillRect(0, 0, 256, 512);
  pincel.restore();
  pincel.fillStyle = degrade(pincel.createRadialGradient(124, 118, 20, 124, 122, 112), [
    [0, 'rgba(255,240,210,.34)'],
    [1, 'rgba(255,240,210,0)']
  ]);
  pincel.fillRect(0, 0, 256, 256);
}
/* textura de pelo, metal ou pedra conforme o acaso da figura */
function pintaPinceladas(pincel, R_) {
  pincel.globalAlpha = 0.16;
  pincel.lineCap = 'round';
  for (let i = 0; i < 150; i++) {
    const x = R_() * 512,
      y = R_() * 512,
      l = 14 + R_() * 44,
      a = 0.9 + R_() * 0.7;
    pincel.strokeStyle = R_() < 0.5 ? '#fff3d6' : '#12070a';
    pincel.lineWidth = 1 + R_() * 3.4;
    pincel.beginPath();
    pincel.moveTo(x, y);
    pincel.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 6, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l);
    pincel.stroke();
  }
  pincel.globalAlpha = 1;
}
function pintaArteDoToken(cor, tamanho, pincel, sorteio, d) {
  if (!d) return;
  const figura = new Path2D(d),
    e = 186 / 512,
    o = 35,
    poe = (dx, dy) => {
      pincel.save();
      pincel.translate(o + dx, o + 4 + dy);
      pincel.scale(e, e);
    };
  const claro = misturaCores(cor, '#fff4dc', 0.74),
    meio = misturaCores(cor, '#ffffff', 0.2),
    fundo = misturaCores(cor, '#0b0710', 0.5);
  pintaSombraEHalo(pincel);
  /* contorno escuro com sombra projetada */
  poe(0, 0);
  pincel.shadowColor = 'rgba(0,0,0,.75)';
  pincel.shadowBlur = (14 * tamanho) / 256;
  pincel.shadowOffsetX = (4 * tamanho) / 256;
  pincel.shadowOffsetY = (7 * tamanho) / 256;
  pincel.lineJoin = 'round';
  pincel.strokeStyle = '#0b0608';
  pincel.lineWidth = 19;
  pincel.stroke(figura);
  pincel.restore();
  /* espessura */
  poe(2.6, 3.6);
  pincel.fillStyle = '#0b0608';
  pincel.fill(figura);
  pincel.restore();
  poe(1.3, 1.8);
  pincel.fillStyle = fundo;
  pincel.fill(figura);
  pincel.restore();
  /* corpo com luz de cima */
  poe(0, 0);
  pincel.fillStyle = degrade(pincel.createLinearGradient(90, 10, 330, 510), [
    [0, claro],
    [0.38, meio],
    [0.72, cor],
    [1, fundo]
  ]);
  pincel.fill(figura);
  pincel.clip(figura);
  pincel.fillStyle = degrade(pincel.createRadialGradient(150, 110, 10, 170, 150, 300), [
    [0, 'rgba(255,250,235,.62)'],
    [0.5, 'rgba(255,240,210,.12)'],
    [1, 'rgba(0,0,0,.18)']
  ]);
  pincel.fillRect(0, 0, 512, 512);
  pintaPinceladas(pincel, sorteio);
  /* fio de luz na borda */
  pincel.strokeStyle = 'rgba(255,248,228,.8)';
  pincel.lineWidth = 5;
  pincel.translate(-3.5, -4.5);
  pincel.stroke(figura);
  pincel.translate(7, 9);
  pincel.strokeStyle = 'rgba(10,4,8,.5)';
  pincel.lineWidth = 7;
  pincel.stroke(figura);
  pincel.restore();
}
function arteDeTokenDesenha(ic, cor, cena, tamanho = 256) {
  const elemento = document.createElement('canvas');
  elemento.width = elemento.height = tamanho;
  const pincel = elemento.getContext('2d');
  pincel.scale(tamanho / 256, tamanho / 256);
  const R_ = arteDeTokenSorte(ic + cor + cena);
  pincel.save();
  pincel.beginPath();
  pincel.arc(128, 128, 128, 0, 7);
  pincel.clip();
  arteDeTokenCena(pincel, cena, R_);
  const d = (window.TKA_P || {})[ic];
  pintaArteDoToken(cor, tamanho, pincel, R_, d);
  /* vinheta e aro gravado */
  let v = pincel.createRadialGradient(128, 120, 78, 128, 128, 130);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.62)');
  pincel.fillStyle = v;
  pincel.fillRect(0, 0, 256, 256);
  const aro = pincel.createLinearGradient(30, 20, 220, 240);
  aro.addColorStop(0, '#f6dfa8');
  aro.addColorStop(0.3, '#8d6a32');
  aro.addColorStop(0.52, '#e9cb85');
  aro.addColorStop(0.78, '#5b3f1c');
  aro.addColorStop(1, '#c79f55');
  pincel.strokeStyle = '#0a0605';
  pincel.lineWidth = 11;
  pincel.beginPath();
  pincel.arc(128, 128, 122.5, 0, 7);
  pincel.stroke();
  pincel.strokeStyle = aro;
  pincel.lineWidth = 6.5;
  pincel.beginPath();
  pincel.arc(128, 128, 123, 0, 7);
  pincel.stroke();
  pincel.strokeStyle = 'rgba(255,246,220,.5)';
  pincel.lineWidth = 1;
  pincel.beginPath();
  pincel.arc(128, 128, 119.4, 0, 7);
  pincel.stroke();
  pincel.restore();
  return elemento;
}
const BANCO_DE_TOKENS_CACHE = {};
function arteDeTokenURL(ic, cor, cena, S_ = 256) {
  const k = [ic, cor, cena, S_].join();
  if (BANCO_DE_TOKENS_CACHE[k]) return BANCO_DE_TOKENS_CACHE[k];
  try {
    const u = arteDeTokenDesenha(ic, cor, cena, S_).toDataURL('image/webp', 0.88);
    if (window.TKA_P) BANCO_DE_TOKENS_CACHE[k] = u;
    return u;
  } catch (e) {
    return null;
  }
}
const imagemGenerica = (x, S_) => (x ? arteDeTokenURL(x[2], x[4], x[5], S_) : null),
  tokenGenericoN = n => TOKENS_GENERICOS.find(x => x[1] === n);
/* monstros: primeiro pelo nome, depois pelo tipo; dragões saem na cor deles */
const ARTE_DE_TOKEN_MONSTRO = [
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
  ARTE_DE_TOKEN_TIPO = {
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
  ARTE_DE_TOKEN_ARRASTA = [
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
function arteDoMonstro(m, tamanho) {
  const busca = tiraAcentos(m.nome || ''),
    t = String(m.tipoM || ''),
    q = ARTE_DE_TOKEN_MONSTRO.find(([r]) => r.test(busca));
  let x = q && tokenGenericoN(q[1]);
  if (x && x[1] === 'Dragão') {
    const c = ARTE_DE_TOKEN_ARRASTA.find(([r]) => r.test(busca));
    return c ? arteDeTokenURL(x[2], c[1], c[2], tamanho) : imagemGenerica(x, tamanho);
  }
  if (!x) {
    const k = Object.keys(ARTE_DE_TOKEN_TIPO).find(k => t.includes(k));
    x = tokenGenericoN(ARTE_DE_TOKEN_TIPO[k] || 'Homem-fera');
  }
  return imagemGenerica(x, tamanho);
}
/* as miniaturas são desenhadas aos poucos, só quando a grade está aberta */
function tkGenHTML() {
  return (
    `<details id="tk-gen" style="margin-bottom:12px">` +
    `<summary style="cursor:pointer;font-weight:600">🧩 Tokens genéricos (${TOKENS_GENERICOS.length})</summary>` +
    `<div style="margin-top:6px"><div class="chips" style="gap:4px;margin-bottom:6px">` +
    `<button class="chip on" data-a="tkgcat" data-v="">Todos</button>` +
    TOKENS_PRONTOS_CATEGORIAS.map(c => `<button class="chip" data-a="tkgcat" data-v="${esc(c)}">${esc(c)}</button>`).join('') +
    `</div>` +
    `<input id="tk-gq" type="search" placeholder="🔎 Procurar (ex.: cavalo, baú, horse)" aria-label="Procurar token genérico"` +
    ` style="margin-bottom:6px"><div class="tkgrid" id="tk-gl">` +
    TOKENS_GENERICOS.map(
      (x, i) =>
        // o nome do desenho é em inglês (horse-head, treasure-chest): a busca também acha "horse" ou "chest"
        `<div class="tkg" data-c="${esc(x[0])}" data-n="${esc(tiraAcentos(x[1]) + ' ' + String(x[2] || '').replace(/-/g, ' '))}">` +
        `<button data-a="tkgcria" data-i="${i}" title="Colocar ${esc(x[1])} no mapa"><img class="tkgi" data-tka="${i}" alt="">` +
        `<span class="tkgn">${esc(x[1])}</span></button>` +
        `<button class="tkgs" data-a="tkgsalva" data-i="${i}" title="Guardar na sua biblioteca"` +
        ` aria-label="Guardar ${esc(x[1])} na biblioteca">⭐</button></div>`
    ).join('') +
    `</div>` +
    `<p class="mute" style="font-size:12px;margin:6px 0 0">Usa a quantidade e o "ocultar" abaixo. ⭐ guarda na sua` +
    ` biblioteca para personalizar.</p></div></details>`
  );
}
limpaMapa();
/* ---------- diário da campanha ----------
   cada página é um objeto da sessão (tipo dia). O título fica em dados; o texto, na coluna grande, só é baixado ao abrir a página.
   oculto = só o mestre e quem escreveu leem, e quem garante isso é o banco */
