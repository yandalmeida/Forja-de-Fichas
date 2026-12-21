# Frente: Automação das classes de D&D na mesa

Em andamento: conta deste chat (branch claude/dnd-automacao), 21/12/2026 18:45

- **Automação das classes de D&D na mesa** (pente fino pedido pelo dono, 21/12): feito em 2026.12.22-o a -x (paladino, clérigo, druida, bárbaro,
guerreiro, monge, ladino, bardo, feiticeiro, patrulheiro, bruxo, mago; Maestria em Armas). Crítico Brutal, Sentido Divino e Vínculo Vital ✅ (2026.12.23-f); depois **subclasses e magias mais usadas** (invocar criaturas, buffs/debuffs com duração, controle de área).

**2026.12.23-f — pendências de classe fechadas:**
- Dado "só no crítico": `1d12c` no `parse`/`rollExpr` (`soCrit`: só entra com crit, sem dobrar; fora do `norm`). Serve para qualquer dado extra de crítico.
- Crítico Brutal (bárbaro 2014: 1/2/3 dados no 9º/13º/17º) + Ataques Selvagens (meio-orc 2014, `f.especie` termina em `meio_orc`): `xtraDe` põe `o.cx`
  (corpo a corpo), `act.atk` soma em `expr` e na primeira parte de `partes`. O botão de dano solto (`act.dmg`) não tem crítico.
- Sentido Divino: `act.sentido` (2014: recurso `sentido`, ação; 2024: `canal_p`, ação bônus, paladino 3º+). Na mesa lista tokens com `dados.mon.tipoM`
  celestial/corruptor/morto-vivo a até 18 m (`tokMetros`) e pisca cada um (`mpPingFx`, só local). Cobertura total fica com o mestre. Botões em `recursosHTML`.
- Vínculo Vital: `MP.dnPend.nv` (círculo da magia de cura, em `doCast`); `act.aplicadano` chama `vinculoVital` (20-mesa/050): corcel de 2024
  (`dados.corTipo`, `corcelDe` = ficha do alvo) a até 1,5 m recupera o mesmo.
- Testes em `testes/montaria.py`.
