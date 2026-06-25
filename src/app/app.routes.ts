import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'treinadores', pathMatch: 'full' },
  {
    path: 'auth/cadastro',
    loadComponent: () =>
      import('./features/auth/cadastro/cadastro.component').then((m) => m.CadastroComponent),
  },
  {
    path: 'auth/login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'treinadores',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/treinadores/lista/treinadores-lista.component').then(
        (m) => m.TreinadoresListaComponent,
      ),
  },
  {
    path: 'treinadores/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/treinadores/detalhe/treinador-detalhe.component').then(
        (m) => m.TreinadorDetalheComponent,
      ),
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    loadComponent: () => import('./features/perfil/perfil.component').then((m) => m.PerfilComponent),
  },
  {
    path: 'mensagens/enviadas',
    canActivate: [authGuard, roleGuard('aluno')],
    loadComponent: () =>
      import('./features/mensagens/enviadas/mensagens-enviadas.component').then(
        (m) => m.MensagensEnviadasComponent,
      ),
  },
  {
    path: 'mensagens/recebidas',
    canActivate: [authGuard, roleGuard('treinador')],
    loadComponent: () =>
      import('./features/mensagens/recebidas/mensagens-recebidas.component').then(
        (m) => m.MensagensRecebidasComponent,
      ),
  },
];
