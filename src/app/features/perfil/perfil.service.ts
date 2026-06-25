import { Injectable, inject, signal } from '@angular/core';
import { SupabaseClientService } from '../../core/services/supabase-client.service';
import { AuthService } from '../../core/services/auth.service';
import { DetalhesTreinador, Perfil } from '../../core/models/perfil.model';

@Injectable({ providedIn: 'root' })
export class PerfilService {
  private readonly supabase = inject(SupabaseClientService).client;
  private readonly authService = inject(AuthService);

  readonly detalhes = signal<DetalhesTreinador | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly erroAvatar = signal<string | null>(null);

  async carregarDetalhesTreinador(perfilId: string) {
    this.loading.set(true);
    this.error.set(null);

    const { data, error } = await this.supabase
      .from('detalhes_treinador')
      .select('*')
      .eq('perfil_id', perfilId)
      .single();

    this.loading.set(false);
    if (error) {
      this.error.set('Não foi possível carregar os detalhes do treinador.');
      return;
    }
    this.detalhes.set(data as DetalhesTreinador);
  }

  async atualizarPerfil(mudancas: Partial<Pick<Perfil, 'nome_completo' | 'biografia'>>) {
    const perfilId = this.authService.currentUser()?.id;
    if (!perfilId) {
      return false;
    }

    this.error.set(null);
    const { error } = await this.supabase
      .from('perfis')
      .update({ ...mudancas, atualizado_em: new Date().toISOString() })
      .eq('id', perfilId);

    if (error) {
      this.error.set('Não foi possível salvar o perfil.');
      return false;
    }

    await this.authService.refreshCurrentProfile();
    return true;
  }

  async atualizarDetalhesTreinador(mudancas: Partial<Omit<DetalhesTreinador, 'perfil_id'>>) {
    const perfilId = this.authService.currentUser()?.id;
    if (!perfilId) {
      return false;
    }

    this.error.set(null);
    const { error } = await this.supabase
      .from('detalhes_treinador')
      .update(mudancas)
      .eq('perfil_id', perfilId);

    if (error) {
      this.error.set('Não foi possível salvar os detalhes de treinador.');
      return false;
    }

    await this.carregarDetalhesTreinador(perfilId);
    return true;
  }

  async uploadAvatar(file: File) {
    const perfilId = this.authService.currentUser()?.id;
    if (!perfilId) {
      return false;
    }

    this.erroAvatar.set(null);
    const extensao = file.name.split('.').pop() ?? 'jpg';
    const caminho = `${perfilId}/avatar.${extensao}`;

    const { error: erroUpload } = await this.supabase.storage
      .from('avatars')
      .upload(caminho, file, { upsert: true });

    if (erroUpload) {
      this.erroAvatar.set('Não foi possível enviar a foto.');
      return false;
    }

    const { data } = this.supabase.storage.from('avatars').getPublicUrl(caminho);
    const { error: erroUpdate } = await this.supabase
      .from('perfis')
      .update({ foto_url: data.publicUrl, atualizado_em: new Date().toISOString() })
      .eq('id', perfilId);

    if (erroUpdate) {
      this.erroAvatar.set('A foto foi enviada, mas não foi possível atualizar o perfil.');
      return false;
    }

    await this.authService.refreshCurrentProfile();
    return true;
  }
}
