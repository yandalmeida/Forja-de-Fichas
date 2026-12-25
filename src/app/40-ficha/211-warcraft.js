/* ---------- World of Warcraft (bloco J da frente automacao-dnd): 9 subclasses e os talentos ----------
   Mesmo esquema do 209 e do 210: contas e botões aqui, o que cada botão faz em mod/ficha/211. Só existem na edição de 2024 (ww24_). */

const ehWarcraft = (classe, chave, nivel) => ficha => ehDoLivro(ficha, classe, 'ww24_' + chave, nivel);
const emFuria = ficha => !!(ficha.dmgX || {}).furia;
/* bônus de dano da Fúria, que também é a quantidade de dados destas subclasses */
const dadosDaFuria = ficha => (nivelNaClasse(ficha, 'barbaro') >= 16 ? 4 : nivelNaClasse(ficha, 'barbaro') >= 9 ? 3 : 2);

function danosDoWarcraft({ ficha }, add) {
  // Golpes Rúnicos (Lâmina de Ébano 11º) ficam no lugar dos Golpes Radiantes (danosDoPaladino, 10-nucleo/081)
  if (ehWarcraft('paladino', 'ebano', 11)(ficha))
    add({ id: 'runicos', n: 'Golpes Rúnicos', e: '1d8', tp: 'necrótico', w: W => W.corpo, sempre: true, q: 'corpo a corpo · necrótico' });
  if (ehWarcraft('patrulheiro', 'demonios', 7)(ficha))
    add({
      id: 'tormento',
      n: 'Tormento',
      e: '1d8',
      tp: 'fogo',
      q: '1×/turno, no alvo da Marca do Caçador (ou, no lugar, −1d4 na próxima salvaguarda dele) · fogo'
    });
}
/* Vínculo Primordial (Elementos 10º): em fúria, resistência a elétrico, fogo e frio (defesasDaFicha, 20-mesa/120) */
function defesasDoWarcraft(ficha) {
  const comVinculo = emFuria(ficha) && ehWarcraft('barbaro', 'elementos', 10)(ficha);
  return comVinculo ? [{ k: 'ww.vinculo', n: 'Vínculo Primordial', tp: 'res', t: ['elétrico', 'fogo', 'frio'] }] : [];
}
/* Cambalear e Balançar (talento): tira DES do dano e guarda 1d6 em ficha.adiada para o fim do turno (danoQuePassa, mod/mesa/131) */
const cambaleia = (ficha, contas) => ((ficha.tl || []).some(t => t.k === 'wg_cambalear') ? Math.max(1, contas.m.des) : 0);
const dispersaNaSombra = eu => pedeCondicoes([eu.id], [], 'Dispersão', { src: eu.id, n: 1, q: 'fim', anc: 'src', res: 'todos', vv: 12, nt: 'não pode agir' });
/* Dispersão (Domínio da Sombra 6º): reação ao ser acertado (reacaoFicha, 20-mesa/080) */
function reacoesDoWarcraft(ficha, contas, ataque) {
  const recurso = ataque && ehWarcraft('clerigo', 'sombra', 6)(ficha) && recursosDaFicha(ficha, contas).find(r => r.n === 'Dispersão');
  const eu = recurso && usosQueSobram(ficha, recurso) > 0 && tokenDaFichaAberta();
  if (!eu) return [];
  return [
    {
      n: 'Dispersão',
      d: 'resistência a todo dano e voo de 12 m, sem agir, até o fim do seu próximo turno',
      res: recurso.id,
      fx: v => Math.floor(v / 2),
      apos: () => dispersaNaSombra(eu)
    }
  ];
}

ACOES_DOS_LIVROS.push(
  {
    id: 'protetores',
    n: 'Protetores Espirituais',
    dica: 'Em fúria, depois de acertar: o alvo tem desvantagem contra os outros, fica lento ou sofre 1d4',
    quando: f => emFuria(f) && ehWarcraft('barbaro', 'guardiaoesp', 3)(f)
  },
  {
    id: 'elementosfur',
    n: 'Elementos Furiosos',
    dica: 'Em fúria, ação bônus: Fúria Gélida, Explosão de Lava ou Relâmpago numa criatura a até 9 m',
    quando: f => emFuria(f) && ehWarcraft('barbaro', 'elementos', 3)(f)
  },
  {
    id: 'raiosagrado',
    n: 'Raio Sagrado',
    dica: 'Ação bônus: ataque mágico de 2d10 + SAB radiante no inimigo marcado; depois, um aliado recupera 1d10 + SAB',
    quando: ehWarcraft('clerigo', 'disciplina', 3),
    recurso: 'canal_c'
  },
  {
    id: 'barreiralum',
    n: 'Barreira Luminosa',
    dica: 'Ação bônus: os abençoados que você marcar ganham nível de clérigo + SAB PV temporários e resistência a todo dano enquanto os tiverem',
    quando: ehWarcraft('clerigo', 'disciplina', 6),
    recurso: 'canal_c'
  },
  {
    id: 'formasombria',
    n: 'Forma Sombria',
    dica: 'Ação bônus, 1 minuto: +1d6 no dano das magias psíquicas e necróticas',
    quando: f => ehWarcraft('clerigo', 'sombra', 3)(f) && !(f.dmgX || {}).sombria,
    recurso: 'canal_c'
  },
  { id: 'fimsombria', n: 'Sair da Forma Sombria', dica: 'Encerra a forma', quando: f => ehWarcraft('clerigo', 'sombra', 3)(f) && !!(f.dmgX || {}).sombria },
  {
    id: 'praga',
    n: 'Usar',
    dica: 'Quando alguém a até 9 m falha numa salvaguarda: sofre 1d10 necrótico e você recupera o mesmo',
    quando: ehWarcraft('clerigo', 'sombra', 3),
    recurso: 'Praga Devoradora'
  },
  {
    id: 'golpeswow',
    n: 'Golpes Astutos do Espadachim',
    dica: 'Gastam dados do Ataque Furtivo: tire-os do dano ao rolar',
    quando: ehWarcraft('ladino', 'espadachim', 9)
  },
  {
    id: 'cerveja',
    n: 'Cerveja Mística',
    dica: 'O efeito da bebida preparada: Dragão de Canela nos alvos marcados ou Espírito Celeste em você',
    quando: ehWarcraft('monge', 'cervejas', 6)
  },
  {
    id: 'espiralmorte',
    n: 'Usar',
    dica: 'Ação bônus: alguém a até 18 m faz CON ou sofre os dados em necrótico, metade se passar',
    quando: ehWarcraft('paladino', 'ebano', 3),
    recurso: 'Espiral da Morte (d8)'
  },
  {
    id: 'poderrunico',
    n: 'Poder Rúnico',
    dica: 'Logo depois do Golpe da Runa: Gelo (2d6 de frio no alvo e em quem estiver a 3 m dele) ou Profana (−1d6 na próxima salvaguarda)',
    quando: ehWarcraft('paladino', 'ebano', 3),
    recurso: 'canal_p'
  },
  {
    id: 'maestriagelo',
    n: 'Runa do Gelo',
    dica: 'No lugar de um ataque, cone de 9 m: os marcados fazem DES ou sofrem 8d6 de frio, metade se passarem',
    quando: ehWarcraft('paladino', 'ebano', 15),
    recurso: 'Maestria Rúnica'
  },
  {
    id: 'sinalizador',
    n: 'Sinalizador de Luz',
    dica: 'Ação: um aliado a até 18 m; por 1 minuto, ele recupera metade do que você curar em outra criatura',
    quando: ehWarcraft('paladino', 'sagrado', 3),
    recurso: 'canal_p'
  },
  {
    id: 'clivar',
    n: 'Clivar Almas',
    dica: '1×/turno, no lugar de um ataque: criaturas a até 3 m fazem DES ou sofrem 1d12 + SAB psíquico (2d12 no 15º), e você recupera SAB PV',
    quando: ehWarcraft('patrulheiro', 'demonios', 3),
    recurso: 'Fragmentos de Alma'
  },
  {
    id: 'adiada',
    n: 'Reação Adiada',
    dica: 'No fim do seu turno: role todos os dados guardados e sofra o total em energia',
    rotulo: f => 'Reação Adiada: rolar ' + f.adiada + 'd6',
    quando: f => +f.adiada > 0
  },
  { id: 'adiadamenos', n: 'Aliviar', dica: 'Ação bônus: tira da reserva dados iguais ao seu modificador de SAB', quando: f => +f.adiada > 0 }
);

/* exported danosDoWarcraft, defesasDoWarcraft, cambaleia, reacoesDoWarcraft, dadosDaFuria */
