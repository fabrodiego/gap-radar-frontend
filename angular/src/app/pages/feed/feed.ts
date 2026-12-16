import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { GapRadar, mensagemDeErro } from '../../shared/gap-radar';
import { SEGMENTOS, segmentoConhecido, type Segmento } from '../../shared/segmentos';
import {
  DIAS_AVISO,
  DIAS_MAXIMOS,
  GRUPOS,
  NOTA_MATCH,
  ROTULO_MODELO,
  antiga,
  dataParaOrdem,
  diasDesde,
  emCandidatura,
  faixaEmReais,
  foraDaBusca,
  grupoDe,
  hojeSP,
  naGrandeFloripa,
  nomePessoa,
  notaGrupo,
  rotuloStatus,
  textoFalta,
  type Grupo,
  type LinkBusca,
  type Vaga,
} from '../../shared/tipos';

type FiltroMatch = 'todos' | 'DIEGO' | 'RAFAEL' | 'ambos';
type Local = 'todos' | 'remoto' | 'floripa' | 'gringas';
type Ordem = 'nota' | 'data' | 'salario';

const ROTULO_NIVEL: Record<string, string> = { JUNIOR: 'Júnior', PLENO: 'Pleno', SENIOR: 'Sênior', ESTAGIO: 'Estágio' };
const CHAVE_VISITA = 'radar.ultimaVisita';
const INTERVALO_ATUALIZAR_MS = 30_000;

/** Lê a visita anterior e já marca esta como a última, uma vez por carregamento. */
function lerVisitaAnterior(): number | null {
  const antes = Number(localStorage.getItem(CHAVE_VISITA)) || null;
  localStorage.setItem(CHAVE_VISITA, String(Date.now()));
  return antes;
}

/** Feed: abas por segmento, filtros e as faixas de match (dos dois, só Diego, só Rafael, sem match). */
@Component({
  selector: 'app-feed',
  imports: [FormsModule, NgTemplateOutlet],
  templateUrl: './feed.html',
})
export class FeedPagina implements OnInit, OnDestroy {
  private readonly gap = inject(GapRadar);
  private readonly router = inject(Router);

  protected readonly abasSegmento: { valor: Segmento | 'TODAS'; rotulo: string }[] = [
    { valor: 'TODAS', rotulo: 'Todas' },
    ...SEGMENTOS,
  ];
  protected readonly grupos = GRUPOS;
  protected readonly diasMaximos = DIAS_MAXIMOS;
  protected readonly notaMatch = NOTA_MATCH;
  protected readonly locais: [Local, string][] = [
    ['todos', 'Todas'],
    ['remoto', 'Só remoto'],
    ['floripa', 'Só Grande Floripa'],
    ['gringas', '🌎 Gringas'],
  ];
  protected readonly filtrosMatch: [FiltroMatch, string][] = [
    ['todos', 'Match: todos'],
    ['DIEGO', 'Diego'],
    ['RAFAEL', 'Rafael'],
    ['ambos', 'Ambos'],
  ];

  protected readonly vagas = signal<Vaga[]>([]);
  protected readonly contagem = signal<Record<string, number>>({});
  protected readonly links = signal<LinkBusca[]>([]);
  protected readonly erro = signal<string | null>(null);
  protected readonly carregado = signal(false);

  protected readonly segmento = signal<Segmento | 'TODAS'>('TODAS');
  protected readonly busca = signal('');
  protected readonly local = signal<Local>('todos');
  protected readonly matchF = signal<FiltroMatch>('todos');
  protected readonly fonte = signal('');
  protected readonly ordem = signal<Ordem>('nota');
  protected readonly soHoje = signal(false);
  protected readonly soNovas = signal(false);
  protected readonly mostrarDescartadas = signal(false);
  protected readonly mostrarAntigas = signal(false);
  protected readonly filtrosAberto = signal(false);
  protected readonly semMatchAberto = signal(false);
  protected readonly candidatadasAberto = signal(false);

  private readonly visitaAnterior = lerVisitaAnterior();
  private versao: string | null = null;
  private timer?: ReturnType<typeof setInterval>;

  protected readonly fontes = computed(() => [...new Set(this.vagas().map((v) => v.fonte))].sort());

  protected readonly visiveis = computed(() => {
    const q = this.busca().trim().toLowerCase();
    const matchF = this.matchF();
    const seg = this.segmento();
    const local = this.local();
    const fonte = this.fonte();
    return this.vagas()
      .filter((v) => {
        if (emCandidatura(v.status)) return false;
        if (matchF !== 'todos') {
          const da = (p: string) => (v.match ?? []).some((m) => m.pessoa === p && m.nota >= NOTA_MATCH);
          if (matchF === 'ambos' ? !(da('DIEGO') && da('RAFAEL')) : !da(matchF)) return false;
        }
        if (seg !== 'TODAS' && segmentoConhecido(v.segmento) !== seg) return false;
        if (!this.mostrarDescartadas() && foraDaBusca(v.status)) return false;
        if (!this.mostrarAntigas() && antiga(v)) return false;
        if (this.soHoje() && !hojeSP(v.coletadaEm)) return false;
        if (this.soNovas() && !this.ehNova(v)) return false;
        // vagas gringas ficam só no atalho delas, fora da lista principal
        if ((local === 'gringas') !== (v.modelo === 'exterior')) return false;
        if (local === 'remoto' && v.modelo !== 'remoto') return false;
        if (local === 'floripa' && !naGrandeFloripa(v)) return false;
        if (fonte && v.fonte !== fonte && !v.tambemEm.some((o) => o.fonte === fonte)) return false;
        if (!q) return true;
        return [v.titulo, v.empresa, v.cidade, ...v.obrigatorias].join(' ').toLowerCase().includes(q);
      })
      .sort((a, b) =>
        this.ordem() === 'salario'
          ? b.salario.max - a.salario.max || dataParaOrdem(b) - dataParaOrdem(a)
          : dataParaOrdem(b) - dataParaOrdem(a),
      );
  });

  protected readonly porGrupo = computed(() => {
    const m = new Map<Grupo, Vaga[]>();
    for (const g of GRUPOS) {
      const l = this.visiveis().filter((v) => grupoDe(v) === g.grupo);
      m.set(g.grupo, this.ordem() === 'nota' ? l.sort((a, b) => notaGrupo(b, g.grupo) - notaGrupo(a, g.grupo) || dataParaOrdem(b) - dataParaOrdem(a)) : l);
    }
    return m;
  });

  protected readonly candidatadas = computed(() =>
    this.vagas()
      .filter((v) => emCandidatura(v.status))
      .sort(
        (a, b) =>
          new Date(b.etapaDesde ?? 0).getTime() - new Date(a.etapaDesde ?? 0).getTime() || dataParaOrdem(b) - dataParaOrdem(a),
      ),
  );
  protected readonly novasHoje = computed(() => this.vagas().filter((v) => hojeSP(v.coletadaEm) && !foraDaBusca(v.status)));
  protected readonly comMatchHoje = computed(() => this.novasHoje().filter((v) => grupoDe(v) !== 'NENHUM').length);
  protected readonly qtdAntigas = computed(() => this.vagas().filter((v) => antiga(v) && !foraDaBusca(v.status)).length);
  protected readonly qtdNovas = computed(() => this.vagas().filter((v) => this.ehNova(v) && !antiga(v)).length);
  protected readonly totalContagem = computed(() => Object.values(this.contagem()).reduce((a, b) => a + b, 0));
  protected readonly filtrando = computed(
    () => this.local() !== 'todos' || this.fonte() !== '' || this.soNovas() || this.soHoje() || this.busca().trim() !== '',
  );
  protected readonly nFiltros = computed(
    () =>
      [this.local() !== 'todos', this.fonte() !== '', this.soNovas(), this.soHoje(), this.busca().trim() !== '', this.matchF() !== 'todos'].filter(
        Boolean,
      ).length,
  );
  protected readonly descricaoSegmento = computed(() => SEGMENTOS.find((x) => x.valor === this.segmento())?.descricao);

  ngOnInit() {
    void this.recarregar();
    this.gap.links().then((l) => this.links.set(l)).catch(() => undefined);
    this.timer = setInterval(() => {
      if (document.visibilityState === 'visible') void this.conferirNovidades();
    }, INTERVALO_ATUALIZAR_MS);
  }

  ngOnDestroy() {
    clearInterval(this.timer);
  }

  protected async recarregar() {
    try {
      this.vagas.set(await this.gap.vagas(this.mostrarDescartadas()));
      this.gap
        .contagemPorSegmento()
        .then((c) => {
          const m: Record<string, number> = {};
          for (const [s, n] of Object.entries(c)) m[segmentoConhecido(s)] = (m[segmentoConhecido(s)] ?? 0) + n;
          this.contagem.set(m);
        })
        .catch(() => undefined);
      this.erro.set(null);
    } catch (e) {
      this.erro.set(`Não consegui falar com o GapRadar: ${mensagemDeErro(e)}.`);
    } finally {
      this.carregado.set(true);
    }
  }

  /** Recarrega a lista quando chega vaga nova (a versão muda a cada coleta). */
  private async conferirNovidades() {
    try {
      const v = await fetch('/api/versao', { credentials: 'same-origin' }).then((r) => r.json() as Promise<{ versao: string }>);
      if (this.versao !== null && this.versao !== v.versao) await this.recarregar();
      this.versao = v.versao;
    } catch {
      /* fora do ar: o aviso aparece no próximo recarregamento */
    }
  }

  /** Chegou desde a sua última visita (e você ainda não abriu). */
  protected ehNova(v: Vaga) {
    return this.visitaAnterior !== null && v.status === 'NOVA' && new Date(v.coletadaEm).getTime() > this.visitaAnterior;
  }

  protected alternarDescartadas(ligado: boolean) {
    this.mostrarDescartadas.set(ligado);
    void this.recarregar();
  }

  protected limparFiltros() {
    this.local.set('todos');
    this.fonte.set('');
    this.soNovas.set(false);
    this.soHoje.set(false);
    this.busca.set('');
  }

  protected escolherSegmento(valor: Segmento | 'TODAS', ev: Event) {
    this.segmento.set(valor);
    (ev.currentTarget as HTMLElement).scrollIntoView?.({ inline: 'center', block: 'nearest' });
  }

  protected abrir(v: Vaga) {
    void this.router.navigate(['/vagas', v.id]);
  }

  // usados no template
  protected readonly nomePessoa = nomePessoa;
  protected readonly rotuloStatus = rotuloStatus;
  protected readonly textoFalta = textoFalta;
  protected readonly faixaEmReais = faixaEmReais;
  protected readonly emCandidatura = emCandidatura;
  protected readonly rotuloModelo = ROTULO_MODELO;
  protected rotuloNivel(n: string) {
    return ROTULO_NIVEL[n.toUpperCase()] ?? n;
  }
  protected meta(v: Vaga) {
    const onde =
      v.modelo === 'remoto' || v.modelo === 'exterior' ? ROTULO_MODELO[v.modelo] : `${ROTULO_MODELO[v.modelo]} em ${v.cidade || '?'}`;
    const fontes = [v.fonte, ...v.tambemEm.map((o) => o.fonte)].filter((f, i, a) => a.indexOf(f) === i).join(', ');
    return `${v.empresa || 'Empresa não informada'} / ${onde} / ${fontes}`;
  }
  protected idade(v: Vaga): { texto: string; velha: boolean; semData: boolean } {
    if (!v.publicadaEm) {
      const achada = diasDesde(v.coletadaEm) ?? 0;
      const quando = achada === 0 ? 'hoje' : achada === 1 ? 'ontem' : `há ${achada} dias`;
      return { texto: `Data de publicação não informada · encontrada ${quando}`, velha: false, semData: true };
    }
    const dias = diasDesde(v.publicadaEm) ?? 0;
    const velha = dias > DIAS_AVISO;
    const base = dias === 0 ? 'Publicada hoje' : dias === 1 ? 'Publicada ontem' : `Publicada há ${dias} dias`;
    return { texto: velha ? `${base} · confira se ainda está aberta` : base, velha, semData: false };
  }
  protected matchDosDois(v: Vaga) {
    return v.match?.length === 2 && v.match.every((m) => m.nota >= NOTA_MATCH);
  }
  protected dataCurta(iso: string) {
    return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  }
}
