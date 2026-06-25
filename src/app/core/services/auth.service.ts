import { Injectable, computed, inject, signal } from '@angular/core';
import type { User } from '@supabase/supabase-js';
import { SupabaseClientService } from './supabase-client.service';
import { Papel, Perfil } from '../models/perfil.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SupabaseClientService).client;

  readonly currentUser = signal<User | null>(null);
  readonly currentProfile = signal<Perfil | null>(null);
  readonly authReady = signal(false);
  readonly error = signal<string | null>(null);

  readonly isAuthenticated = computed(() => this.currentUser() !== null);

  private readonly readyPromise: Promise<void>;
  private resolveReady!: () => void;

  constructor() {
    this.readyPromise = new Promise((resolve) => (this.resolveReady = resolve));

    this.supabase.auth.onAuthStateChange((_event, session) => {
      this.currentUser.set(session?.user ?? null);
      if (session?.user) {
        void this.loadCurrentProfile(session.user.id);
      } else {
        this.currentProfile.set(null);
        this.markReady();
      }
    });
  }

  async signUp(email: string, senha: string, nomeCompleto: string, papel: Papel) {
    this.error.set(null);
    const { error } = await this.supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: { nome_completo: nomeCompleto, papel },
      },
    });
    if (error) {
      this.error.set(this.traduzirErro(error.message));
      return false;
    }
    return true;
  }

  async signIn(email: string, senha: string) {
    this.error.set(null);
    const { error } = await this.supabase.auth.signInWithPassword({
      email,
      password: senha,
    });
    if (error) {
      this.error.set(this.traduzirErro(error.message));
      return false;
    }
    return true;
  }

  async signOut() {
    await this.supabase.auth.signOut();
  }

  waitUntilReady(): Promise<void> {
    return this.readyPromise;
  }

  async refreshCurrentProfile() {
    const userId = this.currentUser()?.id;
    if (userId) {
      await this.loadCurrentProfile(userId);
    }
  }

  private async loadCurrentProfile(userId: string) {
    const { data, error } = await this.supabase
      .from('perfis')
      .select('*')
      .eq('id', userId)
      .single();
    if (!error) {
      this.currentProfile.set(data as Perfil);
    }
    this.markReady();
  }

  private markReady() {
    if (!this.authReady()) {
      this.authReady.set(true);
      this.resolveReady();
    }
  }

  private traduzirErro(mensagem: string): string {
    if (mensagem.includes('already registered')) {
      return 'Este email já está cadastrado.';
    }
    if (mensagem.includes('Invalid login credentials')) {
      return 'Email ou senha incorretos.';
    }
    return 'Ocorreu um erro. Tente novamente.';
  }
}
