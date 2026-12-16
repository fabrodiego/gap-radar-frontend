import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { GapRadar, mensagemDeErro } from '../../shared/gap-radar';
import {
  NOTA_MATCH,
  PESSOAS,
  nomePessoa,
  type Candidatura,
  type MatchDetalhe,
  type Pessoa,
  type Vaga,
} from '../../shared/tipos';

/** "Diego dá match, Rafael não: faltam X. Estudar e praticar." quando só um dos dois passa de 60. */
export function frase(m: MatchDetalhe[]): string | null {
  const ok = m.filter((x) => x.nota >= NOTA_MATCH);
  if (ok.length !== 1 || m.length < 2) return null;
  const fora = m.find((x) => x.pessoa !== ok[0].pessoa)!;
  return `${nomePessoa(ok[0].pessoa)} dá match, ${nomePessoa(fora.pessoa)} não${
    fora.faltam.length ? `: faltam ${fora.faltam.join(', ')}. Estudar e praticar.` : '.'
  }`;
}

/** Bloco do detalhe: nota de cada pessoa, o que atende e o que falta, e as ações da candidatura (PDF ATS). */
@Component({
  selector: 'app-match-candidaturas',
  template: `
    @if (match() === null) {
      <p class="nota">Carregando match…</p>
    } @else {
      <section class="match-bloco" aria-label="Match e candidaturas">
        <h3>Match</h3>
        @if (explica()) {
          <p class="match-frase">{{ explica() }}</p>
        }
        @if (erro()) {
          <p class="perfil-erro" role="alert">{{ erro() }}</p>
        }
        <div class="match-colunas">
          @for (p of pessoas; track p) {
            <div class="match-col">
              <h4>
                {{ nome(p) }}
                @if (matchDe(p); as m) {
                  <span class="chip" [class.chip-match]="m.nota >= notaMatch">{{ m.nota }}</span>
                }
              </h4>
              @if (matchDe(p); as m) {
                <ul class="linha-chips" aria-label="Atende">
                  @for (t of m.atende; track t) {
                    <li class="chip tem">{{ t }}</li>
                  }
                </ul>
                <ul class="linha-chips" aria-label="Faltam">
                  @for (t of m.faltam; track t) {
                    <li class="chip falta">{{ t }}</li>
                  }
                </ul>
              } @else {
                <p class="nota">Sem match calculado.</p>
              }
              <p class="nota">{{ situacao(p) }}</p>
            </div>
          }
        </div>
        <div class="barra-acoes" role="group" aria-label="Ações da candidatura">
          @for (p of pessoas; track p) {
            <div class="barra-pessoa">
              <span class="barra-nome">{{ nome(p) }}</span>
              @if (candDe(p); as c) {
                <a class="btn secundario" [href]="pdf(p)" target="_blank" rel="noreferrer">PDF ATS</a>
                @if (c.status === 'INICIADA') {
                  <button class="btn primario" [disabled]="ocupado() !== null" (click)="agir(p, 'concluir')">Concluir</button>
                } @else {
                  <span class="barra-ok">Concluída</span>
                }
              } @else {
                <button class="btn secundario" [disabled]="ocupado() !== null" (click)="agir(p, 'iniciar')">
                  {{ ocupado() === p + 'iniciar' ? 'Gerando PDF…' : 'Iniciar' }}
                </button>
              }
            </div>
          }
        </div>
      </section>
    }
  `,
})
export class MatchCandidaturasPagina {
  private readonly gap = inject(GapRadar);

  readonly vaga = input.required<Vaga>();
  readonly mudou = output<Vaga>();

  protected readonly pessoas = PESSOAS;
  protected readonly notaMatch = NOTA_MATCH;
  protected readonly nome = nomePessoa;
  protected readonly match = signal<MatchDetalhe[] | null>(null);
  protected readonly cands = signal<Candidatura[]>([]);
  protected readonly erro = signal<string | null>(null);
  protected readonly ocupado = signal<string | null>(null);
  protected readonly explica = computed(() => frase(this.match() ?? []));

  constructor() {
    effect(() => {
      const id = this.vaga().id;
      this.match.set(null);
      this.gap.match(id).then((m) => this.match.set(m)).catch(() => this.match.set([]));
      this.gap.candidaturas(id).then((c) => this.cands.set(c)).catch(() => this.cands.set([]));
    });
  }

  protected matchDe(p: Pessoa) {
    return this.match()?.find((x) => x.pessoa === p);
  }

  protected candDe(p: Pessoa) {
    return this.cands().find((x) => x.pessoa === p);
  }

  protected situacao(p: Pessoa) {
    const c = this.candDe(p);
    return c ? (c.status === 'CONCLUIDA' ? 'Candidatura concluída' : 'Candidatura iniciada') : 'Não candidatou';
  }

  protected pdf(p: Pessoa) {
    return this.gap.pdfCandidatura(this.vaga().id, p);
  }

  protected async agir(p: Pessoa, acao: 'iniciar' | 'concluir') {
    this.ocupado.set(p + acao);
    this.erro.set(null);
    try {
      const id = this.vaga().id;
      const c = await (acao === 'iniciar' ? this.gap.iniciarCandidatura(id, p) : this.gap.concluirCandidatura(id, p));
      const novas = [...this.cands().filter((x) => x.pessoa !== c.pessoa), c];
      this.cands.set(novas);
      this.mudou.emit({ ...this.vaga(), candidaturas: novas.map((x) => ({ pessoa: x.pessoa, status: x.status })) });
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(null);
    }
  }
}
