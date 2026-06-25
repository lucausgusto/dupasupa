import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Papel } from '../models/perfil.model';

export const roleGuard = (papel: Papel): CanActivateFn => {
  return async () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    await authService.waitUntilReady();

    if (authService.currentProfile()?.papel === papel) {
      return true;
    }
    return router.createUrlTree(['/treinadores']);
  };
};
