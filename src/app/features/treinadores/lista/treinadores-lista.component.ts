import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { NgOptimizedImage } from '@angular/common';
import { TreinadoresService } from '../treinadores.service';
import { Modalidade } from '../../../core/models/perfil.model';

@Component({
  selector: 'app-treinadores-lista',
  imports: [RouterLink, FormsModule, NgOptimizedImage],
  template: `
    <h1>Treinadores</h1>

    <div class="card filtros">
      <div class="field">
        <label for="filtroEspecialidade">Especialidade</label>
        <input
          id="filtroEspecialidade"
          type="text"
          class="input"
          [ngModel]="filtroEspecialidade()"
          (ngModelChange)="filtroEspecialidade.set($event)"
          placeholder="Ex: Yoga"
        />
      </div>

      <div class="field">
        <label for="filtroModalidade">Modalidade</label>
        <select
          id="filtroModalidade"
          class="input"
          [ngModel]="filtroModalidade()"
          (ngModelChange)="filtroModalidade.set($event)"
        >
          <option value="">Todas</option>
          <option value="online">Online</option>
          <option value="presencial">Presencial</option>
          <option value="ambos">Ambos</option>
        </select>
      </div>
    </div>

    @if (treinadoresService.loading()) {
      <p class="status-text">Carregando...</p>
    }
    @if (treinadoresService.error()) {
      <p class="error-text" role="alert">{{ treinadoresService.error() }}</p>
    }

    <ul class="grade-treinadores">
      @for (treinador of treinadoresFiltrados(); track treinador.id) {
        <li class="card treinador-card">
          <a class="treinador-card__link" [routerLink]="['/treinadores', treinador.id]">
            @if (treinador.foto_url) {
              <img
                class="avatar"
                [ngSrc]="treinador.foto_url"
                [alt]="'Foto de perfil de ' + treinador.nome_completo"
                width="64"
                height="64"
              />
            } @else {
              <div class="avatar avatar--vazio" aria-hidden="true">{{ treinador.nome_completo.charAt(0) }}</div>
            }
            <span class="treinador-card__nome">{{ treinador.nome_completo }}</span>
          </a>
          @if (treinador.detalhes_treinador?.especialidades?.length) {
            <div class="treinador-card__chips">
              @for (especialidade of treinador.detalhes_treinador?.especialidades; track especialidade) {
                <span class="chip">{{ especialidade }}</span>
              }
            </div>
          }
          @if (treinador.detalhes_treinador?.preco_sessao) {
            <p class="treinador-card__preco">R$ {{ treinador.detalhes_treinador?.preco_sessao }} / sessão</p>
          }
        </li>
      } @empty {
        <li class="empty-state">Nenhum treinador encontrado com esses filtros.</li>
      }
    </ul>
  `,
  styles: `
    .filtros {
      display: flex;
      gap: var(--space-4);
      flex-wrap: wrap;
      margin-bottom: var(--space-5);
    }

    .filtros .field {
      margin-bottom: 0;
      min-width: 200px;
      flex: 1;
    }

    .grade-treinadores {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: var(--space-4);
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .treinador-card {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .treinador-card__link {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      text-decoration: none;
      color: var(--color-text);
      font-weight: 600;
    }

    .avatar--vazio {
      width: 64px;
      height: 64px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      font-weight: 600;
      color: var(--color-text-muted);
      text-transform: uppercase;
    }

    .treinador-card__chips {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
    }

    .treinador-card__preco {
      margin: 0;
      color: var(--color-text-muted);
      font-size: 0.875rem;
    }
  `,
})
export class TreinadoresListaComponent {
  readonly treinadoresService = inject(TreinadoresService);

  readonly filtroEspecialidade = signal('');
  readonly filtroModalidade = signal<Modalidade | ''>('');

  readonly treinadoresFiltrados = computed(() => {
    const especialidade = this.filtroEspecialidade().trim().toLowerCase();
    const modalidade = this.filtroModalidade();

    return this.treinadoresService.treinadores().filter((treinador) => {
      const detalhes = treinador.detalhes_treinador;
      const combinaEspecialidade =
        !especialidade ||
        (detalhes?.especialidades ?? []).some((item) => item.toLowerCase().includes(especialidade));
      const combinaModalidade = !modalidade || detalhes?.modalidade === modalidade;
      return combinaEspecialidade && combinaModalidade;
    });
  });

  constructor() {
    void this.treinadoresService.loadAll();
  }
}
