/** Dinheiro em pt-BR na moeda da viagem: "R$ 45,90", "US$ 12,00". */
function formatMoney(value: number, currency: string) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency }).format(value);
}

/** Custo digitado ("45,90" ou "45.90") como número. Vazio vira `undefined`. */
function parseCost(input: string) {
  const text = input.trim();
  return text === '' ? undefined : Number(text.replace(',', '.'));
}

/** Valor digitado ("120,50") em centavos, para somar sem erro de arredondamento. Vazio é 0. */
function toCents(input: string) {
  const text = input.trim();
  return text === '' ? 0 : Math.round(Number(text.replace(',', '.')) * 100);
}

export { formatMoney, parseCost, toCents };
