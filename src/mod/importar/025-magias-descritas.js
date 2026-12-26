/* ---------- Descrições de magia dentro do PDF (Homebrewery e parecidos) ----------
   Uma seção com "Tempo de Conjuração" é a descrição de uma magia. A que o site já tem não vira anotação; a que só existe na mesa da pessoa entra como
   magia personalizada, com o que o combate usa (ataque ou salvaguarda, dado, tipo, alcance, área). */
const ehDescricaoDeMagia = linhas => linhas.slice(0, 6).some(q => /tempo de conjura[cç][aã]o|casting time/i.test(q.t));
/* nomes de tipo de dano que os tradutores usam e o site escreve de outro jeito */
const TIPO_ESCRITO_DE_OUTRO_JEITO = [
  [/[ií]gneo|flamejante/, 'fogo'],
  [/g[eé]lido|congelante/, 'frio'],
  [/energ[eé]tico|for[cç]a\b/, 'energia'],
  [/venenoso/, 'veneno'],
  [/contundente|impacto/, 'concussão'],
  [/rel[aâ]mpago/, 'elétrico'],
  [/s[oô]nico/, 'trovejante']
];
function tipoDeDanoNoTexto(texto) {
  const minusculo = texto.toLowerCase();
  const doSite = TIPOS_DE_DANO.map(tipo => [minusculo.indexOf(tipo), tipo]).filter(([onde]) => onde >= 0);
  const deOutroJeito = TIPO_ESCRITO_DE_OUTRO_JEITO.map(([forma, tipo]) => [minusculo.search(forma), tipo]).filter(([onde]) => onde >= 0);
  return ([...doSite, ...deOutroJeito].sort((a, b) => a[0] - b[0])[0] || [])[1] || '';
}
const metrosNoTexto = texto => +(String(texto).match(/(\d+(?:[.,]\d+)?)\s*(?:m\b|metros?)/i) || [0, 0])[1].toString().replace(',', '.');
function areaNoTexto(texto) {
  const raio = texto.match(/(\d+(?:,\d+)?)\s*(?:m|metros?)\s+de\s+raio/i) || texto.match(/raio\s+de\s+(\d+(?:,\d+)?)\s*(?:m|metros?)/i);
  if (raio) return { f: 'esfera', m: +raio[1].replace(',', '.') };
  const perto = texto.match(/a menos de (\d+(?:,\d+)?) metros? do ponto/i);
  if (perto) return { f: 'esfera', m: +perto[1].replace(',', '.') };
  const cone = texto.match(/cone de (\d+(?:,\d+)?)\s*(?:m|metros?)/i);
  return cone ? { f: 'cone', m: +cone[1].replace(',', '.') } : null;
}
function alcanceDaDescricao(escrito, area) {
  const metros = metrosNoTexto(escrito);
  const alc = /toque|touch/i.test(escrito) ? { t: 'toque', m: '' } : metros ? { t: 'dist', m: metros } : { t: 'pessoal', m: '' };
  const texto = alc.t === 'toque' ? 'Toque' : metros ? String(metros).replace('.', ',') + ' m' : 'Pessoal';
  const daArea = area ? ` (${area.f === 'cone' ? 'cone' : 'esfera'} de ${String(area.m).replace('.', ',')} m${area.f === 'cone' ? '' : ' de raio'})` : '';
  return { alc, a: texto + daArea };
}
/* { nome, nv, def }: def no formato da magia personalizada (act.mcsalva, mod/ficha/902) */
function leMagiaDescrita(titulo, linhas) {
  const tudo = linhas.map(q => q.t.replace(/\t/g, ' ')).join('\n');
  const depoisDe = rotulo =>
    (tudo.match(new RegExp('(?:' + rotulo + ')\\s*:\\s*([^\\n]*?)(?=\\s*(?:alcance|componentes|dura[cç][aã]o|range|components|duration)\\s*:|\\n|$)', 'i')) ||
      [])[1] || '';
  const duracao = depoisDe('dura[cç][aã]o|duration').replace(/\bI(?= )/, '1');
  const comeco = tudo.search(/dura[cç][aã]o\s*:|duration\s*:/i);
  const quebra = tudo.indexOf('\n', comeco);
  const texto = (comeco >= 0 && quebra >= 0 ? tudo.slice(quebra + 1) : tudo).replace(/([^.!?:])\n(?=[a-zà-ú(])/g, '$1 ').trim();
  const [dado] = texto.match(/\d+d\d+(?:\s*\+\s*\d+)?/i) || [''];
  const depoisDoDado = dado ? texto.slice(texto.indexOf(dado) + dado.length, texto.indexOf(dado) + dado.length + 60) : '';
  const salvaguarda = (texto.match(
    /(?:salvaguarda|teste de resist[eê]ncia|saving throw) (?:de )?(for[cç]a|destreza|constitui[cç][aã]o|intelig[eê]ncia|sabedoria|carisma)/i
  ) || [])[1];
  const ataque = /ataque (?:m[aá]gico|[aà] dist[aâ]ncia com magia|de magia|corpo a corpo com magia)|spell attack/i.test(texto);
  const sobe = (texto.match(/aumenta em (\d+d\d+) para cada (?:c[ií]rculo|n[ií]vel)/i) || [])[1] || '';
  const area = areaNoTexto(texto);
  const circulo = tudo.match(/(\d)\s*[º°o.:]*\s*:?\s*c[ií]rculo/i);
  return {
    nome: titulo,
    nv: /truque|cantrip/i.test(tudo.slice(0, 80)) ? 0 : circulo ? +circulo[1] : null,
    def: {
      kind: ataque ? 'ATQ' : salvaguarda ? tiraAcentos(salvaguarda).slice(0, 3).toUpperCase() : dado ? 'AUTO' : '',
      dado: dado.toLowerCase().replace(/\s/g, ''),
      tipo: dado ? tipoDeDanoNoTexto(depoisDoDado) : '',
      up: sobe,
      t: depoisDe('tempo de conjura[cç][aã]o|casting time').replace(/^1 a[cç][aã]o$/i, 'Ação') || 'Ação',
      ...alcanceDaDescricao(depoisDe('alcance|range'), area),
      ar: area,
      cd: '',
      carga: '',
      dur: duracao.replace(/^concentra[cç][aã]o,?\s*/i, '').replace(/^./, c => c.toUpperCase()) || 'Instantânea',
      conc: /concentra/i.test(duracao),
      res: texto.slice(0, 3000),
      ef: {}
    }
  };
}
/* "Poço Gravitacional" na lista e "Poço de Gravidade" na descrição: mesmo círculo e mesma primeira palavra bastam quando só uma serve */
function descricaoDaMagia(descritas, { n, nv }) {
  const limpo = nome => soLetrasENumeros(nome);
  const igual = descritas.find(d => limpo(d.nome) === limpo(n) || piDistancia(limpo(d.nome), limpo(n)) <= 2);
  if (igual) return igual;
  const primeira = nome => limpo(String(nome).split(' ')[0]);
  const parecidas = descritas.filter(d => (d.nv == null || nv == null || d.nv === nv) && primeira(d.nome) === primeira(n));
  return parecidas.length === 1 ? parecidas[0] : null;
}
function completaMagiasDescritas({ D: folha, O: resumo }) {
  const descritas = folha.descritas || [];
  const usadas = new Set();
  resumo.magias
    .filter(magia => magia.x)
    .forEach(magia => {
      const achada = descricaoDaMagia(descritas, magia);
      if (!achada) return;
      usadas.add(achada);
      magia.def = achada.def;
      // "Lançade Orvalho" na lista: o título da descrição, em letra maior, saiu com os espaços certos
      if (achada.nome !== achada.nome.toUpperCase() && soLetrasENumeros(magia.n) === soLetrasENumeros(achada.nome)) magia.n = achada.nome;
    });
  // o que não está em lista nenhuma nem no catálogo continua nas anotações, para não sumir
  return descritas.filter(
    d => !usadas.has(d) && !piMagiaF(d.nome, d.nv) && !resumo.magias.some(m => piDistancia(soLetrasENumeros(m.n), soLetrasENumeros(d.nome)) <= 2)
  );
}
