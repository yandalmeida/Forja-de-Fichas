/* ---------- Cavaleiro do Dragão, Espadachim Espiritual, Acadêmico e Místico (bloco I da frente automacao-dnd) ----------
   Mesmo esquema do 209: aqui ficam as contas e os botões; o que cada botão faz está em mod/ficha/210, pelo mesmo id.
   Na ficha: elemDragao (elemento do dragão), elemEspirito (elemento da Lâmina Elemental), espiritos (Fome Espiritual) e laminaMental
   (bônus da Lâmina Mental aprimorada). */

/* ---- Cavaleiro do Dragão ---- */
const ELEMENTOS_DO_DRAGAO = ['ácido', 'elétrico', 'fogo', 'frio', 'veneno', 'necrótico', 'radiante', 'trovejante'];
const nivelDeCavDragao = ficha => nivelNaClasse(ficha, 'cavdragao');
function danosDoCavaleiroDoDragao(ficha, contas, add) {
  const nivel = nivelDeCavDragao(ficha);
  const elemento = ficha.elemDragao || '';
  if (nivel >= 13) {
    const metade = Math.floor(contas.pb / 2);
    add({ id: 'artecav', n: 'Arte do Cavaleiro', e: String(metade), hit: metade, sempre: true, q: 'ataques com arma · metade da proficiência' });
  }
  if (ehDoLivro(ficha, 'cavdragao', 'cd_sangue', 18))
    add({ id: 'lamdragao', n: 'Lâmina do Dragão', e: '3d6', tp: elemento, sempre: true, q: elemento || 'escolha o elemento do dragão em Combate' });
  if ((ficha.dmgX || {}).furiadragao && ehDoLivro(ficha, 'cavdragao', 'cd_matador', 18))
    add({ id: 'furiadragaod', n: 'Fúria do Dragão', e: '2d10', tp: elemento, sempre: true, q: 'por 1 minuto, com mais um ataque · ' + elemento });
}
/* Escamas de Dragão (Senhor do Sangue 10º): +1; escamas da Semelhança Dracônica (20º): +2 enquanto ligadas */
function caDoHomebrew2(ficha) {
  const doSangue = ehDoLivro(ficha, 'cavdragao', 'cd_sangue', 10) ? 1 : 0;
  return doSangue + ((ficha.dmgX || {}).escamas && nivelDeCavDragao(ficha) >= 20 ? 2 : 0);
}
/* Coração do Dragão (5º): resistência ao elemento; imunidade nas Escamas de Dragão (defesasDaFicha, 20-mesa/120) */
function defesasDoHomebrew2(ficha) {
  if (!ficha.elemDragao || nivelDeCavDragao(ficha) < 5) return [];
  const imune = ehDoLivro(ficha, 'cavdragao', 'cd_sangue', 10);
  return [{ k: 'dragao.elem', n: imune ? 'Escamas de Dragão' : 'Coração do Dragão', tp: imune ? 'imu' : 'res', t: [ficha.elemDragao] }];
}

/* ---- Espadachim Espiritual ---- */
const ELEMENTOS_DO_ESPIRITO = ['elétrico', 'frio', 'fogo', 'veneno'];
/* Fome Espiritual (9º): 30 espíritos dão +1 no ataque; 150, 600 e 1700 fazem a arma ser +1, +2 e +3 */
function bonusDosEspiritos(ficha) {
  const total = +ficha.espiritos || 0;
  const arma = total >= 1700 ? 3 : total >= 600 ? 2 : total >= 150 ? 1 : 0;
  return { arma, ataque: arma || (total >= 30 ? 1 : 0) };
}
/* Marca Espiritual (Ceifeiro 15º): a marca está num dos alvos marcados */
const alvoComMarcaEspiritual = () => !!SESSAO && tokensMarcados().some(token => efeitosDoToken(token).some(efeito => efeito.n === 'Marca Espiritual'));
function danosDoEspadachimEspiritual(ficha, contas, add) {
  const nivel = nivelNaClasse(ficha, 'espadachim');
  if (!nivel) return;
  const ligados = ficha.dmgX || {};
  const elemental = ehDoLivro(ficha, 'espadachim', 'ee2_elemental', 3);
  const dado = (recursosDaFicha(ficha, contas).find(recurso => recurso.id === 'pacto_esp') || {}).roll;
  const sabedoria = Math.max(1, contas.m.sab);
  add({
    id: 'pactoesp',
    n: 'Dado do Pacto',
    e: dado || '',
    tp: elemental ? ficha.elemEspirito || '' : '',
    sempre: nivel >= 5,
    q: (nivel >= 5 ? 'todo ataque' : '1×/turno') + ' com a arma do pacto' + (elemental ? ' · ' + (ficha.elemEspirito || 'escolha o elemento em Combate') : '')
  });
  if (ligados.manifdev)
    add({ id: 'manifdano', n: 'Ataque Devastador', e: String(sabedoria), hit: sabedoria, sempre: true, q: 'na manifestação, por 1 minuto · −SAB na CA' });
  const manifestando = ligados.manifdev || ligados.manifprot;
  if (manifestando && ehDoLivro(ficha, 'espadachim', 'ee2_elemental', 7))
    add({
      id: 'maniffur',
      n: 'Manifestação Furiosa',
      e: String(Math.max(1, Math.floor(contas.m.sab / 2))),
      tp: ficha.elemEspirito || '',
      sempre: true,
      q: 'na manifestação'
    });
  const { arma, ataque } = bonusDosEspiritos(ficha);
  if (nivel >= 9 && ataque)
    add({ id: 'espiritos', n: 'Fome Espiritual', e: arma ? String(arma) : '', hit: ataque, sempre: true, q: ficha.espiritos + ' espíritos' });
  if (ehDoLivro(ficha, 'espadachim', 'ee2_ceifeiro', 15) && alvoComMarcaEspiritual()) {
    add({ id: 'marcaesp', n: 'Marca Espiritual', e: '', adv: true, sempre: true, q: 'contra o marcado' });
    add({ id: 'marcaespd', n: 'Marca Espiritual (primeiro acerto)', e: '10', tp: 'necrótico', q: 'no primeiro acerto contra o marcado · necrótico' });
  }
}

/* ---- Acadêmico ---- */
const alvoAnalisado = () => !!SESSAO && tokensMarcados().some(token => efeitosDoToken(token).some(efeito => efeito.n === 'Análise Crítica'));
function danosDoAcademico(ficha, contas, add) {
  if (!nivelNaClasse(ficha, 'academico')) return;
  const recursos = recursosDaFicha(ficha, contas);
  const superioridade = recursos.find(recurso => recurso.id === 'supacad');
  const analise = recursos.find(recurso => recurso.id === 'analise');
  if (superioridade)
    add({
      id: 'manacad',
      n: 'Manobra do Acadêmico',
      e: superioridade.roll,
      gasta: 'supacad',
      q: 'gasta 1 dado de superioridade ao rolar o dano e desliga sozinha'
    });
  if (analise && (ficha.dmgX || {}).manacad && (!SESSAO || alvoAnalisado()))
    add({ id: 'analised', n: 'Análise Crítica', e: analise.roll, sempre: true, q: '1×/turno, com uma manobra, contra o alvo analisado' });
}

/* ---- Místico ---- */
function danosDoMistico(ficha, add) {
  const nivel = nivelNaClasse(ficha, 'mistico');
  if (nivel >= 8) add({ id: 'potpsi', n: 'Potência Psiônica', e: nivel >= 14 ? '2d8' : '1d8', tp: 'psíquico', q: '1×/turno, num acerto com arma · psíquico' });
}
/* Lâmina Mental (1º): entra sozinha nos ataques; o nome leva o bônus porque a lista só é refeita quando um nome muda (40-ficha/208) */
function armasDoHomebrew2(ficha) {
  if (!ehDoLivro(ficha, 'mistico', 'mi_lamina', 1) && !(nivelNaClasse(ficha, 'mistico') && chaveComLivro(ficha, 'mistico') === 'mi_lamina')) return [];
  const bonus = +ficha.laminaMental || 0;
  return [{ nome: 'Lâmina Mental' + (bonus ? ' +' + bonus : ''), dado: '1d8', tipo: 'psíquico', attr: 'auto', flag: 'f', bonus }];
}

/* ---- reações (reacaoFicha, 20-mesa/080) ---- */
function reacoesDoHomebrew2(ficha, contas, ataque, dano, tipo) {
  const opcoes = [];
  const recursos = recursosDaFicha(ficha, contas);
  const livre = (id, quantos = 1) => {
    const recurso = recursos.find(r => r.id === id || r.n === id);
    return recurso && usosQueSobram(ficha, recurso) >= quantos ? recurso.id : '';
  };
  const elementais = tiposDe(tipo).filter(t => ELEMENTOS_DO_DRAGAO.includes(t));
  // Combustível do Matador (3º): metade do dano elemental vira PV temporários antes
  if (elementais.length && ehDoLivro(ficha, 'cavdragao', 'cd_matador', 3))
    opcoes.push({ n: 'Combustível do Matador', d: 'metade do dano vira PV temporários: ' + Math.floor(dano / 2), fx: v => v - Math.floor(v / 2) });
  // Aparar do Acadêmico (Tático): dado de superioridade + INT
  const aparar = ataque && ((ficha.esc || {}).manAcad || []).includes('aparar') && livre('supacad');
  if (aparar) {
    const expressao = recursos.find(r => r.id === 'supacad').roll + comSinal(contas.m.int);
    const reduz = v => {
      const rolagem = rolaExpressao(expressao);
      return { v: Math.max(0, v - rolagem.total), tx: 'reduziu ' + rolagem.total + ' · ' + rolagem.det };
    };
    opcoes.push({ n: 'Aparar do Acadêmico', d: 'reduz ' + expressao + ' · gasta 1 dado de superioridade', res: aparar, fx: reduz });
  }
  // Memória de Mil Passos (Nômade 3º): volta para onde estava e o ataque erra
  const memoria = ataque && ehDoLivro(ficha, 'mistico', 'mi_nomade', 3) && livre('Memória de Mil Passos');
  if (memoria)
    opcoes.push({ n: 'Memória de Mil Passos', d: 'o ataque erra; volte para onde você estava no fim do último turno', res: memoria, fx: () => 0, ac: 1 });
  return opcoes;
}

/* ---- chamadas únicas dos arquivos compartilhados ---- */
function danosDoHomebrew2({ ficha, contas }, add) {
  danosDoCavaleiroDoDragao(ficha, contas, add);
  danosDoEspadachimEspiritual(ficha, contas, add);
  danosDoAcademico(ficha, contas, add);
  danosDoMistico(ficha, add);
}
function descansoDoHomebrew2(ficha) {
  delete ficha.laminaMental;
  ['escamas', 'furiadragao', 'manifdev', 'manifprot'].forEach(id => ficha.dmgX && delete ficha.dmgX[id]);
}

/* ---- os botões ---- */
const ehEspadachim = (chave, nivel) => ficha => ehDoLivro(ficha, 'espadachim', chave, nivel);
const manifestando = ficha => !!((ficha.dmgX || {}).manifdev || (ficha.dmgX || {}).manifprot);
/* na lista do Místico a ordem vale desde o 1º nível, também em 2024 */
const ehMistico = (chave, nivel) => ficha => chaveComLivro(ficha, 'mistico') === chave && nivelNaClasse(ficha, 'mistico') >= nivel;
ACOES_DOS_LIVROS.push(
  {
    id: 'elemdragao',
    n: 'Elemento do dragão',
    dica: 'O elemento do seu dragão: resistência, sopro e golpes usam esse tipo',
    rotulo: f => 'Elemento do dragão' + (f.elemDragao ? ': ' + f.elemDragao : ''),
    quando: f => nivelDeCavDragao(f) >= 1
  },
  {
    id: 'soprodragao',
    n: 'Usar',
    dica: 'Ação bônus: o dragão sopra; os alvos marcados fazem DES ou sofrem o dano, metade se passarem',
    quando: f => nivelDeCavDragao(f) >= 3,
    recurso: 'sopro'
  },
  { id: 'rugido', n: 'Rugido do Medo', dica: 'Ação: inimigos a até 40 m fazem SAB ou ficam amedrontados por 1 minuto', quando: f => nivelDeCavDragao(f) >= 9 },
  {
    id: 'fortdraconica',
    n: 'Usar',
    dica: 'Vantagem no próximo teste ou salvaguarda de FOR ou CON',
    quando: f => nivelDeCavDragao(f) >= 11,
    recurso: 'fortdrac'
  },
  {
    id: 'voomitico',
    n: 'Voo Mítico',
    dica: 'O manto vira asas: voo igual ao deslocamento por 1 hora',
    quando: f => ehDoLivro(f, 'cavdragao', 'cd_sangue', 15)
  },
  {
    id: 'furiadragao',
    n: 'Usar',
    dica: 'Funde-se ao dragão por 1 minuto: +2d10 do elemento e mais um ataque',
    quando: f => ehDoLivro(f, 'cavdragao', 'cd_matador', 18),
    recurso: 'Fúria do Dragão'
  },
  {
    id: 'semelhanca',
    n: 'Escamas dracônicas',
    dica: 'Liga ou desliga as escamas da Semelhança Dracônica: +2 na CA',
    rotulo: f => ((f.dmgX || {}).escamas ? 'Recolher as escamas' : 'Escamas dracônicas (+2 CA)'),
    quando: f => nivelDeCavDragao(f) >= 20
  },
  {
    id: 'manifesta',
    n: 'Manifestar',
    dica: 'Por 1 minuto: Espírito Protetor (+SAB na CA) ou Ataque Devastador (+SAB no ataque e no dano, −SAB na CA)',
    quando: f => nivelNaClasse(f, 'espadachim') >= 6 && !manifestando(f),
    recurso: 'manif'
  },
  {
    id: 'fimmanifesta',
    n: 'Encerrar a manifestação',
    dica: 'Tira os bônus da Manifestação Espiritual',
    quando: f => nivelNaClasse(f, 'espadachim') >= 6 && manifestando(f)
  },
  {
    id: 'espiritos',
    n: 'Absorver espíritos',
    dica: 'Fome Espiritual: 30 dão +1 no ataque; 150, 600 e 1700 fazem a arma ser +1, +2 e +3',
    rotulo: f => 'Espíritos: ' + (+f.espiritos || 0),
    quando: f => nivelNaClasse(f, 'espadachim') >= 9
  },
  {
    id: 'elemespirito',
    n: 'Elemento espiritual',
    dica: 'O tipo do Dado do Pacto',
    rotulo: f => 'Elemento espiritual' + (f.elemEspirito ? ': ' + f.elemEspirito : ''),
    quando: ehEspadachim('ee2_elemental', 3)
  },
  {
    id: 'calafrio',
    n: 'Ataque de Calafrios',
    dica: 'Contra uma criatura surpresa: SAB ou 2d8 psíquico e amedrontada',
    quando: ehEspadachim('ee2_ceifeiro', 7)
  },
  {
    id: 'marcaespirito',
    n: 'Marca Espiritual',
    dica: 'Ação bônus: vantagem contra o marcado e +10 necrótico no primeiro acerto',
    quando: ehEspadachim('ee2_ceifeiro', 15)
  },
  {
    id: 'circulo',
    n: 'Círculo de Absorção',
    dica: 'Inimigos a até 7,5 m fazem CON ou sofrem 4d8 necrótico, metade se passarem',
    quando: ehEspadachim('ee2_ceifeiro', 18)
  },
  {
    id: 'analisa',
    n: 'Analisar',
    dica: 'Ação bônus: analisa uma criatura a até 18 m por 1 minuto',
    quando: f => nivelNaClasse(f, 'academico') >= 1
  },
  {
    id: 'avaliacao',
    n: 'Usar',
    dica: 'Ação: recupera um dado de superioridade gasto',
    quando: f => ehDoLivro(f, 'academico', 'sc_tatico', 6),
    recurso: 'Avaliação de Combate'
  },
  {
    id: 'ataquetotal',
    n: 'Usar',
    dica: 'Ação: até INT aliados a 18 m usam a reação para um ataque com arma',
    quando: f => ehDoLivro(f, 'academico', 'sc_tatico', 17),
    recurso: 'Ataque Total'
  },
  {
    id: 'forcapers',
    n: 'Usar',
    dica: 'Ação: uma criatura que entenda você faz SAB ou segue o que você sugerir, até 24 horas ou sofrer dano',
    quando: f => ehDoLivro(f, 'academico', 'sc_politico', 6),
    recurso: 'Força da Personalidade'
  },
  {
    id: 'chamadovit',
    n: 'Chamado à Vitória',
    dica: 'Ação: cada aliado marcado a até 18 m ganha um dos seus dados de superioridade para somar a um d20',
    quando: f => ehDoLivro(f, 'academico', 'sc_politico', 17)
  },
  {
    id: 'ressuscitar',
    n: 'Ressuscitar',
    dica: 'Ação: quem você tocar e morreu desde o fim do seu último turno volta com 1 PV',
    quando: f => ehDoLivro(f, 'academico', 'sc_medico', 11)
  },
  {
    id: 'recmistica',
    n: 'Recuperação Mística',
    dica: 'Ação bônus: recupera PV iguais aos pontos psi que você acabou de gastar numa disciplina',
    quando: f => nivelNaClasse(f, 'mistico') >= 2
  },
  {
    id: 'espectral',
    n: 'Usar',
    dica: 'Ação, 10 minutos: resistência a todo dano e atravessa objetos',
    quando: ehMistico('mi_desperto', 14),
    recurso: 'Forma Espectral'
  },
  {
    id: 'resilpsi',
    n: 'Resiliência Psiônica',
    dica: 'Ligue no começo do combate: no início de cada turno seu, PV temporários iguais à INT',
    quando: ehMistico('mi_imortal', 3)
  },
  {
    id: 'vontadeimortal',
    n: 'Vontade Imortal',
    dica: 'Com 0 PV no fim do turno, 5 pontos psi: recupera nível + CON',
    quando: ehMistico('mi_imortal', 14),
    recurso: 'psi'
  },
  { id: 'aparalamina', n: 'Aparar com a lâmina', dica: 'Ação bônus: +2 na CA até o começo do seu próximo turno', quando: ehMistico('mi_lamina', 1) },
  {
    id: 'aprimoralam',
    n: 'Aprimorar Lâmina',
    dica: 'Por 10 minutos: 2, 5 ou 7 pontos psi dão +1, +2 ou +4 no ataque e no dano da lâmina',
    quando: ehMistico('mi_lamina', 3),
    recurso: 'psi'
  },
  { id: 'laminacons', n: 'Lâmina Consumidora', dica: 'Ao matar com a lâmina: recupera 2 pontos psi', quando: ehMistico('mi_lamina', 6) }
);

/* exported danosDoHomebrew2, caDoHomebrew2, defesasDoHomebrew2, armasDoHomebrew2, reacoesDoHomebrew2, descansoDoHomebrew2 */
