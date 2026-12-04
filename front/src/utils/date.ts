const DAY_MS = 86_400_000;

/**
 * Datas sem hora da API chegam como meia-noite UTC (`2026-12-10T00:00:00.000Z`). Formatar no
 * fuso local mostraria o dia anterior no Brasil, então tudo aqui trabalha em UTC.
 */
const MONTH_FORMAT = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });

interface DayParts {
  day: number;
  month: string;
  year: number;
}

function toDayParts(iso: string): DayParts {
  const date = new Date(iso);

  return {
    day: date.getUTCDate(),
    month: MONTH_FORMAT.format(date).replace('.', ''),
    year: date.getUTCFullYear(),
  };
}

function formatDay({ day, month, year }: DayParts) {
  return `${day} ${month} ${year}`;
}

/**
 * Intervalo de datas no padrão do app: `10–20 dez 2026`, `28 nov – 3 dez 2026` ou
 * `28 dez 2026 – 3 jan 2027`. Só a ida: `A partir de 10 dez 2026`. Sem datas: `Sem data`.
 */
function formatDateRange(start: string | null, end: string | null) {
  if (!start) {
    return end ? `Até ${formatDay(toDayParts(end))}` : 'Sem data';
  }

  const from = toDayParts(start);

  if (!end) {
    return `A partir de ${formatDay(from)}`;
  }

  const to = toDayParts(end);

  if (from.year !== to.year) {
    return `${formatDay(from)} – ${formatDay(to)}`;
  }

  if (from.month !== to.month) {
    return `${from.day} ${from.month} – ${formatDay(to)}`;
  }

  if (from.day === to.day) {
    return formatDay(to);
  }

  return `${from.day}–${formatDay(to)}`;
}

/** O mesmo intervalo no meio de uma frase, depois de vírgula: "Brasil, sem data". */
function formatDateRangeInline(start: string | null, end: string | null) {
  const label = formatDateRange(start, end);
  return label.charAt(0).toLowerCase() + label.slice(1);
}

/** Dias inteiros de hoje (data local) até a data da API. Negativo se já passou. */
function daysUntil(iso: string, today = new Date()) {
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((new Date(iso).getTime() - todayUtc) / DAY_MS);
}

/** Data da API (`2026-12-10T00:00:00.000Z`) como valor de campo (`2026-12-10`). */
function toDateValue(iso: string | null) {
  return iso ? iso.slice(0, 10) : undefined;
}

export { daysUntil, formatDateRange, formatDateRangeInline, toDateValue };
