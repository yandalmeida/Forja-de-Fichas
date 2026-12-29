"""Hub: apresentação (#entrada), página principal universal (#hub, módulo src/mod/hub) e "Fale com a Forja". Uso: python testes/hub.py"""
import os
from playwright.sync_api import sync_playwright
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAIDA = os.environ.get('SAIDA') or os.path.join(RAIZ, 'testes', 'saida')
os.makedirs(SAIDA, exist_ok=True)
URL = 'file://' + os.path.join(RAIZ, 'index.html')
falhas = [0, 0]


def ok(nome, certo, extra=''):
    falhas[0 if certo else 1] += 1
    print(('ok   ' if certo else 'FALHA') + ' ' + nome + ('' if certo else '  >> ' + str(extra)[:300]))


MESAS = """()=>{window.NUVEM=window.NUVEM||{};NUVEM.url=NUVEM.url||'x';SUPABASE=SUPABASE||{};usuarioLogado={id:'u1',email:'yan@forja.test',user_metadata:{nick:'Yan'}};
  relogioDaLista=Date.now();minhasMesas=[{id:'AAA111',nome:'Strahd',souMestre:true,tema:{}},{id:'BBB222',nome:'Bespin',souMestre:false,tema:{sis:'sw5e'}},
  {id:'CCC333',nome:'Watson',souMestre:false,tema:{sis:'cpr'}}];renderHub()}"""


# banco de mentira para as telas de amigos e perfil (sem rede)
BANCO_FALSO = """()=>{window.__chamadas=[];const eu={user_id:'u1',nome:'Yan',frase:'Mestre de terça',sistemas:['dnd','cpr'],papel:'ambos',codigo:'FORJA-7K2QXM',msg_de:'amigos',criado:'2026-12-01'};
  const perfis={u1:eu,u2:{user_id:'u2',avatar:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',nome:'Luana Prado',frase:'Netrunner nas horas vagas',sistemas:['cpr'],papel:'jogador',criado:'2026-12-10'}};
  const lista=[{user_id:'u2',nome:'Luana Prado',frase:'Netrunner nas horas vagas',estado:'aceito',eu_pedi:true,online:true,presenca:'online',visto:new Date().toISOString()},
    {user_id:'u3',nome:'Thiago',estado:'aceito',eu_pedi:false,online:false,presenca:'ausente',visto:new Date(Date.now()-7200000).toISOString()},
    {user_id:'u4',nome:'Bia Souza',estado:'pedido',eu_pedi:false,online:false},{user_id:'u5',nome:'Rafa',estado:'pedido',eu_pedi:true,online:false}];
  const tabelas={sugestoes:[{id:1,tipo:'bug',texto:'A lista de magias some',estado:'nova',criada:'2026-12-23',contexto:{versao:'2026.12.26-b',tela:'ficha'}}],
    denuncias:[{id:7,de:'u2',alvo:'u3',tipo:'perfil',motivo:'Nome ofensivo',estado:'nova',criada:'2026-12-23'}],medalhas:[{user_id:'u2',chave:'achou_bug',dada:'2026-12-23'}],
    doacoes:[{id:5,user_id:'u2',nome_banco:'Luana P <b>Silva',valor:20.5,estado:'nova',criada:'2026-12-29'},{id:4,user_id:'u2',nome_banco:'Luana P Silva',valor:null,estado:'recusada',criada:'2026-12-28'}],
    mensagens:[{id:1,de:'u2',para:'u1',texto:'Bora jogar sexta?',criada:new Date().toISOString()},{id:2,de:'u1',para:'u2',texto:'Fechado!',criada:new Date().toISOString()}]};
  const q=(tab)=>{const c={f:{},ins:null,upd:null,select(){return c},order(){return c},limit(){return c},in(){return c},or(){return c},
    delete(){__chamadas.push(['delete',tab,c.f]);return c},eq(k,v){c.f[k]=v;return c},insert(x){c.ins=x;__chamadas.push(['insert',tab,x]);return c},
    update(x){c.upd=x;__chamadas.push(['update',tab,x]);return c},maybeSingle(){return Promise.resolve({data:tab==='sessoes'?{id:'AAA111',nome:'Strahd',publica:false,vagas:null,entrada:'pedido',anuncio:{}}:perfis[c.f.user_id]||null})},single(){return Promise.resolve({data:tab==='mensagens'?{id:9,de:'u1',criada:new Date().toISOString(),...c.ins}:eu})},
    then(ok){ok({error:null,data:c.ins||c.upd?null:tab==='perfis'?Object.values(perfis):(tabelas[tab]||null)})}};return c};
  SUPABASE={from:q,rpc:(nome,args)=>{__chamadas.push(['rpc',nome,args]);const r={meus_amigos:lista,medalhas_de:[{chave:'fundador'},{chave:'mestre_1'},{chave:'dev'}],pedir_amizade:'pedido',eh_dev:true,meu_codigo:'FORJA-7K2QXM',meu_status:'online',codigo_do_amigo:'FORJA-LUANA1',dar_medalha:'Bia',
      mesas_publicas:[{anuncio_id:'an1',nome:'Tumba da Aniquilação',sistema:'dnd',mestre:'u3',mestre_nome:'Thiago',vagas:5,jogadores:3,entrada:'pedido',
        anuncio:{dias:['sab'],horario:'20h',nivel:'5',iniciantes:true,fontes:'oficiais',descricao:'Masmorra mortal.'},sou_membro:false,meu_pedido:null},
        {anuncio_id:'an2',nome:'Contrato em Watson',sistema:'cpr',mestre:'u2',mestre_nome:'Luana Prado',vagas:4,jogadores:2,entrada:'livre',anuncio:{dias:['qua'],horario:'21h'},sou_membro:false,meu_pedido:null},
        {anuncio_id:'an4',nome:'Anúncio torto',sistema:'dnd',mestre:'u2',mestre_nome:'Luana',vagas:null,jogadores:0,entrada:'pedido',anuncio:{dias:'sab',horario:{a:1},nivel:['5']},sou_membro:false,meu_pedido:null},
        {anuncio_id:'an3',nome:'Cheia',sistema:'sw5e',mestre:'u2',mestre_nome:'Luana',vagas:2,jogadores:2,entrada:'pedido',anuncio:{},sou_membro:false,meu_pedido:null}],
      pedidos_das_minhas_mesas:[{sessao:'AAA111',mesa:'Strahd',user_id:'u5',nome:'Rafa',mensagem:'Jogo há 2 anos'}],pedir_mesa:{estado:'pedido'},
      minhas_conversas:[{user_id:'u2',nome:'Luana Prado',ultima:'Bora jogar sexta?',quando:new Date().toISOString(),minha:false,nao_lidas:2}]}[nome];
    return Promise.resolve({data:r===undefined?null:r,error:null})},
    channel:nome=>{const ch={on:(t,f,fn)=>{window.__ouvinte=fn;return ch},subscribe(){__chamadas.push(['canal',nome]);return ch}};return ch}};
  window.NUVEM=window.NUVEM||{};NUVEM.url=NUVEM.url||'x';usuarioLogado={id:'u1',email:'yan@forja.test',user_metadata:{nick:'Yan'}};relogioDaLista=Date.now();minhasMesas=[{id:'AAA111',nome:'Strahd',souMestre:true,tema:{}}];renderHub()}"""

with sync_playwright() as p:
    navegador = p.chromium.launch()

    def abre(endereco, semconta=True, **extra):
        pagina = navegador.new_page(viewport={'width': 1280, 'height': 860}, **extra)
        pagina.erros = []
        pagina.on('pageerror', lambda e: pagina.erros.append(str(e)))
        if semconta:
            pagina.add_init_script("localStorage.setItem('forja.semconta','1')")
        pagina.goto(URL + endereco)
        pagina.wait_for_timeout(1500)
        return pagina

    # visitante (sem conta e sem "seguir sem conta"): fica na apresentação
    g = abre('', semconta=False)
    ok('visitante: começa na apresentação, sem Tomo no topo', g.evaluate('view') == 'entrada' and not g.locator('#tomoBt').is_visible())
    ok('visitante: o logo volta para a apresentação', g.get_attribute('claude-header .logo', 'href') == '#entrada')
    rotas = {}
    for h in ('#tomo', '#inicio', '#hub', '#oficina'):
        g.evaluate(f"location.hash='{h}'")
        g.wait_for_timeout(300)
        rotas[h] = g.evaluate('view')
    ok('visitante: Tomo, sistema, hub e Oficina voltam para a apresentação', set(rotas.values()) == {'entrada'}, rotas)
    g.evaluate("location.hash='#novidades'")
    g.wait_for_timeout(500)
    ok('visitante: Novidades abre no visual da apresentação', g.evaluate('view') == 'novidades' and g.evaluate('document.body.dataset.visitante') == '1' and not g.evaluate('document.body.dataset.forja'))
    g.evaluate("location.hash='#entrada'")
    g.wait_for_timeout(300)
    g.click('.hubPortas [data-a=hubsis][data-v=sw5e]')
    g.wait_for_timeout(400)
    ok('visitante: a porta de um sistema pede para entrar', g.locator('#loginTela').count() == 1)
    g.click('[data-a=semconta]')
    g.wait_for_timeout(1200)
    ok('seguir sem conta abre o sistema escolhido e libera o site', g.evaluate('view') == 'inicio' and g.evaluate('modoDoSite()') == 'sw5e' and not g.evaluate('visitante'))
    ok('visitante sem erros', not g.erros, g.erros)
    g.close()

    # virada do hub: uma saída geral no lançamento, uma vez por aparelho, fora das páginas de teste
    g = abre('#entrada')
    v = g.evaluate("""()=>{const site={protocol:'https:',hostname:'forja-de-fichas.vercel.app',hash:''};localStorage.removeItem('forja.virada');
      const a=precisaDaViradaDoHub(site);localStorage.setItem('forja.virada',VIRADA_DO_HUB);const b=precisaDaViradaDoHub(site);localStorage.removeItem('forja.virada');
      return [a,b,precisaDaViradaDoHub({protocol:'file:',hostname:'',hash:''}),precisaDaViradaDoHub({...site,hash:'#access_token=x&type=recovery'})]}""")
    ok('virada: no site, na primeira visita; depois, não; nunca nos testes nem no link de senha nova', v == [True, False, False, False], v)
    g.close()

    # apresentação
    g = abre('#entrada')
    ok('apresentação abre', g.locator('#v-entrada').is_visible() and g.locator('#v-entrada h1').count() == 1)
    ok('tem o botão "Começar a forjar"', g.locator('[data-a=forjar]').is_visible())
    ok('esconde o rolador de dados e a troca de sistema', not g.locator('.fab').is_visible() and not g.locator('#sisBt').is_visible())
    ok('brasas acesas na apresentação', g.evaluate("document.querySelector('#brasas').classList.contains('on')"))
    g.click('.hubPortas [data-a=hubsis][data-v=cpr]')
    g.wait_for_timeout(1500)
    ok('porta do Cyberpunk leva ao início do Cyberpunk', g.locator('#v-inicio').is_visible() and g.evaluate('document.documentElement.dataset.sis') == 'cpr')
    ok('apresentação sem erros', not g.erros, g.erros)
    g.goto(URL + '#entrada')
    g.wait_for_timeout(800)
    g.click('[data-a=forjar]')
    g.wait_for_timeout(800)
    ok('sem conta escolhida: "Começar a forjar" vai ao sistema, sem a caixa de entrar', g.locator('#v-inicio').is_visible() and g.locator('#loginTela').count() == 0)
    g.close()

    g = abre('#entrada', reduced_motion='reduce')
    ok('menos movimento: sem brasas', not g.evaluate("document.querySelector('#brasas').classList.contains('on')"))
    g.close()

    # visual do hub nas Novidades e na Conta abertas pelo hub
    g = abre('#hub')
    g.click('#novBt')
    g.wait_for_timeout(800)
    ok('Novidades aberta pelo hub fica no visual do hub', g.evaluate('document.body.dataset.forja') == '1' and g.locator('#hubFundo').is_visible())
    g.evaluate("vaiPara('conta')")
    g.wait_for_timeout(800)
    ok('Conta aberta pelo hub mostra o "Visual do hub"', 'Visual do hub' in g.inner_text('#v-conta'))
    g.click('[data-a=pfhub][data-k=pal][data-v=oceano]')
    g.wait_for_timeout(300)
    ok('escolher a paleta muda o destaque do hub', g.evaluate("getComputedStyle(document.body).getPropertyValue('--hubForja').trim()") == '#38bdf8')
    g.goto(URL + '#inicio')
    g.wait_for_timeout(800)
    g.evaluate("vaiPara('conta')")
    g.wait_for_timeout(800)
    ok('Conta aberta por um sistema continua no visual do sistema', not g.evaluate('document.body.dataset.forja') and 'Visual do hub' not in g.inner_text('#v-conta'))
    g.close()

    # página principal sem conta
    g = abre('#hub')
    ok('página principal abre pelo módulo', g.locator('#v-hub .hubTopo h1').count() == 1, g.inner_text('#v-hub')[:200])
    ok('fundo próprio do hub (sem brasas)', g.locator('#hubFundo').is_visible() and not g.evaluate("document.querySelector('#brasas').classList.contains('on')"))
    ok('três mundos', g.locator('#v-hub .hubMundo').count() == 3)
    ok('apoio: QR code do Pix aparece', g.locator('#v-hub .hubQr').count() == 1)
    copiado = g.evaluate("""async()=>{let x=null;Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{x=t;return Promise.resolve()}}});
      act.hubpix(document.querySelector('[data-a=hubpix]'));await new Promise(r=>setTimeout(r,50));return x}""")
    ok('apoio: copia o Pix copia e cola (BRASAS Code com a chave)', bool(copiado) and copiado.startswith('000201') and 'br.gov.bcb.pix' in copiado and copiado[-8:-4] == '6304', copiado)
    ok('sem conta, convida a entrar', 'Entre na sua conta' in g.inner_text('#v-hub') or 'banco conectado' in g.inner_text('#v-hub'))
    ok('o logo leva à página principal', g.get_attribute('claude-header .logo', 'href') == '#hub')

    # com mesas
    g.evaluate(MESAS)
    g.wait_for_timeout(600)
    ok('lista as mesas dos três sistemas', g.locator('#v-hub .hubMesa').count() == 3)
    sistemas = g.eval_on_selector_all('#v-hub .hubMesa', 'els=>els.map(e=>e.dataset.s)')
    ok('cada mesa com o seu sistema', sistemas == ['dnd', 'sw5e', 'cpr'], sistemas)
    ok('destaque "continue de onde parou"', g.locator('#v-hub .hubContinua').count() == 1 and 'Strahd' in g.inner_text('#v-hub .hubContinua'))
    g.screenshot(path=os.path.join(SAIDA, 'hub_principal.png'))

    # criar mesa pede o sistema
    g.click('#v-hub [data-a=hubcriar]')
    ok('criar mesa pergunta o sistema', g.locator('#modalroot .hubMundo').count() == 3)
    g.click('#modalroot [data-a=hubcriar][data-v=sw5e]')
    g.wait_for_timeout(1200)
    ok('e abre as mesas do sistema escolhido', g.locator('#v-sessoes').is_visible() and g.evaluate('document.documentElement.dataset.sis') == 'sw5e')

    # fale com a Forja
    g.goto(URL + '#hub')
    g.wait_for_timeout(1200)
    g.evaluate(MESAS)
    g.click('#v-hub [data-a=falenova][data-v=bug]')
    ok('relatar bug abre o formulário', g.locator('#fale-tx').is_visible() and 'Relatar um bug' in g.inner_text('#modalroot'))
    g.fill('#fale-tx', 'oi')
    g.click('[data-a=faleenvia]')
    ok('texto curto demais é recusado com explicação', 'Escreva um pouco mais' in g.inner_text('#fale-msg'))
    g.click('#modalroot [data-a=falenova][data-v=sugestao]')
    ok('troca para sugestão sem perder o texto', g.input_value('#fale-tx') == 'oi' and 'Dar uma sugestão' in g.inner_text('#modalroot'))
    enviado = g.evaluate("""async()=>{let pedido=null;SUPABASE={from:t=>({insert:x=>{pedido=[t,x];return Promise.resolve({error:null})}})};
      document.querySelector('#fale-tx').value='Mapa com grade hexagonal';document.querySelector('#fale-tipo').value='bug';
      act.faleenvia();await new Promise(r=>setTimeout(r,100));return pedido}""")
    ok('envia para a tabela sugestoes', enviado and enviado[0] == 'sugestoes' and enviado[1]['tipo'] == 'bug' and enviado[1]['texto'] == 'Mapa com grade hexagonal', enviado)
    ok('o bug leva versão, tela e aparelho', enviado and all(k in enviado[1]['contexto'] for k in ('versao', 'tela', 'navegador', 'janela')), enviado)
    ok('fecha a caixa depois de enviar', g.locator('#fale-tx').count() == 0)
    ok('página principal sem erros', not g.erros, g.erros)
    g.close()

    # a foto da conta vai para o perfil que os outros veem (perfis.avatar)
    g = abre('#hub')
    enviadas = "()=>__chamadas.filter(c=>c[0]==='update'&&'avatar' in c[2]).map(c=>c[2].avatar&&c[2].avatar.slice(0,10))"
    g.evaluate("()=>{PERFIL.foto='data:image/png;base64,iVBORw0KGgoAAAANSUhEUg=='}")
    g.evaluate(BANCO_FALSO)
    g.wait_for_timeout(1200)
    ok('minha foto vai para o perfil que os outros veem', g.evaluate(enviadas) == ['data:image'], g.evaluate(enviadas))
    g.evaluate("()=>act.pffotorm({dataset:{}})")
    g.wait_for_timeout(300)
    ok('tirar a foto tira do perfil também', g.evaluate(enviadas) == ['data:image', None], g.evaluate(enviadas))
    g.close()

    # amigos, perfil e medalhas (etapa 3)
    g = abre('#hub')
    g.evaluate(BANCO_FALSO)
    g.wait_for_timeout(1200)
    texto = g.inner_text('#v-hub')
    ok('amigos: lista os amigos e quem está online', 'Luana Prado' in texto and 'online agora' in texto and '1 online' in texto, texto[:300])
    amiga = g.locator('#v-hub .hubAmigo', has_text='Luana Prado').first
    ok('a foto da amiga aparece na lista', amiga.locator('.hubAv img').count() == 1)
    ok('a frase da amiga aparece na lista', 'Netrunner nas horas vagas' in amiga.inner_text(), amiga.inner_text())
    ok('amigo sem foto fica com as iniciais', g.locator('#v-hub .hubAmigo', has_text='Thiago').first.locator('.hubAv').inner_text() == 'T')
    g.screenshot(path=os.path.join(RAIZ, 'testes', 'saida', 'hub_amigos.png'))
    ok('meu cartão: nome, frase e status', g.locator('#v-hub .meuCartao').count() == 1 and 'Mestre de terça' in g.inner_text('#v-hub .meuCartao'))
    ok('mundos no topo, antes das mesas', g.evaluate("()=>{const m=document.querySelector('#v-hub .hubMundosTopo'),g=document.querySelector('#v-hub .hubGrade');return !!m&&!!g&&!!(m.compareDocumentPosition(g)&4)}"))
    g.evaluate("()=>{PERFIL.foto='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';renderHub()}")
    g.wait_for_timeout(600)
    ok('minha foto aparece no meu cartão', g.locator('#v-hub .meuCartao .hubAv img').count() == 1)
    g.evaluate("()=>{delete PERFIL.foto;delete PERFIL.semFoto;renderHub()}")
    g.wait_for_timeout(600)
    ok('amigo ausente aparece como ausente', 'ausente' in g.inner_text('#v-hub .meuCartao ~ .hubAmigos'))
    g.click('#bugBt')
    g.wait_for_timeout(500)
    ok('inseto do topo abre o formulário já em bug', g.locator('#modalroot #fale-tx').count() == 1 and g.evaluate("document.querySelector('#fale-tipo').value") == 'bug')
    g.keyboard.press('Escape')
    g.wait_for_timeout(200)
    ok('meu cartão mostra as minhas medalhas', '3 medalhas' in g.inner_text('#v-hub .meuCartao') and g.locator('#v-hub .meuCartao .medalhaMini').count() == 3)
    g.click('#v-hub [data-a=medalhasminhas]')
    g.wait_for_timeout(300)
    mm = g.inner_text('#modalroot')
    ok('minhas medalhas: as que tenho e as que faltam', 'O Dev' in mm and 'Primeira mesa' in mm and 'Mestre de cinco mesas' in mm and 'Mestre cinco mesas.' in mm, mm[:300])
    g.locator('#modalroot .modal').screenshot(path=os.path.join(SAIDA, 'hub_minhas_medalhas.png'))
    g.click('#modalroot button[data-a=fechamodal]')
    g.wait_for_timeout(200)
    # grupos de amigos
    g.click('#v-hub [data-a=gruposorganiza]')
    g.fill('#gr-novo', 'Família')
    g.click('#modalroot [data-a=grupocria]')
    g.wait_for_timeout(200)
    ok('grupos: criar um grupo', g.evaluate("PERFIL.gruposAmigos.length===1&&PERFIL.gruposAmigos[0].nome==='Família'"))
    g.select_option('#modalroot select[data-amigo=u2]', label='Família')
    ok('grupos: pôr um amigo no grupo', g.evaluate("PERFIL.gruposAmigos[0].membros.join()==='u2'"))
    g.click('#modalroot [data-a=gruposfecha]')
    g.wait_for_timeout(300)
    blocos = g.evaluate("[...document.querySelectorAll('#v-hub .hubGrupo')].map(b=>b.querySelector('b').textContent+':'+b.querySelectorAll('.hubAmigo').length)")
    ok('grupos: o grupo e os outros amigos aparecem separados', blocos == ['Família:1', 'Outros amigos:1'], blocos)
    g.screenshot(path=os.path.join(SAIDA, 'hub_grupos.png'))
    g.click('#v-hub .hubGrupo [data-a=grupoabre]')
    ok('grupos: minimizar esconde quem está no grupo', g.evaluate("PERFIL.gruposAmigos[0].fechado===true") and not g.locator('#v-hub .hubGrupo').first.locator('.hubAmigo').is_visible())
    g.click('#v-hub .hubGrupo [data-a=grupoabre]')
    g.evaluate("()=>{PERFIL.gruposAmigos=[];renderHub()}")
    g.wait_for_timeout(600)
    g.click('#v-hub [data-a=perfilstatus][data-v=invisivel]')
    g.wait_for_timeout(300)
    st = g.evaluate("__chamadas.filter(c=>c[0]==='update'&&c[1]==='perfis').pop()")
    ok('escolher "Invisível" salva o status', st and st[2].get('status') == 'invisivel' and 'offline para todos' in g.inner_text('#v-hub .meuCartao'), st)
    g.screenshot(path=os.path.join(SAIDA, 'hub_meu_cartao.png'))
    ok('amigos: pedido recebido com Aceitar e Recusar', g.locator('[data-a=amizaderesponde][data-v=u4]').count() == 2)
    ok('amigos: pedido enviado aparece como esperando', '1 pedido esperando resposta' in texto)
    ok('amigos: mostra o seu código de amizade', 'FORJA-7K2QXM' in texto)
    g.click('[data-a=amizaderesponde][data-v=u4][data-k="1"]')
    g.wait_for_timeout(300)
    ok('aceitar chama responder_amizade', g.evaluate("__chamadas.some(c=>c[1]==='responder_amizade'&&c[2].p_de==='u4'&&c[2].p_aceita===true)"))
    g.screenshot(path=os.path.join(SAIDA, 'hub_amigos.png'))
    g.click('[data-a=amigoadd]')
    g.fill('#am-cod', 'forja-abcdef')
    g.click('[data-a=amigopede]')
    g.wait_for_timeout(300)
    ok('adicionar amigo manda o código', g.evaluate("__chamadas.some(c=>c[1]==='pedir_amizade'&&c[2].p_codigo==='forja-abcdef')"))
    g.click('[data-a=perfilver][data-v=u2]')
    g.wait_for_timeout(500)
    modal_tx = g.inner_text('#modalroot')
    ok('perfil do amigo: nome, frase, sistemas e medalhas', 'Netrunner nas horas vagas' in modal_tx and 'Desde o começo' in modal_tx and 'O Dev' in modal_tx, modal_tx[:300])
    ok('perfil do amigo mostra o código dele', 'FORJA-LUANA1' in modal_tx, modal_tx[-200:])
    ok('perfil do amigo: desfazer, bloquear e denunciar', all(g.locator(f'#modalroot [data-a={a}]').count() for a in ('amizadedesfaz', 'perfilbloqueia', 'perfildenuncia')))
    g.screenshot(path=os.path.join(SAIDA, 'hub_perfil.png'))
    g.click('#modalroot [data-a=perfildenuncia]')
    g.fill('#dn-tx', 'Mensagens ofensivas na mesa')
    g.click('[data-a=perfildenunciasim]')
    g.wait_for_timeout(300)
    ok('denúncia vai para a tabela denuncias', g.evaluate("__chamadas.some(c=>c[0]==='insert'&&c[1]==='denuncias'&&c[2].alvo==='u2'&&c[2].tipo==='perfil')"))
    g.click('#v-hub [data-a=perfilmeu]')
    g.fill('#pf-frase', 'Mestre de sexta')
    g.click('#modalroot [data-sis=sw5e]')
    g.click('[data-a=perfilsalva]')
    g.wait_for_timeout(300)
    salvo = g.evaluate("__chamadas.filter(c=>c[0]==='update'&&c[1]==='perfis').pop()")
    ok('editar perfil salva frase e sistemas', salvo and salvo[2]['frase'] == 'Mestre de sexta' and salvo[2]['sistemas'] == ['dnd', 'sw5e', 'cpr'], salvo)
    g.click('#modalroot [data-a=fechamodal]') if g.locator('#modalroot [data-a=fechamodal]').count() else None
    g.evaluate("fechaJanela()")
    g.wait_for_timeout(300)
    ok('mensagens: botão com as não lidas', '2' in g.inner_text('#v-hub [data-a=dmabre]'), g.inner_text('#v-hub [data-a=dmabre]'))
    ok('mensagens: escuta as que chegam em tempo real', g.evaluate("__chamadas.some(c=>c[0]==='canal'&&c[1]==='dm-u1')"))
    g.click('#v-hub [data-a=dmabre]')
    g.wait_for_timeout(400)
    ok('mensagens: lista as conversas', 'Bora jogar sexta?' in g.inner_text('#modalroot'))
    g.click('#modalroot [data-a=dmconversa][data-v=u2]')
    g.wait_for_timeout(500)
    ok('conversa: mostra as duas mensagens, a minha à direita', g.locator('.dmBolha').count() == 2 and g.locator('.dmBolha.minha').count() == 1)
    ok('conversa: marca como lidas ao abrir', g.evaluate("__chamadas.some(c=>c[1]==='marca_lidas'&&c[2].p_de==='u2')"))
    g.fill('#dm-tx', 'Levo os dados!')
    g.press('#dm-tx', 'Enter')
    g.wait_for_timeout(300)
    ok('conversa: Enter manda a mensagem', g.evaluate("__chamadas.some(c=>c[0]==='insert'&&c[1]==='mensagens'&&c[2].texto==='Levo os dados!'&&c[2].para==='u2')") and g.locator('.dmBolha').count() == 3)
    g.evaluate("__ouvinte({new:{id:10,de:'u2',para:'u1',texto:'Perfeito',criada:new Date().toISOString()}})")
    g.wait_for_timeout(300)
    ok('conversa: a que chega aparece na hora', 'Perfeito' in g.inner_text('#dmBolhas'))
    g.screenshot(path=os.path.join(SAIDA, 'hub_mensagens.png'))
    g.evaluate("fechaJanela()")
    ok('vitrine: mostra as mesas abertas com vaga (sem a cheia), mesmo com um anúncio torto', g.locator('#v-hub .hubAberta').count() == 3 and 'Anúncio torto' in g.inner_text('#v-hub'), g.locator('#v-hub .hubAberta').count())
    ok('pedidos: o mestre vê quem pediu para entrar', 'Rafa' in g.inner_text('#v-hub .hubPedidos') and 'Jogo há 2 anos' in g.inner_text('#v-hub .hubPedidos'))
    g.click('#v-hub .hubPedidos [data-a=mesaresponde][data-ok="1"]')
    g.wait_for_timeout(300)
    ok('pedidos: aceitar chama responder_pedido_mesa', g.evaluate("__chamadas.some(c=>c[1]==='responder_pedido_mesa'&&c[2].p_user==='u5'&&c[2].p_aceita===true)"))
    g.click('#v-hub [data-a=mesaver][data-v=an1]')
    g.wait_for_timeout(300)
    tx = g.inner_text('#modalroot')
    ok('detalhes: dias, horário, nível, fontes e iniciantes', all(x in tx for x in ('Sáb', '20h', '5', 'Só fontes oficiais', 'Bem-vindos', 'Masmorra mortal.')), tx[:300])
    g.screenshot(path=os.path.join(SAIDA, 'hub_mesa_detalhe.png'))
    g.fill('#ms-msg', 'Curto masmorras')
    g.click('#modalroot [data-a=mesaentra]')
    g.wait_for_timeout(300)
    ok('pedir para entrar manda a mensagem', g.evaluate("__chamadas.some(c=>c[1]==='pedir_mesa'&&c[2].p_anuncio==='an1'&&c[2].p_mensagem==='Curto masmorras')"))
    g.click('#v-hub [data-a=mesabusca]')
    g.wait_for_timeout(200)
    g.click('#modalroot [data-a=mesafiltro][data-v=cpr]')
    ok('busca: filtra por sistema', g.locator('#modalroot .hubAberta').count() == 1 and 'Watson' in g.inner_text('#modalroot'))
    g.click('#modalroot [data-a=mesafiltro][data-v=""]')
    g.click('#modalroot [data-a=mesadia][data-v=sab]')
    ok('busca: filtra por dia', g.locator('#modalroot .hubAberta').count() == 1 and 'Tumba' in g.inner_text('#modalroot'))
    g.click('#modalroot [data-a=mesadia][data-v=""]')
    g.click('#modalroot [data-a=mesavaga]')
    ok('busca: sem "só com vaga" aparece a cheia', g.locator('#modalroot .hubAberta').count() == 4)
    g.screenshot(path=os.path.join(SAIDA, 'hub_busca.png'))
    g.evaluate("fechaJanela()")
    g.click('#v-hub [data-a=mesaanuncio][data-v=AAA111]')
    g.wait_for_timeout(400)
    g.check('#an-pub')
    g.select_option('#an-vagas', '4')
    g.click('#modalroot [data-dia=sex] + span')
    g.fill('#an-hora', '20h')
    g.select_option('#an-ini', 'true')
    g.screenshot(path=os.path.join(SAIDA, 'hub_anuncio.png'))
    g.click('[data-a=anunciosalva]')
    g.wait_for_timeout(300)
    anuncio = g.evaluate("__chamadas.filter(c=>c[0]==='update'&&c[1]==='sessoes').pop()")
    ok('anunciar salva pública, vagas, dias, horário e iniciantes', anuncio and anuncio[2]['publica'] is True and anuncio[2]['vagas'] == 4 and anuncio[2]['anuncio']['dias'] == ['sex'] and anuncio[2]['anuncio']['horario'] == '20h' and anuncio[2]['anuncio']['iniciantes'] is True, anuncio)
    ok('dev: botão do painel aparece para o dev', g.locator('#v-hub [data-a=faledev]').count() == 1)
    g.click('#v-hub [data-a=faledev]')
    g.wait_for_timeout(500)
    ok('dev: aba de sugestões mostra o bug', 'A lista de magias some' in g.inner_text('#modalroot'))
    g.click('#modalroot [data-a=painelaba][data-v=denuncias]')
    g.wait_for_timeout(500)
    tx = g.inner_text('#modalroot')
    ok('dev: aba de denúncias com o motivo e quem denunciou', 'Nome ofensivo' in tx and 'Luana Prado' in tx, tx[:300])
    g.click('#modalroot [data-a=denunciaestado][data-k=resolvida]')
    g.wait_for_timeout(300)
    ok('dev: marca a denúncia como resolvida', g.evaluate("__chamadas.some(c=>c[0]==='update'&&c[1]==='denuncias'&&c[2].estado==='resolvida')"))
    ok('dev: o botão do painel conta as doações esperando', g.inner_text('#v-hub [data-a=faledev]') == 'Painel do dev (2)', g.inner_text('#v-hub [data-a=faledev]'))
    g.click('#modalroot [data-a=painelaba][data-v=doacoes]')
    g.wait_for_timeout(500)
    tx = g.inner_text('#modalroot')
    ok('dev: aba de doações mostra o usuário, o nome no Pix e o valor', 'Luana Prado' in tx and 'Luana P <b>Silva' in tx and '20,50' in tx and 'não informado' in tx, tx[:400])
    ok('dev: só a que está esperando tem os botões', g.locator('#modalroot [data-a=doacaodecide]').count() == 2)
    g.locator('#modalroot .modal').screenshot(path=os.path.join(SAIDA, 'hub_painel_doacoes.png'))
    g.click('#modalroot [data-a=doacaodecide][data-k=sim]')
    g.wait_for_timeout(300)
    ok('dev: confirmar pede ao banco a confirmação com a medalha', g.evaluate("JSON.stringify(__chamadas.filter(c=>c[1]==='decide_doacao'))") == '[["rpc","decide_doacao",{"p_id":5,"p_confirma":true}]]')
    # quem doou
    g.evaluate("act.jadoei()")
    g.wait_for_timeout(300)
    tx = g.inner_text('#modalroot')
    ok('já doei: com um aviso esperando, não pede outro', 'Seu aviso chegou' in tx and g.locator('#doei-nome').count() == 0 and g.locator('#modalroot [data-a=doeidesiste]').count() == 1, tx[:300])
    g.evaluate("(()=>{const de=SUPABASE.from;SUPABASE.from=t=>{const c=de(t);if(t==='doacoes')c.then=ok=>ok({error:null,data:[]});return c}})()")
    g.evaluate("act.jadoei()")
    g.wait_for_timeout(300)
    g.click('#modalroot [data-a=doeienvia]')
    ok('já doei: pede o nome', 'nome que aparece no Pix' in g.inner_text('#doei-aviso'))
    g.fill('#doei-nome', 'Yan D Almeida')
    for errado in ('abc', '-3', '0'):
        g.fill('#doei-valor', errado)
        g.click('#modalroot [data-a=doeienvia]')
        ok('já doei: não aceita o valor ' + errado, 'Não entendi o valor' in g.inner_text('#doei-aviso'))
    valores = []
    for escrito in ('R$ 1.020,50', '1.000', '20.50', '20,5', ''):
        g.fill('#doei-nome', 'Yan D Almeida')
        g.fill('#doei-valor', escrito)
        g.click('#modalroot [data-a=doeienvia]')
        g.wait_for_timeout(250)
        valores.append(g.evaluate("__chamadas.filter(c=>c[0]==='insert'&&c[1]==='doacoes').pop()[2].valor"))
    ok('já doei: valor escrito de vários jeitos', valores == [1020.5, 1000, 20.5, 20.5, None], valores)
    g.fill('#doei-nome', 'Yan D Almeida')
    g.fill('#doei-valor', '20,00')
    g.locator('#modalroot .modal').screenshot(path=os.path.join(SAIDA, 'hub_ja_doei.png'))
    g.click('#modalroot [data-a=doeienvia]')
    g.wait_for_timeout(300)
    ok('já doei: envia só o nome e o valor', g.evaluate("JSON.stringify(__chamadas.filter(c=>c[0]==='insert'&&c[1]==='doacoes').pop()[2])") == '{"nome_banco":"Yan D Almeida","valor":20}')
    g.evaluate("act.faledev()")
    g.wait_for_timeout(300)
    g.click('#modalroot [data-a=painelaba][data-v=medalhas]')
    g.wait_for_timeout(500)
    ok('dev: aba de medalhas lista as dadas', 'Caçador de bugs' in g.inner_text('#modalroot'))
    ok('dev: a grade mostra todas as medalhas especiais', g.locator('#modalroot .medalhaEscolha').count() >= 20 and g.locator('#modalroot .medalhaEscolha[data-v=dev]').count() == 1 and g.locator('#modalroot .medalhaEscolha[data-v=gluglu]').count() == 1 and g.locator('#modalroot .medalhaEscolha[data-v=critico]').count() == 1)
    g.fill('#md-cod', 'FORJA-ABC123')
    g.click('#modalroot [data-a=medalhada]')
    ok('dev: pede para escolher a medalha', 'Escolha uma medalha' in g.inner_text('#md-aviso'))
    g.click('#modalroot .medalhaEscolha[data-v=fundador]')
    ok('dev: escolher marca a medalha', g.evaluate("document.querySelector('#md-chave').value") == 'fundador' and 'Desde o começo' in g.inner_text('#md-escolhida'))
    g.screenshot(path=os.path.join(SAIDA, 'hub_painel_medalhas.png'))
    g.click('#modalroot [data-a=medalhada]')
    g.wait_for_timeout(300)
    ok('dev: dá a medalha escolhida', g.evaluate("__chamadas.some(c=>c[0]==='rpc'&&c[1]==='dar_medalha'&&c[2].p_chave==='fundador')"))
    g.screenshot(path=os.path.join(SAIDA, 'hub_painel_dev.png'))
    ok('amigos sem erros', not g.erros, g.erros)
    g.close()

    # celular
    pagina = navegador.new_page(viewport={'width': 390, 'height': 844})
    pagina.add_init_script("localStorage.setItem('forja.semconta','1')")
    pagina.goto(URL + '#hub')
    pagina.wait_for_timeout(1500)
    ok('celular: sem rolagem lateral', pagina.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    pagina.close()
    navegador.close()

print(falhas)
raise SystemExit(1 if falhas[1] else 0)
