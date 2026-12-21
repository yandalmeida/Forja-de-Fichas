# Frente: Automação das classes de D&D na mesa

Em andamento: ninguém (ao começar, troque por `conta/branch, data` e envie só este arquivo ao main)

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

**2026.12.23-g — invocações (pedido: "invocar criaturas"):** `src/app/20-mesa/150-invocacoes.js`. `INV_MAG` (9 magias de 2024, fichas dos textos próprios
de `magtxt.js`; `INV_EN` para nomes em inglês; `invChave`), `invMon` (ficha no formato de `srdmon.js` em `dados.mon`: CA/PV/dano escalam com o círculo, ataque com
`spStats().atk` de quem conjurou, "Ataques Múltiplos" = metade do círculo), `invFormaHTML` + `act.invforma` (escolha da forma), `invCria` (token ao lado; conjurar
de novo troca o espírito), `invVigia` em `concMinha` (some sem a concentração ou com 0 PV). Gancho em `doCast` junto do `corcelCria`. Testes em `montaria.py`.
Ainda não: pôr o espírito na iniciativa logo depois de quem conjurou (hoje é pelo botão "Pôr na iniciativa"); Toque Curativo/Grito Pavoroso (1/dia) só em texto;
Invocar Dragão (SRD) e Animar Objetos.

**Lacunas que sobraram nas magias com duração (levantamento de 21/12):** quase todas as de combate já têm efeito (`EF_MAG`, `MAG_OP`, `ZON`, `DMGX`).
Sem automação: Orientação, Escuridão (zona de visão), Piscar, Passo Distante, Aljava Veloz, Círculo de Poder, Muralha de Força/Pedra, Animar Objetos.
Subclasses: ainda não auditadas na mesa (próximo passo da frente).
