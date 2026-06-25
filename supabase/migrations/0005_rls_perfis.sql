alter table perfis enable row level security;

create policy "perfis_select_propria_linha"
  on perfis for select
  to authenticated
  using (id = auth.uid());

create policy "perfis_select_treinadores_publico"
  on perfis for select
  to authenticated
  using (papel = 'treinador');

create policy "perfis_select_aluno_que_contatou_treinador"
  on perfis for select
  to authenticated
  using (
    papel = 'aluno'
    and exists (
      select 1
      from mensagens_contato m
      where m.remetente_id = perfis.id
        and m.treinador_id = auth.uid()
    )
  );

create policy "perfis_insert_propria_linha"
  on perfis for insert
  to authenticated
  with check (id = auth.uid());

create policy "perfis_update_propria_linha"
  on perfis for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());
