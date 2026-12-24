/* ================= EXPORTAR A FICHA PARA PDF =================
   A ficha é escrita num modelo de PDF preenchível (campos de formulário, como a ficha oficial de D&D 5e).
   Tudo acontece no aparelho de quem exporta: o PDF não é enviado para lugar nenhum.
   1) fichaPdfValores diz o que vai em cada campo (nomes exatos do modelo; atenção aos espaços no fim de alguns)
   2) fichaPdfGera abre o modelo, preenche os campos e devolve os bytes do PDF
   3) baixaFichaPdf entrega o arquivo para baixar (ou mostra o erro na tela) */

const FICHA_PDF_MODELO = 'modelos/ficha5e.pdf';
const SIGLA_ATRIBUTO = { for: 'FOR', des: 'DES', con: 'CON', int: 'INT', sab: 'SAB', car: 'CAR' };

// atributo, campo do valor, campo do modificador (os espaços no fim são do próprio modelo)
const FP_ATRIBUTOS = [
  ['for', 'STR', 'STRmod'],
  ['des', 'DEX', 'DEXmod '],
  ['con', 'CON', 'CONmod'],
  ['int', 'INT', 'INTmod'],
  ['sab', 'WIS', 'WISmod'],
  ['car', 'CHA', 'CHamod']
];
const FP_SALVAGUARDAS = [
  ['for', 'ST Strength'],
  ['des', 'ST Dexterity'],
  ['con', 'ST Constitution'],
  ['int', 'ST Intelligence'],
  ['sab', 'ST Wisdom'],
  ['car', 'ST Charisma']
];
// nome do campo (com o espaço do modelo) e chave da perícia no motor (SK)
const FP_PERICIAS = [
  ['Acrobatics', 'acro'],
  ['Animal', 'ades'],
  ['Arcana', 'arca'],
  ['Athletics', 'atle'],
  ['Deception ', 'enga'],
  ['History ', 'hist'],
  ['Insight', 'intu'],
  ['Intimidation', 'inti'],
  ['Investigation ', 'inve'],
  ['Medicine', 'medi'],
  ['Nature', 'natu'],
  ['Perception ', 'perc'],
  ['Performance', 'atua'],
  ['Persuasion', 'pers'],
  ['Religion', 'reli'],
  ['SleightofHand', 'pres'],
  ['Stealth ', 'furt'],
  ['Survival', 'sobr']
];
// as três armas do modelo: nome, bônus de ataque, dano (os espaços são do modelo)
const FP_ARMAS = [
  ['Wpn Name', 'Wpn1 AtkBonus', 'Wpn1 Damage'],
  ['Wpn Name 2', 'Wpn2 AtkBonus ', 'Wpn2 Damage '],
  ['Wpn Name 3', 'Wpn3 AtkBonus  ', 'Wpn3 Damage ']
];

/* Valores de cada campo, a partir dos números que a ficha já calcula (calc). Só texto: o modelo
   guarda texto nos campos. Campos vazios ficam em branco, para não mostrar um zero que não existe. */
export function fichaPdfValores(f, c) {
  const pv = f.pv || {};
  const V = {
    CharacterName: f.nome || '',
    ClassLevel: linhaDasClasses(f),
    Background: antecedenteDe(f).n,
    'Race ': especieDe(f).n,
    PlayerName: f.jogador || '',
    Alignment: f.alinhamento || '',
    ProfBonus: comSinal(c.pb),
    AC: String(c.ca),
    Initiative: comSinal(c.ini),
    Speed: c.desl != null ? c.desl + ' m' : '',
    HPMax: String(c.pv),
    HPCurrent: pv.atual != null ? String(pv.atual) : '',
    HPTemp: pv.temp ? String(pv.temp) : '',
    Passive: String(c.pas),
    ProficienciesLang: (f.idiomas || []).join(', '),
    Equipment: f.equip || ''
  };
  FP_ATRIBUTOS.forEach(([a, campo, mod]) => {
    V[campo] = String(c.at[a]);
    V[mod] = comSinal(c.m[a]);
  });
  FP_SALVAGUARDAS.forEach(([a, campo]) => {
    V[campo] = comSinal(c.sv[a]);
  });
  FP_PERICIAS.forEach(([campo, chave]) => {
    V[campo] = comSinal(c.sk[chave]);
  });
  (f.armas || []).slice(0, FP_ARMAS.length).forEach((w, i) => {
    const [nome, ataque, dano] = FP_ARMAS[i];
    const a = contaDoAtaque(f, w, c);
    V[nome] = w.nome || '';
    V[ataque] = comSinal(a.hit);
    V[dano] = a.dmg;
  });
  // proficiências: salvaguardas (bônus de proficiência vindo da classe) e perícias (proficiente ou especialista)
  FP_ATRIBUTOS.forEach(([a]) => {
    V[FP_SALVAGUARDA_CAIXA[a]] = !!(c.svP || {})[a];
  });
  Object.entries(FP_PERICIA_CAIXA).forEach(([k, caixa]) => {
    // proficiente se a ficha marca a perícia ou se o bônus passa do modificador de atributo (o que sobra é a proficiência)
    const atributo = (f.skA || {})[k] || FP_PERICIA_ATRIBUTO[k];
    V[caixa] = (f.skills || {})[k] > 0 || c.sk[k] - c.m[atributo] >= c.pb;
  });
  // magias: cada círculo preenche os campos do modelo, na ordem em que a ficha as tem; "preparada" marca a caixinha
  Object.entries(FP_MAGIAS).forEach(([circulo, campos]) => {
    const magias = (f.magias || []).filter(m => Number(m.nv) === Number(circulo));
    campos.slice(0, magias.length).forEach(([campo, caixa], i) => {
      V[campo] = magias[i].nome || '';
      if (caixa && magias[i].prep) V[caixa] = true;
    });
  });
  // conjuração: só a primeira classe que conjura (o modelo tem um bloco só)
  const cs = (c.casters || [])[0];
  if (cs) {
    V['Spellcasting Class 2'] = cs.n;
    V['SpellcastingAbility 2'] = SIGLA_ATRIBUTO[cs.a] || '';
    V['SpellSaveDC  2'] = String(cs.dc);
    V['SpellAtkBonus 2'] = comSinal(cs.atk);
  }
  // espaços de magia: SlotsTotal 19 é o 1º círculo ... SlotsTotal 27 é o 9º
  (c.slots || []).forEach((n, i) => {
    if (i < 9 && n > 0) V['SlotsTotal ' + (19 + i)] = String(n);
  });
  return V;
}

/* Abre o modelo, preenche os campos e devolve os bytes. Os campos continuam editáveis no PDF. */
export async function fichaPdfGera(f) {
  const lib = await import(new URL(window.PDFLIB_URL || 'lib/pdf-lib.esm.min.js', document.baseURI).href);
  const resposta = await fetch(new URL(window.FICHA_PDF_MODELO_URL || FICHA_PDF_MODELO, document.baseURI).href);
  if (!resposta.ok) throw { m: 'Não encontrei o modelo da ficha em PDF. Avise o dono do site.' };
  const doc = await lib.PDFDocument.load(await resposta.arrayBuffer(), { ignoreEncryption: true });
  const form = doc.getForm();
  const V = fichaPdfValores(f, calcula(f));
  for (const [campo, valor] of Object.entries(V)) {
    try {
      if (typeof valor === 'boolean') {
        if (valor) form.getCheckBox(campo).check();
      } else {
        form.getTextField(campo).setText(valor);
      }
    } catch (e) {
      // campo que o modelo não tem: segue com os outros
    }
  }
  return doc.save();
}

/* Entrega o PDF para baixar. Se algo falhar, mostra o motivo na tela em vez de travar. */
export async function baixaFichaPdf(f) {
  try {
    const bytes = await fichaPdfGera(f);
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download =
      (f.nome || 'ficha')
        .replace(/[\\/:*?"<>|]+/g, '')
        .trim()
        .slice(0, 60) + '.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch (e) {
    abreJanela(
      `<h3>Não consegui exportar o PDF</h3><p class="mute">${esc((e && e.m) || 'Erro ao montar o PDF.')}</p>` +
        `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button></div>`
    );
  }
}
