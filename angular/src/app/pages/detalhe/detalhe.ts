import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GapRadar, mensagemDeErro } from '../../shared/gap-radar';
import {
  STATUS,
  emCandidatura,
  emReais,
  faixaEmReais,
  rotuloStatus,
  type Etapa,
  type Status,
  type Vaga,
} from '../../shared/tipos';
import { MatchCandidaturasPagina } from '../match-candidaturas/match-candidaturas';

const dataLonga = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

/** Detalhe da vaga (/vagas/:id): situação, andamento, match e candidaturas, o que pede, salário e descrição. */
@Component({
  selector: 'app-detalhe',
  styles: `
    .voltar {
      display: inline-block;
      margin-bottom: 0.75rem;
      color: var(--tinta-suave);
    }
  `,
  imports: [RouterLink, MatchCandidaturasPagina],
  template: `
    <a routerLink="/" class="voltar">← Voltar para as vagas</a>
    @if (erro()) {
      <p class="erro" role="alert">{{ erro() }}</p>
    }
    @if (!vaga() && !erro()) {
      <p class="nota">Carregando…</p>
    }
    @if (vaga(); as v) {
      <article class="painel">
        <header class="painel-cabeca">
          <h2>{{ v.titulo }}</h2>
          <p class="painel-meta">{{ meta() }}</p>
          <div class="painel-acoes">
            @if (v.url.startsWith('http')) {
              <a class="btn secundario" [href]="v.url" target="_blank" rel="noreferrer">Abrir vaga no site</a>
            }
            <label class="status">
              Situação
              <select [value]="v.status" (change)="mudarStatus($any($event.target).value)">
                @for (s of status; track s) {
                  <option [value]="s" [selected]="s === v.status">{{ rotulo(s) }}</option>
                }
              </select>
            </label>
          </div>
        </header>

        @if (v.tambemEm.length > 0) {
          <p class="tambem-em">
            Também apareceu em:
            @for (o of v.tambemEm; track o.url; let i = $index) {
              @if (i > 0) {
                ,
              }
              <a [href]="o.url" target="_blank" rel="noreferrer">{{ o.fonte }}</a>
            }
          </p>
        }

        @if (mostraAndamento()) {
          <section class="andamento">
            <h3>Andamento da candidatura</h3>
            @if (etapas().length === 0) {
              <p class="nota">
                Você marcou esta vaga antes de o GapRadar guardar datas. Daqui para frente, cada mudança de situação fica
                registrada aqui.
              </p>
            } @else {
              <ol class="linha-tempo">
                @for (e of etapas(); track $index) {
                  <li [class]="'etapa etapa-' + e.status.toLowerCase()">
                    <strong>{{ rotulo(e.status) }}</strong> <span class="nota">{{ dataLonga(e.quando) }}</span>
                  </li>
                }
              </ol>
            }
            @if (v.status === 'CANDIDATADO') {
              <p class="nota">Quando a empresa responder, mude a situação acima para Teste técnico, Entrevista, Proposta ou Recusado.</p>
            }
          </section>
        }

        <app-match-candidaturas [vaga]="v" (mudou)="vaga.set($event)" />

        <section class="techs">
          <h3>O que a vaga pede</h3>
          <ul class="chips">
            @for (t of tem(); track t) {
              <li class="chip tem">{{ t }}</li>
            }
            @for (t of v.estudando ?? []; track t) {
              <li class="chip estudo" title="Você está estudando">{{ t }} (estudando)</li>
            }
            @for (t of v.faltando; track t) {
              <li class="chip falta" title="Não está no seu perfil">{{ t }}</li>
            }
            @if (v.obrigatorias.length === 0) {
              <li class="nota">Não achei tecnologias na descrição.</li>
            }
          </ul>
          @if (v.desejaveis.length > 0) {
            <p class="desejaveis">Diferenciais: {{ v.desejaveis.join(', ') }}</p>
          }
        </section>

        <section class="salario">
          <h3>Salário</h3>
          <p class="salario-faixa">
            {{ faixa(v.salario) }}
            <span class="nota">
              por mês, {{ v.salario.informado ? 'informado na vaga' : 'estimativa para ' + v.salario.nivel.toLowerCase()
              }}{{ v.salario.pj ? ', PJ' : '' }}</span
            >
          </p>
          <p>Pretensão sugerida: <strong>{{ reais(v.salario.sugestao) }}</strong></p>
          <p class="nota">{{ v.salario.explicacao }}</p>
        </section>

        <section class="descricao">
          <button class="link" (click)="descricaoAberta.set(!descricaoAberta())" [attr.aria-expanded]="descricaoAberta()">
            {{ descricaoAberta() ? 'Esconder descrição da vaga' : 'Ver descrição da vaga' }}
          </button>
          @if (descricaoAberta()) {
            <pre class="descricao-texto">{{ v.descricao }}</pre>
          }
        </section>
      </article>
    }
  `,
})
export class DetalhePagina {
  private readonly gap = inject(GapRadar);

  /** Da rota /vagas/:id. */
  readonly id = input.required<string>();

  protected readonly vaga = signal<Vaga | null>(null);
  protected readonly etapas = signal<Etapa[]>([]);
  protected readonly erro = signal<string | null>(null);
  protected readonly descricaoAberta = signal(true);

  protected readonly status = STATUS;
  protected readonly rotulo = rotuloStatus;
  protected readonly faixa = faixaEmReais;
  protected readonly reais = emReais;
  protected readonly dataLonga = dataLonga;
  protected readonly dataCurta = (iso: string) => new Date(iso).toLocaleDateString('pt-BR');

  protected readonly tem = computed(() => {
    const v = this.vaga();
    if (!v) return [];
    const estudando = v.estudando ?? [];
    return v.obrigatorias.filter((t) => !v.faltando.includes(t) && !estudando.includes(t));
  });
  protected readonly local = computed(() => {
    const v = this.vaga();
    if (!v) return '';
    if (v.modelo === 'remoto') return 'Remoto';
    if (v.modelo === 'exterior') return 'Remoto no exterior (vaga gringa, quase sempre em inglês)';
    return `${v.modelo === 'hibrido' ? 'Híbrido' : 'Presencial'} em ${v.cidade}`;
  });
  protected readonly meta = computed(() => {
    const v = this.vaga();
    if (!v) return '';
    const pub = v.publicadaEm ? `, publicada em ${this.dataCurta(v.publicadaEm)}` : '';
    return `${v.empresa || 'Empresa não informada'}, ${this.local()}${pub}`;
  });
  protected readonly mostraAndamento = computed(() => {
    const v = this.vaga();
    return !!v && (emCandidatura(v.status) || this.etapas().some((e) => emCandidatura(e.status)));
  });

  constructor() {
    effect(() => {
      const id = this.id();
      this.vaga.set(null);
      this.erro.set(null);
      this.gap
        .detalhe(id)
        .then((d) => {
          this.vaga.set(d.vaga);
          this.etapas.set(d.etapas ?? []);
        })
        .catch((e) => this.erro.set(mensagemDeErro(e)));
    });
  }

  protected async mudarStatus(s: Status) {
    const v = this.vaga();
    if (!v) return;
    try {
      const nova = await this.gap.mudarStatus(v.id, s);
      this.vaga.set({ ...v, ...nova });
      if (s !== v.status) this.etapas.update((e) => [...e, { status: s, quando: new Date().toISOString() }]);
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    }
  }
}
