/* ================= OUTROS LIVROS OFICIAIS: O QUE AINDA ERA SÓ TEXTO =================
   Costa da Espada, Guia do Mestre, Wildemount, Ravenloft, Fizban, Gigantes, Dragonlance, Amonkhet e Unearthed Arcana. Contas e botões aqui;
   o que cada botão faz está em mod/ficha/247, pelo mesmo id. O que já funcionava está em 215 e 216.
   Na ficha: faseLua ('cheia', 'nova' ou 'crescente'), da Feitiçaria Lunar. */

/* ---- contas ---- */
/* perícia que a subclasse deixa treinada (1) ou com o dobro da proficiência (2) (periciasNaConta, 10-nucleo/055) */
const treinoDaSubclasse = (ficha, pericia) => (pericia === 'pers' && oficial('guerreiro', 'scag_purpura', 7)(ficha) ? 2 : 0); // Diplomata Real
/* Feitiçaria Lunar 14º: cada fase dá um benefício */
const FASES_DA_LUA = { cheia: 'Cheia', nova: 'Nova', crescente: 'Crescente' };
const faseFortalecida = (ficha, fase) => ficha.faseLua === fase && oficial('feiticeiro', 'dlq_lunar', 14)(ficha);
function fontesDosOficiais(ficha) {
  if (faseFortalecida(ficha, 'cheia')) return [['Lua Cheia', { skv: { inve: 1, perc: 1 } }]];
  return faseFortalecida(ficha, 'nova') ? [['Lua Nova', { skv: { furt: 1 } }]] : [];
}
/* Devastação do Gigante (Caminho do Gigante): em fúria, + 1,5 m de alcance; 3 m no 14º (alcanceDoGolpe, mod/ficha/221) */
function alcanceDaDevastacao(ficha, alcance) {
  if (alcance.t !== 'cac' || !comFuria(oficial('barbaro', 'bgg_gigante', 3))(ficha)) return alcance;
  return { ...alcance, n: alcance.n + (nivelNaClasse(ficha, 'barbaro') >= 14 ? 3 : 1.5) };
}

/* ---- botões ---- */
ACOES_DOS_LIVROS.push(
  {
    id: 'quebramagia',
    n: 'Quebrar Magia',
    dica: 'Depois de curar um aliado com magia de 1º círculo ou mais: encerra nele uma magia de inimigo',
    quando: oficial('clerigo', 'scag_arcano', 6)
  },
  {
    id: 'avatareco',
    n: 'Avatar do Eco',
    dica: 'Ação, até 10 minutos: vê e ouve pelo eco, a até 300 m; cego e surdo no próprio corpo. De novo: volta',
    quando: oficial('guerreiro', 'egw_eco', 7)
  },
  {
    id: 'legiaoeco',
    n: 'Segundo eco',
    dica: 'Legião de Um: junto do primeiro, na mesma ação bônus, põe outro eco no mapa',
    quando: oficial('guerreiro', 'egw_eco', 18)
  },
  {
    id: 'tocatumulo',
    n: 'Tocado pelo Túmulo',
    dica: '1×/turno: o seu próximo acerto causa dano necrótico; na Forma do Pavor, com um dado a mais',
    quando: oficial('bruxo', 'vrgr_mortovivo', 6)
  },
  {
    id: 'projetaesp',
    n: 'Usar',
    dica: 'Ação, até 1 hora, com concentração: resistência a dano físico e voo, atravessando criaturas e objetos',
    quando: oficial('bruxo', 'vrgr_mortovivo', 14),
    recurso: 'Projeção Espiritual'
  },
  {
    id: 'faselua',
    n: 'Fase da lua',
    dica: 'Depois do descanso longo, de graça; fora dele, no 6º nível, ação bônus e 1 ponto de feitiçaria',
    rotulo: ficha => 'Fase da lua: ' + (FASES_DA_LUA[ficha.faseLua] || 'escolher'),
    quando: oficial('feiticeiro', 'dlq_lunar', 1)
  },
  {
    id: 'dadivalunar',
    n: 'Devolver 1 ponto',
    dica: 'Depois de usar Metamagia numa magia da escola da fase (cheia: abjuração e adivinhação; nova: encantamento e necromancia; crescente: ilusão e transmutação)',
    quando: oficial('feiticeiro', 'dlq_lunar', 6),
    recurso: 'Dádivas Lunares'
  },
  {
    id: 'acaosolid',
    n: 'Atacar',
    dica: 'Depois de Ajudar no ataque de um aliado: um ataque com arma como ação bônus',
    quando: oficial('clerigo', 'psa_solidariedade', 1),
    recurso: 'Ação Solidária'
  },
  {
    id: 'rhonas',
    n: 'Bênção de Rhonas',
    dica: 'Reação: +10 no ataque de alguém a até 9 m',
    quando: oficial('clerigo', 'psa_forca', 6),
    recurso: 'canal_c'
  },
  {
    id: 'visoesfuturo',
    n: 'Usar',
    dica: 'Presciência por 1 minuto: vantagem em todo d20, e ataques contra você (ou o aliado marcado) têm desvantagem',
    quando: oficial('clerigo', 'uat_destino', 17),
    recurso: 'Visões do Futuro'
  },
  {
    id: 'flageloant',
    n: 'Flagelo dos Antigos',
    dica: 'Ao comandar o companheiro, gasta um espaço: 1 hora com PV temporários, mais dano e mais deslocamento',
    quando: oficial('druida', 'uat_primevo', 14)
  }
);

/* exported treinoDaSubclasse, fontesDosOficiais, alcanceDaDevastacao */
