alter table detalhes_treinador enable row level security;

create policy "detalhes_treinador_select_publico"
  on detalhes_treinador for select
  to authenticated
  using (true);

create policy "detalhes_treinador_insert_proprio"
  on detalhes_treinador for insert
  to authenticated
  with check (perfil_id = auth.uid());

create policy "detalhes_treinador_update_proprio"
  on detalhes_treinador for update
  to authenticated
  using (perfil_id = auth.uid())
  with check (perfil_id = auth.uid());
