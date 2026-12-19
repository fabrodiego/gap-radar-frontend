import { Component, computed, effect, inject, signal } from '@angular/core';
import { GapRadar, mensagemDeErro } from '../../shared/gap-radar';
import { SEGMENTOS, agruparSegmentos, rotuloSegmento, type Segmento } from '../../shared/segmentos';
import { PESSOAS, nomePessoa, type Dashboard, type Pessoa, type Tendencia } from '../../shared/tipos';

const PERIODOS = [7, 30, 90];
const MESES_TENDENCIA = 6;
const FAISCA_L = 60;
const FAISCA_A = 16;

interface Barra {
  rotulo: string;
  valor: number;
  largura: number;
}

function barras(itens: { rotulo: string; valor: number }[]): Barra[] {
  const max = Math.max(1, ...itens.map((i) => i.valor));
  return itens.map((i) => ({ ...i, largura: (i.valor / max) * 100 }));
}

/** Pontos da linha fina com a série mensal de uma skill. */
export function pontosFaisca(serie: readonly number[], max: number): string {
  const passo = serie.length > 1 ? FAISCA_L / (serie.length - 1) : FAISCA_L;
  return serie
    .map((v, i) => `${(i * passo).toFixed(1)},${(FAISCA_A - 1 - (v / Math.max(1, max)) * (FAISCA_A - 2)).toFixed(1)}`)
    .join(' ');
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class DashboardPagina {
  private readonly gap = inject(GapRadar);

  protected readonly periodos = PERIODOS;
  protected readonly segmentos = SEGMENTOS;
  protected readonly pessoas = PESSOAS;
  protected readonly nome = nomePessoa;
  protected readonly rotuloSegmento = rotuloSegmento;
  protected readonly pontos = pontosFaisca;

  protected readonly dias = signal(30);
  protected readonly segmento = signal<Segmento | ''>('');
  protected readonly d = signal<Dashboard | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly t = signal<Tendencia | null>(null);
  protected readonly tendenciaFalhou = signal(false);

  private readonly porSegmento = computed(() => agruparSegmentos(this.d()?.vagasPorSegmento ?? []));
  protected readonly barrasSegmento = computed(() =>
    barras(this.porSegmento().map((s) => ({ rotulo: rotuloSegmento(s.segmento), valor: s.total }))),
  );
  protected readonly gapsPessoa = computed(() => {
    const d = this.d();
    return PESSOAS.map((pessoa) => ({
      pessoa,
      itens: barras((d?.topGaps[pessoa] ?? []).slice(0, 10).map((g) => ({ rotulo: g.skill, valor: g.vagas }))),
    }));
  });
  protected readonly gapsSegmento = computed(() => {
    const gaps = this.d()?.gapsPorSegmento;
    const escolhido = this.segmento();
    return gaps ? SEGMENTOS.filter((x) => gaps[x.valor] && (escolhido === '' || escolhido === x.valor)) : [];
  });
  protected readonly indicadores = computed((): [string, number][] => {
    const d = this.d();
    if (!d) return [];
    const cand = (p: Pessoa) => d.candidaturas[p].iniciadas + d.candidaturas[p].concluidas;
    return [
      ['Vagas no período', this.porSegmento().reduce((a, b) => a + b.total, 0)],
      ['Match Diego', d.match.DIEGO + d.match.AMBOS],
      ['Match Rafael', d.match.RAFAEL + d.match.AMBOS],
      ['Match dos dois', d.match.AMBOS],
      ['Candidaturas', cand('DIEGO') + cand('RAFAEL')],
    ];
  });
  protected readonly diasGrafico = computed(() => {
    const dados = this.d()?.novasPorDia ?? [];
    const max = Math.max(1, ...dados.map((x) => x.total));
    const w = 100 / Math.max(1, dados.length);
    return {
      max,
      primeiro: dados.length ? this.diaCurto(dados[0].dia) : '',
      ultimo: dados.length ? this.diaCurto(dados[dados.length - 1].dia) : '',
      barras: dados.map((x, i) => ({
        dia: x.dia,
        titulo: `${this.diaCurto(x.dia)}: ${x.total}`,
        x: i * w + w * 0.1,
        y: 40 - (x.total / max) * 38,
        largura: w * 0.8,
        altura: (x.total / max) * 38,
      })),
    };
  });
  protected readonly maxTendencia = computed(() => Math.max(1, ...(this.t()?.skills.flatMap((x) => x.porMes) ?? [])));

  constructor() {
    effect((aoTrocar) => {
      const dias = this.dias();
      const segmento = this.segmento() || undefined;
      let atual = true;
      aoTrocar(() => (atual = false));
      this.d.set(null);
      this.erro.set(null);
      this.gap
        .dashboard(dias, segmento)
        .then((d) => atual && this.d.set(d))
        .catch((e) => atual && this.erro.set(mensagemDeErro(e)));
    });
    effect((aoTrocar) => {
      const segmento = this.segmento() || undefined;
      let atual = true;
      aoTrocar(() => (atual = false));
      this.t.set(null);
      this.tendenciaFalhou.set(false);
      this.gap
        .tendencia(MESES_TENDENCIA, segmento)
        .then((t) => atual && this.t.set(t))
        .catch(() => atual && this.tendenciaFalhou.set(true));
    });
  }

  protected mesCurto(m: string) {
    return new Date(m + '-15T12:00:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
  }

  protected listaGaps(segmento: string, pessoa: Pessoa) {
    const lista = this.d()?.gapsPorSegmento?.[segmento]?.[pessoa] ?? [];
    return lista.length === 0 ? 'nada faltando' : lista.map((g) => `${g.skill} (${g.vagas})`).join(', ');
  }

  private diaCurto(d: string) {
    return new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }
}
