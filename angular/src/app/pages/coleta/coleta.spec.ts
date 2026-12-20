import { TestBed } from '@angular/core/testing';
import { GapRadar } from '../../shared/gap-radar';
import { ColetaPagina } from './coleta';

const AGORA = new Date('2026-12-20T10:00:00-03:00');
const PROXIMA = new Date('2026-12-20T16:00:00-03:00').getTime();

const parada = {
  id: 'e1',
  inicio: '2026-12-20T07:59:00-03:00',
  fim: '2026-12-20T08:00:00-03:00',
  novas: 12,
  encerradas: 3,
  erros: null,
  rodando: false,
  proximaEm: PROXIMA,
};
const rodando = { ...parada, fim: null, novas: 0, encerradas: 0, rodando: true };

describe('ColetaPagina', () => {
  const ultimaColeta = vi.fn();
  const coletar = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(AGORA);
    ultimaColeta.mockReset().mockResolvedValue(parada);
    coletar.mockReset().mockResolvedValue({ execucaoId: 'e2' });
    TestBed.configureTestingModule({
      imports: [ColetaPagina],
      providers: [{ provide: GapRadar, useValue: { ultimaColeta, coletar } }],
    });
  });

  afterEach(() => vi.useRealTimers());

  async function abrir() {
    const fixture = TestBed.createComponent(ColetaPagina);
    const el = fixture.nativeElement as HTMLElement;
    const passar = async (ms = 0) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    const botao = (rotulo: string) =>
      [...el.querySelectorAll('button')].find((b) => b.textContent?.trim() === rotulo);
    fixture.detectChanges();
    await passar();
    return { fixture, el, passar, botao, texto: () => el.textContent!.replace(/\s+/g, ' ') };
  }

  it('mostra a última coleta, há quanto tempo foi e a próxima', async () => {
    const t = await abrir();
    expect(t.texto()).toContain('Última coleta: hoje às 08:00 (há 2 h) · 12 novas · 3 encerradas');
    expect(t.texto()).toContain('Próxima coleta automática: hoje às 16:00');
  });

  it('diz "amanhã" quando a próxima coleta é no dia seguinte', async () => {
    ultimaColeta.mockResolvedValue({
      ...parada,
      proximaEm: new Date('2026-12-21T00:00:00-03:00').getTime(),
    });
    const t = await abrir();
    expect(t.texto()).toContain('Próxima coleta automática: amanhã às 00:00');
  });

  it('avisa quando ainda não houve coleta', async () => {
    ultimaColeta.mockResolvedValue({ rodando: false, proximaEm: PROXIMA });
    const t = await abrir();
    expect(t.texto()).toContain('Nenhuma coleta feita ainda.');
    expect(t.texto()).toContain('hoje às 16:00');
  });

  it('lista as fontes que falharam na última coleta', async () => {
    ultimaColeta.mockResolvedValue({ ...parada, erros: 'gupy: timeout; lever: HTTP 500' });
    const t = await abrir();
    const itens = [...t.el.querySelectorAll('.falhas li')].map((li) => li.textContent?.trim());
    expect(itens).toEqual(['gupy: timeout', 'lever: HTTP 500']);
  });

  it('acompanha a busca manual de 3 em 3 s e mostra o resultado, que some depois', async () => {
    const t = await abrir();
    ultimaColeta.mockResolvedValue(rodando);
    t.botao('Buscar vagas agora')!.click();
    await t.passar();

    expect(t.botao('Buscando vagas…')!.disabled).toBe(true);
    expect(t.el.querySelector('[role="progressbar"]')).not.toBeNull();

    await t.passar(3_000);
    ultimaColeta.mockResolvedValue({ ...parada, novas: 1, encerradas: 2 });
    await t.passar(3_000);

    expect(t.texto()).toContain('1 nova, 2 encerradas');
    expect(t.botao('Buscar vagas agora')!.disabled).toBe(false);

    await t.passar(8_000);
    expect(t.el.querySelector('.resultado')).toBeNull();
  });

  it('entra no progresso quando a tela abre com uma coleta rodando', async () => {
    ultimaColeta.mockResolvedValue(rodando);
    const t = await abrir();
    expect(t.botao('Buscando vagas…')!.disabled).toBe(true);
    ultimaColeta.mockResolvedValue(parada);
    await t.passar(3_000);
    expect(t.botao('Buscar vagas agora')).toBeDefined();
  });

  it('409 entra no mesmo estado de progresso', async () => {
    const t = await abrir();
    coletar.mockRejectedValue({ status: 409 });
    ultimaColeta.mockResolvedValue(rodando);
    t.botao('Buscar vagas agora')!.click();
    await t.passar();
    expect(t.botao('Buscando vagas…')).toBeDefined();
    expect(t.el.querySelector('[role="alert"]')).toBeNull();
  });

  it('502 mostra mensagem amigável e "Tentar de novo" repete a busca', async () => {
    const t = await abrir();
    coletar.mockRejectedValueOnce({ status: 502 });
    t.botao('Buscar vagas agora')!.click();
    await t.passar();
    expect(t.el.querySelector('[role="alert"]')!.textContent).toContain(
      'O coletor de vagas está fora do ar.',
    );

    t.botao('Tentar de novo')!.click();
    await t.passar();
    expect(coletar).toHaveBeenCalledTimes(2);
    expect(t.el.querySelector('[role="alert"]')).toBeNull();
  });

  it('se o status falhar ao abrir, "Tentar de novo" só recarrega, sem disparar coleta', async () => {
    ultimaColeta.mockRejectedValueOnce({ status: 502 });
    const t = await abrir();
    t.botao('Tentar de novo')!.click();
    await t.passar();
    expect(coletar).not.toHaveBeenCalled();
    expect(t.texto()).toContain('hoje às 16:00');
  });

  it('para de consultar quando sai da tela', async () => {
    ultimaColeta.mockResolvedValue(rodando);
    const t = await abrir();
    t.fixture.destroy();
    ultimaColeta.mockClear();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(ultimaColeta).not.toHaveBeenCalled();
  });
});
