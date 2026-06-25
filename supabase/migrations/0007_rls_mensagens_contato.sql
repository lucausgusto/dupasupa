alter table mensagens_contato enable row level security;

create policy "mensagens_contato_insert_aluno_remetente"
  on mensagens_contato for insert
  to authenticated
  with check (
    remetente_id = auth.uid()
    and exists (
      select 1 from perfis p
      where p.id = auth.uid() and p.papel = 'aluno'
    )
  );

create policy "mensagens_contato_select_treinador_destinatario"
  on mensagens_contato for select
  to authenticated
  using (treinador_id = auth.uid());

create policy "mensagens_contato_select_remetente"
  on mensagens_contato for select
  to authenticated
  using (remetente_id = auth.uid());

create policy "mensagens_contato_update_treinador_destinatario"
  on mensagens_contato for update
  to authenticated
  using (treinador_id = auth.uid())
  with check (treinador_id = auth.uid());
