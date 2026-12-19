import { TestBed } from '@angular/core/testing';
import { GapRadar } from '../../shared/gap-radar';
import { DashboardPagina, pontosFaisca } from './dashboard';

describe('DashboardPagina', () => {
  it('soma os indicadores e avisa quando não há histórico', async () => {
    const dashboard = vi.fn().mockResolvedValue({
      vagasPorSegmento: [
        { segmento: 'QA', total: 4 },
        { segmento: 'DEV', total: 6 },
      ],
      match: { DIEGO: 1, RAFAEL: 2, AMBOS: 3, NENHUM: 4 },
      topGaps: { DIEGO: [{ skill: 'Docker', vagas: 7 }], RAFAEL: [] },
      candidaturas: { DIEGO: { iniciadas: 1, concluidas: 1 }, RAFAEL: { iniciadas: 0, concluidas: 0 } },
      novasPorDia: [{ dia: '2026-12-18', total: 2 }],
    });
    const tendencia = vi.fn().mockResolvedValue({ disponivel: false, meses: [], vagasPorMes: [], skills: [] });
    TestBed.configureTestingModule({
      imports: [DashboardPagina],
      providers: [{ provide: GapRadar, useValue: { dashboard, tendencia } }],
    });
    const f = TestBed.createComponent(DashboardPagina);
    await f.whenStable();
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const kpis = [...el.querySelectorAll('.dash-kpis li')].map((li) => li.textContent);
    expect(dashboard).toHaveBeenCalledWith(30, undefined);
    expect(kpis).toEqual(['10Vagas no período', '4Match Diego', '5Match Rafael', '3Match dos dois', '2Candidaturas']);
    expect(el.textContent).toContain('Docker');
    expect(el.textContent).toContain('Nenhuma skill faltando.');
    expect(el.textContent).toContain('O histórico de requisitos ainda não está disponível.');
  });

  it('desenha a faísca dentro da caixa', () => {
    expect(pontosFaisca([0, 2], 2)).toBe('0.0,15.0 60.0,1.0');
  });
});
