export interface MensagemContato {
  id: string;
  remetente_id: string;
  treinador_id: string;
  corpo: string;
  lida: boolean;
  criado_em: string;
}

export interface MensagemRecebida extends MensagemContato {
  remetente: { nome_completo: string } | null;
}

export interface MensagemEnviada extends MensagemContato {
  treinador: { nome_completo: string } | null;
}
