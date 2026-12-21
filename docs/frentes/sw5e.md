# Frente: SW5e (Star Wars 5e)

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

Desenho: `docs/superpowers/specs/2026-12-21-sw5e-design.md`. SW5e usa o motor de D&D (regras de 2014) com outro conteúdo;
poderes de Força/Tecnologia pagos com pontos.

- Etapa E0 (registro de sistemas, terceiro modo, `f.mundo`, filtro por mundo, tema): **a fazer, só com a frente de Cyberpunk parada**.
- Fonte de dados: sistema SW5e para Foundry VTT, github.com/JavaShipped/sw5e (GPL-3.0), `packs/src`: 10 classes, 136 arquétipos,
  141 espécies, 233 poderes de Força, 232 de Tecnologia, 162 talentos, 61 antecedentes, 272 monstros, 119 manobras, 20 formas de sabre.
  Clonar só para leitura: `git clone --depth 1 --filter=blob:none --sparse https://github.com/JavaShipped/sw5e && git sparse-checkout set packs`.
  Cada poder traz `system.level/school(lgt|drk|uni|tec)/activation/range/duration/damage.parts/save/components.concentration`.
