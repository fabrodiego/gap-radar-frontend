import { antiga, grupoDe, naGrandeFloripa, notaGrupo, textoFalta, type Vaga } from './tipos';

const base = (o: Partial<Vaga> = {}): Vaga => ({
  id: '1',
  fonte: 'gupy',
  titulo: 'Dev Java',
  empresa: 'Acme',
  cidade: 'Florianópolis',
  uf: 'SC',
  modelo: 'hibrido',
  url: 'https://x',
  descricao: '',
  publicadaEm: null,
  coletadaEm: new Date().toISOString(),
  obrigatorias: [],
  desejaveis: [],
  faixa: null,
  faltando: [],
  status: 'NOVA',
  salario: { min: 1, max: 2, informado: false, nivel: 'JUNIOR', pj: false, sugestao: 1, explicacao: '' },
  tambemEm: [],
  etapaDesde: null,
  estudando: [],
  segmento: 'PROGRAMACAO',
  ...o,
});

describe('tipos da tela', () => {
  it('agrupa pelo match de cada pessoa', () => {
    const m = (d: number, r: number) => base({ match: [{ pessoa: 'DIEGO', nota: d }, { pessoa: 'RAFAEL', nota: r }] });
    expect(grupoDe(m(60, 70))).toBe('DOIS');
    expect(grupoDe(m(80, 10))).toBe('DIEGO');
    expect(grupoDe(m(10, 60))).toBe('RAFAEL');
    expect(grupoDe(m(59, 59))).toBe('NENHUM');
    expect(grupoDe(base())).toBe('NENHUM');
    expect(notaGrupo(m(60, 70), 'DOIS')).toBe(130);
  });

  it('monta o texto do que falta', () => {
    expect(textoFalta(base())).toBe('');
    expect(textoFalta(base({ faltando: ['Go'] }))).toBe('Falta: Go');
    expect(textoFalta(base({ estudando: ['C#'] }))).toBe('Falta (estudando): C#');
    expect(textoFalta(base({ faltando: ['Go'], estudando: ['C#'] }))).toBe('Falta: Go · estudando: C#');
  });

  it('vaga com mais de 60 dias é antiga, a não ser que já esteja em candidatura', () => {
    const velha = new Date(Date.now() - 61 * 86_400_000).toISOString();
    expect(antiga(base({ publicadaEm: velha }))).toBe(true);
    expect(antiga(base({ publicadaEm: velha, status: 'ENTREVISTA' }))).toBe(false);
    expect(antiga(base())).toBe(false);
  });

  it('reconhece a Grande Florianópolis sem acento', () => {
    expect(naGrandeFloripa(base({ cidade: 'Palhoça' }))).toBe(true);
    expect(naGrandeFloripa(base({ cidade: 'Palhoça', modelo: 'remoto' }))).toBe(false);
    expect(naGrandeFloripa(base({ cidade: 'Curitiba' }))).toBe(false);
  });
});
