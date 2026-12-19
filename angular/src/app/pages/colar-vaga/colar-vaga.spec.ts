import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { GapRadar } from '../../shared/gap-radar';
import { ColarVagaPagina } from './colar-vaga';

type Tela = { url: { set(v: string): void }; texto: { set(v: string): void }; importar(): Promise<void> };

describe('ColarVagaPagina', () => {
  const importar = vi.fn();

  beforeEach(() => {
    importar.mockReset();
    TestBed.configureTestingModule({
      imports: [ColarVagaPagina],
      providers: [provideRouter([]), { provide: GapRadar, useValue: { importar } }],
    });
  });

  it('manda o texto sem espaços sobrando e abre a vaga criada', async () => {
    importar.mockResolvedValue({ id: 'abc' });
    const nav = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const c = TestBed.createComponent(ColarVagaPagina).componentInstance as unknown as Tela;
    c.texto.set('  Dev Java  ');
    await c.importar();
    expect(importar).toHaveBeenCalledWith('', 'Dev Java');
    expect(nav).toHaveBeenCalledWith(['/vagas', 'abc']);
  });

  it('sem link nem texto não chama a API', async () => {
    const c = TestBed.createComponent(ColarVagaPagina).componentInstance as unknown as Tela;
    await c.importar();
    expect(importar).not.toHaveBeenCalled();
  });
});
