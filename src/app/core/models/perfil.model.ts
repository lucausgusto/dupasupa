export type Papel = 'aluno' | 'treinador';

export interface Perfil {
  id: string;
  papel: Papel;
  nome_completo: string;
  biografia: string | null;
  foto_url: string | null;
  criado_em: string;
  atualizado_em: string;
}

export type Modalidade = 'online' | 'presencial' | 'ambos';

export interface DetalhesTreinador {
  perfil_id: string;
  especialidades: string[];
  preco_sessao: number | null;
  localizacao: string | null;
  modalidade: Modalidade | null;
}

export interface TreinadorComDetalhes extends Perfil {
  detalhes_treinador: DetalhesTreinador | null;
}
