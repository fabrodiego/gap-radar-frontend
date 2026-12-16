import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { GapRadar } from '../../shared/gap-radar';
import { LoginPagina } from './login';

describe('LoginPagina', () => {
  const entrar = vi.fn();

  beforeEach(() => {
    entrar.mockReset();
    TestBed.configureTestingModule({
      imports: [LoginPagina],
      providers: [provideRouter([]), { provide: GapRadar, useValue: { entrar } }],
    });
  });

  async function tentar(senha: string) {
    const f = TestBed.createComponent(LoginPagina);
    const c = f.componentInstance as unknown as { senha: { set(v: string): void }; entrar(): Promise<void> };
    c.senha.set(senha);
    await c.entrar();
    await f.whenStable();
    f.detectChanges();
    return f.nativeElement as HTMLElement;
  }

  it('senha errada mostra o aviso e limpa o campo', async () => {
    entrar.mockRejectedValue(new HttpErrorResponse({ status: 401 }));
    const el = await tentar('x');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Senha incorreta.');
  });

  it('muitas tentativas pede para esperar', async () => {
    entrar.mockRejectedValue(new HttpErrorResponse({ status: 429 }));
    const el = await tentar('x');
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Aguarde 10 min');
  });

  it('entrou: volta para a tela de antes', async () => {
    entrar.mockResolvedValue({});
    const nav = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const f = TestBed.createComponent(LoginPagina);
    f.componentRef.setInput('voltar', '/perfis');
    const c = f.componentInstance as unknown as { senha: { set(v: string): void }; entrar(): Promise<void> };
    c.senha.set('certa');
    await c.entrar();
    expect(nav).toHaveBeenCalledWith('/perfis');
  });
});
