# Experiência da mesa virtual

Pedido do dono (25/12/2026): deixar a mesa mais fácil e intuitiva, comparando com outras mesas virtuais. Etapas combinadas com ele.

## Etapa 1 (feita): o combate de quem joga
- **Dois toques só marcam o alvo.** `alvoDuplo` (`mod/mesa/030`) devolve o cartão que estava aberto antes (`voltaSelecaoDeAntes`). Um toque num token
  alheio espera 260 ms pelo segundo (`escolheToken`); no próprio token, e em todos para o mestre, o cartão abre na hora. Código em `mod/mesa/035-toque-e-vista.js`.
- **Aviso com o nome do alvo** (`alvoBarHTML`, `mod/mesa/130`); com vários, mostra quantos.
- **O mapa abre no personagem** (`enquadraNoComeco`): só para quem joga; mestre e TV veem o mapa inteiro. Se a pessoa já mexeu na vista, nada muda.
  Botão 🧍 "Ir ao meu token" (`act.mpmeu`) e tecla Home.
- **Armas no painel de Combate** (`mod/mesa/055-ataques-no-painel.js`, `ataquesNoPainelHTML`): na vez do jogador; usa o mesmo `act.atk` da ficha. O Cyberpunk segue com o seu painel.
- Teste: `testes/mesa_toque.py`.

## Falta (etapa 2, combinada)
- Ao escolher o ataque, destacar quem está no alcance.
- Mapa maior: topo recolhido na aba Mapa e menus transparentes ao arrastar.
- Cartão do token mais curto, sem cobrir o vizinho, com a lixeira em "Mais opções".
- Celular: botões maiores e nomes nos ícones da barra.
- Mestre: PV direto no token e sinal de "muito ferido".
