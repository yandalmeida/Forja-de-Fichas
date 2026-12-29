/* ================= ARMAS QUE A SUBCLASSE, A ESPÉCIE OU O TALENTO TREINA NO SW5E =================
   Soma ao que a classe já dá (swProficiente, 030). Cada entrada: regras "grupo:categoria", como as da classe, nomes de arma, ou uma conta.
   Quem escolhe armas ("duas à escolha") passa pelas escolhas da ficha (40-ficha/130). Armas exóticas ficam sempre de fora. */
const temPropriedade = (a, ...codigos) => codigos.some(codigo => (a.pp || []).includes(codigo));
const rajadaOuRapida = a => a.grupo === 'blaster' && temPropriedade(a, 'bur', 'rap');
const SW_ARMAS_DA_SUBCLASSE = {
  sw5e_ballistic_approach: a => rajadaOuRapida(a) && a.cat === 'marcial',
  sw5e_ec_way_of_technology: ['blaster:simples'],
  sw5e_armstech_engineering: ['blaster:marcial', 'vibro:marcial'],
  sw5e_ec_artificer_engineering: ['Sabre de luz'],
  sw5e_ec_ysannanite_form: ['blaster:simples', 'blaster:marcial:-two'],
  sw5e_ec_kyuzo_order: a => a.grupo === 'vibro' && temPropriedade(a, 'thr'),
  sw5e_ec_whills_order: ['Pistola blaster', 'Rifle blaster', 'Pistola de íons', 'Rifle de íons', 'Arco de luz'],
  sw5e_ec_pugnacity_practice: ['vibro:marcial'],
  sw5e_ec_scrapper_practice: a => rajadaOuRapida(a) && !temPropriedade(a, 'two'),
  sw5e_tactician_pursuit: ['blaster:marcial', 'vibro:marcial'],
  sw5e_ec_detective_pursuit: ['vibro:marcial'],
  sw5e_ec_path_of_iron: ['sabre:*', 'vibro:marcial']
};
const SW_ARMAS_DA_ESPECIE = {
  chiss: ['Pistola pesada', 'Rifle de precisão'],
  draethos: ['Vibrolâmina', 'Vibroespada'],
  gamorrean: ['Vibromachado', 'Vibromaça', 'Vibroespada'],
  geonosian: a => a.grupo === 'blaster' && a.tipo === 'sônico',
  gungan: ['Tecnobastão', 'Vibrolança'],
  kage: ['Eletroaguilhão', 'Eletrobastão longo'],
  kaleesh: ['Carabina blaster', 'Vibrolâmina', 'Vibrolança longa', 'Vibrolança'],
  sith_pureblood: ['Chicote de luz', 'Vibrochicote', 'Rede'],
  tusken: ['Rifle cíclico', 'Vibromachado'],
  voss: ['Rifle blaster', 'Tecnolâmina'],
  zygerrian: ['Chicote de luz', 'Vibrochicote']
};
const SW_ARMAS_DO_TALENTO = { sw5e_weapon_expert: ['blaster:*', 'sabre:*', 'vibro:*'] };
function swTreinaPorFora(ficha, a) {
  const serve = treino => {
    if (!treino) return false;
    if (typeof treino === 'function') return treino(a);
    return treino.some(regra => (regra.includes(':') ? swRegraServe(regra, a) : regra === a.n));
  };
  const subclasses = (ficha.classes || []).map(({ sk }) => SW_ARMAS_DA_SUBCLASSE[sk]);
  const talentos = (ficha.tl || []).map(({ k }) => SW_ARMAS_DO_TALENTO[k]);
  return a.cat !== 'exótica' && [...subclasses, ...talentos, SW_ARMAS_DA_ESPECIE[ficha.especie]].some(serve);
}
