import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Api } from '../api/api';
import { concluir } from '../api/fn/candidatura-controller/concluir';
import { iniciar } from '../api/fn/candidatura-controller/iniciar';
import { listar1 } from '../api/fn/candidatura-controller/listar-1';
import { match } from '../api/fn/candidatura-controller/match';
import { login } from '../api/fn/login-controller/login';
import { logout } from '../api/fn/login-controller/logout';
import { dashboard } from '../api/fn/dashboard-controller/dashboard';
import { tendencia } from '../api/fn/mercado-controller/tendencia';
import { links } from '../api/fn/painel-controller/links';
import { relatorio } from '../api/fn/painel-controller/relatorio';
import { atualizar } from '../api/fn/pessoa-controller/atualizar';
import { obter } from '../api/fn/pessoa-controller/obter';
import { coletar } from '../api/fn/vaga-controller/coletar';
import { ultimaColeta } from '../api/fn/vaga-controller/ultima-coleta';
import { contagemPorSegmento } from '../api/fn/vaga-controller/contagem-por-segmento';
import { detalhe } from '../api/fn/vaga-controller/detalhe';
import { importar } from '../api/fn/vaga-controller/importar';
import { listar } from '../api/fn/vaga-controller/listar';
import { mudarStatus } from '../api/fn/vaga-controller/mudar-status';
import type {
  Candidatura,
  Dashboard,
  Etapa,
  LinkBusca,
  MatchDetalhe,
  PerfilPessoa,
  Pessoa,
  Relatorio,
  Status,
  Tendencia,
  Trilha,
  Vaga,
} from './tipos';
import type { Segmento } from './segmentos';

/** Última coleta e a próxima agendada. Sem nenhuma coleta ainda, só vêm {@code rodando} e {@code proximaEm}. */
export interface EstadoColeta {
  inicio?: string | number;
  fim?: string | number | null;
  novas?: number;
  encerradas?: number;
  /** O collector manda "fonte: erro; fonte: erro" ou null. */
  erros?: string | Record<string, string> | null;
  rodando: boolean;
  /** Epoch em milissegundos. */
  proximaEm?: number | null;
}

/**
 * Porta de entrada das telas para a API. Chama o cliente gerado do OpenAPI e devolve os tipos da tela (os modelos
 * gerados têm todo campo opcional). O upload de PDF vai direto pelo HttpClient: o OpenAPI descreve o multipart errado.
 */
@Injectable({ providedIn: 'root' })
export class GapRadar {
  private readonly api = inject(Api);
  private readonly http = inject(HttpClient);

  entrar(senha: string): Promise<unknown> {
    return this.api.invoke(login, { body: { senha } });
  }

  sair(): Promise<unknown> {
    return this.api.invoke(logout);
  }

  async vagas(encerradas = false): Promise<Vaga[]> {
    return (await this.api.invoke(listar, { encerradas })) as unknown as Vaga[];
  }

  async contagemPorSegmento(): Promise<Record<string, number>> {
    return (await this.api.invoke(contagemPorSegmento)) as unknown as Record<string, number>;
  }

  async detalhe(id: string): Promise<{ vaga: Vaga; etapas: Etapa[] }> {
    return (await this.api.invoke(detalhe, { id })) as unknown as { vaga: Vaga; etapas: Etapa[] };
  }

  async mudarStatus(id: string, status: Status): Promise<Vaga> {
    return (await this.api.invoke(mudarStatus, { id, body: { status } })) as unknown as Vaga;
  }

  async links(): Promise<LinkBusca[]> {
    return (await this.api.invoke(links)) as unknown as LinkBusca[];
  }

  async importar(url: string, texto: string): Promise<Vaga> {
    return (await this.api.invoke(importar, { body: { url, texto } })) as unknown as Vaga;
  }

  coletar(): Promise<unknown> {
    return this.api.invoke(coletar);
  }

  async ultimaColeta(): Promise<EstadoColeta | null> {
    return (await this.api.invoke(ultimaColeta)) as unknown as EstadoColeta | null;
  }

  async dashboard(dias: number, segmento?: Segmento): Promise<Dashboard> {
    return (await this.api.invoke(dashboard, { dias, segmento })) as unknown as Dashboard;
  }

  async tendencia(meses: number, segmento?: Segmento): Promise<Tendencia> {
    return (await this.api.invoke(tendencia, { meses, segmento })) as unknown as Tendencia;
  }

  async relatorio(trilha: Trilha, segmento?: Segmento): Promise<Relatorio> {
    return (await this.api.invoke(relatorio, { trilha, segmento })) as unknown as Relatorio;
  }

  async match(id: string): Promise<MatchDetalhe[]> {
    return (await this.api.invoke(match, { id })) as unknown as MatchDetalhe[];
  }

  async candidaturas(id: string): Promise<Candidatura[]> {
    return (await this.api.invoke(listar1, { id })) as unknown as Candidatura[];
  }

  async iniciarCandidatura(id: string, pessoa: Pessoa): Promise<Candidatura> {
    return (await this.api.invoke(iniciar, { id, pessoa })) as unknown as Candidatura;
  }

  async concluirCandidatura(id: string, pessoa: Pessoa): Promise<Candidatura> {
    return (await this.api.invoke(concluir, { id, pessoa })) as unknown as Candidatura;
  }

  pdfCandidatura(id: string, pessoa: Pessoa): string {
    return `/api/vagas/${encodeURIComponent(id)}/candidaturas/${pessoa}/pdf`;
  }

  async perfil(pessoa: Pessoa): Promise<PerfilPessoa> {
    return (await this.api.invoke(obter, { pessoa })) as unknown as PerfilPessoa;
  }

  async salvarPerfil(pessoa: Pessoa, d: { linkedin: string; github: string }): Promise<PerfilPessoa> {
    return (await this.api.invoke(atualizar, { pessoa, body: d })) as unknown as PerfilPessoa;
  }

  async enviarPdf(pessoa: Pessoa, tipo: 'CURRICULO' | 'LINKEDIN_PDF', arquivo: File): Promise<PerfilPessoa | null> {
    const f = new FormData();
    f.append('arquivo', arquivo);
    f.append('tipo', tipo);
    return firstValueFrom(this.http.post<PerfilPessoa | null>(`/api/perfis/${pessoa}/curriculo`, f));
  }
}

/** Mensagem curta para a tela: o corpo {"erro": "..."} da API, ou o código HTTP. */
export function mensagemDeErro(e: unknown): string {
  const r = e as { status?: number; error?: { erro?: string } | null; message?: string };
  if (r?.error && typeof r.error === 'object' && r.error.erro) return r.error.erro;
  if (r?.status === 0) return 'Sem conexão com o GapRadar.';
  if (r?.status) return `Erro ${r.status}`;
  return r?.message ?? 'Erro inesperado';
}

/** Código HTTP do erro, se houver. */
export const statusDoErro = (e: unknown) => (e as { status?: number })?.status ?? 0;
