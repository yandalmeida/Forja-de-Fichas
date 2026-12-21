-- Mesa de Cyberpunk RED: o jogador também cria e altera os pedidos de ataque (cpa) e de defesa (cpd).
-- Sem isto o banco recusa o ataque e a defesa de quem não é o mestre. Pode rodar mais de uma vez.
create or replace function public.obj_de_jogador(p_id text, p_tipo text) returns boolean
language sql immutable set search_path to '' as $$
  select p_tipo in ('ie','fimt','dano','cnd','sv','svr','sqok','area','des','nota','cpa','cpd')
     and p_id !~ '^(ini|cfg|din|som|rel|clima)-'
$$;
