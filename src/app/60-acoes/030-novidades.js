/* ---- novidades ----
   novidades.json: a atualização mais nova vem primeiro; o teste do catálogo exige uma entrada para cada APP_VER */
const TIPOS_DE_NOVIDADE = [
  ['novo', '✨ Novo'],
  ['melhor', '⬆ Melhorias'],
  ['corrigido', '🔧 Correções']
];
let novidadesLidas = null;
const novidadeVisto = () => {
  try {
    return localStorage.getItem('forja.nov') || '';
  } catch (e) {
    return '';
  }
};
function novidadePonto() {
  const t = novidadeVisto() < APP_VER;
  ['#novBt'].forEach(q => {
    const elemento = $(q);
    if (elemento) {
      elemento.classList.toggle('tem', t);
      elemento.setAttribute('aria-label', t ? 'Novidades do site (há novas)' : 'Novidades do site');
    }
  });
}
const novidadeDia = d => {
  const x = new Date(d + 'T12:00:00');
  return isNaN(x) ? '' : x.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
};
async function desenhaNovidade() {
  const el = $('#v-novidades'),
    cab =
      `<section class="sum"><div><h1>Novidades</h1>` + `<div class="sub">O que mudou em cada atualização do site. Sua versão: ${APP_VER}</div></div></section>`,
    visto = novidadeVisto();
  if (!novidadesLidas) {
    el.innerHTML = cab + '<p class="mute">Carregando…</p>';
    try {
      const q = await fetch('novidades.json?v=' + APP_VER, { cache: 'no-cache' });
      if (!q.ok) throw 0;
      const j = await q.json();
      if (!Array.isArray(j)) throw 0;
      novidadesLidas = j;
    } catch (e) {
      if (view === 'novidades')
        el.innerHTML = `${cab}<p>Não foi possível carregar as novidades. Confira sua conexão.</p><button class="btn" data-a="novtenta">Tentar de novo</button>`;
      return;
    }
    if (view !== 'novidades') return;
  }
  let dia = '';
  el.innerHTML =
    cab +
    novidadesLidas
      .filter(x => x && x.v <= APP_VER)
      .map((x, i) => {
        const nova = visto && x.v > visto,
          h = x.data !== dia ? `<h2 class="dia">${esc(novidadeDia(x.data))}</h2>` : '';
        dia = x.data;
        return (
          `${h}<details${i < 3 || nova ? ' open' : ''}>` +
          `<summary>` +
          `<b>${esc(x.titulo)}</b>${nova ? '<span class="selo">Nova para você</span>' : ''}` +
          `<small class="mute">${esc(x.v)}</small></summary><div class="corpo">` +
          TIPOS_DE_NOVIDADE.filter(([k]) => (x[k] || []).length)
            .map(([k, n]) => `<h3>${n}</h3><ul>${x[k].map(t => `<li>${esc(t)}</li>`).join('')}</ul>`)
            .join('') +
          `</div></details>`
        );
      })
      .join('');
  try {
    localStorage.setItem('forja.nov', APP_VER);
  } catch (e) {}
  novidadePonto();
}
novidadePonto();
/* ---- aviso de versão nova ----
   versao.json acompanha cada publicação; se for mais nova que esta página, oferece recarregar sem forçar */
const VERSAO_NOVA = { novo: '', adia: 0, ult: 0, faltou: false, outros: new Map() };
/* uma parte do site não baixou (modulo(), 10-nucleo/006): se há versão nova, o aviso aparece na hora, mesmo para quem tocou em Depois */
function verFaltouArquivo() {
  VERSAO_NOVA.faltou = true;
  VERSAO_NOVA.adia = 0;
  VERSAO_NOVA.ult = 0;
  verConfere();
}
async function verConfere() {
  if (!/^https?:$/.test(location.protocol) || document.hidden || Date.now() - VERSAO_NOVA.ult < 60000) return;
  VERSAO_NOVA.ult = Date.now();
  let j;
  try {
    const q = await fetch('versao.json?t=' + Date.now(), { cache: 'no-store' });
    if (!q.ok) return;
    j = await q.json();
  } catch (e) {
    return;
  }
  const v = String((j && j.v) || '');
  if (v > APP_VER) {
    VERSAO_NOVA.novo = v;
    VERSAO_NOVA.tit = String(j.t || '').slice(0, 80);
    verMostra();
  }
}
function verMostra() {
  if (!VERSAO_NOVA.novo || Date.now() < VERSAO_NOVA.adia) return;
  let elemento = $('#verBar');
  if (!elemento) {
    elemento = document.createElement('div');
    elemento.id = 'verBar';
    elemento.setAttribute('role', 'status');
    document.body.appendChild(elemento);
  }
  elemento.innerHTML =
    `<span><b>✨ Versão nova${VERSAO_NOVA.tit ? ': ' + esc(VERSAO_NOVA.tit) : ' do site'}</b><br><small>` +
    (VERSAO_NOVA.faltou
      ? 'Esta página é de antes da atualização e não consegue abrir esta parte. Suas fichas estão salvas.'
      : SESSAO && iniciativaLigada()
        ? 'Você está em combate: pode atualizar no fim do seu turno.'
        : 'Atualize para jogar com a mesma versão da mesa.') +
    `</small></span><button class="btn sm pri" data-a="veratualiza">Atualizar</button>` +
    `<button class="btn sm ghost" data-a="verdepois">Depois</button>`;
  requestAnimationFrame(() => elemento.classList.add('on'));
}
/* na mesa, cada app diz a sua versão; o mestre vê quem está com a página antiga */
const avisaMinhaVersao = () => {
  if (SESSAO && usuarioLogado && MAPA.ch) mandaParaMesa('ver', { u: usuarioLogado.id, v: APP_VER });
};
function verOuve(p) {
  if (!p || !p.u) return;
  const v = String(p.v || '').slice(0, 20),
    novo = VERSAO_NOVA.outros.get(p.u) !== v;
  VERSAO_NOVA.outros.set(p.u, v);
  if (v > APP_VER) {
    VERSAO_NOVA.ult = 0;
    verConfere();
  }
  if (novo && SESSAO && view === 'sessao' && abaDaSessao === 'mesa') desenhaMesa(true);
}
const verAntigo = u => {
  const v = VERSAO_NOVA.outros.get(u);
  return !!v && v < APP_VER;
};
setTimeout(verConfere, 15000);
setInterval(() => {
  verConfere();
  avisaMinhaVersao();
}, 5 * 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden)
    setTimeout(() => {
      verConfere();
      verMostra();
    }, 800);
});
window.__forja = {
  F: () => fichaAberta(),
  calc: x => calcula(x),
  get fichas() {
    return fichas;
  },
  MP: MAPA,
  MO: OBJETOS_DA_MESA,
  CB: COMBATE,
  danoAplica: (...a) => danoAplica(...a),
  mpToksRender: () => desenhaMapaTokens(),
  fxPlay: e => mostraEfeitoVisual(e, true),
  mpCel: () => tamanhoDaCelula()
};
async function tokenApagar(ids) {
  const lista = ids.map(id => MAPA.toks.get(id)).filter(t => t && podeMexerNoToken(t));
  if (!lista.length) return;
  const back = lista.map(t => ({ ...t, img: MAPA.imgs[t.id] || null, img2: MAPA.imgs2[t.id] || null }));
  const resposta = await insisteNaRede(() =>
    SUPABASE.from('sessao_tokens')
      .delete()
      .in(
        'id',
        lista.map(t => t.id)
      )
  );
  if (resposta && resposta.error) {
    avisaNaMesa('Não foi possível remover: ' + resposta.error.message);
    return;
  }
  if (window.apagaAurasDe) window.apagaAurasDe(lista.map(t => t.id)); // mod/ficha/265
  lista.forEach(t => {
    MAPA.toks.delete(t.id);
    if (MAPA.sel === t.id) MAPA.sel = null;
    if (MAPA.msel) MAPA.msel.delete('tk:' + t.id);
    if (MAPA.alvos) MAPA.alvos.delete(t.id);
  });
  const entB = entradasDaIniciativa()
    .filter(e => lista.some(t => !t.membro && entradaPropria(e, t)) && podeMexerNoObjeto(e))
    .map(e => JSON.parse(JSON.stringify(e)));
  {
    const fora = [],
      ap = lista.map(t => t.id);
    entB.forEach(e => {
      const g = tiraDoGrupo(e, ap);
      if (g) gravaObjeto(g);
      else fora.push(e.id);
    });
    if (fora.length) tiraDaIniciativa(fora);
  }
  desenhaMapaTokens();
  desenhaPainelDoToken();
  if (typeof desenhaSelecao === 'function') desenhaSelecao();
  desenhaBarraDaMesa();
  desfaz((lista.length > 1 ? lista.length + ' tokens removidos' : '“' + esc(infoDoToken(lista[0]).nome || 'Token') + '” removido') + '.', async () => {
    const rows = back.map(t => {
      const o = { ...t };
      ['x', 'y', 'tam'].forEach(k => (o[k] = +o[k] || 0));
      if (!o.tam) o.tam = 1;
      return o;
    });
    const insere = linhas => SUPABASE.from('sessao_tokens').insert(linhas),
      q = await insereTokensComFotos(rows, insere); // a foto vai para sessao_fotos (mod/mesa/108)
    if (q && q.error) {
      avisaNaMesa('Não foi possível restaurar: ' + q.error.message);
      return;
    }
    back.forEach(t => {
      MAPA.imgs[t.id] = t.img || '';
      if (t.img2) MAPA.imgs2[t.id] = t.img2;
      const x = { ...t };
      delete x.img;
      delete x.img2;
      MAPA.toks.set(t.id, x);
    });
    entB.forEach(e => gravaObjeto(e));
    desenhaMapaTokens();
    desenhaBarraDaMesa();
  });
}
const ACOES_SO_LEITURA = new Set([
  'chatdock',
  'tab',
  'lermais',
  'togdesc',
  'chk',
  'skr',
  'svr',
  'atk',
  'dmg',
  'ini',
  'ferr',
  'spatk',
  'tray',
  'dado',
  'modo',
  'limparhist',
  'fechamodal',
  'fechatoast',
  'glu',
  'escroll',
  'bestatk',
  'resroll',
  'rconc',
  'rmorte',
  'semdesc',
  'gtoggle',
  'mgk',
  'flabre',
  'cpLadoAbre',
  'dicas',
  'infomag',
  'versair',
  'fbmais',
  'fichamais',
  'conta',
  'sairconta',
  'salvanick',
  'salvasenha',
  'entrarconta',
  'criarconta',
  'lgmodo',
  'semconta'
]);
/* ficha só leitura (link de outra pessoa): o despachante abaixo já barra o clique; aqui os botões que não fazem nada nela
   ficam desligados (os que mostram um estado, como a proficiência, continuam à vista) e o de trocar a foto some.
   Vale para o D&D e o SW5e; a ficha do Cyberpunk cuida da dela. */
function roEscondeBotoes() {
  if (!soLeitura || !fichaAberta() || ehCpr(fichaAberta())) return;
  document.querySelectorAll('#v-ficha button[data-a]').forEach(el => {
    if (!ACOES_SO_LEITURA.has(el.dataset.a)) el.disabled = true;
  });
  document.querySelectorAll('#v-ficha label.btn').forEach(el => {
    if (el.querySelector('input[type=file]')) el.style.display = 'none';
  });
}
aoIniciar(() => new MutationObserver(roEscondeBotoes).observe($('#v-ficha'), { childList: true, subtree: true }));
document.addEventListener('click', evento => {
  const elemento = evento.target.closest('[data-a]');
  if (!elemento || elemento.disabled) return;
  if (soLeitura && view === 'ficha' && !ACOES_SO_LEITURA.has(elemento.dataset.a) && !elemento.closest('#modalroot .lg')) {
    return;
  }
  const fn = act[elemento.dataset.a];
  if (!fn) return;
  const usa = () => {
    // na luta, alguns botões da ficha gastam a ação do turno (mod/mesa/056, que só existe com a mesa carregada)
    if (typeof window.gastaPelaFicha === 'function' && window.gastaPelaFicha(elemento, () => fn(elemento, evento))) return;
    fn(elemento, evento);
  };
  if (!dadosEspera(elemento.dataset.a, usa)) usa();
});
document.addEventListener('keydown', evento => {
  if (evento.key === 'Enter' && evento.target && (evento.target.id === 'cx-e' || evento.target.id === 'cx-s')) {
    evento.preventDefault();
    authSupabase($('#loginTela') ? modoDoLogin === 'criar' : false);
    return;
  }
  if (evento.key === 'Escape') {
    fechaJanela();
    fechaMenu();
    mostraBandeja(false);
    clearTimeout(relogioDoAviso);
    $('#toast').classList.remove('show');
  }
});
const setPath = (o, p, v) => {
  const k = p.split('.');
  let x = o;
  k.slice(0, -1).forEach(s => (x = x[s] = x[s] || {}));
  x[k[k.length - 1]] = v;
};
/* o que cada campo da tela faz ao ser digitado (commit falso) ou confirmado (commit verdadeiro): vale a primeira regra que servir */
const REGRAS_DOS_CAMPOS = [
  /* transformação (editor) */
  {
    quando: campo => campo.dataset.tfe !== undefined && transformacaoEditada,
    muda(campo, commit) {
      transformacaoEditada[campo.dataset.tfe] = campo.value;
      if (commit && campo.tagName === 'SELECT' && ['caM', 'liga'].includes(campo.dataset.tfe)) desenhaEditorDeTransformacao();
    }
  },
  {
    quando: campo => campo.dataset.tfea !== undefined && transformacaoEditada,
    muda(campo) {
      const [i, k] = campo.dataset.tfea.split('.');
      if (transformacaoEditada.atq[+i]) transformacaoEditada.atq[+i][k] = campo.value;
    }
  },
  /* antecedente próprio */
  {
    quando: campo => campo.dataset.bgc !== undefined && rascunho && rascunho.bgc,
    muda(campo) {
      rascunho.bgc[campo.dataset.bgc] = campo.value;
    }
  },
  {
    quando: campo => campo.dataset.bgcf !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit)
        mudaFicha(f => {
          f.bgc = f.bgc || {};
          f.bgc.n = campo.value;
        });
    }
  },
  /* atributo usado por arma, perícia, ferramenta ou iniciativa */
  {
    quando: campo => campo.dataset.sat && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const [tipo, chave] = campo.dataset.sat.split(':'),
          valor = campo.value;
        mudaFicha(ficha => {
          if (tipo === 'w') {
            ficha.armas[+chave].attr = valor || 'auto';
            return;
          }
          if (tipo === 'skx' || tipo === 'skb') {
            const o = (ficha.skX = ficha.skX || {}),
              x = (o[chave] = o[chave] || {});
            if (tipo === 'skx') {
              if (valor) x.a = valor;
              else delete x.a;
            } else {
              const n = Math.round(+valor || 0);
              if (n) x.b = Math.max(-20, Math.min(20, n));
              else delete x.b;
            }
            if (!x.a && !x.b) delete o[chave];
            if (!Object.keys(o).length) delete ficha.skX;
            return;
          }
          const o = tipo === 'ini' ? null : (ficha[tipo === 'sk' ? 'skA' : 'ferA'] = ficha[tipo === 'sk' ? 'skA' : 'ferA'] || {});
          if (tipo === 'ini') {
            if (valor) ficha.iniA = valor;
            else delete ficha.iniA;
          } else if (valor) o[chave] = valor;
          else delete o[chave];
        });
      }
    }
  },
  /* editor de itens */
  {
    quando: campo => campo.dataset.ie !== undefined && criacaoAberta,
    muda(campo, commit) {
      criacaoAberta[campo.dataset.ie] = campo.type === 'checkbox' ? campo.checked : campo.value;
      campo.classList.remove('ieer');
      if (criacaoAberta.tipo === 'eq' && commit && campo.tagName === 'SELECT') {
        if (campo.dataset.ie === 'base') {
          const x = ARMAS_DND.find(y => y[0] === campo.value);
          if (x) Object.assign(criacaoAberta, { dado: x[1], td: x[2], flag: x[3], props: propriedadesDaArma(x[0]), kg: PESO_DA_ARMA[x[0]] ?? 1 });
          redesenhaEditor();
          return;
        }
        if (campo.dataset.ie === 'td') {
          redesenhaEditor(campo.value === 'outro' ? '#ie-tdo' : '#ie-td');
          return;
        }
      }
      previaDoItem();
    }
  },
  {
    quando: campo => campo.dataset.ien !== undefined && criacaoAberta,
    muda(campo) {
      criacaoAberta[campo.dataset.ien] = +campo.value || 0;
      previaDoItem();
    }
  },
  /* editores da Oficina */
  {
    quando: campo => campo.dataset.hbasi !== undefined && criacaoAberta,
    muda(campo) {
      criacaoAberta.asi = criacaoAberta.asi || {};
      criacaoAberta.asi[campo.dataset.hbasi] = +campo.value || 0;
    }
  },
  {
    quando: campo => campo.dataset.hb !== undefined && criacaoAberta,
    muda(campo, commit) {
      criacaoAberta[campo.dataset.hb] = campo.value;
      if (commit && ['mon', 'bg', 'mag'].includes(criacaoAberta.tipo) && (campo.tagName === 'SELECT' || ['pv', 'pvD', 'ini'].includes(campo.dataset.hb)))
        desenhaEditorDeCriacao();
    }
  },
  {
    quando: campo => campo.dataset.hbtipo !== undefined && criacaoAberta,
    muda(campo, commit) {
      if (commit) {
        if (campo.value === '__outro') {
          criacaoAberta.tipoOutro = true;
          if (MONSTRO_TIPOS.includes(criacaoAberta.tipoM)) criacaoAberta.tipoM = '';
        } else {
          criacaoAberta.tipoOutro = false;
          criacaoAberta.tipoM = campo.value;
        }
        desenhaEditorDeCriacao();
        const i = campo.value === '__outro' && document.querySelector('[data-hb=tipoM]');
        if (i) i.focus();
      }
    }
  },
  {
    quando: campo => campo.dataset.hbat && criacaoAberta,
    muda(campo, commit) {
      criacaoAberta.at[campo.dataset.hbat] = campo.value;
      if (commit) desenhaEditorDeCriacao();
    }
  },
  {
    quando: campo => campo.dataset.hbl && criacaoAberta,
    muda(campo, commit) {
      const [ar, i, k] = campo.dataset.hbl.split('.');
      if (criacaoAberta[ar] && criacaoAberta[ar][+i]) criacaoAberta[ar][+i][k] = campo.value;
      if (commit && criacaoAberta.tipo === 'mon' && campo.tagName === 'SELECT') desenhaEditorDeCriacao();
    }
  },
  /* escolha de talento */
  {
    quando: campo => campo.id === 'ftq' && escolhaDeTalento,
    muda(campo, commit) {
      if (commit) return;
      escolhaDeTalento.q = campo.value;
      desenhaEscolhaDeTalento();
      const elemento = $('#ftq');
      if (elemento) {
        elemento.focus();
        elemento.setSelectionRange(elemento.value.length, elemento.value.length);
      }
    }
  },
  {
    quando: campo => campo.id === 'ftc' && escolhaDeTalento,
    muda(campo, commit) {
      if (commit) {
        escolhaDeTalento.cat = campo.value;
        desenhaEscolhaDeTalento();
      }
    }
  },
  /* catálogo de magias */
  {
    quando: campo => campo.id === 'cmq' && catalogoDeMagias,
    muda(campo, commit) {
      if (!commit) {
        catalogoDeMagias.q = campo.value;
        desenhaCatalogoDeMagias();
      }
    }
  },
  {
    quando: campo => (campo.id === 'cmc' || campo.id === 'cmn') && catalogoDeMagias,
    muda(campo, commit) {
      if (commit) {
        catalogoDeMagias[campo.id === 'cmc' ? 'cl' : 'nv'] = campo.value;
        desenhaCatalogoDeMagias();
      }
    }
  },
  /* escolhas da ficha */
  {
    quando: campo => campo.dataset.mcls !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const f = fichaAberta();
        f.magias[+campo.dataset.mcls].cls = campo.value;
        salvaFicha(f);
        desenhaFicha();
      }
    }
  },
  /* subir de nível */
  {
    quando: campo => campo.dataset.lu && subidaDeNivel,
    muda(campo, commit) {
      const k = campo.dataset.lu;
      if (campo.hasAttribute('data-r')) {
        if (!commit) return;
        subidaDeNivel[k] = k === 'ci' ? +campo.value : campo.value;
        if (k === 'ci' || k === 'nc') {
          subidaDeNivel.sk = '';
          subidaDeNivel.roll = null;
        }
        subidaDeNivel.err = '';
        desenhaSubida();
      } else subidaDeNivel[k] = campo.value;
    }
  },
  /* Masmorras Cruéis, forma, manobras e psiônicos */
  {
    quando: campo => campo.dataset.mcc !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const f = fichaAberta();
        masmorraDe(f).c[campo.dataset.mcc] = +campo.value;
        salvaFicha(f);
        desenhaFicha();
      }
    }
  },
  {
    quando: campo => campo.dataset.mcus !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const f = fichaAberta();
        masmorraDe(f).usados = +campo.value || 0;
        salvaFicha(f);
        desenhaFicha();
      }
    }
  },
  {
    quando: campo => campo.dataset.formasel !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const f = fichaAberta();
        f.formaSel = campo.value === '' ? null : +campo.value;
        salvaFicha(f);
        desenhaFicha();
      }
    }
  },
  {
    quando: campo => campo.dataset.manpre !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const f = fichaAberta();
        f.man.pre = campo.value;
        salvaFicha(f);
        desenhaFicha();
      }
    }
  },
  {
    quando: campo => campo.dataset.psifoco !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const f = fichaAberta();
        f.psi.foco = campo.value;
        salvaFicha(f);
        desenhaFicha();
      }
    }
  },
  {
    quando: campo => campo.dataset.pool && fichaAberta(),
    muda(campo, commit) {
      if (!commit) return;
      const ficha = fichaAberta(),
        mx = +campo.dataset.max;
      ficha.res[campo.dataset.pool] = mx - Math.max(0, Math.min(mx, +campo.value || 0));
      salvaFicha(ficha);
      desenhaFicha();
    }
  },
  /* anotações */
  {
    quando: campo => campo.id === 'nota-q',
    muda(campo) {
      notaBusca = campo.value;
      const pos = campo.selectionStart;
      desenhaFicha();
      const elemento = $('#nota-q');
      if (elemento) {
        elemento.focus();
        try {
          elemento.setSelectionRange(pos, pos);
        } catch (e) {}
      }
    }
  },
  {
    quando: campo => (campo.dataset.gn !== undefined || campo.dataset.nt !== undefined || campo.dataset.nx !== undefined) && fichaAberta(),
    muda(campo) {
      const ficha = fichaAberta();
      if (campo.dataset.gn !== undefined) ficha.grupos[+campo.dataset.gn].n = campo.value;
      else {
        const n = ficha.grupos[+(campo.dataset.nt ?? campo.dataset.nx)].notas[+campo.dataset.i];
        if (campo.dataset.nt !== undefined) n.t = campo.value;
        else n.x = campo.value;
      }
      salvaFicha(ficha);
    }
  },
  /* assistente de criação */
  {
    quando: campo => campo.dataset.west !== undefined && rascunho,
    muda(campo, commit) {
      rascunho.estilos = rascunho.estilos || [];
      rascunho.estilos[+campo.dataset.west] = campo.value;
      if (commit) desenhaAssistente();
    }
  },
  {
    quando: campo => campo.dataset.hbt !== undefined && talentoNovo,
    muda(campo) {
      talentoNovo[campo.dataset.hbt] = campo.value;
    }
  },
  {
    quando: campo => campo.dataset.asi !== undefined && rascunho,
    muda(campo, commit) {
      const e = rascunho.asis[+campo.dataset.asi];
      e[campo.dataset.k] = campo.value;
      if (campo.dataset.k === 'k') e.fa = '';
      if (commit) desenhaAssistente();
    }
  },
  {
    quando: campo => campo.dataset.wkg !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const ficha = fichaAberta(),
          a = ficha.armas[+campo.dataset.wkg];
        if (a) {
          a.kg = campo.value === '' ? '' : Math.max(0, +campo.value || 0);
          salvaFicha(ficha);
          desenhaFicha();
        }
      }
    }
  },
  {
    quando: campo => campo.dataset.mcw !== undefined && rascunho,
    muda(campo, commit) {
      const x = rascunho.mc[+campo.dataset.i],
        k = campo.dataset.mcw;
      x[k] = k === 'n' ? +campo.value : campo.value;
      if (k === 'c') x.sk = '';
      if (commit || k !== 'sk') desenhaAssistente();
    }
  },
  {
    quando: campo => campo.dataset.tob !== undefined && rascunho,
    muda(campo, commit) {
      rascunho[campo.dataset.slot || 'tob'][campo.dataset.tob] = campo.value;
      if (commit && campo.hasAttribute('data-r')) desenhaAssistente();
    }
  },
  {
    quando: campo => campo.dataset.w !== undefined && rascunho,
    muda(campo, commit) {
      rascunho[campo.dataset.w] = campo.value;
      if (campo.dataset.w === 'nivel') rascunho.ouroExtra = null;
      if (campo.dataset.w === 'classe') rascunho.sk = '';
      if (campo.dataset.w === 'especie') rascunho.re = [];
      if (commit && campo.hasAttribute('data-r')) desenhaAssistente();
    }
  },
  {
    quando: (campo, commit) => campo.dataset.a2 && rascunho && commit,
    muda(campo) {
      const k = campo.dataset.k;
      if (campo.dataset.a2 === 'asg') {
        const v = +campo.value,
          other = ATRIBUTOS.find(a => a !== k && rascunho.asg[a] === v);
        if (other) rascunho.asg[other] = rascunho.asg[k];
        rascunho.asg[k] = v;
      } else rascunho.man[k] = Math.max(1, Math.min(20, +campo.value || 1));
      desenhaAssistente();
    }
  },
  {
    quando: campo => soLeitura && view === 'ficha' && campo.closest && campo.closest('#v-ficha'),
    muda() {
      /* ficha de outra pessoa: só leitura */
    }
  },
  /* ficha: conjuração, redução de dano, PV, defesa e grupos */
  {
    quando: campo => campo.dataset.cattr !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit)
        mudaFicha(f => {
          f.castAttr = f.castAttr || {};
          const pad = (CLASSES[campo.dataset.cattr] || {}).ca;
          if (campo.value === pad) delete f.castAttr[campo.dataset.cattr];
          else f.castAttr[campo.dataset.cattr] = campo.value;
        });
    }
  },
  {
    quando: campo => campo.dataset.mab !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const ficha = fichaAberta(),
          m = ficha.magias[+campo.dataset.mab];
        if (campo.value) m.ab = campo.value;
        else delete m.ab;
        salvaFicha(ficha);
        desenhaFicha();
        infoMagia(+campo.dataset.mab);
      }
    }
  },
  {
    quando: campo =>
      fichaAberta() &&
      (campo.dataset.redon !== undefined || campo.dataset.redm !== undefined || campo.dataset.redv !== undefined || campo.dataset.redn !== undefined),
    muda(campo, commit) {
      if (campo.dataset.redn !== undefined && !commit) return;
      mudaFicha(f => {
        f.redD = f.redD || { m: 'pb' };
        if (campo.dataset.redon !== undefined) f.redD.on = campo.checked;
        if (campo.dataset.redm !== undefined) f.redD.m = campo.value;
        if (campo.dataset.redv !== undefined) f.redD.v = Math.max(0, +campo.value || 0);
        if (campo.dataset.redn !== undefined) f.redD.n = campo.value.trim();
      });
    }
  },
  {
    quando: campo => campo.dataset.pvmax !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const ficha = fichaAberta(),
          c = calcula(ficha),
          v = Math.max(1, Math.round(+campo.value || 0));
        ficha.pv.bonus = (+ficha.pv.bonus || 0) + (v - c.pv);
        const c2 = calcula(ficha);
        if (ficha.pv.atual > c2.pv) ficha.pv.atual = c2.pv;
        salvaFicha(ficha);
        desenhaFicha();
      }
    }
  },
  {
    quando: campo => campo.dataset.sesf !== undefined,
    muda(campo, commit) {
      if (commit && SESSAO) escolhePersonagemDaMesa(campo.value);
    }
  },
  {
    quando: campo => campo.dataset.defsel && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const ficha = fichaAberta();
        ficha[campo.dataset.defsel === 'arm' ? 'defArm' : 'defEsc'] = campo.value;
        sincronizaDefesa(ficha);
        salvaFicha(ficha);
        desenhaFicha();
      }
    }
  },
  {
    quando: campo => campo.dataset.igrp !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const ficha = fichaAberta(),
          item = ficha.itens[+campo.dataset.igrp];
        if (campo.value === '__novo') {
          desenhaFicha();
          novoGrupoInvocacao('i:' + campo.dataset.igrp);
          return;
        }
        if (campo.value) item.grupo = campo.value;
        else delete item.grupo;
        salvaFicha(ficha);
        desenhaFicha();
      }
    }
  },
  {
    quando: campo => campo.dataset.egrp !== undefined && fichaAberta(),
    muda(campo, commit) {
      if (commit) {
        const ficha = fichaAberta(),
          [k, ix] = campo.dataset.egrp.split(':'),
          x = (k === 'w' ? ficha.armas : ficha.defesa)[+ix];
        if (!x) return;
        if (campo.value === '__novo') {
          desenhaFicha();
          novoGrupoInvocacao(campo.dataset.egrp);
          return;
        }
        if (campo.value) x.grupo = campo.value;
        else delete x.grupo;
        salvaFicha(ficha);
        desenhaFicha();
      }
    }
  },
  /* qualquer campo simples da ficha (data-f) e as classes (data-cl) */
  {
    quando: campo => campo.dataset.f && fichaAberta(),
    muda(campo, commit) {
      const ficha = fichaAberta();
      let v = campo.value;
      if (campo.hasAttribute('data-num')) v = +v || 0;
      if (campo.hasAttribute('data-bool')) v = !!v;
      if (campo.hasAttribute('data-r') && !commit) return;
      const old = calcula(ficha).pv;
      const antes = antecedenteDe(ficha);
      setPath(ficha, campo.dataset.f, v);
      if (campo.dataset.f === 'bg' && ficha.sis !== '2014' && v !== 'custom') {
        const i = ficha.tl.findIndex(x => x.src === 'bg');
        if (i >= 0) tiraTalento(ficha, i);
        const k = TALENTOS_E_ITENS.BGTAL[v];
        if (k) adicionaTalento(ficha, k, { src: 'bg' });
      }
      // antecedente de 2014 que dá talento: o do antigo sai, e o novo é escolhido na janela
      const talentos14 = campo.dataset.f === 'bg' && ficha.sis === '2014' ? antecedenteDe(ficha).talentos || [] : null;
      if (talentos14) {
        const i = ficha.tl.findIndex(x => (antes.talentos || []).length && x.src === antes.n);
        if (i >= 0) tiraTalento(ficha, i);
      }
      if (campo.hasAttribute('data-r')) {
        const nw = calcula(ficha).pv;
        if (nw > old) ficha.pv.atual += nw - old;
        salvaFicha(ficha);
        desenhaFicha();
        if (talentos14 && talentos14.length) abreEscolhaDeTalento({ src: antecedenteDe(ficha).n, so: talentos14 });
      } else {
        salvaFicha(ficha);
        if (campo.hasAttribute('data-h') && commit) desenhaFicha();
      }
    }
  },
  {
    quando: (campo, commit) => campo.dataset.cl && fichaAberta() && commit,
    muda(campo) {
      const ficha = fichaAberta(),
        i = +campo.dataset.i,
        old = calcula(ficha).pv;
      let valor = campo.value;
      if (campo.dataset.cl === 'n') {
        const lado = ladosDaFicha(ficha).find(classes => classes.some(item => item.i === i));
        const others = nivelDoLado(lado) - ficha.classes[i].n;
        valor = Math.max(1, Math.min(nivelMaximo(ficha) - others, +valor || 1));
      }
      const key = campo.dataset.cl,
        classe = ficha.classes[i];
      classe[key] = valor;
      if (key === 'c') {
        classe.sk = '';
        classe.sub = '';
        ficha.hd = {};
        if (ficha.gest) acertaSalvaguardasDoGestalt(ficha);
      }
      if (key === 'n') {
        ficha.hd = {};
        if (+classe.n < REGRAS_DND.subNv(classe.c, ficha.sis)) {
          classe.sk = '';
          classe.sub = '';
        }
      }
      if (key === 'sk') classe.sub = valor === 'custom' ? '' : nomeDaSubclasse(classe.c, valor, '');
      const nw = calcula(ficha).pv;
      if (nw > old) ficha.pv.atual += nw - old;
      salvaFicha(ficha);
      desenhaFicha();
    }
  }
];
function campoMudou(evento, commit) {
  const campo = evento.target;
  const regra = REGRAS_DOS_CAMPOS.find(r => r.quando(campo, commit));
  if (regra) regra.muda(campo, commit);
}
document.addEventListener('input', evento => {
  if (evento.target && evento.target.id === 'it-q') {
    const busca = evento.target.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''),
      sel = $('#it-k');
    encheCatalogoDeItens();
    let achados = 0,
      first = null;
    sel.querySelectorAll('option').forEach(o => {
      const nomes = o.textContent + ' ' + (o.dataset.en || ''); // o nome em inglês também acha (rope, healing potion)
      const ok = !busca || nomes.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(busca);
      o.hidden = !ok;
      o.disabled = !ok;
      if (ok) {
        achados++;
        if (!first) first = o;
      }
    });
    sel.querySelectorAll('optgroup').forEach(g => {
      g.hidden = ![...g.children].some(o => !o.hidden);
    });
    if (first) sel.value = first.value;
    const p = $('#it-n');
    p.hidden = !busca;
    p.textContent = achados ? achados + (achados > 1 ? ' itens encontrados' : ' item encontrado') : 'Nenhum item encontrado';
    return;
  }
  campoMudou(evento, false);
});
document.addEventListener('change', evento => {
  const id = evento.target && evento.target.id;
  if (id === 'us-m') {
    const valor = evento.target.value;
    $('#us-vw').hidden = valor === 'auto';
    $('#us-vl').textContent = valor === 'fixo' ? 'Usos' : 'Somar (opcional)';
    if (valor !== 'fixo' && valor !== 'auto') $('#us-v').value = 0;
    else if (valor === 'fixo' && !(+$('#us-v').value > 0)) $('#us-v').value = 1;
    return;
  }
  if (id === 'ed-us' && caracteristicaEditada && caracteristicaEditada.B) {
    const f = fichaAberta();
    $('#ed-uf').innerHTML = editorUsoHTML(f, evento.target.value, edicaoDaCaracteristica(f, caracteristicaEditada.k), caracteristicaEditada.B);
    return;
  }
  if (id === 'ed-g') {
    $('#ed-dw').hidden = !!evento.target.value;
    return;
  }
  if (id === 'ed-fu') {
    $('#ed-uf').hidden = !evento.target.checked;
    return;
  }
  if (id === 'mu-s') {
    $('#mu-nv').hidden = evento.target.value !== 'novo';
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.mplado) {
    const t = MAPA.toks.get(evento.target.dataset.mplado);
    if (t) salvaDadosDoToken(t, { lado: evento.target.value || undefined });
    return;
  }
  if (evento.target && evento.target.id === 'tema-anel') {
    mudaFicha(f => {
      f.tema = f.tema || {};
      f.tema.anel = 'custom';
      f.tema.anelHex = evento.target.value;
    });
    return;
  }
  if (evento.target && evento.target.id === 'tema-hex') {
    mudaFicha(f => {
      f.tema = f.tema || {};
      f.tema.cor = 'custom';
      f.tema.hex = evento.target.value;
    });
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.tfeimg != null && transformacaoEditada) {
    const fl = evento.target.files && evento.target.files[0];
    if (fl)
      comprimeImagem(fl, 200, 0.85)
        .then(u => {
          transformacaoEditada.img = u;
          desenhaEditorDeTransformacao();
        })
        .catch(() => {});
    return;
  }
  if (
    evento.target &&
    evento.target.dataset &&
    (evento.target.dataset.ftok != null || evento.target.dataset.ftok2 != null || evento.target.dataset.ftokm != null || evento.target.dataset.ftokc != null)
  ) {
    const alvoDoClique = evento.target,
      id = alvoDoClique.dataset.ftok || alvoDoClique.dataset.ftok2 || alvoDoClique.dataset.ftokm || alvoDoClique.dataset.ftokc,
      campo =
        alvoDoClique.dataset.ftok != null
          ? 'tokImg'
          : alvoDoClique.dataset.ftok2 != null
            ? 'tokImg2'
            : alvoDoClique.dataset.ftokc != null
              ? 'tokImgCorcel'
              : 'tokImgMont',
      fl = alvoDoClique.files && alvoDoClique.files[0];
    if (fl)
      comprimeImagem(fl, 200, 0.85)
        .then(u =>
          mudaTokenDaFicha(id, f => {
            f[campo] = u;
          })
        )
        .catch(() => mostraRolagem({ label: 'Token', total: '—', det: 'Não foi possível abrir essa imagem.' }));
    alvoDoClique.value = '';
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.ftokpv != null) {
    const [id, k] = evento.target.dataset.ftokpv.split('|'),
      fl = evento.target.files && evento.target.files[0];
    if (fl)
      comprimeImagem(fl, 200, 0.85)
        .then(u =>
          mudaTokenDaFicha(id, f => {
            const x = (f.tokPv || [])[+k];
            if (x) x.img = u;
          })
        )
        .catch(() => {});
    evento.target.value = '';
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.ftokpvp != null) {
    const [id, k] = evento.target.dataset.ftokpvp.split('|'),
      v = Math.max(1, Math.min(99, +evento.target.value || 50));
    /* só grava: a porcentagem não muda a prévia, e redesenhar a janela aqui engolia o toque seguinte (Pronto, moldura, imagem) */
    const ficha = fichas[id],
      x = ficha && (ficha.tokPv || [])[+k];
    if (x) {
      x.pct = v;
      evento.target.value = v;
      salvaFicha(ficha);
    }
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.ftoktam != null) {
    const v = evento.target.value;
    mudaTokenDaFicha(evento.target.dataset.ftoktam, f => {
      if (v) f.tokTam = +v;
      else delete f.tokTam;
    });
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.ftokcor2 != null) {
    const v = evento.target.value;
    mudaTokenDaFicha(evento.target.dataset.ftokcor2, f => {
      f.tokAnel = { ...(f.tokAnel || {}), c2: v };
    });
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.ftokcor != null) {
    const valor = evento.target.value;
    mudaTokenDaFicha(evento.target.dataset.ftokcor, f => {
      f.tema = f.tema || {};
      f.tema.anel = 'custom';
      f.tema.anelHex = valor;
    });
    return;
  }
  if (evento.target && evento.target.id === 'fqo') {
    try {
      localStorage.fichaOrd = evento.target.value;
    } catch (x) {}
    desenhaListaDeFichas();
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.mcal != null) {
    const at = $('#mc-at').value,
      valor = $('#mc-af').value;
    $('#mc-amw').hidden = at !== 'dist';
    $('#mc-asw').hidden = !valor;
    $('#mc-aww').hidden = !(valor === 'linha' || valor === 'muralha');
    $('#mc-asl').textContent = MASMORRA_ALAB[valor] || 'Tamanho (m)';
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.agon != null) {
    const k = evento.target.dataset.agon,
      valor = evento.target.value;
    mudaFicha(f => {
      f.agonE = f.agonE || {};
      f.agonE[k] = valor;
    });
    return;
  }
  if (evento.target && evento.target.dataset && evento.target.dataset.nimg != null) {
    notaImagemAdiciona(+evento.target.dataset.nimg, +evento.target.dataset.i, evento.target.files);
    evento.target.value = '';
    return;
  }
  if (evento.target && evento.target.id === 'fotoIn') {
    const fl = evento.target.files[0];
    if (fl) fotoCarregar(fl);
    return;
  }
  campoMudou(evento, true);
});
/* enquadramento do retrato: f.fotoPos={x,y (foco em %),z (zoom 1..3),r (largura/altura da imagem)}; sem ele, centralizado */
let fotoEnquadrada = null,
  arrasteDaFoto = null;
/* sempre números (a ficha pode vir de outra pessoa na mesa) */
function enquadramentoDaFoto(f) {
  const p = f && f.fotoPos;
  if (!p || typeof p !== 'object') return null;
  const n = (v, a, b, d) => {
      v = +v;
      return isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
    },
    q = { x: n(p.x, 0, 100, 50), y: n(p.y, 0, 100, 50), z: n(p.z, 1, 3, 1), r: n(p.r, 0, 20, 0) };
  return q.x !== 50 || q.y !== 50 || q.z > 1 ? q : null;
}
function estiloDaFoto(f, p) {
  p = p || enquadramentoDaFoto(f);
  if (!p) return '';
  return `object-position:${p.x}% ${p.y}%;` + (p.z > 1 ? `transform:scale(${p.z});transform-origin:${p.x}% ${p.y}%;` : '');
}
function fotoAntecedenteEstilo(f) {
  const p = enquadramentoDaFoto(f);
  if (!p) return '';
  return `;background-position:${p.x}% ${p.y}%;background-size:${p.z > 1 && p.r ? (p.r < 1 ? p.z * 100 + '% auto' : 'auto ' + p.z * 100 + '%') : 'cover'}`;
}
/* <img> do retrato; com zoom, uma moldura recorta a imagem ampliada */
function imagemDaFoto(ficha, st, cls, alt, src) {
  src = src || ficha.foto;
  st = st || '';
  const p = enquadramentoDaFoto(ficha),
    c = cls ? ` class="${cls}"` : '';
  if (!p || p.z <= 1) return `<img src="${src}" alt="${alt || ''}"${c} style="${st}${st && !/;$/.test(st) ? ';' : ''}${estiloDaFoto(ficha, p)}">`;
  return (
    `<span${c} role="img" aria-label="${alt || ''}"` +
    ` style="${st}${st && !/;$/.test(st) ? ';' : ''}display:inline-block;overflow:hidden;box-sizing:content-box">` +
    `<img src="${src}" alt="" style="width:100%;height:100%;object-fit:cover;display:block;${estiloDaFoto(ficha, p)}">` +
    `</span>`
  );
}
function fotoAjudaHTML(ficha) {
  if (!ficha.foto || fotoEnquadrada !== ficha.id) return '';
  const p = enquadramentoDaFoto(ficha) || { x: 50, y: 50, z: 1 };
  return (
    `<div class="fotoaj">` +
    `<div class="fotoajq" id="fotoAj" title="Arraste para mover">` +
    `<img id="fotoAjI" src="${ficha.foto}" alt="" draggable="false" style="` +
    estiloDaFoto(ficha, enquadramentoDaFoto(ficha) || { x: 50, y: 50, z: 1 }) +
    `"></div><div class="grid" style="gap:8px;flex:1;min-width:160px">` +
    `<label style="margin:0">Zoom <b id="fotoAjN">${(p.z || 1).toFixed(1)}×</b>` +
    `<input type="range" id="fotoAjZ" min="1" max="3" step="0.05" value="${p.z || 1}" style="width:100%"></label>` +
    `<div class="row" style="gap:8px"><button class="btn ghost sm" data-a="fotoajc">Centralizar</button>` +
    `<button class="btn sm" data-a="fotoaj">Pronto</button></div>` +
    `<p class="mute" style="font-size:13px;margin:0">Arraste a imagem para escolher o que aparece no retrato, na lista e no` +
    ` token.</p></div></div>`
  );
}
function fotoAjudaPos() {
  const f = fichaAberta();
  if (!f) return null;
  const p = (f.fotoPos = Object.assign({ x: 50, y: 50, z: 1 }, f.fotoPos || {})),
    i = $('#fotoAjI');
  if (i && !p.r && i.naturalWidth) p.r = +(i.naturalWidth / i.naturalHeight).toFixed(3);
  return p;
}
function fotoAjudaVer(p) {
  const i = $('#fotoAjI');
  if (i) i.setAttribute('style', estiloDaFoto(null, { x: +p.x, y: +p.y, z: +p.z }));
  const n = $('#fotoAjN');
  if (n) n.textContent = (+p.z).toFixed(1) + '×';
}
function fotoAjudaSalva() {
  const f = fichaAberta();
  if (!f) return;
  arrumaFotoPos(f);
  mudaFicha(() => {});
}
document.addEventListener('pointerdown', evento => {
  const elemento = evento.target.closest && evento.target.closest('#fotoAj');
  if (!elemento) return;
  const p = fotoAjudaPos();
  if (!p) return;
  evento.preventDefault();
  try {
    elemento.setPointerCapture(evento.pointerId);
  } catch (x) {}
  arrasteDaFoto = { id: evento.pointerId, x0: evento.clientX, y0: evento.clientY, px: p.x, py: p.y, W: elemento.clientWidth || 180, p };
  elemento.classList.add('arr');
});
document.addEventListener('pointermove', evento => {
  if (!arrasteDaFoto || evento.pointerId !== arrasteDaFoto.id) return;
  const d = arrasteDaFoto,
    p = d.p,
    r = p.r || 1,
    z = +p.z || 1,
    W = d.W,
    ox = Math.max(W * 0.25, W * (z * Math.max(r, 1) - 1)),
    oy = Math.max(W * 0.25, W * (z / Math.min(r, 1) - 1)),
    k = v => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
  p.x = k(d.px - ((evento.clientX - d.x0) / ox) * 100);
  p.y = k(d.py - ((evento.clientY - d.y0) / oy) * 100);
  fotoAjudaVer(p);
});
const fotoAjudaFim = e => {
  if (!arrasteDaFoto || e.pointerId !== arrasteDaFoto.id) return;
  const q = $('#fotoAj');
  if (q) q.classList.remove('arr');
  const mud = arrasteDaFoto.p.x !== arrasteDaFoto.px || arrasteDaFoto.p.y !== arrasteDaFoto.py;
  arrasteDaFoto = null;
  if (mud) fotoAjudaSalva();
};
document.addEventListener('pointerup', fotoAjudaFim);
document.addEventListener('pointercancel', fotoAjudaFim);
document.addEventListener(
  'input',
  evento => {
    if (evento.target && evento.target.id === 'fotoAjZ') {
      evento.stopPropagation();
      const p = fotoAjudaPos();
      if (!p) return;
      p.z = Math.min(3, Math.max(1, +evento.target.value || 1));
      fotoAjudaVer(p);
    }
  },
  true
);
document.addEventListener(
  'change',
  e => {
    if (e.target && e.target.id === 'fotoAjZ') {
      e.stopPropagation();
      fotoAjudaSalva();
    }
  },
  true
);
function fotoCarregar(fl) {
  const leitor = new FileReader();
  leitor.onload = () => {
    const img = new Image();
    img.onload = () => {
      const M = 320,
        sc = Math.min(1, M / Math.max(img.width, img.height)),
        elemento = document.createElement('canvas');
      elemento.width = Math.round(img.width * sc);
      elemento.height = Math.round(img.height * sc);
      elemento.getContext('2d').drawImage(img, 0, 0, elemento.width, elemento.height);
      const url = elemento.toDataURL('image/jpeg', 0.82);
      mudaFicha(f => {
        f.foto = url;
        f.fotoPos = { x: 50, y: 50, z: 1, r: +(img.width / img.height).toFixed(3) };
      });
    };
    img.onerror = () => mostraRolagem({ label: 'Foto', total: '—', det: 'Não foi possível abrir essa imagem.' });
    img.src = leitor.result;
  };
  leitor.readAsDataURL(fl);
}
