create table detalhes_treinador (
  perfil_id uuid primary key references perfis (id) on delete cascade,
  especialidades text[] not null default '{}',
  preco_sessao numeric,
  localizacao text,
  modalidade text check (modalidade in ('online', 'presencial', 'ambos'))
);
