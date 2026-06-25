create table mensagens_contato (
  id uuid primary key default gen_random_uuid(),
  remetente_id uuid not null references perfis (id) on delete cascade,
  treinador_id uuid not null references perfis (id) on delete cascade,
  corpo text not null check (char_length(corpo) <= 1000 and char_length(corpo) > 0),
  lida boolean not null default false,
  criado_em timestamptz not null default now()
);

create index mensagens_contato_treinador_id_idx on mensagens_contato (treinador_id);
create index mensagens_contato_remetente_id_idx on mensagens_contato (remetente_id);
