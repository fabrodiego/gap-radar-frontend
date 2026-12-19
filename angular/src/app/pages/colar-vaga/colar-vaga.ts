import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { GapRadar, mensagemDeErro } from '../../shared/gap-radar';

/** Cola o texto de uma vaga do LinkedIn ou do Indeed; o collector lê, classifica e grava. */
@Component({
  selector: 'app-colar-vaga',
  imports: [FormsModule, RouterLink],
  template: `
    <section class="cartao colar">
      <form (ngSubmit)="importar()">
        <h1>Colar uma vaga</h1>
        <p class="nota">
          Do LinkedIn ou do Indeed: abra a vaga, selecione o texto todo (Ctrl+A), copie e cole abaixo junto com o link.
          A primeira linha do texto vira o título.
        </p>
        <label>
          Link da vaga
          <input type="url" name="url" [ngModel]="url()" (ngModelChange)="url.set($event)" placeholder="https://www.linkedin.com/jobs/view/…" />
        </label>
        <label>
          Texto da vaga
          <textarea rows="10" name="texto" [ngModel]="texto()" (ngModelChange)="texto.set($event)"></textarea>
        </label>
        @if (erro()) {
          <p class="erro" role="alert">{{ erro() }}</p>
        }
        <div class="colar-acoes">
          <a class="btn secundario" routerLink="/">Cancelar</a>
          <button type="submit" class="btn primario" [disabled]="!podeEnviar()">
            {{ enviando() ? 'Adicionando…' : 'Adicionar vaga' }}
          </button>
        </div>
      </form>
    </section>
  `,
  styleUrl: './colar-vaga.css',
})
export class ColarVagaPagina {
  private readonly gap = inject(GapRadar);
  private readonly router = inject(Router);

  protected readonly url = signal('');
  protected readonly texto = signal('');
  protected readonly enviando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly podeEnviar = computed(() => !this.enviando() && !!(this.url().trim() || this.texto().trim()));

  protected async importar() {
    if (!this.podeEnviar()) return;
    this.enviando.set(true);
    this.erro.set(null);
    try {
      const v = await this.gap.importar(this.url().trim(), this.texto().trim());
      await this.router.navigate(['/vagas', v.id]);
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.enviando.set(false);
    }
  }
}
