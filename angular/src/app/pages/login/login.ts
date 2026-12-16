import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GapRadar, statusDoErro, mensagemDeErro } from '../../shared/gap-radar';

/** Senha única do GapRadar; a API devolve o cookie de sessão (90 dias) e limita 5 erros a cada 10 minutos. */
@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <main class="login">
      <form class="login-card" (ngSubmit)="entrar()">
        <img src="logo-gapradar.svg" alt="" class="login-logo" />
        <h1>GapRadar</h1>
        <label for="senha">Senha</label>
        <input
          id="senha"
          name="senha"
          type="password"
          autocomplete="current-password"
          autofocus
          [ngModel]="senha()"
          (ngModelChange)="senha.set($event)"
        />
        @if (erro()) {
          <p class="perfil-erro" role="alert">{{ erro() }}</p>
        }
        <button class="btn primario" type="submit" [disabled]="enviando() || senha() === ''">
          {{ enviando() ? 'Entrando…' : 'Entrar' }}
        </button>
      </form>
    </main>
  `,
})
export class LoginPagina {
  private readonly gap = inject(GapRadar);
  private readonly router = inject(Router);

  /** Para onde voltar depois de entrar (vem do interceptor da sessão). */
  readonly voltar = input<string>();

  protected readonly senha = signal('');
  protected readonly erro = signal<string | null>(null);
  protected readonly enviando = signal(false);

  async entrar() {
    this.enviando.set(true);
    this.erro.set(null);
    try {
      await this.gap.entrar(this.senha());
      await this.router.navigateByUrl(this.voltar() || '/');
    } catch (e) {
      const s = statusDoErro(e);
      this.erro.set(s === 429 ? 'Muitas tentativas. Aguarde 10 min.' : s === 401 ? 'Senha incorreta.' : mensagemDeErro(e));
      this.senha.set('');
    } finally {
      this.enviando.set(false);
    }
  }
}
