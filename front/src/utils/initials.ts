/** Iniciais para o avatar: primeira letra do primeiro e do último nome ("Ana Souza" → "AS"). */
function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : '';

  return (first + last).toLocaleUpperCase('pt-BR') || '?';
}

export { getInitials };
