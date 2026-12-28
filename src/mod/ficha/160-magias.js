const magiaBate = (s, q) => !q || tiraAcentos(s.n).includes(q) || tiraAcentos(MAGIA_EM_INGLES[s.n]).includes(q);
/* truques de arma: atacam com a arma escolhida */
let laminaEscolhida = null;
function escolheLamina(ficha, contas, lamina, lab, ab, aviso, nome) {
  const armas = (ficha.armas || []).map((w, i) => ({ w, i })).filter(o => !lamina.cc || o.w.flag !== 'r');
  laminaEscolhida = { X: lamina, lab, ab, aviso, nome };
  if (!armas.length) {
    mostraRolagem({
      label: lab,
      total: '⚔',
      det: lamina.cc
        ? 'Você precisa de uma arma corpo a corpo cadastrada em Combate → Armas para usar este truque.'
        : 'Cadastre uma arma em Combate → Armas para usar este truque.'
    });
    return;
  }
  if (armas.length === 1) {
    act.lamatk({ dataset: { v: armas[0].i } });
    return;
  }
  abreJanela(
    `<h3>${esc(lab)}</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Escolha a arma do ataque.</p>` +
      `<div class="grid" style="gap:8px">` +
      armas
        .map(({ w: arma, i }) => {
          const ataque = contaDoAtaque(ficha, arma, contas);
          return (
            `<button class="btn" data-a="lamatk" data-v="${i}" style="justify-content:space-between;width:100%">` +
            `<b>${esc(arma.nome)}</b><span class="mute">` +
            comSinal(ataque.hit + (lamina.ab ? contas.m[ab] - contas.m[ataque.a] : 0)) +
            ` · ${esc(ataque.dmg)}</span></button>`
          );
        })
        .join('') +
      `</div><div class="row" style="justify-content:flex-end;margin-top:10px">` +
      `<button class="btn ghost" data-a="fechamodal">Cancelar</button></div>`
  );
}
function catalogoMagia(o) {
  const dc0 = ehSw(fichaAberta()) ? swClasseConjuradora(fichaAberta()) : classeQueConjura(fichaAberta(), calcula(fichaAberta()));
  catalogoDeMagias = {
    q: '',
    cl: o.l === 'todas' ? '' : o.l || (o.livre && o.tag ? '' : dc0 === 'cacador' ? 'bruxo' : dc0) || '',
    nv: o.nv || '',
    esc: o.esc || '',
    ab: o.ab || '',
    tag: o.tag || '',
    livre: !!o.livre
  };
  abreJanela(
    `<h3>` +
      (ehSw(fichaAberta()) ? 'Catálogo de poderes' : 'Catálogo de magias') +
      (catalogoDeMagias.tag ? ` <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(catalogoDeMagias.tag)}</span>` : '') +
      `</h3>\n <label class="row" style="gap:8px;cursor:pointer;margin:0 0 8px">` +
      `<input type="checkbox" data-a="cmlivre" ${catalogoDeMagias.livre ? 'checked' : ''}` +
      ` style="width:20px;min-height:20px"> Adicionar como grátis (sempre preparada, não conta no limite)</label>\n ` +
      `<input id="cmq" placeholder="Buscar pelo nome (português ou inglês)" aria-label="Buscar magia">\n <div class="mini">` +
      `<select id="cmc" aria-label="Lista de classe"><option value="">Todas as classes</option>` +
      Object.entries(CLASSES)
        .filter(([, v]) => (v.cast || v.listaMag) && especieLiberada(fichaAberta(), v))
        .map(([k, v]) => `<option value="${k}"${catalogoDeMagias.cl === k ? ' selected' : ''}>${esc(v.n)}</option>`)
        .join('') +
      `</select><select id="cmn" aria-label="Círculo"><option value="">Todos os círculos</option>` +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        .map(
          n =>
            `<option value="${n}"${String(n) === catalogoDeMagias.nv ? ' selected' : ''}>${n ? n + 'º círculo' : ehSw(fichaAberta()) ? 'À vontade' : 'Truques'}</option>`
        )
        .join('') +
      `</select></div>\n <div id="cmres" class="grid" style="gap:8px"></div>` +
      `<div class="row" style="justify-content:flex-end"><button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
  desenhaCatalogoDeMagias();
}
/* magia criada sem marcar nenhuma classe serve para todas: escondê-la faria o dono achar que ela sumiu */
const magiaEhDaClasse = (magia, classe) => !classe || magia.cl.includes(classe) || (ehPacoteDaOficina(magia.pk) && !magia.cl.length);
/* em cada círculo, as criadas na Oficina vêm primeiro: a lista é longa e é por elas que a pessoa procura */
const criadasPrimeiro = magias => [...magias.filter(m => ehPacoteDaOficina(m.pk)), ...magias.filter(m => !ehPacoteDaOficina(m.pk))];
function desenhaCatalogoDeMagias() {
  const ficha = fichaAberta(),
    busca = tiraAcentos(catalogoDeMagias.q.trim()),
    regra = catalogoDeMagias.esc && escolhasDeMagia(ficha).find(r => r.id === catalogoDeMagias.esc), // escolha de talento ou subclasse (40-ficha/161)
    aMais = magiasAMaisNaLista(ficha), // da marca do dragão, da guilda ou da faculdade: entram na lista de cada classe que conjura (252)
    conjuradoras = calcula(ficha).casters.map(classe => classe.c),
    // numa escolha, a que já está na ficha como preparada comum ainda pode ser escolhida
    tem = new Set(ficha.magias.filter(m => !regra || m.tag || m.escolha).map(m => String(m.nome).toLowerCase()));
  const lista = MAGIAS_DND.lista.filter(
    s =>
      pacoteLiberado(ficha, s, 1) &&
      magiaServeNaSubclasse(ficha, s.n) && // 40-ficha/222
      (!regra || regraAceita(ficha, regra, s)) &&
      ((magiaEhDaClasse(s, catalogoDeMagias.cl) && (catalogoDeMagias.cl !== 'artifice' || window.ARTIF.novo(ficha) || !window.ARTIF.LISTA24.includes(s.n))) ||
        (aMais.includes(s.n) && conjuradoras.includes(catalogoDeMagias.cl))) &&
      (catalogoDeMagias.nv === '' || s.nv === +catalogoDeMagias.nv) &&
      magiaBate(s, busca)
  );
  $('#cmres').innerHTML =
    `<p class="mute" style="margin:0;font-size:14px">${lista.length}` +
    ` ${ehSw(ficha) ? 'poder' : 'magia'}${lista.length === 1 ? '' : ehSw(ficha) ? 'es' : 's'}` +
    (catalogoDeMagias.cl ? ' de ' + esc(CLASSES[catalogoDeMagias.cl].n) : '') +
    `</p>` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map(nv => {
        const g = criadasPrimeiro(lista.filter(s => s.nv === nv));
        return g.length
          ? `<b class="mute" style="font-size:13px;margin-top:6px">` +
              (nv ? nv + 'º CÍRCULO' : ehSw(ficha) ? 'À VONTADE' : 'TRUQUES') +
              ` (${g.length})</b>` +
              g
                .map(
                  magia =>
                    `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr)` +
                    ` auto;gap:8px;align-items:center"><div><b>${esc(magia.n)}</b>` +
                    (MAGIA_EM_INGLES[magia.n] ? ` <i class="mute" style="font-size:13px">${esc(MAGIA_EM_INGLES[magia.n])}</i>` : '') +
                    ` <span class="mute" style="font-size:13px">${seloDe(magia.pk) !== 'of' ? seloHTML(magia.pk) + ' ' : ''}` +
                    (NOME_DOS_PACOTES[magia.pk] && !ehPacoteDaOficina(magia.pk) && !ehSw(ficha) ? esc(nomeDoPacote(magia.pk)) + ' · ' : '') +
                    `${magia.nv ? magia.nv + 'º' : ehSw(ficha) ? 'À vontade' : 'Truque'} · ${esc(magia.esc)} · ${esc(magia.t)} ·` +
                    ` ${esc(magia.a)}${magia.conc ? ' · C' : ''}${magia.rit ? ' · R' : ''}</span>` +
                    `<div class="mute" style="font-size:14px">${esc(magia.res)}</div>` +
                    (temTextoDaMagia(magia.n)
                      ? `<button class="lnk" data-a="cmdesc" data-v="${esc(magia.n)}" aria-expanded="false">Descrição completa ▾</button><div hidden></div>`
                      : '') +
                    `</div>` +
                    (tem.has(magia.n.toLowerCase())
                      ? '<span class="mute" style="font-weight:700">✓</span>'
                      : `<button class="btn sm pri" data-a="cmadd" data-v="${esc(magia.n)}" aria-label="Adicionar ${esc(magia.n)}">+</button>`) +
                    `</div>`
                )
                .join('')
          : '';
      })
      .join('') +
    (lista.length ? '' : '<p class="mute">Nenhuma magia encontrada.</p>') +
    (() => {
      if (!busca) return '';
      // magias em livros desligados desta ficha (os poderes do SW5e e as magias do D&D nunca se misturam: não dá para ligar)
      const fora = MAGIAS_DND.lista.filter(s => !pacoteLiberado(ficha, s, 1) && ehPacoteSw(s.pk) === ehSw(ficha) && magiaBate(s, busca));
      const pks = [...new Set(fora.map(s => s.pk).filter(p => p && NOME_DOS_PACOTES[p] && livrosDaEdicao(ficha.sis).includes(p)))];
      return fora.length
        ? `<div class="info">` +
            fora
              .slice(0, 5)
              .map(
                s =>
                  `<b>${esc(s.n)}</b>` +
                  (MAGIA_EM_INGLES[s.n] ? ` <i>(${esc(MAGIA_EM_INGLES[s.n])})</i>` : '') +
                  ` · ${esc(NOME_DOS_PACOTES[s.pk] || 'Homebrew')}`
              )
              .join('; ') +
            `${fora.length > 5 ? ' e outras' : ''}: ${fora.length > 1 ? 'estão' : 'está'} em livro desligado nesta ficha.` +
            (pks.length
              ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">` +
                pks.map(p => `<button class="btn sm pri" data-a="cmpack" data-v="${p}">Ligar ${esc(NOME_DOS_PACOTES[p])}</button>`).join('') +
                `</div>`
              : ' Ligue em Personagem → Regras → Livros extras.') +
            `</div>`
        : '';
    })();
}
const srdTxt = (f, n) => {
  const S = window.SRD52;
  return (S && !(f && f.sis === '2014') && S.t[n]) || '';
};
/* descrição completa: texto livre do SRD ou, nas demais, o texto escrito para o site */
function condicaoResolve() {
  if (!SESSAO || OBJETOS_DA_MESA.off) return;
  const souMestre = SESSAO.souMestre,
    fe = jaResolvidos(),
    agora = Date.now();
  [...OBJETOS_DA_MESA.m.values()]
    .filter(o => o.tipo === 'cnd' && o.dados)
    .forEach(objeto => {
      const dados = objeto.dados,
        token = MAPA.toks.get(dados.tok);
      if (souMestre && agora - (+dados.ts || 0) > (dados.oa ? 180 : 24 * 3600) * 1000) {
        apagaObjetos(objeto.id);
        return;
      }
      if (!token || fe.has(objeto.id)) return;
      const meu = token.membro ? token.membro === usuarioLogado.id : souMestre;
      if (dados.oa && souMestre && !meu) {
        marcaResolvido(objeto.id);
        if (agora - (+dados.ts || 0) < 180000)
          recebeOportunidade({
            id: objeto.id,
            e: dados.tok,
            a: dados.oa.a,
            ts: +dados.ts,
            ...(dados.oa.mot && typeof dados.oa.mot === 'object' ? { mot: dados.oa.mot } : {})
          });
        return;
      }
      if (!meu) return;
      marcaResolvido(objeto.id);
      if (dados.oa) {
        if (agora - (+dados.ts || 0) < 180000)
          recebeOportunidade({
            id: objeto.id,
            e: dados.tok,
            a: dados.oa.a,
            ts: +dados.ts,
            ...(dados.oa.mot && typeof dados.oa.mot === 'object' ? { mot: dados.oa.mot } : {})
          });
        if (souMestre && !token.membro) apagaObjetos(objeto.id);
        return;
      }
      if (dados.img) {
        salvaDadosDoToken(token, { efs: efeitosDoToken(token).map(x => (x.id === dados.img[0] ? { ...x, img: +dados.img[1] || 0 } : x)) });
        if (souMestre && !token.membro) apagaObjetos(objeto.id);
        return;
      }
      if (dados.rmc) {
        dados.rmc.forEach(c => salvaDadosDoToken(token, semCondicao(token, c))); // Restauração (167-dissipar-reviver)
        if (souMestre && !token.membro) apagaObjetos(objeto.id);
        return;
      }
      if (dados.rm) {
        tiraEfeito(token.id, dados.rm);
        if (souMestre && !token.membro) apagaObjetos(objeto.id);
        return;
      }
      const po = poeEfeito(token, dados.add || [], dados.de, dados.ef);
      if (po.length || dados.ef)
        avisaNaMesa('🎭 ' + infoDoToken(token).nome + ': ' + [po.map(nomeDaCondicao).join(', '), dados.de].filter(Boolean).join(' · '));
      if (souMestre && !token.membro) apagaObjetos(objeto.id);
    });
}
function efeitoEu(ef, nome) {
  if (!SESSAO || !ef) return;
  const token = meuTokenNaCena();
  if (!token) return;
  const pat = {};
  if (ef.condEu && ef.condEu.length) pat.cond = [...new Set([...((token.dados || {}).cond || []), ...ef.condEu])];
  if (ef.vinv != null && ef.vinv !== '') pat.vinv = { on: true, r: +ef.vinv || 0, de: nome };
  if (ef.plano) pat.plano = ef.plano === 'material' ? undefined : ef.plano;
  if (Object.keys(pat).length) salvaDadosDoToken(token, pat);
}
/* modal de magia personalizada na ficha */
function masmorraAlcanceGuess(defesa) {
  const alcance = String(defesa.a || ''),
    palpite = { t: 'pessoal', m: '', f: '', as: '', aw: '' };
  if (defesa.alc) {
    Object.assign(palpite, { t: defesa.alc.t || 'pessoal', m: defesa.alc.m || '' });
  } else if (/toque/i.test(alcance)) palpite.t = 'toque';
  else if (/vis[ãa]o|vista/i.test(alcance)) palpite.t = 'vista';
  else if (/ilimit/i.test(alcance)) palpite.t = 'ilim';
  else if (/^\s*(\d+(?:[.,]\d+)?)\s*m/i.test(alcance)) {
    palpite.t = 'dist';
    palpite.m = alcance.match(/(\d+(?:[.,]\d+)?)/)[1].replace(',', '.');
  }
  if (defesa.ar && defesa.ar.f) {
    palpite.f = defesa.ar.f;
    palpite.as = defesa.ar.m || '';
    palpite.aw = defesa.ar.w || '';
  } else {
    const g = areaDe(alcance + ' ' + (defesa.res || ''), '');
    if (g) {
      palpite.f = g.muro ? 'muralha' : g.f === 'circ' ? (g.em ? 'emanacao' : 'esfera') : g.f === 'cubo' ? (g.livre ? 'quadrado' : 'cubo') : g.f;
      palpite.as = g.m;
      palpite.aw = g.w || '';
    }
  }
  return palpite;
}
function areaDaDefesa(ar) {
  if (!ar || !ar.f || !(+ar.m > 0)) return null;
  const metros = +ar.m,
    w = +ar.w || 0,
    n = x => String(x).replace('.', ',');
  return (
    {
      cone: { f: 'cone', m: metros, lab: 'Cone de ' + n(metros) + ' m' },
      linha: { f: 'linha', m: metros, w: w || 1.5, lab: 'Linha de ' + n(metros) + ' × ' + n(w || 1.5) + ' m' },
      esfera: { f: 'circ', m: metros, lab: 'Esfera de ' + n(metros) + ' m de raio' },
      cilindro: { f: 'circ', m: metros, lab: 'Cilindro de ' + n(metros) + ' m de raio' },
      cubo: { f: 'cubo', m: metros, lab: 'Cubo de ' + n(metros) + ' m' },
      emanacao: { f: 'circ', m: metros, em: 1, lab: 'Emanação de ' + n(metros) + ' m' },
      muralha: { f: 'linha', m: metros, w: w || 0.3, muro: 1, lab: 'Muralha de ' + n(metros) + ' m' },
      quadrado: { f: 'cubo', m: metros, livre: 1, lab: 'Quadrado de ' + n(metros) + ' m' }
    }[ar.f] || null
  );
}
/* texto de onde sai a área. Na 2014: o texto inteiro do SRD 5.1 (MAG14 com '§'); senão a nota de 2014 (que diz o que mudou) seguida
   do texto de 2024, porque a área quase sempre é a mesma. Antes, a ficha de 2014 não achava a área de quase nenhuma magia. */
function textoParaAreaDaMagia(ficha, nome) {
  if (!(ficha && ficha.sis === '2014')) return srdTxt(ficha, nome);
  const nota = (window.MAG14 || {})[nome] || '';
  if (nota[0] === '§') return nota.slice(1);
  return [nota, ((window.SRD52 || {}).t || {})[nome] || ''].filter(Boolean).join(' ');
}
function areaDaMagia(ficha, magiaDoLivro, magia) {
  // área que o jogador editou na ficha (mod/ficha/163): '' = sem área
  const editada = areaAjustada(ficha, (magia && magia.nome) || (magiaDoLivro && magiaDoLivro.n));
  if (editada) return editada.f ? areaDaDefesa(editada) : null;
  // magia da Oficina de antes dos campos de área: o formato pode estar escrito no alcance ("Pessoal (cone de 4,5 m)")
  const daOficina = magiaDoLivro && ['hb', 'sw5e_hb'].includes(magiaDoLivro.pk) && areaDe(magiaDoLivro.a);
  return magiaDoLivro && magiaDoLivro.ar && magiaDoLivro.ar.f
    ? areaDaDefesa(magiaDoLivro.ar)
    : daOficina ||
        areaDe(
          textoParaAreaDaMagia(ficha, (magiaDoLivro && magiaDoLivro.n) || (magia && magia.nome)) ||
            (magiaDoLivro && magiaDoLivro.res) ||
            (magia && magia.desc) ||
            '',
          (magiaDoLivro && magiaDoLivro.n) || (magia && magia.nome)
        );
}
function alcanceDeMasmorraHTML(ficha, defesa) {
  const palpite = masmorraAlcanceGuess(defesa),
    it = (ficha.itens || []).filter(x => +x.max > 0);
  return (
    `<div class="mini"><div><label for="mc-at">Alcance</label><select id="mc-at" data-mcal>` +
    [
      ['pessoal', 'Pessoal'],
      ['toque', 'Toque'],
      ['dist', 'Distância'],
      ['vista', 'Visão'],
      ['ilim', 'Ilimitado']
    ]
      .map(([k, n]) => `<option value="${k}"${palpite.t === k ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div><div id="mc-amw"${palpite.t === 'dist' ? '' : ' hidden'}><label for="mc-am">Metros</label>` +
    `<input id="mc-am" type="number" inputmode="decimal" step="1.5" min="0" value="${esc(palpite.m || '')}" placeholder="18">` +
    `</div></div>\n <div class="mini"><div><label for="mc-af">Área</label><select id="mc-af" data-mcal>` +
    MASMORRA_AREAS.map(([k, n]) => `<option value="${k}"${palpite.f === k ? ' selected' : ''}>${n}</option>`).join('') +
    `</select></div><div id="mc-asw"${palpite.f ? '' : ' hidden'}>` +
    `<label for="mc-as" id="mc-asl">${MASMORRA_ALAB[palpite.f] || 'Tamanho (m)'}</label>` +
    `<input id="mc-as" type="number" inputmode="decimal" step="1.5" min="0" value="${esc(palpite.as || '')}" placeholder="6">` +
    `</div><div id="mc-aww"${palpite.f === 'linha' || palpite.f === 'muralha' ? '' : ' hidden'}><label for="mc-aw">Largura (m)</label>` +
    `<input id="mc-aw" type="number" inputmode="decimal" step="0.3" min="0" value="${esc(palpite.aw || '')}"` +
    ` placeholder="${palpite.f === 'muralha' ? '0,3' : '1,5'}"></div></div>\n ` +
    `<p class="mute" style="font-size:12px;margin:2px 0 6px">Com a área preenchida, a magia já abre a mira no mapa ao` +
    ` conjurar.</p>\n <div class="mini">` +
    `<div><label for="mc-cd">CD fixa <span class="mute" style="font-weight:500">(opcional)</span></label>` +
    `<input id="mc-cd" type="number" inputmode="numeric" min="1" max="40" value="${esc(defesa.cd || '')}"` +
    ` placeholder="usa a sua CD"></div><div><label for="mc-cg">Gasta carga de</label><select id="mc-cg">` +
    `<option value="">— nenhum item —</option>` +
    it.map(x => `<option${defesa.carga === x.n ? ' selected' : ''}>${esc(x.n)}</option>`).join('') +
    (defesa.carga && !it.some(x => x.n === defesa.carga) ? `<option selected>${esc(defesa.carga)}</option>` : '') +
    `</select></div></div>\n ` +
    (it.length ? '' : '<p class="mute" style="font-size:12px;margin:0 0 6px">Para gastar cargas, o item ' + 'precisa ter “Cargas máximas” no Inventário.</p>')
  );
}
function magiaPropriaHTML(i) {
  const ficha = fichaAberta(),
    sp = i != null ? ficha.magias[i] : null,
    definicao = (sp && sp.def) || {};
  const edicao = !!sp;
  efeitoEditado = clone(definicao.ef || {});
  return (
    `<h3>` +
    (ehSw(fichaAberta()) ? (edicao ? 'Editar poder personalizado' : 'Poder personalizado') : edicao ? 'Editar magia personalizada' : 'Magia personalizada') +
    `</h3>\n <div class="mini"><div style="grid-column:span 2"><label for="mc-n">Nome</label>` +
    `<input id="mc-n" maxlength="60" value="${esc(sp ? sp.nome : '')}" placeholder="Ex.: Lâmina Wuju"></div>` +
    `<div><label for="mc-l">Círculo</label><select id="mc-l">` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map(n => `<option value="${n}"${sp && +sp.nv === n ? ' selected' : ''}>${n ? n + 'º' : ehSw(fichaAberta()) ? 'À vontade' : 'Truque'}</option>`)
      .join('') +
    `</select></div></div>\n <div class="mini"><div><label for="mc-t">Tempo</label>` +
    `<input id="mc-t" value="${esc(definicao.t || '')}" placeholder="Ação"></div><div><label for="mc-du">Duração</label>` +
    `<input id="mc-du" value="${esc(definicao.dur || '')}" placeholder="Instantânea"></div></div>\n ` +
    (() => {
      return alcanceDeMasmorraHTML(ficha, definicao);
    })() +
    `\n <label class="row" style="gap:8px;cursor:pointer;margin:6px 0">` +
    `<input type="checkbox" id="mc-c"${definicao.conc ? ' checked' : ''}` +
    ` style="width:20px;min-height:20px"> Concentração</label>\n <div class="mini">` +
    `<div><label for="mc-k">Efeito principal</label><select id="mc-k">` +
    [
      ['', 'Nenhum (só utilidade)'],
      ['ATQ', 'Ataque mágico'],
      ['FOR', 'Salvaguarda de FOR'],
      ['DES', 'Salvaguarda de DES'],
      ['CON', 'Salvaguarda de CON'],
      ['INT', 'Salvaguarda de INT'],
      ['SAB', 'Salvaguarda de SAB'],
      ['CAR', 'Salvaguarda de CAR'],
      ['AUTO', 'Dano automático'],
      ['CURA', 'Cura'],
      ['TEMP', 'PV temporários']
    ]
      .map(([k, n]) => `<option value="${k}"${(definicao.kind || (sp && sp.dano && !sp.def ? 'AUTO' : '')) === k ? ' selected' : ''}>${n}</option>`)
      .join('') +
    `</select></div><div><label for="mc-d">Dados</label>` +
    `<input id="mc-d" value="${esc(definicao.dado || (sp && sp.dano) || '')}" placeholder="3d8 ou 2d4+mod"></div>` +
    `<div><label for="mc-tp">Tipo de dano</label>` +
    `<select id="mc-tp">${opcoesDeTipoDeDano(definicao.tipo, 'Nenhum')}</select></div>` +
    `<div><label for="mc-up">Por círculo acima</label>` +
    `<input id="mc-up" value="${esc(definicao.up || '')}" placeholder="1d8"></div></div>\n <div><label for="mc-r">Descrição</label>` +
    `<textarea id="mc-r" style="min-height:90px"` +
    ` placeholder="O que a magia faz. Se for em área, escreva o formato e o tamanho (ex.: “Esfera de 6 m de raio”) que a` +
    ` mesa usa para mirar.">${esc(definicao.res || '')}</textarea></div>\n ${efeitoEditorHTML(efeitoEditado)}\n ` +
    `<p class="mute" style="font-size:12px;margin:8px 0 0" id="mc-err"></p>\n ` +
    `<div class="row" style="justify-content:space-between;gap:8px;margin-top:10px">` +
    (edicao ? `<button class="btn ghost" data-a="mgrm" data-v="${i}" style="color:var(--acc)">Tirar da ficha</button>` : '<span></span>') +
    `<span class="row" style="gap:8px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
    `<button class="btn pri" data-a="mcsalva"${edicao ? ` data-v="${i}"` : ''}>Salvar</button></span></div>`
  );
}
const METAL = () => {
  try {
    const G = ESC.G || {};
    const g = Array.isArray(G) ? G.find(x => x.id === 'metamagia') : G.metamagia;
    return (g && g.o) || [];
  } catch (e) {
    return [];
  }
};
const META_CUSTO = (k, f, nv) => {
  const v14 = f.sis === '2014';
  return { elevada: v14 ? 3 : 2, acelerada: 2, buscadora: v14 ? 2 : 1, duplicada: v14 ? Math.max(1, +nv || 0) : 1 }[k] || 1;
};
function metaDe(f) {
  return [...new Set([...((f.esc || {}).metamagia || []), ...((f.esc || {}).metamagia24 || [])])].filter(k => METAL().some(x => x[0] === k));
}
function metaHTML(ficha, magia) {
  const L = metaDe(ficha);
  if (!L.length || !nivelNaClasse(ficha, 'feiticeiro')) return '';
  COMBATE.meta = new Set();
  const c = calcula(ficha),
    R_ = recursosDaFicha(ficha, c).find(x => x.id === 'pontos'),
    liv = R_ ? R_.max - (+(ficha.res || {}).pontos || 0) : 0;
  return (
    `<div style="margin:10px 0 4px"><small class="mute">Metamagia (${liv} ponto${liv === 1 ? '' : 's'})</small>` +
    `<div class="chips" style="margin-top:4px">` +
    L.map(k => {
      const x = METAL().find(y => y[0] === k);
      return (
        `<button class="chip" data-a="metasel" data-v="${k}" data-n="${+magia.nv || 0}"` +
        ` title="${esc(x[3])}">${esc(x[1].replace('Magia ', ''))} · ${META_CUSTO(k, ficha, magia.nv)}</button>`
      );
    }).join('') +
    `</div></div>`
  );
}
function metaGasta(ficha, nv) {
  const escolhidas = COMBATE.meta;
  COMBATE.meta = null;
  if (!escolhidas || !escolhidas.size) return null;
  const c = calcula(ficha),
    R_ = recursosDaFicha(ficha, c).find(x => x.id === 'pontos'),
    liv = R_ ? R_.max - (+(ficha.res || {}).pontos || 0) : 0,
    lista = [...escolhidas],
    tot = apoteoseArcana(
      ficha,
      lista.map(k => META_CUSTO(k, ficha, nv)),
      lista.reduce((a, k) => a + META_CUSTO(k, ficha, nv), 0)
    ); // Apoteose Arcana: 40-ficha/201
  if (tot > liv) {
    avisaNaMesa('Pontos de Feitiçaria insuficientes para ' + lista.map(k => METAL().find(x => x[0] === k)[1]).join(' + ') + ' (' + tot + ' de ' + liv + ').');
    return false;
  }
  ficha.res = ficha.res || {};
  ficha.res.pontos = (+ficha.res.pontos || 0) + tot;
  if (escolhidas.has('acelerada') && COMBATE.mag && COMBATE.mag.g) COMBATE.mag.g = { ...COMBATE.mag.g, tp: 'bo' };
  // Elevada: a próxima salvaguarda pedida (pedeSalvaguarda) dá desvantagem ao alvo; Estendida (2024): vantagem para manter esta concentração (conjuraMagia)
  COMBATE.metaElevada = escolhidas.has('elevada') ? Date.now() : 0;
  COMBATE.metaCuidadosa = escolhidas.has('cuidadosa') ? Date.now() : 0; // magiaCuidadosa (40-ficha/198)
  COMBATE.metaPotencializada = escolhidas.has('potencializada') ? Date.now() : 0; // magiaPotencializada (40-ficha/198)
  COMBATE.metaEstendida = escolhidas.has('estendida') && ficha.sis !== '2014';
  avisaNaMesa(
    '✨ Metamagia: ' +
      lista.map(k => METAL().find(x => x[0] === k)[1]).join(' + ') +
      ' (−' +
      tot +
      ' ponto' +
      (tot > 1 ? 's' : '') +
      '). ' +
      lista
        .map(k =>
          METAL()
            .find(x => x[0] === k)[3]
            .replace(/^[^:]*: /, '')
        )
        .join(' ')
  );
  return true;
}
function janelaDeConjurarHTML(ficha, magia, nv, magiaDoLivro, op) {
  return (
    `<h3>Conjurar ${esc(magia.nome)}</h3><p class="mute" style="margin:0">` +
    (magiaDoLivro && magiaDoLivro.up
      ? `Em círculo maior: +${esc(magiaDoLivro.up)} por círculo acima do ${nv}º.`
      : ehSw(ficha)
        ? 'Escolha o círculo: cada um custa círculo + 1 pontos.'
        : 'Escolha de onde sai a energia.') +
    `</p>\n ${metaHTML(ficha, magia)}<div class="row">` +
    (op.join('') || `<span style="color:var(--acc);font-weight:700">` + (ehSw(ficha) ? 'Sem pontos suficientes.' : 'Sem espaços disponíveis.') + `</span>`) +
    `</div>` +
    (SESSAO &&
    magiaDoLivro &&
    (ATRIBUTO_DA_SIGLA[magiaDoLivro.kind] || (zonaDe(magiaDoLivro, magia) && regraLigada('zon'))) &&
    areaDaMagia(ficha, magiaDoLivro, magia)
      ? `<label class="row" style="gap:8px;cursor:pointer;margin:2px 0">` +
        `<input type="checkbox" id="cm-area"${areaMarcaSozinha() ? ' checked' : ''} data-cmarea` +
        ` style="width:20px;min-height:20px"> 🎯 Mirar a área no mapa ` +
        `<span class="mute" style="font-size:12px">(${esc(areaDaMagia(ficha, magiaDoLivro, magia).lab)})</span></label>`
      : '') +
    (magiaDoLivro && magiaDoLivro.n === 'Convocar Relâmpagos'
      ? `<label class="row" style="gap:8px;cursor:pointer;margin:2px 0">` +
        `<input type="checkbox" id="cm-tempestade"${ficha.relampagoTempestade ? ' checked' : ''} style="width:20px;min-height:20px">` +
        ` ⛈ Ao ar livre, numa tempestade <span class="mute" style="font-size:12px">(+1d10 em cada raio)</span></label>`
      : '') +
    `\n`
  );
}
function poeOpcaoGratis(i, ficha, contas, magia, nv, op) {
  {
    const rk =
        recursoDaMagiaGratis(ficha, contas, magia.nome) ||
        (ficha.sis !== '2014' &&
        (magia.cls || classeQueConjura(ficha, contas)) === 'clerigo' &&
        +magia.nv >= 1 &&
        +magia.nv <= 5 &&
        recursosDaFicha(ficha, contas).some(x => x.id === 'interv')
          ? 'interv'
          : null),
      q = rk ? usosLivres(ficha, contas, rk) : 0;
    if (rk && recursosDaFicha(ficha, contas).some(x => x.id === rk))
      op.unshift(
        `<button class="btn pri" data-a="docast" data-v="${i}" data-k="res" data-r="${rk}"` +
          ` data-l="${circuloPelaMarca(ficha, rk, magia) || nv}" ${q > 0 ? '' : 'disabled'}>Grátis <span style="opacity:.8">(${q} até o descanso longo)</span></button>`
      );
    const daMarca = espacoDaMarca(ficha, contas, magia); // Marca do Dragão Potente (40-ficha/230)
    if (daMarca)
      op.push(
        `<button class="btn" data-a="docast" data-v="${i}" data-k="res" data-r="${daMarca.res}" data-l="${daMarca.lv}"` +
          ` ${daMarca.sobra > 0 ? '' : 'disabled'}>Espaço da Marca ${daMarca.lv}º <span class="mute">(${daMarca.sobra})</span></button>`
      );
  }
}
function pedeAcaoParaConjurar(i, ficha, magia, nv, magiaDoLivro) {
  const token = tokenDaFichaAberta(),
    lig = economiaLigada(token),
    tipo = tempoDaSubclasse(ficha, magiaDoLivro, tipoDeAcaoDaMagia(magiaDoLivro)), // mod/ficha/243
    of = (magiaDoLivro && (magiaDoLivro.kind === 'ATQ' || ATRIBUTO_DA_SIGLA[magiaDoLivro.kind])) || (!magiaDoLivro && magia.dano);
  if (!(lig && tipo === 're' && !ehMinhaVez() && iniciativaLigada()) && (of || (lig && tipo)) && !podeAgir(() => menuDeConjurar(i))) return;
  if (
    !(lig && tipo === 're' && !ehMinhaVez() && iniciativaLigada()) &&
    token &&
    magiaDoLivro &&
    (magiaDoLivro.kind === 'ATQ' ||
      ((ATRIBUTO_DA_SIGLA[magiaDoLivro.kind] ||
        (magiaDoLivro.kind === 'AUTO' &&
          magiaDoLivro.dado &&
          !MAGIA_EXTRA.has(magiaDoLivro.n.toLowerCase()) &&
          !LAMINAS[magiaDoLivro.n.toLowerCase()] &&
          !destruicaoDe(magiaDoLivro.n))) &&
        !areaDaMagia(ficha, magiaDoLivro, magia) &&
        !zonaDe(magiaDoLivro, magia))) &&
    !confirmaAtaque(
      magiaDoLivro.kind === 'ATQ' || MAPA.alvos.size
        ? alcanceDaIlusao(ficha, magiaDoLivro, alcancePelaMarca(ficha, magia, alcanceDaRajada(ficha, magia, alcanceMagia(magiaDoLivro))))
        : null,
      token,
      () => menuDeConjurar(i),
      {
        varios: magiaDoLivro.kind !== 'ATQ'
      }
    )
  )
    return;
  const seg = g => {
    COMBATE.mag = { i, g };
    const e = lig ? economiaDe(token) : {},
      v14 = ficha.sis === '2014';
    const av =
      !lig || !g || g.tp === 're' || !ehMinhaVez()
        ? ''
        : !v14 && nv && e.mgs
          ? 'Você já gastou um espaço de magia neste turno. Na regra 2024, só dá para conjurar ' +
            'uma magia com espaço por turno (truques e magias sem espaço continuam livres).'
          : v14 && ((e.mgb && nv) || (g.tp === 'bo' && e.mgs))
            ? 'Quem conjura uma magia de ação bônus só pode conjurar, no mesmo turno, truques com tempo de 1 ação.'
            : '';
    if (av) {
      abreJanela(
        `<h3>✦ Segunda magia no turno</h3><p>${av}</p><div class="row" style="justify-content:flex-end;gap:8px">` +
          `<button class="btn" data-a="fechamodal">Cancelar</button>` +
          `<button class="btn pri" data-a="castja" data-v="${i}">Conjurar mesmo assim</button></div>`
      );
      return;
    }
    menuDeConjurar(i, true);
  };
  const paga = g => {
    gastaGolpeAcelerado(ficha, tipo); // Fênix de Jade (260)
    seg(g);
  };
  pedeAcao(lig ? tempoComGolpeAcelerado(ficha, tipo) : null, paga, { src: token || undefined });
}
function menuDeConjurar(i, pronto) {
  const ficha = fichaAberta(),
    contas = calcula(ficha),
    magia = ficha.magias[i],
    nv = +magia.nv,
    magiaDoLivro = magiaDoCatalogo(ficha, magia.nome);
  const impede = !pronto && formaImpedeMagia(ficha, magia); // Forma Selvagem (256)
  if (impede) return avisaNaMesa('🐾 ' + impede);
  if (!pronto) {
    const tipos = tipoPergunta(magiaDoLivro);
    if (tipos && !(COMBATE.tpE && COMBATE.tpE.i === i && COMBATE.tpE.ok)) {
      COMBATE.tpE = null;
      abreJanela(
        `<h3>✦ ${esc(magia.nome)}</h3><p>` +
          (magiaOp(magiaDoLivro) ? magiaOp(magiaDoLivro).q : MAGIA_DEFESC[magiaDoLivro.n.toLowerCase()] ? 'Proteger contra qual tipo?' : 'Qual tipo de dano?') +
          `</p><div class="chips">` +
          tipos.map(t => `<button class="chip" data-a="magtipo" data-v="${i}" data-k="${t}">${t}</button>`).join('') +
          `</div><div class="row" style="justify-content:flex-end;margin-top:12px">` +
          `<button class="btn" data-a="fechamodal">Cancelar</button></div>`
      );
      return;
    }
    if (!tipos) COMBATE.tpE = null;
  }
  {
    const tk = tokenDaFichaAberta(),
      e = economiaLigada(tk) ? economiaDe(tk) : {};
    if (e.rai && e.rai.q > 0 && e.rai.n === magia.nome && (ehAVezDoToken(tk) || SESSAO.souMestre)) {
      COMBATE.mag = null;
      COMBATE.rai = e.rai;
      conjuraMagia(i, 'free', e.rai.lv);
      return;
    }
  }
  if (!pronto) {
    pedeAcaoParaConjurar(i, ficha, magia, nv, magiaDoLivro);
    return;
  }
  if (magia.tag === 'Pergaminho') return mostraAviso('Esta magia veio de um pergaminho que já foi gasto.'); // mod/ficha/220
  const cgIt = magia.def && magia.def.carga ? (ficha.itens || []).find(x => x.n === magia.def.carga) : null;
  if (!nv && !(magia.usos && +magia.usos.max) && !cgIt) {
    conjuraMagia(i, 'free', 0);
    return;
  }
  const op = ehSw(ficha) ? swOpcoesPontos(ficha, contas, i, nv) : []; /* SW5e: um botão por círculo, pago com pontos */
  const regra = magia.escolha && escolhasDeMagia(ficha).find(r => r.id === magia.escolha),
    soPeloUso = !!(regra && regra.soPeloUso); // guardada num objeto: não gasta os seus espaços (Item de Armazenar Magia)
  contas.slots.forEach((q, j) => {
    if (soPeloUso) return;
    const L = j + 1,
      left = q - (+ficha.slots[L] || 0);
    if (L >= nv && left > 0)
      op.push(`<button class="btn" data-a="docast" data-v="${i}" data-k="slot" data-l="${L}">Espaço de ${L}º <span class="mute">(${left})</span></button>`);
  });
  if (contas.pact && contas.pact.lv >= nv && contas.pact.q - (+ficha.pactUsed || 0) > 0)
    op.push(
      `<button class="btn" data-a="docast" data-v="${i}" data-k="pact" data-l="${contas.pact.lv}">Pacto ${contas.pact.lv}º ` +
        `<span class="mute">(${contas.pact.q - (+ficha.pactUsed || 0)})</span></button>`
    );
  if (magiaDoLivro && magiaDoLivro.rit)
    op.push(`<button class="btn" data-a="docast" data-v="${i}" data-k="free" data-rit="1" data-l="${nv}">Como ritual (+10 min)</button>`);
  if (cgIt && !magia.def.dia)
    op.unshift(
      `<button class="btn pri" data-a="docast" data-v="${i}" data-k="carga"` +
        ` data-l="${nv}" ${!custoDaCarga(magia) || +cgIt.cg >= custoDaCarga(magia) ? '' : 'disabled'}>` +
        (custoDaCarga(magia) ? `Usar ${custoDaCarga(magia)} carga${custoDaCarga(magia) > 1 ? 's' : ''} ` : 'À vontade ') +
        `<span style="opacity:.8">(${cgIt.max ? (+cgIt.cg || 0) + '/' + cgIt.max + ' · ' : ''}${esc(cgIt.n)})</span></button>`
    );
  poeOpcaoGratis(i, ficha, contas, magia, nv, op);
  if (conjuraAVontade(ficha, magia))
    op.unshift(
      `<button class="btn pri" data-a="docast" data-v="${i}" data-k="free" data-l="${nv}">À vontade <span style="opacity:.8">(Maestria em Magia)</span></button>`
    );
  if (magia.usos && +magia.usos.max) {
    const lf = +magia.usos.max - (+magia.usos.u || 0);
    op.unshift(
      `<button class="btn pri" data-a="docast" data-v="${i}" data-k="uso"` +
        ` data-l="${nv}" ${lf > 0 ? '' : 'disabled'}>Uso sem espaço ` +
        `<span style="opacity:.8">(${lf}/${magia.usos.max})</span></button>`
    );
  }
  abreJanela(
    `${janelaDeConjurarHTML(ficha, magia, nv, magiaDoLivro, op)} <div class="row" style="justify-content:space-between">` +
      `<button class="btn ghost" data-a="docast" data-v="${i}" data-k="free"` +
      ` data-l="${nv}">${ehSw(ficha) ? 'Sem gastar pontos' : 'Sem gastar espaço'}</button>` +
      `<button class="btn" data-a="fechamodal">Cancelar</button></div>`
  );
}
/* Explosão Repulsiva: o acerto empurra o alvo 3 m (2014: cada raio da Rajada Mística; 2024: truque de bruxo com ataque).
   Vira o efeito do acerto (extra.ef em rolaD20 → pedeCondicoes → empurra). */
function explosaoRepulsiva(f, magia, token) {
  if (!SESSAO || !token) return null;
  const inv = (f.inv || []).map(k => k.split('#')[0]),
    nome = tiraAcentos(magia.nome || '').toLowerCase(),
    rajada = nome === 'rajada mistica' || nome === 'eldritch blast';
  const vale = (inv.includes('repuls') && rajada) || (inv.includes('repuls24') && +magia.nv === 0 && (magia.cls === 'bruxo' || rajada));
  return vale ? { src: token.id, emp: 1, mt: 3 } : null;
}
/* Conjurador de Guerra (2014 e 2024): vantagem nas salvaguardas de CON para manter a concentração */

/* a magia tem descrição completa? (sem montar o texto) */
const temTextoDaMagia = nome => !!((window.SRD52 && SRD52.t[nome]) || (window.MAGTX && MAGTX[nome]));
