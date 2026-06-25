create function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_papel text := new.raw_user_meta_data ->> 'papel';
  v_nome_completo text := new.raw_user_meta_data ->> 'nome_completo';
begin
  insert into perfis (id, papel, nome_completo)
  values (new.id, v_papel, v_nome_completo);

  if v_papel = 'treinador' then
    insert into detalhes_treinador (perfil_id)
    values (new.id);
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function handle_new_user();
