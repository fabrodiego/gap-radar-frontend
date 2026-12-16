import { Component, inject } from '@angular/core';
import { GapRadar } from '../../shared/gap-radar';
import { PESSOAS } from '../../shared/tipos';
import { CardPerfil } from './card-perfil';

@Component({
  selector: 'app-perfis',
  imports: [CardPerfil],
  template: `
    <section class="perfis">
      <h1>Perfis</h1>
      <div class="perfis-grade">
        @for (p of pessoas; track p) {
          <app-card-perfil [pessoa]="p" />
        }
      </div>
      <button class="link sair" (click)="sair()">Sair</button>
    </section>
  `,
})
export class PerfisPagina {
  private readonly gap = inject(GapRadar);
  protected readonly pessoas = PESSOAS;

  sair() {
    this.gap.sair().finally(() => window.location.assign('/login'));
  }
}
