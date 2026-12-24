/* ================= SW5e: OFICINA =================
   A Oficina do D&D (50-oficina) também serve o SW5e: cada criação feita no modo SW5e ganha mundo:'sw5e' (criacaoNova) e entra nos
   catálogos como pacote 'sw5e_hb' (registraCriacoes), que só as fichas de SW5e enxergam. Aqui ficam os valores iniciais e os pedaços
   de editor que só o SW5e tem. */

/* classes do SW5e, para o editor de arquétipo e para "Classes que têm o poder" */
const swClasses = () => Object.fromEntries(Object.entries(CLASSES).filter(([, classe]) => classe.pk === 'sw5e'));

/* valores iniciais de uma criação do SW5e (completa o que criacaoNova já pôs) */
function swNovoCriacao(b) {
  if (b.tipo === 'sub') b.classe = 'sw_guerreiro';
  if (b.tipo === 'mag') b.esc = 'Universal';
  if (b.tipo === 'bg' || b.tipo === 'esp') b.sis = '2014'; // o SW5e usa as regras de 2014
  if (b.tipo === 'bg') b.po = 0;
  if (b.tipo === 'esp') b.idi = 'Básico Galáctico';
  if (b.tipo === 'arma') Object.assign(b, { dado: '1d6', tipo2: 'energia' });
}

/* escola do poder: decide o atributo (luz SAB, sombra CAR, universal SAB ou CAR, tecnologia INT) e quais pontos ele gasta */
function swEscolaHTML(h) {
  const escolas = [
    ['Universal', 'Força · universal'],
    ['Luz', 'Força · luz'],
    ['Sombra', 'Força · sombra'],
    ['Tecnologia', 'Tecnologia']
  ];
  const opcoes = escolas.map(([v, n]) => `<option value="${v}"${h.esc === v ? ' selected' : ''}>${n}</option>`).join('');
  return `<div><label for="hb-esc">Tipo</label><select id="hb-esc" data-hb="esc">${opcoes}</select></div>`;
}

/* a loja do SW5e guarda a lista pronta: uma criação nova da Oficina precisa entrar nela */
function swLojaLimpa() {
  lojaSwAberta = null;
}
