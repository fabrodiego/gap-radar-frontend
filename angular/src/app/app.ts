import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

/** Casca do app: topo com a logo, navegação (no celular vai para baixo, como no app atual) e a página da rota. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);

  protected readonly abas = [
    { rota: '/', rotulo: 'Vagas', exata: true },
    { rota: '/dashboard', rotulo: 'Dashboard', exata: false },
    { rota: '/relatorio', rotulo: 'Relatório', exata: false },
    { rota: '/perfis', rotulo: 'Perfis', exata: false },
  ];

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  /** O login ocupa a tela inteira, sem navegação. */
  protected readonly comNavegacao = computed(() => !this.url().startsWith('/login'));
}
