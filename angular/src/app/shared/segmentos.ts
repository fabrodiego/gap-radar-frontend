export type Segmento = 'PROGRAMACAO' | 'DADOS' | 'QA' | 'DEVOPS' | 'INFRA' | 'OUTRO';

/** Fonte da verdade dos segmentos na tela (ordem das abas). As regras de classificação ficam no collector. */
export const SEGMENTOS: readonly { valor: Segmento; rotulo: string; descricao: string }[] = [
  { valor: 'PROGRAMACAO', rotulo: 'Programação', descricao: 'Quem constrói software com código: back, front, full stack, mobile, analista de sistemas.' },
  { valor: 'DADOS', rotulo: 'Dados', descricao: 'Analisa, transforma e modela dados: BI, analytics, pipelines, ETL e ML.' },
  { valor: 'QA', rotulo: 'QA e Testes', descricao: 'Garante a qualidade do software: QA, testes e automação (Selenium, Cypress).' },
  { valor: 'DEVOPS', rotulo: 'DevOps', descricao: 'Une desenvolvimento e operação: SRE, platform, CI/CD, observabilidade.' },
  { valor: 'INFRA', rotulo: 'Infraestrutura', descricao: 'Sustenta a base computacional: redes, sysadmin, cloud, suporte N1 a N3, DBA.' },
  { valor: 'OUTRO', rotulo: 'Outros', descricao: 'O que não se encaixa nos outros segmentos.' },
];

/** Código desconhecido (ou antigo, como DEV) cai em Outros. */
export const segmentoConhecido = (c: string | null | undefined): Segmento =>
  SEGMENTOS.some((x) => x.valor === c) ? (c as Segmento) : 'OUTRO';

/** Soma os totais por segmento na ordem das abas, juntando códigos antigos em Outros. */
export function agruparSegmentos(itens: readonly { segmento: string; total: number }[]) {
  const m = new Map<Segmento, number>();
  for (const i of itens) m.set(segmentoConhecido(i.segmento), (m.get(segmentoConhecido(i.segmento)) ?? 0) + i.total);
  return SEGMENTOS.filter((x) => m.has(x.valor)).map((x) => ({ segmento: x.valor, total: m.get(x.valor)! }));
}
export const rotuloSegmento = (c: string) => SEGMENTOS.find((x) => x.valor === c)?.rotulo ?? c;
