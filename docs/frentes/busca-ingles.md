# Busca em inglês

O que acha pelo nome em inglês (25/12/2026, conta 2):
- **Tomo**: classes, subclasses, espécies, antecedentes, talentos, itens, armas e armaduras (já achava magias, criaturas e regras).
  O nome em inglês aparece embaixo do título do verbete. O nome exato em inglês vem antes de quem só começa igual ("wizard" antes de "Hat of Wizardry").
- **Lista de fichas** (início): classe, subclasse, espécie e antecedente em inglês (`fichaEmIngles`, 30-telas/050).
- **Escolher talento**: `talentoAchado` (40-ficha/060). **Características da ficha**: os talentos têm `data-tk`.
- **Magias da ficha**: `data-en` com `MAGIA_EM_INGLES`. **Catálogo de itens** (sem a loja): `data-en` com `nomeEmIngles`.
- **Mesa**: tokens genéricos acham pelo nome do desenho (horse, chest); monstros da Oficina pelo `en`.
- Já achavam antes: escolher magia, loja, bestiário da Oficina e da mesa.

Onde ficam os nomes: `src/mod/ingles/` (tabelas "inglês = chave" que eram do leitor de PDF; o `mod/importar` agora importa daqui).
A base chega neles por `nomeEmInglesNaBusca(tipo, chave, refaz)` (10-nucleo/031): baixa o módulo na primeira busca e repete a busca quando chega.
Teste: `testes/busca_ingles.py`.

Falta (sem nomes em inglês no site ainda): características de classe e traços de espécie (Fúria/Rage, Visão no Escuro/Darkvision),
manobras, invocações místicas, condições na ficha.
