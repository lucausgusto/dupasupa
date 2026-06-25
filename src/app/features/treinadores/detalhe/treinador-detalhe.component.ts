import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgOptimizedImage } from '@angular/common';
import { TreinadoresService } from '../treinadores.service';
import { MensagensService } from '../../mensagens/mensagens.service';
import { AuthService } from '../../../core/services/auth.service';
import { TreinadorComDetalhes } from '../../../core/models/perfil.model';

@Component({
  selector: 'app-treinador-detalhe',
  imports: [ReactiveFormsModule, NgOptimizedImage],
  templateUrl: './treinador-detalhe.component.html',
  styleUrl: './treinador-detalhe.component.scss',
})
export class TreinadorDetalheComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly treinadoresService = inject(TreinadoresService);
  private readonly mensagensService = inject(MensagensService);
  readonly authService = inject(AuthService);

  readonly treinador = signal<TreinadorComDetalhes | null>(null);
  readonly carregando = signal(true);
  readonly enviando = signal(false);
  readonly sucesso = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = new FormGroup({
    corpo: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(1000)],
    }),
  });

  get podeEnviarMensagem() {
    return this.authService.currentProfile()?.papel === 'aluno';
  }

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      void this.carregar(id);
    }
  }

  private async carregar(id: string) {
    this.carregando.set(true);
    this.treinador.set(await this.treinadoresService.getById(id));
    this.carregando.set(false);
  }

  async onSubmit() {
    const treinadorId = this.treinador()?.id;
    if (!treinadorId || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    this.sucesso.set(false);
    this.erro.set(null);

    const ok = await this.mensagensService.enviar(treinadorId, this.form.getRawValue().corpo);

    this.enviando.set(false);
    if (ok) {
      this.sucesso.set(true);
      this.form.reset();
    } else {
      this.erro.set(this.mensagensService.error());
    }
  }
}
