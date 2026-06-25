import { Component, ElementRef, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  readonly authService = inject(AuthService);
  private readonly elementRef = inject(ElementRef);

  constructor() {
    inject(Router)
      .events.pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.focarTituloPagina());
  }

  async sair() {
    await this.authService.signOut();
  }

  private focarTituloPagina() {
    setTimeout(() => {
      const root = this.elementRef.nativeElement as HTMLElement;
      const titulo = root.querySelector('h1');
      if (titulo) {
        if (!titulo.hasAttribute('tabindex')) {
          titulo.setAttribute('tabindex', '-1');
        }
        titulo.focus();
      }
    });
  }
}
