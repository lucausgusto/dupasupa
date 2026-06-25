import { Injectable, inject, signal } from '@angular/core';
import { SupabaseClientService } from '../../core/services/supabase-client.service';
import { AuthService } from '../../core/services/auth.service';
import { MensagemEnviada, MensagemRecebida } from '../../core/models/mensagem.model';

@Injectable({ providedIn: 'root' })
export class MensagensService {
  private readonly supabase = inject(SupabaseClientService).client;
  private readonly authService = inject(AuthService);

  readonly enviadas = signal<MensagemEnviada[]>([]);
  readonly recebidas = signal<MensagemRecebida[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async enviar(treinadorId: string, corpo: string) {
    const remetenteId = this.authService.currentUser()?.id;
    if (!remetenteId) {
      return false;
    }

    this.error.set(null);
    const { error } = await this.supabase.from('mensagens_contato').insert({
      remetente_id: remetenteId,
      treinador_id: treinadorId,
      corpo,
    });

    if (error) {
      this.error.set('Não foi possível enviar a mensagem.');
      return false;
    }
    return true;
  }

  async loadEnviadas() {
    this.loading.set(true);
    this.error.set(null);

    const { data, error } = await this.supabase
      .from('mensagens_contato')
      .select('*, treinador:perfis!mensagens_contato_treinador_id_fkey(nome_completo)')
      .order('criado_em', { ascending: false });

    this.loading.set(false);
    if (error) {
      this.error.set('Não foi possível carregar as mensagens enviadas.');
      return;
    }
    this.enviadas.set(data as MensagemEnviada[]);
  }

  async loadRecebidas() {
    this.loading.set(true);
    this.error.set(null);

    const { data, error } = await this.supabase
      .from('mensagens_contato')
      .select('*, remetente:perfis!mensagens_contato_remetente_id_fkey(nome_completo)')
      .order('criado_em', { ascending: false });

    this.loading.set(false);
    if (error) {
      this.error.set('Não foi possível carregar as mensagens recebidas.');
      return;
    }
    this.recebidas.set(data as MensagemRecebida[]);
  }

  async marcarComoLida(mensagemId: string) {
    const { error } = await this.supabase
      .from('mensagens_contato')
      .update({ lida: true })
      .eq('id', mensagemId);

    if (!error) {
      this.recebidas.update((mensagens) =>
        mensagens.map((mensagem) => (mensagem.id === mensagemId ? { ...mensagem, lida: true } : mensagem)),
      );
    }
  }
}
