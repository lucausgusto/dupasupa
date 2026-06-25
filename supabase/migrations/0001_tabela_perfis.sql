create table perfis (
  id uuid primary key references auth.users (id) on delete cascade,
  papel text not null check (papel in ('aluno', 'treinador')),
  nome_completo text not null,
  biografia text,
  foto_url text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
