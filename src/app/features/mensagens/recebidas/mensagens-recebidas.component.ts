import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MensagensService } from '../mensagens.service';

@Component({
  selector: 'app-mensagens-recebidas',
  imports: [DatePipe],
  template: `
    <h1>Mensagens recebidas</h1>

    @if (mensagensService.loading()) {
      <p class="status-text">Carregando...</p>
    }
    @if (mensagensService.error()) {
      <p class="error-text" role="alert">{{ mensagensService.error() }}</p>
    }

    <ul class="lista-mensagens">
      @for (mensagem of mensagensService.recebidas(); track mensagem.id) {
        <li class="card mensagem-item" [class.mensagem-item--nao-lida]="!mensagem.lida">
          @if (!mensagem.lida) {
            <span class="chip chip--destaque">Nova</span>
          }
          <p class="mensagem-item__destinatario">De: {{ mensagem.remetente?.nome_completo }}</p>
          <p class="mensagem-item__corpo">{{ mensagem.corpo }}</p>
          <p class="mensagem-item__data">{{ mensagem.criado_em | date: 'short' }}</p>
          @if (!mensagem.lida) {
            <button type="button" class="btn btn-ghost btn-sm" (click)="marcarComoLida(mensagem.id)">
              Marcar como lida
            </button>
          }
        </li>
      } @empty {
        <li class="empty-state">Você ainda não recebeu nenhuma mensagem.</li>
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
      gap: var(--space-2);
      align-items: flex-start;
    }

    .mensagem-item--nao-lida {
      border-color: var(--color-accent);
    }

    .chip--destaque {
      background: var(--color-accent-strong);
      color: #fff;
      border-color: var(--color-accent-strong);
      font-weight: 600;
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
export class MensagensRecebidasComponent {
  readonly mensagensService = inject(MensagensService);

  constructor() {
    void this.mensagensService.loadRecebidas();
  }

  marcarComoLida(id: string) {
    void this.mensagensService.marcarComoLida(id);
  }
}
