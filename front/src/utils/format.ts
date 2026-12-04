const ratingFormatter = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** 4.75 → "4,8" */
function formatRating(rating: number) {
  return ratingFormatter.format(rating);
}

/** 1 → "1 avaliação", 12 → "12 avaliações" */
function formatReviewCount(count: number) {
  return `${count.toLocaleString('pt-BR')} ${count === 1 ? 'avaliação' : 'avaliações'}`;
}

/** Junta as partes que existem com vírgula, como pede o DS (nada de "·"). */
function joinMeta(...parts: (string | null | undefined)[]) {
  return parts.filter(Boolean).join(', ');
}

export { formatRating, formatReviewCount, joinMeta };
