import { frase } from './match-candidaturas';

describe('frase do match', () => {
  it('explica quando só um dos dois dá match', () => {
    expect(
      frase([
        { pessoa: 'DIEGO', nota: 80, atende: [], faltam: [] },
        { pessoa: 'RAFAEL', nota: 40, atende: [], faltam: ['Kubernetes'] },
      ]),
    ).toBe('Diego dá match, Rafael não: faltam Kubernetes. Estudar e praticar.');
  });

  it('fica quieta quando os dois dão match ou nenhum', () => {
    const p = (d: number, r: number) => [
      { pessoa: 'DIEGO' as const, nota: d, atende: [], faltam: [] },
      { pessoa: 'RAFAEL' as const, nota: r, atende: [], faltam: [] },
    ];
    expect(frase(p(80, 90))).toBeNull();
    expect(frase(p(10, 20))).toBeNull();
  });
});
