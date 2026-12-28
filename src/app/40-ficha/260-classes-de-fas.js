/* ================= CLASSES DE FÃS E DE PRESTÍGIO: O QUE FALTAVA =================
   Contas e botões; o que cada botão faz está em mod/ficha/260, pelo mesmo id.
   Na ficha: forcaMente (salvaguarda trocada pelo Místico), consomePsi e psiMaestria (como pagar a próxima disciplina),
   golpeGuiado e magiaAcelerada (esperam o próximo dano ou a próxima magia). */
const PERICIAS_DE_CARISMA = { atua: 1, enga: 1, inti: 1, pers: 1 };
const VANTAGENS_DAS_CLASSES_DE_FAS = [
  ['cacador', 11, 'Perdição do Caçador', { skv: { intu: 1, inti: 1 } }],
  ['cavdragao', 6, 'Sentidos de Dragão', { skv: { perc: 1 } }],
  ['eterna', 5, 'Conhecimento Eterno', { skv: { arca: 1, hist: 1, natu: 1, reli: 1 } }],
  ['acolito', 3, 'Pele da Danação', { skv: PERICIAS_DE_CARISMA, ic: 'envenenado' }]
];
/* fontesFx (10-nucleo/050) */
const fontesDasClassesDeFas = ficha =>
  VANTAGENS_DAS_CLASSES_DE_FAS.filter(([classe, nivel]) => nivelNaClasse(ficha, classe) >= nivel).map(([, , nome, efeito]) => [nome, efeito]);

/* Força da Mente (Místico 4º): a proficiência em SAB vai para outra salvaguarda (salvaguardasNaConta, 10-nucleo/055) */
const SALVAGUARDAS_DA_MENTE = ['for', 'des', 'con', 'car'];
function trocaDaForcaDaMente(ficha, proficiencias) {
  if (!SALVAGUARDAS_DA_MENTE.includes(ficha.forcaMente) || nivelNaClasse(ficha, 'mistico') < 4 || !proficiencias.sab) return;
  proficiencias.sab = 0;
  proficiencias[ficha.forcaMente] = 1;
}
/* Armadura Discreta (Cavaleiro Protetor do Rubi 3º) */
const armaduraDiscreta = ficha => nivelNaClasse(ficha, 'rubi') >= 3;

const daClasseDeFas = (classe, nivel) => ficha => nivelNaClasse(ficha, classe) >= nivel;
ACOES_DOS_LIVROS.push(
  {
    id: 'forcamente',
    n: 'Força da Mente',
    dica: 'Depois de um descanso: troca a proficiência na salvaguarda de SAB por outra',
    rotulo: ficha => 'Força da Mente: ' + (SALVAGUARDAS_DA_MENTE.includes(ficha.forcaMente) ? ficha.forcaMente.toUpperCase() : 'SAB'),
    quando: daClasseDeFas('mistico', 4)
  },
  {
    id: 'consomepsi',
    n: 'Pagar com PV',
    dica: 'A próxima disciplina gasta PV no lugar dos pontos psi, e o seu máximo de PV diminui no mesmo valor',
    rotulo: ficha => (ficha.consomePsi ? 'Pagando com PV' : 'Pagar com PV'),
    quando: ficha => daClasseDeFas('mistico', 10)(ficha) && !ficha.consomePsi,
    recurso: 'consumo'
  },
  {
    id: 'maestriapsi',
    n: 'Usar',
    dica: 'Ação: pontos especiais para disciplinas de ação ou ação bônus, que saem agora sem gastar outra ação',
    quando: daClasseDeFas('mistico', 11),
    recurso: 'maestria'
  },
  {
    id: 'seguirinimigo',
    n: 'Seguir o Inimigo',
    dica: 'Reação, quando o alvo do duelo Desengajar: acompanha o movimento dele',
    quando: daClasseDeFas('pirata', 6)
  },
  {
    id: 'mestreesgrima',
    n: 'Mestre da Esgrima',
    dica: 'Logo depois de o Adepto em Esgrima fazer o ataque errar: um contra-ataque no alvo marcado, na mesma reação',
    quando: daClasseDeFas('pirata', 15)
  },
  {
    id: 'marcamorte',
    n: 'Marca da Morte',
    dica: 'Com 1000 espíritos, depois de acertar a criatura marcada: CON 15 ou fica incapacitada',
    quando: ficha => daClasseDeFas('espadachim', 20)(ficha) && (+ficha.espiritos || 0) >= 1000
  },
  {
    id: 'ataqueguiado',
    n: 'Ataque Guiado',
    dica: 'Ação bônus: o próximo acerto com arma ignora resistências',
    quando: ficha => daClasseDeFas('eterna', 2)(ficha) && !ficha.golpeGuiado
  },
  {
    id: 'ilhatemporal',
    n: 'Usar',
    dica: 'Reação, quando um inimigo chega perto: todos os ataques da sua ação de Ataque contra o alvo marcado',
    quando: daClasseDeFas('eterna', 10),
    recurso: 'Ilha Temporal'
  },
  {
    id: 'golpeacelerado',
    n: 'Usar',
    dica: 'Depois de acertar um golpe: a próxima magia de ação sai como ação bônus',
    quando: ficha => daClasseDeFas('fenix', 9)(ficha) && !ficha.magiaAcelerada,
    recurso: 'Golpe Acelerado'
  },
  {
    id: 'execrelampago',
    n: 'Execução Relâmpago',
    dica: 'Uma vez por rodada: mais uma reação, para outro gatilho',
    quando: daClasseDeFas('academico', 18)
  }
);
