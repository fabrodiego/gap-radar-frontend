import { Component, computed, effect, inject, signal } from '@angular/core';
import { GapRadar, mensagemDeErro } from '../../shared/gap-radar';
import { SEGMENTOS, type Segmento } from '../../shared/segmentos';
import type { Relatorio, Trilha } from '../../shared/tipos';

const NIVEL = { usa: 'você usa', basico: 'você sabe o básico', estudo: 'você está estudando' };
/** Mesma chave do app React, para a trilha escolhida lá continuar valendo aqui. */
const CHAVE_TRILHA = 'radar.trilha';

@Component({
  selector: 'app-relatorio',
  templateUrl: './relatorio.html',
  styleUrl: './relatorio.css',
})
export class RelatorioPagina {
  private readonly gap = inject(GapRadar);
  private readonly trilha: Trilha = localStorage.getItem(CHAVE_TRILHA) === 'devops' ? 'devops' : 'dev';

  protected readonly segmentos = SEGMENTOS;
  protected readonly rotuloNivel = NIVEL;
  protected readonly segmento = signal<Segmento | ''>('');
  protected readonly r = signal<Relatorio | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly ranking = computed(() => this.r()?.ranking.slice(0, 15) ?? []);
  protected readonly max = computed(() => Math.max(1, ...this.ranking().map((c) => c.vagas)));
  protected readonly maxSemana = computed(() => Math.max(1, ...(this.r()?.evolucao.map((s) => s.total) ?? [])));

  constructor() {
    effect((aoTrocar) => {
      const segmento = this.segmento() || undefined;
      let atual = true;
      aoTrocar(() => (atual = false));
      this.r.set(null);
      this.erro.set(null);
      this.gap
        .relatorio(this.trilha, segmento)
        .then((r) => atual && this.r.set(r))
        .catch((e) => atual && this.erro.set(mensagemDeErro(e)));
    });
  }

  protected data(iso: string, opcoes: Intl.DateTimeFormatOptions) {
    return new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', opcoes);
  }
}
