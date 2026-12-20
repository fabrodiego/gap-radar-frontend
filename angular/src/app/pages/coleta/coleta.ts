import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { EstadoColeta, GapRadar, mensagemDeErro, statusDoErro } from '../../shared/gap-radar';
import { haQuanto, quando, quantidade } from './formato';

const INTERVALO_MS = 3_000;
const RESULTADO_MS = 8_000;

/** Última e próxima coleta, a busca manual com andamento e os erros do coletor. */
@Component({
  selector: 'app-coleta',
  templateUrl: './coleta.html',
  styleUrl: './coleta.css',
})
export class ColetaPagina {
  private readonly gap = inject(GapRadar);

  protected readonly coleta = signal<EstadoColeta | null>(null);
  protected readonly carregando = signal(true);
  protected readonly buscando = signal(false);
  protected readonly resultado = signal<string | null>(null);
  /** O que "Tentar de novo" repete: ler o status ou disparar a coleta. */
  protected readonly erro = signal<{ mensagem: string; repetir: 'carregar' | 'buscar' } | null>(
    null,
  );

  protected readonly ultima = computed(() => {
    const c = this.coleta();
    const instante = c?.fim ?? c?.inicio;
    if (!c || !instante) return null;
    const agora = Date.now();
    return `${quando(instante, agora)} (${haQuanto(instante, agora)}) · ${contagem(c, ' · ')}`;
  });

  protected readonly proxima = computed(() => {
    const em = this.coleta()?.proximaEm;
    return em ? quando(em, Date.now()) : null;
  });

  protected readonly falhas = computed(() => {
    const erros = this.coleta()?.erros;
    if (!erros) return [];
    if (typeof erros === 'string') return erros.split('; ').filter(Boolean);
    return Object.entries(erros).map(([fonte, erro]) => `${fonte}: ${erro}`);
  });

  private consulta?: ReturnType<typeof setTimeout>;
  private sumico?: ReturnType<typeof setTimeout>;
  private saiu = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.saiu = true;
      clearTimeout(this.consulta);
      clearTimeout(this.sumico);
    });
    void this.carregar();
  }

  protected async carregar() {
    this.erro.set(null);
    this.carregando.set(true);
    try {
      const c = await this.gap.ultimaColeta();
      this.coleta.set(c);
      if (c?.rodando) this.acompanhar();
    } catch (e) {
      this.erro.set({ mensagem: mensagem(e), repetir: 'carregar' });
    } finally {
      this.carregando.set(false);
    }
  }

  protected async buscar() {
    this.erro.set(null);
    this.resultado.set(null);
    this.buscando.set(true);
    try {
      await this.gap.coletar();
    } catch (e) {
      // 409: já há uma coleta rodando; é só acompanhar
      if (statusDoErro(e) !== 409) {
        this.buscando.set(false);
        this.erro.set({ mensagem: mensagem(e), repetir: 'buscar' });
        return;
      }
    }
    this.acompanhar();
  }

  private acompanhar() {
    if (this.saiu) return;
    this.buscando.set(true);
    clearTimeout(this.consulta);
    this.consulta = setTimeout(() => void this.conferir(), INTERVALO_MS);
  }

  private async conferir() {
    let c: EstadoColeta | null;
    try {
      c = await this.gap.ultimaColeta();
    } catch {
      this.acompanhar(); // tenta de novo no próximo ciclo
      return;
    }
    if (this.saiu) return;
    if (!c || c.rodando) {
      this.acompanhar();
      return;
    }
    this.coleta.set(c);
    this.buscando.set(false);
    this.resultado.set(contagem(c));
    clearTimeout(this.sumico);
    this.sumico = setTimeout(() => this.resultado.set(null), RESULTADO_MS);
  }
}

const contagem = (c: EstadoColeta, separador = ', ') =>
  [quantidade(c.novas, 'nova', 'novas'), quantidade(c.encerradas, 'encerrada', 'encerradas')].join(
    separador,
  );

const mensagem = (e: unknown) =>
  statusDoErro(e) === 502
    ? 'O coletor de vagas está fora do ar. Tente de novo em alguns minutos.'
    : mensagemDeErro(e);
