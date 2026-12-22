/* Tipos de criação da Oficina, grupos do menu e a descrição curta de cada criação */
injectHB();
/* exported ofTipoMuda */
/* tipo de criação aberto na Oficina; o módulo de compartilhar troca por ofTipoMuda */
function ofTipoMuda(tipo) {
  ofTipo = tipo;
}
let ofTipo = 'sub',
  hbe = null;
const GRUPOS_DA_OFICINA = [
  ['Personagem', ['sub', 'tal', 'esp', 'bg']],
  ['Magia e equipamento', ['mag', 'arma', 'armd', 'item']],
  ['Mesa', ['mon', 'tok', 'tab']]
];
const TEXTOS_DOS_TIPOS = {
  sub: ['🎭', 'Crie uma subclasse', 'Escolha a classe e escreva as características de cada nível. Ela aparece nas fichas com o sistema Homebrew.'],
  tal: ['⭐', 'Crie um talento', 'Defina o que ele dá: atributo, perícia, PV, deslocamento ou só um texto. Serve também ' + 'para bênçãos do mestre.'],
  esp: ['🧍', 'Crie uma raça ou espécie', 'Tamanho, deslocamento, traços e resistências. Aparece em qualquer ficha, de 2014 ou 2024.'],
  bg: ['📜', 'Crie um antecedente', 'Perícias, ferramentas e atributos para a história do personagem.'],
  mag: ['✨', 'Crie uma magia', 'Círculo, dano, alcance e descrição. Ela rola direto da ficha, como as outras.'],
  arma: ['⚔', 'Crie uma arma', 'Dado, tipo de dano e propriedades. Fica na lista de armas do Inventário.'],
  armd: ['🛡', 'Crie uma armadura ou um escudo', 'Diga a categoria e a CA, e a ficha faz a conta.'],
  item: ['🎁', 'Crie um item mágico', 'Bônus na CA, nos ataques, nas salvaguardas e nos atributos entram sozinhos ao equipar.'],
  mon: ['👻', 'Crie um monstro', 'Monte do zero ou copie um do SRD. Na mesa, ele vira token com ficha, ataques e iniciativa.'],
  tok: ['🧩', 'Monte sua biblioteca de tokens', 'Guarde imagens de criaturas e objetos para colocar no mapa com um toque.'],
  tab: ['🎲', 'Crie uma tabela aleatória', 'Encontros, tesouros, nomes, clima. O mestre rola na mesa e escolhe quem vê.']
};
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.ofs !== undefined) act.oftipo({ dataset: { v: e.target.value } });
});
const descricaoDaCriacao = h =>
  h.tipo === 'sub'
    ? `${CL[h.classe] ? CL[h.classe].n : ''} · ${(h.feats || []).filter(x => x.n).length} características`
    : h.tipo === 'tal'
      ? CATN[h.cat || 'geral']
      : h.tipo === 'mag'
        ? +h.nv
          ? h.nv + 'º círculo'
          : 'Truque'
        : h.tipo === 'bg'
          ? ({ ambos: '2024 e 2014', 2024: 'D&D 2024', 2014: '5e 2014' }[h.sis] || '') + ' · ' + (h.sk || []).map(k => SKN[k]).join(', ')
          : h.tipo === 'esp'
            ? [
                h.tam || 'Médio',
                String(+h.m || 9).replace('.', ',') + ' m',
                +h.voo ? 'voo ' + String(+h.voo).replace('.', ',') + ' m' : '',
                (h.etr || []).filter(x => x.n).length + ' traços'
              ]
                .filter(Boolean)
                .join(' · ')
            : h.tipo === 'mon'
              ? [h.tam, h.tipoM, 'ND ' + (h.nd || '0'), 'CA ' + (h.ca || 10), 'PV ' + monPV(h)].filter(Boolean).join(' · ')
              : h.tipo === 'tab'
                ? tabLinhas(h).length + ' resultados'
                : h.tipo === 'arma'
                  ? [h.dado, h.tipo2, (h.props || []).map(k => (WPROPS.find(p => p[0] === k) || [undefined, k])[1]).join(', ')].filter(Boolean).join(' · ')
                  : h.tipo === 'armd'
                    ? ({ l: 'Leve', m: 'Média', p: 'Pesada', e: 'Escudo' }[h.cat] || '') + ' · ' + (h.cat === 'e' ? '+' : 'CA ') + (+h.ca || 0)
                    : h.tipo === 'tok'
                      ? [
                          h.pasta ? '📁 ' + h.pasta : 'Token',
                          +h.pv ? 'PV ' + h.pv : '',
                          h.ca !== '' && h.ca != null ? 'CA ' + h.ca : '',
                          h.dados && h.dados.mon ? 'com ficha de monstro' : ''
                        ]
                          .filter(Boolean)
                          .join(' · ')
                      : 'Item' + (h.sint ? ' · sintonização' : '');
