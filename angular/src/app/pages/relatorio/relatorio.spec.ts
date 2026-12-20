import { TestBed } from '@angular/core/testing';
import { GapRadar } from '../../shared/gap-radar';
import { RelatorioPagina } from './relatorio';

describe('RelatorioPagina', () => {
  it('mostra a semana, o que aprender e o ranking', async () => {
    const tech = { tecnologia: 'Kubernetes', vagas: 3, liberaria: 1, nivel: null };
    const relatorio = vi.fn().mockResolvedValue({
      semana: '2026-12-14',
      totalVagas: 5,
      porFaixa: { COMBINA: 2 },
      topFaltando: [tech],
      ranking: [tech],
      sugestoesProjeto: { Kubernetes: 'Suba um cluster local.' },
      evolucao: [{ semana: '2026-12-14', total: 5, combina: 2, parcial: 2, fora: 1 }],
    });
    TestBed.configureTestingModule({
      imports: [RelatorioPagina],
      providers: [{ provide: GapRadar, useValue: { relatorio } }],
    });
    const f = TestBed.createComponent(RelatorioPagina);
    await f.whenStable();
    f.detectChanges();
    const texto = (f.nativeElement as HTMLElement).textContent!;
    expect(relatorio).toHaveBeenCalledWith('dev', undefined);
    expect(texto).toContain('5 vagas júnior coletadas: 2 combinam, 0 quase lá, 0 fora do perfil.');
    expect(texto).toContain('Suba um cluster local.');
    expect(texto).toContain('não está no perfil');
  });
});
