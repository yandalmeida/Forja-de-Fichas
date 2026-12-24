const magiaBate = (s, q) => !q || tiraAcentos(s.n).includes(q) || tiraAcentos(MAGIA_EM_INGLES[s.n]).includes(q);
/* truques de arma: atacam com a arma escolhida */
let laminaEscolhida = null;
function escolheLamina(f, c, X, lab, ab, aviso, nome) {
  const W = (f.armas || []).map((w, i) => ({ w, i })).filter(o => !X.cc || o.w.flag !== 'r');
  laminaEscolhida = { X, lab, ab, aviso, nome };
  if (!W.length) {
    mostraRolagem({
      label: lab,
      total: '⚔',
      det: X.cc
        ? 'Você precisa de uma arma corpo a corpo cadastrada em Combate → Armas para usar este truque.'
        : 'Cadastre uma arma em Combate → Armas para usar este truque.'
    });
    return;
  }
  if (W.length === 1) {
    act.lamatk({ dataset: { v: W[0].i } });
    return;
  }
  abreJanela(
    `<h3>${esc(lab)}</h3><p class="mute" style="font-size:14px;margin:0 0 10px">Escolha a arma do ataque.</p>` +
      `<div class="grid" style="gap:8px">${W.map(({ w, i }) => {
        const k = contaDoAtaque(f, w, c);
        return (
          `<button class="btn" data-a="lamatk" data-v="${i}" style="justify-content:space-between;width:100%"><b>${esc(w.nome)}</b>` +
          `<span class="mute">${comSinal(k.hit + (X.ab ? c.m[ab] - c.m[k.a] : 0))} · ${esc(k.dmg)}</span></button>`
        );
      }).join('')}</div>` +
      `<div class="row" style="justify-content:flex-end;margin-top:10px"><button class="btn ghost" data-a="fechamodal">Cancelar</button>` +
      `</div>`
  );
}
function catalogoMagia(o) {
  const dc0 = ehSw(fichaAberta()) ? swClasseConjuradora(fichaAberta()) : classeQueConjura(fichaAberta(), calcula(fichaAberta()));
  catalogoDeMagias = {
    q: '',
    cl: o.l || (o.livre && o.tag ? '' : dc0 === 'cacador' ? 'bruxo' : dc0) || '',
    nv: '',
    ab: o.ab || '',
    tag: o.tag || '',
    livre: !!o.livre
  };
  abreJanela(
    `<h3>${ehSw(fichaAberta()) ? 'Catálogo de poderes' : 'Catálogo de magias'}` +
      (catalogoDeMagias.tag ? ` <span class="mute" style="font-family:Ic,var(--fb,Manrope);font-size:14px">${esc(catalogoDeMagias.tag)}</span>` : '') +
      `</h3>
` +
      ` <label class="row" style="gap:8px;cursor:pointer;margin:0 0 8px">` +
      (`<input type="checkbox" data-a="cmlivre" ${catalogoDeMagias.livre ? 'checked' : ''} style="width:20px;min-height:20px"> Adicionar como grátis (sempre` +
        ` preparada, não conta no limite)</label>
 <input id="cmq" placeholder="Buscar pelo nome (português ou inglês)" aria-label="Buscar magia">
` +
        ` <div class="mini">`) +
      `<select id="cmc" aria-label="Lista de classe"><option value="">Todas as classes</option>${Object.entries(CLASSES)
        .filter(([, v]) => (v.cast || v.listaMag) && especieLiberada(fichaAberta(), v))
        .map(([k, v]) => `<option value="${k}"${catalogoDeMagias.cl === k ? ' selected' : ''}>${esc(v.n)}</option>`)
        .join('')}</select>` +
      (`<select id="cmn" aria-label="Círculo"><option value="">Todos os círculos</option>` +
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
          .map(n => `<option value="${n}">${n ? n + 'º círculo' : ehSw(fichaAberta()) ? 'À vontade' : 'Truques'}</option>`)
          .join('') +
        `</select>`) +
      `</div>
 <div id="cmres" class="grid" style="gap:8px"></div><div class="row" style="justify-content:flex-end">` +
      `<button class="btn" data-a="fechamodal">Fechar</button></div>`
  );
  desenhaCatalogoDeMagias();
}
function desenhaCatalogoDeMagias() {
  const f = fichaAberta(),
    q = tiraAcentos(catalogoDeMagias.q.trim()),
    tem = new Set(f.magias.map(m => String(m.nome).toLowerCase()));
  const l = MAGIAS_DND.lista.filter(
    s =>
      pacoteLiberado(f, s, 1) &&
      (!catalogoDeMagias.cl || s.cl.includes(catalogoDeMagias.cl)) &&
      (catalogoDeMagias.nv === '' || s.nv === +catalogoDeMagias.nv) &&
      magiaBate(s, q)
  );
  $('#cmres').innerHTML =
    `<p class="mute" style="margin:0;font-size:14px">${l.length} ${ehSw(f) ? 'poder' : 'magia'}` +
    `${l.length === 1 ? '' : ehSw(f) ? 'es' : 's'}${catalogoDeMagias.cl ? ' de ' + esc(CLASSES[catalogoDeMagias.cl].n) : ''}</p>` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
      .map(nv => {
        const g = l.filter(s => s.nv === nv);
        return g.length
          ? `<b class="mute" style="font-size:13px;margin-top:6px">${nv ? nv + 'º CÍRCULO' : ehSw(f) ? 'À VONTADE' : 'TRUQUES'} (${g.length})</b>` +
              g
                .map(
                  s =>
                    `<div class="card" style="padding:12px;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center">` +
                    (`<div><b>${esc(s.n)}</b>` +
                      (MAGIA_EM_INGLES[s.n] ? ` <i class="mute" style="font-size:13px">${esc(MAGIA_EM_INGLES[s.n])}</i>` : '') +
                      ` <span class="mute" style="font-size:13px">${seloDe(s.pk) !== 'of' ? seloHTML(s.pk) + ' ' : ''}` +
                      (s.pk && NOME_DOS_PACOTES[s.pk] && !ehSw(f) ? esc(nomeDoPacote(s.pk)) + ' · ' : '') +
                      `${s.nv ? s.nv + 'º' : ehSw(f) ? 'À vontade' : 'Truque'} ·` +
                      ` ${esc(s.esc)} · ${esc(s.t)} · ${esc(s.a)}${s.conc ? ' · C' : ''}${s.rit ? ' · R' : ''}</span>`) +
                    (`<div class="mute" style="font-size:14px">${esc(s.res)}</div>` +
                      (textoDaMagia(f, s.n)
                        ? `<button class="lnk" data-a="cmdesc" data-v="${esc(s.n)}" aria-expanded="false">Descrição completa ▾</button><div hidden></div>`
                        : '') +
                      `</div>` +
                      (tem.has(s.n.toLowerCase())
                        ? '<span class="mute" style="font-weight:700">✓</span>'
                        : `<button class="btn sm pri" data-a="cmadd" data-v="${esc(s.n)}" aria-label="Adicionar ${esc(s.n)}">+</button>`) +
                      `</div>`)
                )
                .join('')
          : '';
      })
      .join('') +
    (l.length ? '' : '<p class="mute">Nenhuma magia encontrada.</p>') +
    (() => {
      if (!q) return '';
      // magias em livros desligados desta ficha (os poderes do SW5e e as magias do D&D nunca se misturam: não dá para ligar)
      const fora = MAGIAS_DND.lista.filter(s => !pacoteLiberado(f, s, 1) && ehPacoteSw(s.pk) === ehSw(f) && magiaBate(s, q));
      const pks = [...new Set(fora.map(s => s.pk).filter(p => p && NOME_DOS_PACOTES[p] && livrosDaEdicao(f.sis).includes(p)))];
      return fora.length
        ? `<div class="info">${fora
            .slice(0, 5)
            .map(
              s =>
                `<b>${esc(s.n)}</b>${MAGIA_EM_INGLES[s.n] ? ' <i>(' + esc(MAGIA_EM_INGLES[s.n]) + ')</i>' : ''} · ${esc(NOME_DOS_PACOTES[s.pk] || 'Homebrew')}`
            )
            .join('; ')}${fora.length > 5 ? ' e outras' : ''}:` +
            (` ${fora.length > 1 ? 'estão' : 'está'} em livro desligado nesta ficha.` +
              (pks.length
                ? `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">` +
                  pks.map(p => `<button class="btn sm pri" data-a="cmpack" data-v="${p}">Ligar ${esc(NOME_DOS_PACOTES[p])}</button>`).join('') +
                  `</div>`
                : ' Ligue em Personagem → Regras → Livros extras.') +
              `</div>`)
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
  const M = SESSAO.souMestre,
    fe = jaResolvidos(),
    agora = Date.now();
  [...OBJETOS_DA_MESA.m.values()]
    .filter(o => o.tipo === 'cnd' && o.dados)
    .forEach(o => {
      const d = o.dados,
        t = MAPA.toks.get(d.tok);
      if (M && agora - (+d.ts || 0) > (d.oa ? 180 : 24 * 3600) * 1000) {
        apagaObjetos(o.id);
        return;
      }
      if (!t || fe.has(o.id)) return;
      const meu = t.membro ? t.membro === usuarioLogado.id : M;
      if (d.oa && M && !meu) {
        marcaResolvido(o.id);
        if (agora - (+d.ts || 0) < 180000)
          recebeOportunidade({ id: o.id, e: d.tok, a: d.oa.a, ts: +d.ts, ...(d.oa.mot && typeof d.oa.mot === 'object' ? { mot: d.oa.mot } : {}) });
        return;
      }
      if (!meu) return;
      marcaResolvido(o.id);
      if (d.oa) {
        if (agora - (+d.ts || 0) < 180000)
          recebeOportunidade({ id: o.id, e: d.tok, a: d.oa.a, ts: +d.ts, ...(d.oa.mot && typeof d.oa.mot === 'object' ? { mot: d.oa.mot } : {}) });
        if (M && !t.membro) apagaObjetos(o.id);
        return;
      }
      if (d.img) {
        salvaDadosDoToken(t, { efs: efeitosDoToken(t).map(x => (x.id === d.img[0] ? { ...x, img: +d.img[1] || 0 } : x)) });
        if (M && !t.membro) apagaObjetos(o.id);
        return;
      }
      if (d.rm) {
        tiraEfeito(t.id, d.rm);
        if (M && !t.membro) apagaObjetos(o.id);
        return;
      }
      const po = poeEfeito(t, d.add || [], d.de, d.ef);
      if (po.length || d.ef) avisaNaMesa('🎭 ' + infoDoToken(t).nome + ': ' + [po.map(nomeDaCondicao).join(', '), d.de].filter(Boolean).join(' · '));
      if (M && !t.membro) apagaObjetos(o.id);
    });
}
function efeitoEu(ef, nome) {
  if (!SESSAO || !ef) return;
  const mt = meuTokenNaCena();
  if (!mt) return;
  const pat = {};
  if (ef.condEu && ef.condEu.length) pat.cond = [...new Set([...((mt.dados || {}).cond || []), ...ef.condEu])];
  if (ef.vinv != null && ef.vinv !== '') pat.vinv = { on: true, r: +ef.vinv || 0, de: nome };
  if (ef.plano) pat.plano = ef.plano === 'material' ? undefined : ef.plano;
  if (Object.keys(pat).length) salvaDadosDoToken(mt, pat);
}
/* modal de magia personalizada na ficha */
function masmorraAlcanceGuess(d) {
  const a = String(d.a || ''),
    o = { t: 'pessoal', m: '', f: '', as: '', aw: '' };
  if (d.alc) {
    Object.assign(o, { t: d.alc.t || 'pessoal', m: d.alc.m || '' });
  } else if (/toque/i.test(a)) o.t = 'toque';
  else if (/vis[ãa]o|vista/i.test(a)) o.t = 'vista';
  else if (/ilimit/i.test(a)) o.t = 'ilim';
  else if (/^\s*(\d+(?:[.,]\d+)?)\s*m/i.test(a)) {
    o.t = 'dist';
    o.m = a.match(/(\d+(?:[.,]\d+)?)/)[1].replace(',', '.');
  }
  if (d.ar && d.ar.f) {
    o.f = d.ar.f;
    o.as = d.ar.m || '';
    o.aw = d.ar.w || '';
  } else {
    const g = areaDe(a + ' ' + (d.res || ''), '');
    if (g) {
      o.f = g.muro ? 'muralha' : g.f === 'circ' ? (g.em ? 'emanacao' : 'esfera') : g.f === 'cubo' ? (g.livre ? 'quadrado' : 'cubo') : g.f;
      o.as = g.m;
      o.aw = g.w || '';
    }
  }
  return o;
}
function areaDaDefesa(ar) {
  if (!ar || !ar.f || !(+ar.m > 0)) return null;
  const m = +ar.m,
    w = +ar.w || 0,
    n = x => String(x).replace('.', ',');
  return (
    {
      cone: { f: 'cone', m, lab: 'Cone de ' + n(m) + ' m' },
      linha: { f: 'linha', m, w: w || 1.5, lab: 'Linha de ' + n(m) + ' × ' + n(w || 1.5) + ' m' },
      esfera: { f: 'circ', m, lab: 'Esfera de ' + n(m) + ' m de raio' },
      cilindro: { f: 'circ', m, lab: 'Cilindro de ' + n(m) + ' m de raio' },
      cubo: { f: 'cubo', m, lab: 'Cubo de ' + n(m) + ' m' },
      emanacao: { f: 'circ', m, em: 1, lab: 'Emanação de ' + n(m) + ' m' },
      muralha: { f: 'linha', m, w: w || 0.3, muro: 1, lab: 'Muralha de ' + n(m) + ' m' },
      quadrado: { f: 'cubo', m, livre: 1, lab: 'Quadrado de ' + n(m) + ' m' }
    }[ar.f] || null
  );
}
function areaDaMagia(f, d, sp) {
  return d && d.ar && d.ar.f
    ? areaDaDefesa(d.ar)
    : areaDe(srdTxt(f, (d && d.n) || (sp && sp.nome)) || (d && d.res) || (sp && sp.desc) || '', (d && d.n) || (sp && sp.nome));
}
function magiaPropriaHTML(i) {
  const f = fichaAberta(),
    sp = i != null ? f.magias[i] : null,
    d = (sp && sp.def) || {};
  const ed = !!sp;
  efeitoEditado = clone(d.ef || {});
  return (
    `<h3>${ehSw(fichaAberta()) ? (ed ? 'Editar poder personalizado' : 'Poder personalizado') : ed ? 'Editar magia personalizada' : 'Magia personalizada'}</h3>
` +
    ` <div class="mini">` +
    `<div style="grid-column:span 2">` +
    `<label for="mc-n">Nome</label><input id="mc-n" maxlength="60" value="${esc(sp ? sp.nome : '')}" placeholder="Ex.: Lâmina Wuju">` +
    (`</div><div><label for="mc-l">Círculo</label><select id="mc-l">` +
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
        .map(n => `<option value="${n}"${sp && +sp.nv === n ? ' selected' : ''}>${n ? n + 'º' : ehSw(fichaAberta()) ? 'À vontade' : 'Truque'}</option>`)
        .join('') +
      `</select>`) +
    `</div></div>
 <div class="mini"><div><label for="mc-t">Tempo</label><input id="mc-t" value="${esc(d.t || '')}" placeholder="Ação">` +
    `</div><div><label for="mc-du">Duração</label><input id="mc-du" value="${esc(d.dur || '')}" placeholder="Instantânea">` +
    (`</div></div>
 ` +
      `${(() => {
        const g = masmorraAlcanceGuess(d),
          it = (f.itens || []).filter(x => +x.max > 0);
        return (
          `<div class="mini"><div><label for="mc-at">Alcance</label><select id="mc-at" data-mcal>${[
            ['pessoal', 'Pessoal'],
            ['toque', 'Toque'],
            ['dist', 'Distância'],
            ['vista', 'Visão'],
            ['ilim', 'Ilimitado']
          ]
            .map(([k, n]) => `<option value="${k}"${g.t === k ? ' selected' : ''}>${n}</option>`)
            .join('')}</select>` +
          (`</div><div id="mc-amw"${g.t === 'dist' ? '' : ' hidden'}><label for="mc-am">Metros</label><input id="mc-am" type="number" inputmode="decimal"` +
            ` step="1.5" min="0" value="${esc(g.m || '')}" placeholder="18">`) +
          (`</div></div>
 <div class="mini"><div><label for="mc-af">Área</label><select id="mc-af" data-mcal>` +
            MASMORRA_AREAS.map(([k, n]) => `<option value="${k}"${g.f === k ? ' selected' : ''}>${n}</option>`).join('') +
            `</select>`) +
          `</div><div id="mc-asw"${g.f ? '' : ' hidden'}><label for="mc-as" id="mc-asl">${MASMORRA_ALAB[g.f] || 'Tamanho (m)'}</label>` +
          `<input id="mc-as" type="number" inputmode="decimal" step="1.5" min="0" value="${esc(g.as || '')}" placeholder="6">` +
          `</div><div id="mc-aww"${g.f === 'linha' || g.f === 'muralha' ? '' : ' hidden'}><label for="mc-aw">Largura (m)</label>` +
          `<input id="mc-aw" type="number" inputmode="decimal" step="0.3" min="0" value="${esc(g.aw || '')}" placeholder="${g.f === 'muralha' ? '0,3' : '1,5'}">` +
          (`</div></div>
 <p class="mute" style="font-size:12px;margin:2px 0 6px">Com a área preenchida, a magia já abre a mira no mapa ao conjurar.</p>
` +
            ` <div class="mini">`) +
          (`<div><label for="mc-cd">CD fixa <span class="mute" style="font-weight:500">(opcional)</span></label><input id="mc-cd" type="number"` +
            ` inputmode="numeric" min="1" max="40" value="${esc(d.cd || '')}" placeholder="usa a sua CD">`) +
          (`</div><div><label for="mc-cg">Gasta carga de</label><select id="mc-cg"><option value="">— nenhum item —</option>` +
            it.map(x => `<option${d.carga === x.n ? ' selected' : ''}>${esc(x.n)}</option>`).join('') +
            (d.carga && !it.some(x => x.n === d.carga) ? `<option selected>${esc(d.carga)}</option>` : '') +
            `</select>`) +
          `</div></div>
 ${it.length ? '' : '<p class="mute" style="font-size:12px;margin:0 0 6px">Para gastar cargas, o item ' + 'precisa ter “Cargas máximas” no Inventário.</p>'}`
        );
      })()}
` +
      ` <label class="row" style="gap:8px;cursor:pointer;margin:6px 0">`) +
    `<input type="checkbox" id="mc-c"${d.conc ? ' checked' : ''} style="width:20px;min-height:20px"> Concentração</label>
 <div class="mini">` +
    `<div><label for="mc-k">Efeito principal</label><select id="mc-k">${[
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
      .map(([k, n]) => `<option value="${k}"${(d.kind || (sp && sp.dano && !sp.def ? 'AUTO' : '')) === k ? ' selected' : ''}>${n}</option>`)
      .join('')}</select>` +
    `</div><div><label for="mc-d">Dados</label><input id="mc-d" value="${esc(d.dado || (sp && sp.dano) || '')}" placeholder="3d8 ou 2d4+mod">` +
    `</div><div><label for="mc-tp">Tipo de dano</label><input id="mc-tp" value="${esc(d.tipo || '')}" placeholder="fogo" list="mc-tps">` +
    `<datalist id="mc-tps">${TIPOS_DE_DANO.map(x => `<option value="${x}">`).join('')}</datalist></div><div><label for="mc-up">Por círculo acima</label>` +
    `<input id="mc-up" value="${esc(d.up || '')}" placeholder="1d8"></div></div>
 <div><label for="mc-r">Descrição</label>` +
    (`<textarea id="mc-r" style="min-height:90px" placeholder="O que a magia faz. Se for em área, escreva o formato e o tamanho (ex.: “Esfera` +
      ` de 6 m de raio”) que a mesa usa para mirar.">${esc(d.res || '')}</textarea>`) +
    (`</div>
 ${efeitoEditorHTML(efeitoEditado)}
 <p class="mute" style="font-size:12px;margin:8px 0 0" id="mc-err"></p>
 <div class="row" style="justify-content:space-between;gap:8px;margin-top:10px">` +
      (ed ? `<button class="btn ghost" data-a="mgrm" data-v="${i}" style="color:var(--acc)">Tirar da ficha</button>` : '<span></span>') +
      `<span` +
      ` class="row" style="gap:8px">`) +
    `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="mcsalva"${ed ? ` data-v="${i}"` : ''}>Salvar</button>` +
    `</span></div>`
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
function metaHTML(f, sp) {
  const L = metaDe(f);
  if (!L.length || !nivelNaClasse(f, 'feiticeiro')) return '';
  COMBATE.meta = new Set();
  const c = calcula(f),
    R_ = recursosDaFicha(f, c).find(x => x.id === 'pontos'),
    liv = R_ ? R_.max - (+(f.res || {}).pontos || 0) : 0;
  return (
    `<div style="margin:10px 0 4px"><small class="mute">Metamagia (${liv} ponto${liv === 1 ? '' : 's'})</small>` +
    `<div class="chips" style="margin-top:4px">${L.map(k => {
      const x = METAL().find(y => y[0] === k);
      return (
        `<button class="chip" data-a="metasel" data-v="${k}" data-n="${+sp.nv || 0}" title="${esc(x[3])}">${esc(x[1].replace('Magia ', ''))} ·` +
        ` ${META_CUSTO(k, f, sp.nv)}</button>`
      );
    }).join('')}</div>` +
    `</div>`
  );
}
function metaGasta(f, nv) {
  const S = COMBATE.meta;
  COMBATE.meta = null;
  if (!S || !S.size) return null;
  const c = calcula(f),
    R_ = recursosDaFicha(f, c).find(x => x.id === 'pontos'),
    liv = R_ ? R_.max - (+(f.res || {}).pontos || 0) : 0,
    L = [...S],
    tot = L.reduce((a, k) => a + META_CUSTO(k, f, nv), 0);
  if (tot > liv) {
    avisaNaMesa('Pontos de Feitiçaria insuficientes para ' + L.map(k => METAL().find(x => x[0] === k)[1]).join(' + ') + ' (' + tot + ' de ' + liv + ').');
    return false;
  }
  f.res = f.res || {};
  f.res.pontos = (+f.res.pontos || 0) + tot;
  if (S.has('acelerada') && COMBATE.mag && COMBATE.mag.g) COMBATE.mag.g = { ...COMBATE.mag.g, tp: 'bo' };
  // Elevada: a próxima salvaguarda pedida (pedeSalvaguarda) dá desvantagem ao alvo; Estendida (2024): vantagem para manter esta concentração (conjuraMagia)
  COMBATE.metaElevada = S.has('elevada') ? Date.now() : 0;
  COMBATE.metaEstendida = S.has('estendida') && f.sis !== '2014';
  avisaNaMesa(
    '✨ Metamagia: ' +
      L.map(k => METAL().find(x => x[0] === k)[1]).join(' + ') +
      ' (−' +
      tot +
      ' ponto' +
      (tot > 1 ? 's' : '') +
      '). ' +
      L.map(k =>
        METAL()
          .find(x => x[0] === k)[3]
          .replace(/^[^:]*: /, '')
      ).join(' ')
  );
  return true;
}
function menuDeConjurar(i, pronto) {
  const f = fichaAberta(),
    c = calcula(f),
    sp = f.magias[i],
    nv = +sp.nv,
    d = magiaDoCatalogo(f, sp.nome);
  if (!pronto) {
    const Q = tipoPergunta(d);
    if (Q && !(COMBATE.tpE && COMBATE.tpE.i === i && COMBATE.tpE.ok)) {
      COMBATE.tpE = null;
      abreJanela(
        `<h3>✦ ${esc(sp.nome)}</h3><p>${magiaOp(d) ? magiaOp(d).q : MAGIA_DEFESC[d.n.toLowerCase()] ? 'Proteger contra qual tipo?' : 'Qual tipo de dano?'}</p>` +
          `<div class="chips">${Q.map(t => `<button class="chip" data-a="magtipo" data-v="${i}" data-k="${t}">${t}</button>`).join('')}</div>` +
          `<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-a="fechamodal">Cancelar</button>` +
          `</div>`
      );
      return;
    }
    if (!Q) COMBATE.tpE = null;
  }
  {
    const tk = tokenDaFichaAberta(),
      e = economiaLigada(tk) ? economiaDe(tk) : {};
    if (e.rai && e.rai.q > 0 && e.rai.n === sp.nome && (ehAVezDoToken(tk) || SESSAO.souMestre)) {
      COMBATE.mag = null;
      COMBATE.rai = e.rai;
      conjuraMagia(i, 'free', e.rai.lv);
      return;
    }
  }
  if (!pronto) {
    const tk = tokenDaFichaAberta(),
      lig = economiaLigada(tk),
      tp = tipoDeAcaoDaMagia(d),
      of = (d && (d.kind === 'ATQ' || ATRIBUTO_DA_SIGLA[d.kind])) || (!d && sp.dano);
    if (!(lig && tp === 're' && !ehMinhaVez() && iniciativaLigada()) && (of || (lig && tp)) && !podeAgir(() => menuDeConjurar(i))) return;
    if (
      !(lig && tp === 're' && !ehMinhaVez() && iniciativaLigada()) &&
      tk &&
      d &&
      (d.kind === 'ATQ' ||
        ((ATRIBUTO_DA_SIGLA[d.kind] ||
          (d.kind === 'AUTO' && d.dado && !MAGIA_EXTRA.has(d.n.toLowerCase()) && !LAMINAS[d.n.toLowerCase()] && !destruicaoDe(d.n))) &&
          !areaDaMagia(f, d, sp) &&
          !zonaDe(d, sp))) &&
      !confirmaAtaque(d.kind === 'ATQ' || MAPA.alvos.size ? alcanceMagia(d) : null, tk, () => menuDeConjurar(i), { varios: d.kind !== 'ATQ' })
    )
      return;
    const seg = g => {
      COMBATE.mag = { i, g };
      const e = lig ? economiaDe(tk) : {},
        v14 = f.sis === '2014';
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
            `<button class="btn" data-a="fechamodal">Cancelar</button><button class="btn pri" data-a="castja" data-v="${i}">Conjurar mesmo assim</button>` +
            `</div>`
        );
        return;
      }
      menuDeConjurar(i, true);
    };
    pedeAcao(lig ? tp : null, seg, { src: tk || undefined });
    return;
  }
  const cgIt = sp.def && sp.def.carga ? (f.itens || []).find(x => x.n === sp.def.carga) : null;
  if (!nv && !(sp.usos && +sp.usos.max) && !cgIt) {
    conjuraMagia(i, 'free', 0);
    return;
  }
  const op = ehSw(f) ? swOpcoesPontos(f, c, i, nv) : []; /* SW5e: um botão por círculo, pago com pontos */
  c.slots.forEach((q, j) => {
    const L = j + 1,
      left = q - (+f.slots[L] || 0);
    if (L >= nv && left > 0)
      op.push(`<button class="btn" data-a="docast" data-v="${i}" data-k="slot" data-l="${L}">Espaço de ${L}º <span class="mute">(${left})</span></button>`);
  });
  if (c.pact && c.pact.lv >= nv && c.pact.q - (+f.pactUsed || 0) > 0)
    op.push(
      `<button class="btn" data-a="docast" data-v="${i}" data-k="pact" data-l="${c.pact.lv}">Pacto ${c.pact.lv}º <span class="mute">(` +
        `${c.pact.q - (+f.pactUsed || 0)})</span>` +
        `</button>`
    );
  if (d && d.rit) op.push(`<button class="btn" data-a="docast" data-v="${i}" data-k="free" data-rit="1" data-l="${nv}">Como ritual (+10 min)</button>`);
  if (cgIt)
    op.unshift(
      `<button class="btn pri" data-a="docast" data-v="${i}" data-k="carga" data-l="${nv}" ${+cgIt.cg >= custoDaCarga(sp) ? '' : 'disabled'}>` +
        `Usar ${custoDaCarga(sp)} carga${custoDaCarga(sp) > 1 ? 's' : ''} <span` +
        ` style="opacity:.8">(${+cgIt.cg || 0}/${cgIt.max} · ${esc(cgIt.n)})</span>` +
        `</button>`
    );
  {
    const rk =
        f.sis !== '2014' &&
        (recursoDaMagiaGratis(f, c, sp.nome) ||
          ((sp.cls || classeQueConjura(f, c)) === 'clerigo' && +sp.nv >= 1 && +sp.nv <= 5 && recursosDaFicha(f, c).some(x => x.id === 'interv')
            ? 'interv'
            : null)),
      q = rk ? usosLivres(f, c, rk) : 0;
    if (rk && recursosDaFicha(f, c).some(x => x.id === rk))
      op.unshift(
        `<button class="btn pri" data-a="docast" data-v="${i}" data-k="res" data-r="${rk}" data-l="${nv}" ${q > 0 ? '' : 'disabled'}>Grátis <span` +
          ` style="opacity:.8">(${q} até o descanso longo)</span>` +
          `</button>`
      );
  }
  if (sp.usos && +sp.usos.max) {
    const lf = +sp.usos.max - (+sp.usos.u || 0);
    op.unshift(
      `<button class="btn pri" data-a="docast" data-v="${i}" data-k="uso" data-l="${nv}" ${lf > 0 ? '' : 'disabled'}>Uso sem espaço <span style="opacity:.8">(` +
        `${lf}/${sp.usos.max})</span>` +
        `</button>`
    );
  }
  abreJanela(
    `<h3>Conjurar ${esc(sp.nome)}</h3><p class="mute" style="margin:0">` +
      (d && d.up
        ? `Em círculo maior: +${esc(d.up)} por círculo acima do ${nv}º.`
        : ehSw(f)
          ? 'Escolha o círculo: cada um custa círculo + 1 pontos.'
          : 'Escolha de onde sai a energia.') +
      `</p>
` +
      (` ${metaHTML(f, sp)}<div class="row">` +
        (op.join('') || '<span style="color:var(--acc);font-weight:700">' + (ehSw(f) ? 'Sem pontos suficientes.' : 'Sem espaços disponíveis.') + '</span>') +
        `</div>` +
        (SESSAO && d && (ATRIBUTO_DA_SIGLA[d.kind] || (zonaDe(d, sp) && regraLigada('zon'))) && areaDaMagia(f, d, sp)
          ? `<label class="row" style="gap:8px;cursor:pointer;margin:2px 0"><input type="checkbox" id="cm-area"${areaMarcaSozinha() ? ' checked' : ''} data-cmarea` +
            ` style="width:20px;min-height:20px"> 🎯 Mirar a área no mapa <span class="mute" style="font-size:12px">(${esc(areaDaMagia(f, d, sp).lab)})</span>` +
            `</label>`
          : '') +
        `
`) +
      ` <div class="row" style="justify-content:space-between">` +
      `<button class="btn ghost" data-a="docast" data-v="${i}" data-k="free" data-l="${nv}">${ehSw(f) ? 'Sem gastar pontos' : 'Sem gastar espaço'}</button>` +
      `<button class="btn" data-a="fechamodal">Cancelar</button></div>`
  );
}
/* Explosão Repulsiva: o acerto empurra o alvo 3 m (2014: cada raio da Rajada Mística; 2024: truque de bruxo com ataque).
   Vira o efeito do acerto (extra.ef em rolaD20 → pedeCondicoes → empurra). */
function explosaoRepulsiva(f, sp, tk) {
  if (!SESSAO || !tk) return null;
  const inv = (f.inv || []).map(k => k.split('#')[0]),
    nome = tiraAcentos(sp.nome || '').toLowerCase(),
    rajada = nome === 'rajada mistica' || nome === 'eldritch blast';
  const vale = (inv.includes('repuls') && rajada) || (inv.includes('repuls24') && +sp.nv === 0 && (sp.cls === 'bruxo' || rajada));
  return vale ? { src: tk.id, emp: 1, mt: 3 } : null;
}
function conjuraMagia(i, modo, lv) {
  const cmA = COMBATE.cmA != null ? COMBATE.cmA : $('#cm-area') ? $('#cm-area').checked : null;
  COMBATE.cmA = null;
  const f = fichaAberta(),
    c = calcula(f),
    sp = f.magias[i],
    // "Usar de novo" enquanto concentra (166-magia-de-novo): sem contramágica, invocação, zona nem nova concentração
    deNovo = COMBATE.deNovo && COMBATE.deNovo.nome === sp.nome ? COMBATE.deNovo : null,
    d = (() => {
      const q0 = magiaDoCatalogo(f, sp.nome),
        q = q0 && deNovo && deNovo.d ? { ...q0, ...deNovo.d } : q0,
        e = COMBATE.tpE && COMBATE.tpE.i === i ? COMBATE.tpE.t : null;
      COMBATE.tpE = null;
      if (!q) return q;
      if (e) return { ...q, tipo: e, tpE: e };
      if (/aleat/i.test(q.tipo || '')) return { ...q, tipo: PASSAGEM_CAOS[sorteiaFace(8) - 1] };
      if (/proj[ée]til/i.test(q.tipo || '')) return { ...q, tipo: 'perfurante' };
      return q;
    })(),
    nv = +sp.nv;
  COMBATE.deNovo = null;
  lv = +lv || nv;
  if (modo === 'slot') f.slots[lv] = (+f.slots[lv] || 0) + 1;
  if ((modo === 'slot' || modo === 'pact') && +lv >= 1) setTimeout(() => surtoSelvagem(f), 600); // Magia Selvagem (40-ficha/192)
  setTimeout(() => magiaDeGuerra(f, lv), 650); // Cavaleiro Arcano (40-ficha/192)
  if (modo !== 'free' || +lv >= 2) setTimeout(() => auxilioAoConjurar(fichaAberta(), sp, lv), 700); // Auxílio (40-ficha/196)
  if (modo === 'pact') f.pactUsed = (+f.pactUsed || 0) + 1;
  if (modo === 'pontos' && !swGastaPontos(f, c, sp, lv)) return; /* SW5e */
  if (modo === 'slot' || modo === 'pact') protecaoArcanaAoConjurar(f, c, magiaDoCatalogo(f, sp.nome), lv); /* Abjurador (190-subclasses-mesa) */
  const cgX = modo === 'carga' && sp.def && sp.def.carga ? (f.itens || []).find(x => x.n === sp.def.carga) : null;
  if (modo === 'carga') {
    if (!cgX || !(+cgX.cg >= custoDaCarga(sp))) {
      mostraRolagem({ label: sp.nome, total: '—', det: 'Sem cargas.' });
      return;
    }
    cgX.cg = +cgX.cg - custoDaCarga(sp);
  }
  if (!COMBATE.semConj && SESSAO && !deNovo) conjuracaoReage(tokenDaFichaAberta());
  const tkE = tokenDaFichaAberta(),
    gE = COMBATE.mag && COMBATE.mag.i === i ? COMBATE.mag.g : null,
    raC = COMBATE.rai,
    ecoAnt = tkE && idDoTurnoAtual(tkE) ? economiaDe(tkE) : null;
  COMBATE.mag = null;
  COMBATE.rai = null;
  if (tkE) {
    efeitosDeQuemAtacou(tkE, [], true);
    if (gE) {
      gastaAcao(gE, tkE);
      if (gE.tp !== 're' && ecoAnt) {
        const p = {};
        if (nv && (modo === 'slot' || modo === 'pact')) p.mgs = 1;
        if (gE.tp === 'bo') p.mgb = 1;
        if (Object.keys(p).length) gravaEconomia(tkE, p);
      }
    }
  }
  if (!deNovo) {
    const vn = String(sp.nome || '').toLowerCase();
    if (SESSAO && /forma et[ée]rea|etereidade|etherealness/.test(vn)) {
      const mt = meuTokenNaCena();
      if (mt)
        salvaDadosDoToken(mt, { plano: 'etereo' }).then(() =>
          avisaNaMesa(
            '👻 Você está no Plano Etéreo: vê o Plano Material desbotado e só criaturas etéreas ' +
              '(ou quem enxerga o invisível) te veem. Volte em seu token → 🌀 Plano.'
          )
        );
    }
    if (SESSAO && /^encontrar montaria$|^find steed$/.test(vn)) corcelCria(f, lv);
    if (SESSAO && /^dissipar magia$|^dispel magic$/.test(vn)) dissiparMagia(f, c, sp, lv); // 167-dissipar-reviver
    if (SESSAO && /^revivificar$|^revivify$/.test(vn)) revivificar(sp);
    if (SESSAO && invocacaoChave(vn)) criaInvocacao(f, lv, invocacaoChave(vn), null, sp.nome);
    if (SESSAO && /^animar objetos$|^animate objects$/.test(vn) && f.sis !== '2014' && $('#mapa'))
      setTimeout(() => abreJanela(animarObjetosHTML(f, lv, sp.nome)), 80);
    if (SESSAO && /^piscar$|^blink$/.test(vn)) {
      const mt = meuTokenNaCena();
      if (mt)
        salvaDadosDoToken(mt, { piscar: { on: true, sis: f.sis === '2014' ? '2014' : '2024' } }).then(() =>
          avisaNaMesa(
            '👻 Piscar ativo: no fim de cada turno seu o app rola ' +
              (f.sis === '2014' ? '1d6 (4+)' : '1d20 (11+)') +
              ' para ver se você some para o Plano Etéreo até o seu próximo turno. Desligue no seu token.'
          )
        );
    }
    if (SESSAO && /ver o invis|enxergar (o )?invis|see invis|vis[ãa]o da verdade|true seeing/.test(vn)) {
      const mt = meuTokenNaCena();
      if (mt)
        salvaDadosDoToken(mt, { vinv: { on: true, r: /verdade|true/.test(vn) ? 36 : 0, de: sp.nome } }).then(() =>
          avisaNaMesa(
            '👁 ' +
              sp.nome +
              ': você agora enxerga criaturas invisíveis' +
              (/verdade|true/.test(vn) ? ' a até 36 m' : '') +
              '. Para desligar, toque no seu token → “Vê invisível”.'
          )
        );
    }
  }
  const ef = efeitoMagia(f, d, sp),
    efC = efeitoTemX(ef) ? ef.cond || [] : null,
    efQ = (ef && ef.quando) || 'falha';
  efeitoEu(ef, sp.nome);
  let aviso = '';
  if (ef && textoDoEfeito(ef)) aviso += ' · 🎭 ' + textoDoEfeito(ef);
  if (d && d.conc && !deNovo) {
    if (f.conc && f.conc !== sp.nome) aviso = ' · encerrou ' + f.conc;
    f.conc = sp.nome;
    f.concNv = lv;
    f.concEstendida = COMBATE.metaEstendida ? sp.nome : '';
    COMBATE.metaEstendida = false;
    // dano extra preso a esta concentração (Marca do Caçador, Bruxaria...): conjurar de novo liga, mesmo se foi desligado à mão
    danosExtras(f, c).forEach(o => {
      if (o.conc && f.dmgX && tiraAcentos(o.conc).toLowerCase() === tiraAcentos(sp.nome).toLowerCase()) delete f.dmgX[o.id];
    });
  }
  const st = contaDaMagia(f, c, sp),
    efM = efC ? efeitoMolde(ef, d, sp, st, d ? d.kind : '') : null;
  /* efeito que se repete por nível do espaço: guarda quantas vezes no molde, antes de calcular o dano */
  if (efM && ef.retN) efM.ret = String(ef.retN * Math.max(1, +lv || 1));
  const dm = afinidadeElemental(f, c, d, danoDaMagia(sp, d, c, st, lv)), // Afinidade Elemental (40-ficha/192)
    lab = sp.nome + (nv && lv > nv ? ` (${lv}º)` : '');
  const kind = ef && ef.kd != null ? ef.kd : d ? d.kind : sp.dano ? 'AUTO' : '';
  if (kind === 'TEMP' && dm) {
    const r = rolaExpressao(dm),
      g = ganhaPvTemporario(f, r.total, sp.nome);
    salvaFicha(f);
    if (efC && ef.eu && SESSAO && tkE) pedeCondicoes([tkE.id], efC, sp.nome, efM);
    fechaJanela();
    desenhaFicha();
    mostraRolagem({ label: lab + ' · PV temporários', total: g.ok ? '+' + r.total : r.total, det: r.det + ' · ' + g.txt + aviso });
    return;
  }
  salvaFicha(f);
  fechaJanela();
  const frEra = SESSAO && FICHA_RAPIDA.ab && view === 'sessao';
  if (frEra) fechaFichaRapida();
  desenhaFicha();
  {
    const LX = LAMINAS[String((d && d.n) || sp.nome).toLowerCase()];
    if (LX) {
      escolheLamina(f, c, LX, lab, st.ab, aviso, (d && d.n) || sp.nome);
      return;
    }
  }
  const nRai = kind !== 'ATQ' ? 1 : d.raios ? degrauDoTruque(c.lvl) : /^raio ardente$/i.test(d.n || sp.nome) ? 3 + Math.max(0, lv - 2) : 1,
    iRai = raC ? nRai - raC.q + 1 : 1;
  if (nRai > 1 && tkE && economiaLigada(tkE)) {
    const q = raC ? raC.q - 1 : nRai - 1;
    gravaEconomia(tkE, { rai: q > 0 ? { n: sp.nome, q, lv } : undefined });
    if (q > 0)
      setTimeout(
        () => avisaNaMesa('✨ ' + sp.nome + ': falta' + (q > 1 ? 'm ' : ' ') + q + ' raio(s). Toque na magia de novo para o próximo, sem gastar nada.'),
        300
      );
  }
  if (kind === 'ATQ') {
    const XM = danosExtras(f, c).filter(o => o.mag && danoExtraLigado(f, o)),
      BM = bonusAtaque({ pA: XM }),
      repulsiva = explosaoRepulsiva(f, sp, tkE);
    rolaD20('Ataque mágico · ' + lab + (nRai > 1 ? ` (raio ${iRai} de ${nRai})` : '') + (BM.txt ? ' (' + BM.txt + ')' : ''), st.atk + BM.v, {
      ...(st.adv ? { adv: true } : {}),
      ataque: true,
      cbOk: true,
      ecoOk: true,
      src: tkE ? tkE.id : undefined,
      fxMag: true,
      tipo: (d && d.tipo) || '',
      crit: 20,
      cond: efC && efQ !== 'sempre' ? efC : repulsiva ? [] : null,
      ef: efM || repulsiva,
      efn: sp.nome,
      alc: { ...alcanceMagia(d), mag: 1 },
      after: dm ? { label: 'Dano · ' + lab, expr: dm, tipo: (d && d.tipo) || '', fl: 'ms' + defesasIgnoradas(f, { mag: 1 }) } : null
    });
    if (efC && efQ === 'sempre' && SESSAO && MAPA.alvos && MAPA.alvos.size) pedeCondicoes([...MAPA.alvos], efC, sp.nome, efM);
    return;
  }
  if (kind === 'CURA' && dm) {
    try {
      // Curandeiro (2024): 1 nos dados de cura vira 2 (rola de novo, aqui como piso)
      const r = rolaExpressao(dm, false, f.sis !== '2014' && temTalento(f, ['curandeiro']) ? 2 : 0),
        vd = subclasseDe(f, 'clerigo') === 'vida' && nivelNaClasse(f, 'clerigo') >= (f.sis === '2014' ? 1 : 3) && +lv >= 1 ? 2 + +lv : 0,
        cv = vd && nivelNaClasse(f, 'clerigo') >= 6,
        tot = r.total + vd,
        dv = vd ? ' +' + vd + ' (Discípulo da Vida)' : '';
      const A_ = curaAlvos();
      if (+lv >= 1 && (modo === 'slot' || modo === 'pact')) calice(f, c); // Forma Estrelada (190-subclasses-mesa)
      if (+lv >= 1 && (modo === 'slot' || modo === 'pact')) curaDoUnicornio(f, A_); // Pastor (40-ficha/192)
      if (A_.length) {
        MAPA.dnPend = { alvos: A_, v: tot, cura: 1, tipo: '', de: sp.nome, nv: lv, ...(cv ? { cv: 2 + +lv } : {}) };
        mostraRolagem({ label: lab + ' · cura', total: tot, det: r.det + dv + aviso, aplica: true });
      } else mostraRolagem({ label: lab + ' · cura', total: tot, det: r.det + dv + aviso, after: { kind: 'heal', v: tot } });
    } catch (e) {}
    return;
  }
  if (efC && ef.eu && SESSAO) {
    const al =
        ef.eu === 2
          ? []
          : [...MAPA.alvos].filter(id => {
              const t = MAPA.toks.get(id);
              return t && ladoDe(t) === (tkE ? ladoDe(tkE) : 'ali');
            }),
      me = tkE ? [tkE.id] : [];
    pedeCondicoes(al.length ? al : me, efC, sp.nome, efM);
    if (al.length) marcaAlvos([...MAPA.alvos].filter(id => !al.includes(id)));
  } else if (efC && (efQ === 'sempre' || !ATRIBUTO_DA_SIGLA[kind]) && kind !== 'ATQ' && SESSAO && MAPA.alvos && MAPA.alvos.size) {
    pedeCondicoes([...MAPA.alvos], efC, sp.nome, efM);
  }
  const svC = efC && efQ === 'falha' && ATRIBUTO_DA_SIGLA[kind] ? efC : null;
  const usaAr = cmA !== null ? cmA : areaMarcaSozinha(),
    zM = deNovo ? null : zonaMolde(f, d, sp, st, kind, dm),
    zT = !deNovo && zonaDe(d, sp) && regraLigada('zon');
  const ar = usaAr && (ATRIBUTO_DA_SIGLA[kind] || zT) && SESSAO && $('#mapa') ? areaDaMagia(f, d, sp) : null;
  if (
    ar &&
    comecaArea({
      ...ar,
      mg: 1,
      frEra,
      canto: f.sis === '2014' && MAGIAS_QUE_DOBRAM_ESQUINAS.test((d && d.n) || sp.nome),
      nome: lab,
      z: zM,
      sv: ATRIBUTO_DA_SIGLA[kind],
      cd: st.dc,
      cond: svC,
      ef: svC ? efM : null,
      dano: dm ? { expr: dm, tipo: (d && d.tipo) || '', metade: metadeNoSucesso(nv, d && d.n, d), mg: 1, ig: defesasIgnoradas(f, { mag: 1 }) } : null,
      inst: /instant/i.test((d && d.dur) || ''),
      estorna: () => {
        if (tkE && ecoAnt && ecoAnt.k === idDoTurnoAtual(tkE)) salvaDadosDoToken(tkE, { eco: ecoAnt });
        const g = fichaAberta();
        if (!g) return;
        if (modo === 'slot') g.slots[lv] = Math.max(0, (+g.slots[lv] || 0) - 1);
        if (modo === 'pact') g.pactUsed = Math.max(0, (+g.pactUsed || 0) - 1);
        if (modo === 'carga') {
          const y = (g.itens || []).find(x => x.n === sp.def.carga);
          if (y) y.cg = Math.min(+y.max, (+y.cg || 0) + custoDaCarga(sp));
        }
        salvaFicha(g);
        if (FICHA_RAPIDA.ab || view === 'ficha') desenhaFicha();
      }
    })
  ) {
    if (aviso) avisaNaMesa(aviso.replace(/^ · /, ''));
    return;
  }
  if (ATRIBUTO_DA_SIGLA[kind] && SESSAO && MAPA.alvos && MAPA.alvos.size) {
    pedeSalvaguarda({
      mg: 1,
      at: ATRIBUTO_DA_SIGLA[kind],
      cd: st.dc,
      nome: lab,
      cond: svC,
      ef: svC ? efM : null,
      dano: dm ? { expr: dm, tipo: (d && d.tipo) || '', metade: metadeNoSucesso(nv, d && d.n, d), mg: 1, ig: defesasIgnoradas(f, { mag: 1 }) } : null
    }).then(ok => {
      if (ok)
        mostraRolagem({
          label: lab,
          total: '🛡',
          det:
            'Salvaguarda de ' +
            NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[kind]] +
            ' CD ' +
            st.dc +
            ' pedida a ' +
            MAPA.alvos.size +
            ' alvo(s). ' +
            (dm ? 'O dano rola' : 'O resultado aparece') +
            ' no painel do mapa.' +
            aviso
        });
    });
    return;
  }
  if (ATRIBUTO_DA_SIGLA[kind]) {
    const s = `CD ${st.dc} · salvaguarda de ${NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[kind]]}`;
    if (dm) {
      try {
        const r = rolaExpressao(dm);
        mostraRolagem({
          label: lab + ' · ' + s,
          total: r.total,
          det: r.det + (metadeNoSucesso(nv, d && d.n, d) === true ? ` · metade: ${Math.floor(r.total / 2)}` : '') + aviso
        });
      } catch (e) {}
    } else mostraRolagem({ label: lab, total: 'CD ' + st.dc, det: 'Salvaguarda de ' + NOME_DO_ATRIBUTO[ATRIBUTO_DA_SIGLA[kind]] + aviso });
    return;
  }
  if (dm && d && destruicaoConjurada(f, sp, lv)) {
    mostraRolagem({
      label: 'Conjurou ' + lab,
      total: '✦',
      det: 'O próximo acerto corpo a corpo leva +' + esc(dm) + (d.tipo ? ' de ' + esc(d.tipo) : '') + ' e o efeito.' + aviso
    });
    return;
  }
  if (dm && d && MAGIA_EXTRA.has(d.n.toLowerCase())) {
    mostraRolagem({
      label: 'Conjurou ' + lab,
      total: '✦',
      det: '+' + esc(dm) + (d.tipo ? ' de ' + esc(d.tipo) : '') + ' nos seus acertos: ligue em Bônus de combate, na aba Combate.' + aviso
    });
    return;
  }
  if (dm) {
    try {
      const al = SESSAO ? [...MAPA.alvos].filter(id => MAPA.toks.has(id)) : [],
        mis = /^mísseis mágicos/i.test((d && d.n) || sp.nome) && al.length > 1;
      let r,
        vs = {};
      if (mis) {
        const nd = 2 + lv,
          L = [];
        let tot = 0;
        for (let k = 0; k < nd; k++) {
          const q = rolaExpressao('1d4+1');
          L.push(q.total);
          tot += q.total;
          const id = al[k % al.length];
          vs[id] = (vs[id] || 0) + q.total;
        }
        r = { total: tot, det: nd + ' dardos [' + L.join(', ') + '] divididos entre os alvos' };
      } else r = rolaExpressao(dm);
      if (al.length)
        MAPA.dnPend = { alvos: al, v: r.total, vs, tipo: comMarcaNoTipo((d && d.tipo) || '', 'ms' + defesasIgnoradas(f, { mag: 1 })), de: sp.nome };
      mostraRolagem({ label: lab + (d && d.tipo ? ' · ' + d.tipo : ''), total: r.total, det: r.det + aviso, aplica: al.length > 0 });
    } catch (e) {
      mostraRolagem({ label: lab, total: '✦', det: 'Conjurada' + aviso });
    }
    return;
  }
  mostraRolagem({ label: 'Conjurou', total: '✦', det: esc(lab) + (modo === 'slot' || modo === 'pact' ? ` · espaço de ${lv}º gasto` : '') + aviso });
}
/* Conjurador de Guerra (2014 e 2024): vantagem nas salvaguardas de CON para manter a concentração */
