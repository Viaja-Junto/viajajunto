import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ReviewList from '@/components/ReviewList';

describe('ReviewList', () => {
  it('mostra quem avaliou, as estrelas, a data e o comentário', () => {
    render(
      <ReviewList
        reviews={[
          {
            id: 'r1',
            rating: 4,
            comment: 'Lugar lindo.',
            authorName: 'Ana Souza',
            createdAt: '2026-12-03T12:00:00.000Z',
          },
          {
            id: 'r2',
            rating: 5,
            comment: null,
            authorName: 'Bruno Lima',
            createdAt: '2026-11-20T12:00:00.000Z',
          },
        ]}
      />
    );

    expect(screen.getByText('Ana Souza')).toBeInTheDocument();
    expect(screen.getByText('4 de 5 estrelas')).toBeInTheDocument();
    expect(screen.getByText('3 dez 2026')).toBeInTheDocument();
    expect(screen.getByText('Lugar lindo.')).toBeInTheDocument();
    expect(screen.getByText('5 de 5 estrelas')).toBeInTheDocument();
  });

  it('avisa quando ainda não há avaliações', () => {
    render(<ReviewList reviews={[]} />);
    expect(screen.getByText('Ainda sem avaliações.')).toBeInTheDocument();
  });
});
