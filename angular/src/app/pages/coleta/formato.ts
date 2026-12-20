/** Os horários da coleta são os de Brasília, em qualquer aparelho. */
const FUSO = 'America/Sao_Paulo';
const DIA_MS = 86_400_000;

const dia = new Intl.DateTimeFormat('en-CA', { timeZone: FUSO });
const hora = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  hour: '2-digit',
  minute: '2-digit',
});
const diaEMes = new Intl.DateTimeFormat('pt-BR', {
  timeZone: FUSO,
  day: '2-digit',
  month: '2-digit',
});

/** "hoje às 08:00", "amanhã às 00:00", "ontem às 16:00" ou "17/12 às 08:00". */
export function quando(instante: string | number, agora: number): string {
  const d = new Date(instante);
  const distancia = Math.round(
    (Date.parse(dia.format(d)) - Date.parse(dia.format(agora))) / DIA_MS,
  );
  const nome = { [-1]: 'ontem', 0: 'hoje', 1: 'amanhã' }[distancia] ?? diaEMes.format(d);
  return `${nome} às ${hora.format(d)}`;
}

export function haQuanto(instante: string | number, agora: number): string {
  const minutos = Math.floor((agora - new Date(instante).getTime()) / 60_000);
  if (minutos < 1) return 'agora há pouco';
  if (minutos < 60) return `há ${minutos} min`;
  if (minutos < 24 * 60) return `há ${Math.floor(minutos / 60)} h`;
  const dias = Math.floor(minutos / (24 * 60));
  return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
}

export const quantidade = (n: number | undefined, uma: string, varias: string) =>
  `${n ?? 0} ${n === 1 ? uma : varias}`;
