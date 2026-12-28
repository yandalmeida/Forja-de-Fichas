/* ---- magias e ataques em área: posicionar e achar os atingidos ---- */
const AREA_FIX = {
  'esfera flamejante': { f: 'cubo', m: 4.5, livre: 1, lab: 'Esfera e 1,5 m ao redor' },
  'presença régia': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m' },
  'guardião da fé': { f: 'circ', m: 3, lab: 'Guardião e 3 m ao redor' },
  'globo de invulnerabilidade': { f: 'circ', m: 3, em: 1, lab: 'Barreira de 3 m ao seu redor' },
  'campo antimagia': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m' },
  'queimadura de aganazzar': { f: 'linha', m: 9, w: 1.5, lab: 'Linha de 9 m' },
  'infusão cáustica de tasha': { f: 'linha', m: 9, w: 1.5, lab: 'Linha de 9 m' },
  'criar fogueira': { f: 'cubo', m: 1.5, livre: 1, lab: 'Quadrado de 1,5 m' },
  'esfera tempestuosa': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'muralha de água': { f: 'linha', m: 9, w: 0.3, livre: 1, muro: 1, lab: 'Muralha de 9 m' },
  'muralha de gelo': { f: 'linha', m: 30, w: 0.3, livre: 1, muro: 1, anel: 3, lab: 'Muralha de 30 m (ou globo de 6 m)' },
  'onda destrutiva': { f: 'circ', m: 9, em: 1, lab: 'Emanação de 9 m' },
  'tempestade de radiância': { f: 'circ', m: 3, lab: 'Cilindro de 3 m de raio' },
  'explosão de espadas': { f: 'circ', m: 1.5, em: 1, lab: 'Emanação de 1,5 m' },
  'tremor de terra': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m' },
  'passo trovejante': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m (de onde você sai)' },
  'onda gigante': { f: 'linha', m: 9, w: 3, livre: 1, lab: 'Onda de 9 m × 3 m' },
  'diabo de poeira': { f: 'cubo', m: 1.5, livre: 1, lab: 'Cubo de 1,5 m' },
  'meteoros minúsculos de melf': { f: 'circ', m: 1.5, lab: 'Esfera de 1,5 m de raio' },
  // o raio cai num ponto sob a nuvem e atinge quem está a até 1,5 m dele; os 18 m do texto são a nuvem, não a área do dano
  // alc: até onde o ponto pode ir (2024: nuvem até 36 m + 18 m de raio; 2014: a nuvem fica bem acima de você, 18 m de raio)
  'convocar relâmpagos': { f: 'circ', m: 1.5, alc: 54, alc14: 18, lab: 'Raio de 1,5 m em volta do ponto (sob a nuvem de 18 m)' },
  'chuva de espinhos': { f: 'circ', m: 1.5, livre: 1, lab: '1,5 m ao redor do alvo' },
  'muralha de areia': { f: 'linha', m: 9, w: 3, livre: 1, muro: 1, lab: 'Muralha de 9 m × 3 m' },
  'muralha prismática': { f: 'linha', m: 27, w: 0.3, livre: 1, muro: 1, anel: 4.5, lab: 'Muralha de 27 m (ou globo de 9 m)' },
  'terra em erupção': { f: 'cubo', m: 6, livre: 1, lab: 'Cubo de 6 m' },
  'transmutar rocha': { f: 'cubo', m: 12, livre: 1, lab: 'Cubo de 12 m' },
  'vento protetor': { f: 'circ', m: 3, em: 1, lab: 'Vento de 3 m ao seu redor' },
  'concha antivida': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m' },
  'círculo mágico': { f: 'circ', m: 3, lab: 'Cilindro de 3 m de raio' },
  'luz do dia': { f: 'circ', m: 18, lab: 'Esfera de 18 m de raio' },
  consagrar: { f: 'circ', m: 18, lab: 'Área de até 18 m de raio' },
  'zona da verdade': { f: 'circ', m: 4.5, lab: 'Esfera de 4,5 m de raio' },
  'acalmar emoções': { f: 'circ', m: 6, lab: 'Esfera de 6 m de raio' },
  'inverter a gravidade': { f: 'circ', m: 15, lab: 'Cilindro de 15 m de raio' },
  'controlar ventos': { f: 'cubo', m: 30, livre: 1, lab: 'Cubo de 30 m' },
  'controlar água': { f: 'cubo', m: 30, livre: 1, lab: 'Cubo de até 30 m' },
  'encarceramento instantâneo': { f: 'cubo', m: 6, livre: 1, lab: 'Jaula de até 6 m' },
  'investidura de vento': { f: 'cubo', m: 4.5, livre: 1, lab: 'Redemoinho de 4,5 m' },
  'murchar e florescer': { f: 'circ', m: 3, lab: 'Esfera de 3 m de raio' },
  'pulso arcano': { f: 'circ', m: 3, em: 1, lab: 'Emanação de 3 m' },
  'palavra de radiância': { f: 'circ', m: 1.5, em: 1, lab: 'Emanação de 1,5 m' }
};
/* metros do alcance de uma magia do catálogo ("36 m"); 0 quando é pessoal, toque ou sem número */
function metrosDoAlcanceDaMagia(doLivro) {
  const texto = String((doLivro && doLivro.a) || '');
  if (/pessoal|toque|si mesmo/i.test(texto)) return 0;
  const achado = texto.match(/(\d+(?:[.,]\d+)?)\s*m\b/i);
  return achado ? +achado[1].replace(',', '.') : 0;
}
function areaDe(txt, nome) {
  const fx = nome && AREA_FIX[String(nome).toLowerCase()];
  if (fx) return { ...fx };
  txt = String(txt || '').replace(/<[^>]+>|[_*]/g, ' ');
  const numero = x => +String(x).replace(',', '.');
  let achado;
  if ((achado = txt.match(/(muralha|parede)[^.]{0,160}?(\d+(?:[.,]\d+)?)\s*m de comprimento/i))) {
    const e = txt.match(/(\d+(?:[.,]\d+)?)\s*(m|cm) de espessura/i),
      an = txt.match(/anel[^.]{0,40}?(\d+(?:[.,]\d+)?)\s*m de diâmetro/i);
    let w = e ? (e[2] === 'cm' ? numero(e[1]) / 100 : numero(e[1])) : 1.5;
    return {
      f: 'linha',
      m: numero(achado[2]),
      w: Math.max(0.3, w),
      livre: 1,
      muro: 1,
      anel: an ? numero(an[1]) / 2 : 0,
      lab: 'Muralha de ' + achado[2] + ' m' + (an ? ' (ou anel de ' + an[1] + ' m)' : '')
    };
  }
  if (/^muralha|^parede/i.test(String(nome || '')) && (achado = txt.match(/(\d+(?:[.,]\d+)?)\s*m de comprimento/i))) {
    const e = txt.match(/(\d+(?:[.,]\d+)?)\s*(m|cm) de espessura/i),
      an = txt.match(/(?:anel|c[íi]rculo)[^.]{0,40}?(\d+(?:[.,]\d+)?)\s*m de di[âa]metro/i);
    return {
      f: 'linha',
      m: numero(achado[1]),
      w: e ? Math.max(0.3, e[2] === 'cm' ? numero(e[1]) / 100 : numero(e[1])) : 1.5,
      livre: 1,
      muro: 1,
      anel: an ? numero(an[1]) / 2 : 0,
      lab: 'Muralha de ' + achado[1] + ' m' + (an ? ' (ou anel de ' + an[1] + ' m)' : '')
    };
  }
  if ((achado = txt.match(/(?:cada|todas as)\s+(?:outra\s+)?criaturas?[^.]{0,50}?a até (\d+(?:[.,]\d+)?)\s*m de você/i)))
    return { f: 'circ', m: numero(achado[1]), em: true, lab: 'Emanação de ' + achado[1] + ' m' };
  // "criaturas a até 6 m de um ponto que você escolhe" (Sono de 2014): esfera em volta do ponto
  if ((achado = txt.match(/criaturas?[^.]{0,30}?a até (\d+(?:[.,]\d+)?)\s*m de um ponto/i)))
    return { f: 'circ', m: numero(achado[1]), lab: 'Esfera de ' + achado[1] + ' m de raio' };
  if ((achado = txt.match(/linha[^.]{0,60}?(\d+(?:[.,]\d+)?)\s*m de comprimento e (\d+(?:[.,]\d+)?)\s*m de largura/i)))
    return { f: 'linha', m: numero(achado[1]), w: numero(achado[2]), lab: 'Linha de ' + achado[1] + ' m × ' + achado[2] + ' m' };
  // a mesma linha escrita ao contrário ("Linha de 1,5 m de largura e 18 m de comprimento", Raio Solar)
  if ((achado = txt.match(/linha[^.]{0,60}?(\d+(?:[.,]\d+)?)\s*m de largura e (\d+(?:[.,]\d+)?)\s*m de comprimento/i)))
    return { f: 'linha', m: numero(achado[2]), w: numero(achado[1]), lab: 'Linha de ' + achado[2] + ' m × ' + achado[1] + ' m' };
  if ((achado = txt.match(/(esfera|cilindro|c[íi]rculo|emana[çc][ãa]o)[^.]{0,60}?(\d+(?:[.,]\d+)?)\s*m de raio/i))) {
    const em = /^emana/i.test(achado[1]);
    return { f: 'circ', m: numero(achado[2]), em, lab: achado[1][0].toUpperCase() + achado[1].slice(1).toLowerCase() + ' de ' + achado[2] + ' m de raio' };
  }
  if ((achado = txt.match(/(esfera|cilindro|emana[çc][ãa]o|cone|cubo|linha)\s+(?:de|com)\s+(\d+(?:[.,]\d+)?)\s*m\b/i))) {
    const k = achado[1].toLowerCase(),
      v = numero(achado[2]);
    if (!v) return null;
    return {
      f: k.startsWith('cone') ? 'cone' : k.startsWith('cubo') ? 'cubo' : k.startsWith('linha') ? 'linha' : 'circ',
      m: v,
      em: k.startsWith('emana'),
      lab: achado[1][0].toUpperCase() + achado[1].slice(1).toLowerCase() + ' de ' + achado[2] + ' m' + (/^(esfera|cilindro|emana)/i.test(k) ? ' de raio' : '')
    };
  }
  if ((achado = txt.match(/quadrado de (\d+(?:[.,]\d+)?)\s*m/i))) return { f: 'cubo', m: numero(achado[1]), livre: 1, lab: 'Quadrado de ' + achado[1] + ' m' };
  if ((achado = txt.match(/cubos? de (\d+(?:[.,]\d+)?)\s*m/i))) return { f: 'cubo', m: numero(achado[1]), livre: 1, lab: 'Cubo de ' + achado[1] + ' m' };
  if ((achado = txt.match(/raio de (\d+(?:[.,]\d+)?)\s*m\b/i))) return { f: 'circ', m: numero(achado[1]), lab: 'Raio de ' + achado[1] + ' m' };
  return null;
}
const areaMarcaSozinha = () => {
  try {
    return localStorage.areaAuto !== '0';
  } catch (e) {
    return true;
  }
};

function meuTokenNaCena() {
  return [...MAPA.toks.values()].find(t => t.membro === usuarioLogado.id) || null;
}
