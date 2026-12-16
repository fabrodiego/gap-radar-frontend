import { Component, input } from '@angular/core';

/** Página ainda sem conteúdo: mostra o título e o que vai entrar, até a paridade com o React. */
@Component({
  selector: 'app-esqueleto',
  template: `
    <section class="cartao esqueleto">
      <h1>{{ titulo() }}</h1>
      <p class="nota">{{ descricao() }}</p>
      <p class="nota">Tela em construção no Angular. Enquanto isso, ela funciona no app atual.</p>
    </section>
  `,
  styles: `
    .esqueleto {
      max-width: 42rem;
      margin: 1.5rem auto;
    }
    h1 {
      margin-top: 0;
    }
  `,
})
export class Esqueleto {
  readonly titulo = input.required<string>();
  readonly descricao = input('');
}
