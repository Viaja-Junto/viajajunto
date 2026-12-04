import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Rating from '@/components/Rating';

describe('Rating', () => {
  it('mostra a nota da API e a contagem', () => {
    render(<Rating value={4.75} reviewCount={12} />);

    expect(screen.getByText('4,8')).toBeInTheDocument();
    expect(screen.getByText('(12 avaliações)')).toBeInTheDocument();
  });

  it('mostra "Sem avaliações" quando não há nota', () => {
    render(<Rating value={null} reviewCount={0} />);

    expect(screen.getByText('Sem avaliações')).toBeInTheDocument();
  });
});
