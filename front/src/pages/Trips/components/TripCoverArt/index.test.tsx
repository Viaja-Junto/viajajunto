import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TripCoverArt from '@/pages/Trips/components/TripCoverArt';

const PHOTOS = ['https://fotos/1.jpg', 'https://fotos/2.jpg', 'https://fotos/3.jpg'];

describe('TripCoverArt', () => {
  it('empilha até 3 fotos, com a primeira por cima', () => {
    const { container } = render(<TripCoverArt photos={PHOTOS} hasStops pending={false} />);
    const sources = [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'));

    expect(sources).toEqual([...PHOTOS].reverse());
  });

  it('carregando, mostra o skeleton no lugar das fotos', () => {
    const { container } = render(<TripCoverArt photos={[]} hasStops pending />);

    expect(container.querySelector('img')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden');
  });

  it('com paradas sem foto, mostra o ícone de local; sem paradas, a jornada vazia', () => {
    const { container, rerender } = render(<TripCoverArt photos={[]} hasStops pending={false} />);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByText('Roteiro em aberto')).not.toBeInTheDocument();

    rerender(<TripCoverArt photos={[]} hasStops={false} pending={false} />);
    expect(screen.getByText('Roteiro em aberto')).toBeInTheDocument();
  });
});
