import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GapRadar, mensagemDeErro } from '../../shared/gap-radar';
import { nomePessoa, type OrigemSkill, type PerfilPessoa, type Pessoa } from '../../shared/tipos';

const ORIGENS: { origem: OrigemSkill; rotulo: string }[] = [
  { origem: 'CURRICULO', rotulo: 'Currículo' },
  { origem: 'LINKEDIN_PDF', rotulo: 'PDF do LinkedIn' },
  { origem: 'GITHUB', rotulo: 'GitHub' },
];

const data = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'nunca enviado';

/** Perfil de uma pessoa: links, envio dos PDFs e as skills por origem. */
@Component({
  selector: 'app-card-perfil',
  imports: [FormsModule],
  template: `
    <section class="card-perfil" [attr.aria-labelledby]="'perfil-' + id()" [attr.aria-busy]="!perfil() && !erro()">
      <h2 [id]="'perfil-' + id()">{{ nome() }}</h2>
      @if (!perfil() && !erro()) {
        <p class="nota">Carregando…</p>
      }
      @if (erro()) {
        <p class="perfil-erro" role="alert">{{ erro() }}</p>
      }
      @if (aviso()) {
        <p class="perfil-ok" role="status">{{ aviso() }}</p>
      }
      @if (perfil(); as p) {
        <form class="perfil-form" (ngSubmit)="salvar()">
          <label [for]="'li-' + id()">LinkedIn</label>
          <input [id]="'li-' + id()" name="linkedin" type="url" [(ngModel)]="linkedin" placeholder="https://linkedin.com/in/…" />
          <label [for]="'gh-' + id()">GitHub</label>
          <input
            [id]="'gh-' + id()"
            name="github"
            type="text"
            autocapitalize="none"
            autocorrect="off"
            [(ngModel)]="github"
            placeholder="usuário ou link do perfil"
          />
          <button class="btn primario" type="submit" [disabled]="ocupado()">{{ ocupado() ? 'Salvando…' : 'Salvar' }}</button>
        </form>

        <div class="perfil-uploads">
          @for (u of uploads(); track u.tipo) {
            <div>
              <label [for]="'pdf-' + u.tipo + '-' + id()">{{ u.rotulo }}</label>
              <input
                [id]="'pdf-' + u.tipo + '-' + id()"
                type="file"
                accept="application/pdf"
                [disabled]="ocupado()"
                (change)="enviar(u.tipo, u.rotulo, $event)"
              />
              <p class="nota">Último envio: {{ data(u.quando) }}</p>
            </div>
          }
        </div>

        <p class="nota">Atualizado em: {{ data(p.atualizadoEm) }}</p>
        @for (o of origens; track o.origem) {
          <div class="perfil-skills">
            <h3>{{ o.rotulo }} <span class="contagem">{{ skillsDe(o.origem).length }}</span></h3>
            @if (skillsDe(o.origem).length === 0) {
              <p class="nota">Nenhuma skill.</p>
            } @else {
              <ul class="linha-chips">
                @for (s of skillsDe(o.origem); track s.nome) {
                  <li class="chip chip-match">{{ s.nome }}</li>
                }
              </ul>
            }
          </div>
        }
      }
    </section>
  `,
})
export class CardPerfil implements OnInit {
  private readonly gap = inject(GapRadar);

  readonly pessoa = input.required<Pessoa>();

  protected readonly perfil = signal<PerfilPessoa | null>(null);
  protected readonly erro = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly ocupado = signal(false);
  protected linkedin = '';
  protected github = '';

  protected readonly origens = ORIGENS;
  protected readonly data = data;
  protected readonly id = computed(() => this.pessoa().toLowerCase());
  protected readonly nome = computed(() => this.perfil()?.nome ?? nomePessoa(this.pessoa()));
  protected readonly uploads = computed(() => {
    const p = this.perfil();
    return [
      { tipo: 'CURRICULO' as const, rotulo: 'Currículo (PDF)', quando: p?.curriculoEm },
      { tipo: 'LINKEDIN_PDF' as const, rotulo: 'PDF do LinkedIn', quando: p?.linkedinPdfEm },
    ];
  });

  ngOnInit() {
    this.gap
      .perfil(this.pessoa())
      .then((p) => this.aplicar(p))
      .catch((e) => this.erro.set(mensagemDeErro(e)));
  }

  protected skillsDe(origem: OrigemSkill) {
    return (this.perfil()?.skills ?? []).filter((s) => s.origem === origem);
  }

  protected salvar() {
    void this.rodar(() => this.gap.salvarPerfil(this.pessoa(), { linkedin: this.linkedin, github: this.github }), 'Perfil salvo.');
  }

  protected enviar(tipo: 'CURRICULO' | 'LINKEDIN_PDF', rotulo: string, ev: Event) {
    const campo = ev.target as HTMLInputElement;
    const f = campo.files?.[0];
    campo.value = '';
    if (f) void this.rodar(() => this.gap.enviarPdf(this.pessoa(), tipo, f), `${rotulo} enviado.`);
  }

  private aplicar(p: PerfilPessoa) {
    this.perfil.set(p);
    this.linkedin = p.linkedin ?? '';
    this.github = p.github ?? '';
  }

  private async rodar(acao: () => Promise<PerfilPessoa | null>, ok: string) {
    this.ocupado.set(true);
    this.erro.set(null);
    this.aviso.set(null);
    try {
      this.aplicar((await acao()) ?? (await this.gap.perfil(this.pessoa())));
      this.aviso.set(ok);
    } catch (e) {
      this.erro.set(mensagemDeErro(e));
    } finally {
      this.ocupado.set(false);
    }
  }
}
