import type { Segmento } from './segmentos';

/** Tipos da tela, mais estritos que os modelos gerados (onde todo campo é opcional). Espelham o app React. */
export type Pessoa = 'DIEGO' | 'RAFAEL';
export const PESSOAS: readonly Pessoa[] = ['DIEGO', 'RAFAEL'];
export const nomePessoa = (p: string) => (p === 'DIEGO' ? 'Diego' : 'Rafael');

export type Status =
  | 'NOVA'
  | 'PREPARADA'
  | 'CANDIDATADO'
  | 'TESTE'
  | 'ENTREVISTA'
  | 'PROPOSTA'
  | 'RECUSADO'
  | 'DESCARTADA'
  | 'ENCERRADA';
export const STATUS: readonly Status[] = [
  'NOVA',
  'PREPARADA',
  'CANDIDATADO',
  'TESTE',
  'ENTREVISTA',
  'PROPOSTA',
  'RECUSADO',
  'DESCARTADA',
  'ENCERRADA',
];

export interface Salario {
  min: number;
  max: number;
  informado: boolean;
  nivel: string;
  pj: boolean;
  sugestao: number;
  explicacao: string;
}

export type StatusCandidatura = 'INICIADA' | 'CONCLUIDA';

export interface Vaga {
  id: string;
  fonte: string;
  titulo: string;
  empresa: string;
  cidade: string;
  uf: string;
  modelo: 'remoto' | 'hibrido' | 'presencial' | 'exterior';
  url: string;
  descricao: string;
  publicadaEm: string | null;
  coletadaEm: string;
  obrigatorias: string[];
  desejaveis: string[];
  faixa: 'COMBINA' | 'PARCIAL' | 'FORA' | null;
  faltando: string[];
  status: Status;
  salario: Salario;
  tambemEm: { fonte: string; url: string }[];
  etapaDesde: string | null;
  estudando: string[];
  segmento: Segmento;
  aberta?: boolean;
  match?: { pessoa: Pessoa; nota: number }[];
  candidaturas?: { pessoa: Pessoa; status: StatusCandidatura }[];
}

export interface Etapa {
  status: Status;
  quando: string;
}

export interface Candidatura {
  pessoa: Pessoa;
  status: StatusCandidatura;
  iniciadaEm: string;
  concluidaEm?: string;
}

export interface MatchDetalhe {
  pessoa: Pessoa;
  nota: number;
  atende: string[];
  faltam: string[];
}

export type OrigemSkill = 'CURRICULO' | 'LINKEDIN_PDF' | 'GITHUB';
export interface PerfilPessoa {
  pessoa?: Pessoa;
  nome: string;
  linkedin: string | null;
  github: string | null;
  skills: { nome: string; origem: OrigemSkill }[];
  atualizadoEm: string | null;
  curriculoEm?: string | null;
  linkedinPdfEm?: string | null;
}

export interface LinkBusca {
  site: string;
  rotulo: string;
  url: string;
}

/** Nota mínima para dizer que a pessoa dá match com a vaga. */
export const NOTA_MATCH = 60;

/** Já mandou o currículo: a vaga sai das faixas e vai para "Já me candidatei". */
export const emCandidatura = (s: Status) =>
  s === 'CANDIDATADO' || s === 'TESTE' || s === 'ENTREVISTA' || s === 'PROPOSTA' || s === 'RECUSADO';

/** Descartada por você ou encerrada pela empresa: some das listas, a não ser que peça para ver. */
export const foraDaBusca = (s: Status) => s === 'DESCARTADA' || s === 'ENCERRADA';

const ROTULO_STATUS: Record<Status, string> = {
  NOVA: 'Nova',
  PREPARADA: 'Preparada',
  CANDIDATADO: 'Candidatei',
  TESTE: 'Teste técnico',
  ENTREVISTA: 'Entrevista',
  PROPOSTA: 'Proposta',
  RECUSADO: 'Recusado',
  DESCARTADA: 'Descartada',
  ENCERRADA: 'Encerrada',
};
export const rotuloStatus = (s: Status) => ROTULO_STATUS[s];

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const emReais = (n: number) => reais.format(n);
export const faixaEmReais = (s: Salario) => (s.min === s.max ? emReais(s.min) : `${emReais(s.min)} a ${emReais(s.max)}`);

/** "Falta: Kubernetes", "Falta (estudando): C#" ou as duas juntas; vazio quando não falta nada. */
export function textoFalta(v: Pick<Vaga, 'faltando' | 'estudando'>) {
  const partes: string[] = [];
  if (v.faltando.length > 0) partes.push(`Falta: ${v.faltando.join(', ')}`);
  const estudando = v.estudando ?? [];
  if (estudando.length > 0) partes.push(`${partes.length ? 'estudando' : 'Falta (estudando)'}: ${estudando.join(', ')}`);
  return partes.join(' · ');
}

export type Grupo = 'DOIS' | 'DIEGO' | 'RAFAEL' | 'NENHUM';
export const GRUPOS: readonly { grupo: Grupo; titulo: string; dica: string; classe: string }[] = [
  { grupo: 'DOIS', titulo: 'Match dos dois', dica: 'Diego e Rafael com nota 60 ou mais.', classe: 'combina' },
  { grupo: 'DIEGO', titulo: 'Só Diego', dica: 'Só o Diego chega a 60.', classe: 'parcial' },
  { grupo: 'RAFAEL', titulo: 'Só Rafael', dica: 'Só o Rafael chega a 60.', classe: 'parcial' },
  { grupo: 'NENHUM', titulo: 'Sem match', dica: 'Nenhum dos dois chega a 60.', classe: 'fora' },
];
export const notaDe = (v: Vaga, p: Pessoa) => v.match?.find((m) => m.pessoa === p)?.nota ?? 0;
export function grupoDe(v: Vaga): Grupo {
  const d = notaDe(v, 'DIEGO') >= NOTA_MATCH;
  const r = notaDe(v, 'RAFAEL') >= NOTA_MATCH;
  return d && r ? 'DOIS' : d ? 'DIEGO' : r ? 'RAFAEL' : 'NENHUM';
}
export const notaGrupo = (v: Vaga, g: Grupo) =>
  g === 'DOIS'
    ? notaDe(v, 'DIEGO') + notaDe(v, 'RAFAEL')
    : g === 'DIEGO'
      ? notaDe(v, 'DIEGO')
      : g === 'RAFAEL'
        ? notaDe(v, 'RAFAEL')
        : Math.max(notaDe(v, 'DIEGO'), notaDe(v, 'RAFAEL'));

export const ROTULO_MODELO = { remoto: 'Remoto', hibrido: 'Híbrido', presencial: 'Presencial', exterior: 'Remoto no exterior' };

/** Mesmo limite da coleta: anúncio mais velho que isso costuma estar esquecido aberto. */
export const DIAS_MAXIMOS = 60;
export const DIAS_AVISO = 30;

export function diasDesde(iso: string | null, agora = Date.now()): number | null {
  if (!iso) return null;
  return Math.max(0, Math.floor((agora - new Date(iso).getTime()) / 86_400_000));
}

/** Mais nova primeiro; sem data, vale o dia em que o GapRadar achou. */
export const dataParaOrdem = (v: Vaga) => new Date(v.publicadaEm ?? v.coletadaEm).getTime();

/** Vaga que você já preparou ou em que já se candidatou nunca some por idade. */
export function antiga(v: Vaga, agora = Date.now()) {
  const d = diasDesde(v.publicadaEm ?? v.coletadaEm, agora);
  return d !== null && d > DIAS_MAXIMOS && v.status !== 'PREPARADA' && !emCandidatura(v.status);
}

const CIDADES_FLORIPA = ['florianopolis', 'sao jose', 'palhoca', 'biguacu', 'santo amaro da imperatriz'];
const semAcento = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
export const naGrandeFloripa = (v: Vaga) =>
  v.modelo !== 'remoto' && CIDADES_FLORIPA.includes(semAcento(v.cidade ?? ''));

export function hojeSP(iso: string, agora = new Date()) {
  const fmt = (d: Date) => d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return fmt(new Date(iso)) === fmt(agora);
}

export type Trilha = 'dev' | 'devops';

export interface Gap {
  skill: string;
  vagas: number;
}

export interface Dashboard {
  segmento?: string | null;
  vagasPorSegmento: { segmento: string; total: number }[];
  match: { DIEGO: number; RAFAEL: number; AMBOS: number; NENHUM: number };
  topGaps: Record<Pessoa, Gap[]>;
  /** Top gaps de cada pessoa em cada segmento (não depende do recorte). */
  gapsPorSegmento?: Record<string, Partial<Record<Pessoa, Gap[]>>>;
  candidaturas: Record<Pessoa, { iniciadas: number; concluidas: number }>;
  novasPorDia: { dia: string; total: number }[];
}

export interface Tendencia {
  disponivel: boolean;
  meses: string[];
  vagasPorMes: number[];
  skills: { skill: string; vagas: number; obrigatoria: number; porMes: number[] }[];
}

export interface Relatorio {
  semana: string;
  totalVagas: number;
  porFaixa: Partial<Record<'COMBINA' | 'PARCIAL' | 'FORA', number>>;
  topFaltando: ContagemTech[];
  ranking: ContagemTech[];
  sugestoesProjeto: Record<string, string>;
  evolucao: { semana: string; total: number; combina: number; parcial: number; fora: number }[];
}

export interface ContagemTech {
  tecnologia: string;
  vagas: number;
  liberaria: number;
  nivel: 'usa' | 'basico' | 'estudo' | null;
}
