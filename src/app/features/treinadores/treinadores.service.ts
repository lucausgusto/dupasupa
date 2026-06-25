import { Injectable, inject, signal } from '@angular/core';
import { SupabaseClientService } from '../../core/services/supabase-client.service';
import { TreinadorComDetalhes } from '../../core/models/perfil.model';

@Injectable({ providedIn: 'root' })
export class TreinadoresService {
  private readonly supabase = inject(SupabaseClientService).client;

  readonly treinadores = signal<TreinadorComDetalhes[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async loadAll() {
    this.loading.set(true);
    this.error.set(null);

    const { data, error } = await this.supabase
      .from('perfis')
      .select('*, detalhes_treinador(*)')
      .eq('papel', 'treinador');

    this.loading.set(false);
    if (error) {
      this.error.set('Não foi possível carregar os treinadores.');
      return;
    }
    this.treinadores.set(data as TreinadorComDetalhes[]);
  }

  async getById(id: string) {
    this.error.set(null);
    const { data, error } = await this.supabase
      .from('perfis')
      .select('*, detalhes_treinador(*)')
      .eq('id', id)
      .eq('papel', 'treinador')
      .single();

    if (error) {
      this.error.set('Treinador não encontrado.');
      return null;
    }
    return data as TreinadorComDetalhes;
  }
}
