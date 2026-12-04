/**
 * Datas do calendário no formato `AAAA-MM-DD` (o mesmo dos formulários e da API). Por dentro,
 * cada dia é um `Date` à meia-noite UTC: somar dias e meses não sofre com horário de verão.
 */
const DAYS_IN_WEEK = 7;
const DAY_MS = 86_400_000;

const MONTH_TITLE_FORMAT = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const DAY_LABEL_FORMAT = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeZone: 'UTC' });
const WEEKDAY_FORMAT = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' });
const SHORT_MONTH_FORMAT = new Intl.DateTimeFormat('pt-BR', { month: 'short', timeZone: 'UTC' });

/** Um domingo qualquer: base para os nomes dos dias da semana (a semana começa no domingo). */
const FIRST_SUNDAY = Date.UTC(2023, 0, 1);

function parseIsoDate(value: string) {
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

/** Hoje, no fuso de quem usa, como `AAAA-MM-DD`. */
function todayIsoDate(now = new Date()) {
  return toIsoDate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY_MS);
}

/** Soma meses mantendo o dia, ou o último dia do mês quando ele não existe (31 → 30). */
function addMonths(date: Date, months: number) {
  const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(
    Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)
  ).getUTCDate();
  target.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return target;
}

function startOfMonth(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function isSameMonth(a: Date, b: Date) {
  return a.getUTCFullYear() === b.getUTCFullYear() && a.getUTCMonth() === b.getUTCMonth();
}

/** Semanas mostradas no mês: sempre 6, para o calendário não mudar de altura entre os meses. */
const WEEKS_IN_VIEW = 6;

interface CalendarCell {
  /** Data do dia (`AAAA-MM-DD`), também usada como `key`. */
  key: string;
  /** `null` quando o dia é de outro mês (célula vazia). */
  date: Date | null;
}

interface CalendarWeek {
  key: string;
  cells: CalendarCell[];
}

/** Semanas do mês, de domingo a sábado. */
function getMonthWeeks(month: Date): CalendarWeek[] {
  const first = startOfMonth(month);
  const firstSunday = addDays(first, -first.getUTCDay());

  return Array.from({ length: WEEKS_IN_VIEW }, (_, week) => {
    const weekStart = addDays(firstSunday, week * DAYS_IN_WEEK);

    return {
      key: toIsoDate(weekStart),
      cells: Array.from({ length: DAYS_IN_WEEK }, (_, weekday) => {
        const date = addDays(weekStart, weekday);
        return { key: toIsoDate(date), date: isSameMonth(date, first) ? date : null };
      }),
    };
  });
}

/** "Dezembro de 2026". */
function formatMonthTitle(month: Date) {
  const title = MONTH_TITLE_FORMAT.format(month);
  return title.charAt(0).toUpperCase() + title.slice(1);
}

/** "quinta-feira, 10 de dezembro de 2026", para leitor de tela. */
function formatDayLabel(date: Date) {
  return DAY_LABEL_FORMAT.format(date);
}

/** "10 dez 2026", o mesmo formato das datas da lista de viagens. */
function formatShortDate(value: string) {
  const date = parseIsoDate(value);
  const month = SHORT_MONTH_FORMAT.format(date).replace('.', '');
  return `${date.getUTCDate()} ${month} ${date.getUTCFullYear()}`;
}

/** Cabeçalho da semana: inicial ("D") para a tela e nome inteiro ("domingo") para leitor de tela. */
const WEEKDAYS = Array.from({ length: DAYS_IN_WEEK }, (_, index) => {
  const name = WEEKDAY_FORMAT.format(addDays(new Date(FIRST_SUNDAY), index));
  return { name, initial: name.charAt(0).toUpperCase() };
});

export type { CalendarCell, CalendarWeek };

export {
  addDays,
  addMonths,
  DAYS_IN_WEEK,
  formatDayLabel,
  formatMonthTitle,
  formatShortDate,
  getMonthWeeks,
  isSameMonth,
  parseIsoDate,
  startOfMonth,
  toIsoDate,
  todayIsoDate,
  WEEKDAYS,
};
