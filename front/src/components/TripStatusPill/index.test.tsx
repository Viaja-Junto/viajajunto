import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TripStatusPill from '@/components/TripStatusPill';

describe('TripStatusPill', () => {
  it('destaca o "Planejando" e marca a confirmada com o ponto verde', () => {
    const { rerender, container } = render(
      <TripStatusPill trip={{ status: 'PLANNING', startDate: null }} />
    );
    expect(screen.getByText('Planejando')).toHaveClass('bg-secondary-container');

    rerender(<TripStatusPill trip={{ status: 'CONFIRMED', startDate: null }} />);
    expect(screen.getByText('Confirmada')).toBeInTheDocument();
    expect(container.querySelector('.bg-positive')).toBeInTheDocument();

    rerender(<TripStatusPill trip={{ status: 'COMPLETED', startDate: null }} />);
    expect(screen.getByText('Concluída')).toHaveClass('bg-surface-sunken');
  });
});
