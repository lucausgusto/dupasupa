import { Component, effect, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgOptimizedImage } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { PerfilService } from './perfil.service';
import { Modalidade } from '../../core/models/perfil.model';

@Component({
  selector: 'app-perfil',
  imports: [ReactiveFormsModule, NgOptimizedImage],
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss',
})
export class PerfilComponent {
  readonly authService = inject(AuthService);
  readonly perfilService = inject(PerfilService);

  readonly salvando = signal(false);
  readonly sucesso = signal(false);
  readonly enviandoAvatar = signal(false);

  private formInicializado = false;

  readonly form = new FormGroup({
    nomeCompleto: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    biografia: new FormControl('', { nonNullable: true }),
    especialidades: new FormControl('', { nonNullable: true }),
    precoSessao: new FormControl<number | null>(null),
    localizacao: new FormControl('', { nonNullable: true }),
    modalidade: new FormControl<Modalidade | null>(null, { validators: [Validators.required] }),
  });

  constructor() {
    effect(() => {
      const perfil = this.authService.currentProfile();
      if (!perfil) {
        return;
      }

      if (perfil.papel === 'treinador' && this.perfilService.detalhes() === null) {
        void this.perfilService.carregarDetalhesTreinador(perfil.id);
      }

      if (!this.formInicializado) {
        this.formInicializado = true;
        this.form.patchValue({
          nomeCompleto: perfil.nome_completo,
          biografia: perfil.biografia ?? '',
        });
      }
    });

    effect(() => {
      const detalhes = this.perfilService.detalhes();
      if (detalhes) {
        this.form.patchValue({
          especialidades: detalhes.especialidades.join(', '),
          precoSessao: detalhes.preco_sessao,
          localizacao: detalhes.localizacao ?? '',
          modalidade: detalhes.modalidade,
        });
      }
    });
  }

  get ehTreinador() {
    return this.authService.currentProfile()?.papel === 'treinador';
  }

  async onSubmit() {
    if (this.form.controls.nomeCompleto.invalid || (this.ehTreinador && this.form.controls.modalidade.invalid)) {
      this.form.markAllAsTouched();
      return;
    }

    this.salvando.set(true);
    this.sucesso.set(false);

    const { nomeCompleto, biografia } = this.form.getRawValue();
    let ok = await this.perfilService.atualizarPerfil({
      nome_completo: nomeCompleto,
      biografia: biografia || null,
    });

    if (ok && this.ehTreinador) {
      const { especialidades, precoSessao, localizacao, modalidade } = this.form.getRawValue();
      ok = await this.perfilService.atualizarDetalhesTreinador({
        especialidades: especialidades
          .split(',')
          .map((item) => item.trim())
          .filter((item) => item.length > 0),
        preco_sessao: precoSessao,
        localizacao: localizacao || null,
        modalidade,
      });
    }

    this.salvando.set(false);
    this.sucesso.set(ok);
  }

  async onAvatarSelecionado(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    this.enviandoAvatar.set(true);
    await this.perfilService.uploadAvatar(file);
    this.enviandoAvatar.set(false);
  }
}
