/* ================= MONTARIA DO PALADINO (Encontrar Montaria / Find Steed) =================
   O corcel ganha uma ficha de criatura completa (a mesma das criaturas da Oficina): no mapa o token leva essa ficha em dados.mon
   (corcelCria, mod/mesa/050), e na aba Combate da ficha do paladino um cartão mostra o corcel e abre a ficha dele (montariaHTML, 40-ficha/020).
   2024: Corcel Sobrenatural, que cresce com o círculo usado; 2014: cavalo de guerra com Inteligência 6.
   Textos com palavras próprias. */
const TIPO_DA_CRIATURA_DO_CORCEL = { cel: 'Celestial', fey: 'Fada', dem: 'Corruptor' };
const NOMES_EN_DO_CORCEL = { cel: 'Celestial Steed', fey: 'Fey Steed', dem: 'Fiend Steed' };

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

/* a janela da ficha do corcel: em 2024, a troca de tipo fica em cima (vale para a próxima vez que ele for chamado) */
function corcelFichaHTML(ficha) {
  const nivel = Math.max(2, +ficha.corcelLv || 2),
    tipos =
      ficha.sis === '2014'
        ? ''
        : `<div class="row" style="gap:6px;margin:0 0 10px" role="group" aria-label="Tipo do corcel">` +
          Object.entries(TIPOS_DE_CORCEL)
            .map(
              ([k, x]) =>
                `<button class="btn sm${ficha.corcelTipo === k ? ' pri' : ''}" data-a="corcelescolhe" data-v="${k}"` +
                ` aria-pressed="${ficha.corcelTipo === k}">${x[3]} ${x[0]}</button>`
            )
            .join('') +
          `</div>`;
  return `<h3>♞ Ficha do corcel</h3>${tipos}${fichaDoMonstroHTML(corcelMonstro(ficha, nivel, ficha.corcelTipo || 'cel'))}`;
}

/* a ficha de uma montaria da aba Combate: o corcel (com a troca de tipo) ou a criatura do bestiário da montaria comprada */
async function abreFichaDaMontaria(ficha, id) {
  if (id === 'corcel') return abreJanela(corcelFichaHTML(ficha));
  if (!MONTARIAS_DA_LOJA[id]) return;
  await dadosCarrega();
  const monstro = monstroDoSrd(MONTARIAS_DA_LOJA[id]);
  if (monstro) abreJanela(`<h3>♞ ${esc((ficha.itens || []).find(i => i.k === id)?.n || monstro.nome)}</h3>${fichaDoMonstroHTML(monstro)}`);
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
}
