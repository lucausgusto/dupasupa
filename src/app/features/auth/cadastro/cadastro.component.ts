import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { Papel } from '../../../core/models/perfil.model';

@Component({
  selector: 'app-cadastro',
  imports: [ReactiveFormsModule],
  templateUrl: './cadastro.component.html',
})
export class CadastroComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly enviando = signal(false);
  readonly erro = signal<string | null>(null);

  readonly form = new FormGroup({
    nomeCompleto: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] }),
    papel: new FormControl<Papel | null>(null, { validators: [Validators.required] }),
  });

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { nomeCompleto, email, senha, papel } = this.form.getRawValue();
    this.enviando.set(true);
    this.erro.set(null);

    const sucesso = await this.authService.signUp(email, senha, nomeCompleto, papel as Papel);

    this.enviando.set(false);
    if (!sucesso) {
      this.erro.set(this.authService.error());
      return;
    }

    this.router.navigateByUrl(papel === 'treinador' ? '/perfil' : '/treinadores');
  }
}
