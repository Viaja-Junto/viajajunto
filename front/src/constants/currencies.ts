/** Moedas oferecidas ao criar uma viagem (ISO 4217). A API aceita qualquer código válido. */
const CURRENCIES = [
  { code: 'BRL', label: 'Real (R$)' },
  { code: 'USD', label: 'Dólar americano (US$)' },
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'ARS', label: 'Peso argentino' },
  { code: 'UYU', label: 'Peso uruguaio' },
  { code: 'CLP', label: 'Peso chileno' },
] as const;

const DEFAULT_CURRENCY = 'BRL';

export { CURRENCIES, DEFAULT_CURRENCY };
