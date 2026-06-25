import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MensagensService } from '../mensagens.service';

@Component({
  selector: 'app-mensagens-enviadas',
  imports: [DatePipe],
  template: `
    <h1>Mensagens enviadas</h1>

    @if (mensagensService.loading()) {
      <p class="status-text">Carregando...</p>
    }
    @if (mensagensService.error()) {
      <p class="error-text" role="alert">{{ mensagensService.error() }}</p>
    }

    <ul class="lista-mensagens">
      @for (mensagem of mensagensService.enviadas(); track mensagem.id) {
        <li class="card mensagem-item">
          <p class="mensagem-item__destinatario">Para: {{ mensagem.treinador?.nome_completo }}</p>
          <p class="mensagem-item__corpo">{{ mensagem.corpo }}</p>
          <p class="mensagem-item__data">{{ mensagem.criado_em | date: 'short' }}</p>
        </li>
      } @empty {
        <li class="empty-state">Você ainda não enviou nenhuma mensagem.</li>
      }
    </ul>
  `,
  styles: `
    .lista-mensagens {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .mensagem-item {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .mensagem-item__destinatario {
      font-weight: 600;
      margin: 0;
    }

    .mensagem-item__corpo {
      margin: 0;
    }

    .mensagem-item__data {
      margin: 0;
      font-size: 0.8rem;
      color: var(--color-text-muted);
    }
  `,
})
export class MensagensEnviadasComponent {
  readonly mensagensService = inject(MensagensService);

  constructor() {
    void this.mensagensService.loadEnviadas();
  }
}
