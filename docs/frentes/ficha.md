# Frente: Repaginada da ficha

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

- **Repaginada da ficha** (2026.12.23-a/-b): barra lateral, cartões que recolhem, dicas, características em resumo, filtros de magias.
Ideias seguintes, se o dono pedir: Inventário e Personagem no mesmo estilo; a mesma barra no painel rápido da mesa.

**Loja e itens (2026.12.24-u):**
- Faltavam itens do SRD: a loja tinha 57 itens de equipamento comum. `src/catalogos/equipamento.js` (`window.EQUIP_SRD`, gerado por
  `python3 ferramentas/equipamento/gera.py` a partir de 5e-bits/5e-database 2024 + o que só existe no de 2014; textos próprios em
  `ferramentas/equipamento/pt_*.json`) acrescenta 138 itens a `TALENTOS.I` sem trocar os existentes: equipamento de aventura, ferramentas de
  artesão, instrumentos, jogos, focos, munição, pacotes, roupas, montarias, arreios, bardas e veículos (com `preco` e `grupo`; categoria nova da loja
  "Montarias e veículos").
- Rede: arma em `WP` (sem dano, arremesso 1,5/4,5 m). No ataque, `redeExtra` (40-ficha/170) tira a rolagem de dano e `redeAplica` (chamado em
  `090-dados`): 2014 prende quem foi acertado; 2024 pede salvaguarda de DES (CD 8 + DES + proficiência). Só Grande ou menor.
- Busca em inglês na loja, como nas magias: `nomeEmIngles` lê `EQUIP_SRD.en` (itens, incluindo mágicos de `en_magicos.json`), `.armas` e
  `.armaduras`; o nome aparece em itálico no cartão. Teste: `testes/loja_itens.py`.
