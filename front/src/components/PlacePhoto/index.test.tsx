import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PlacePhoto from '@/components/PlacePhoto';

const PHOTO_URL = 'https://fotos.exemplo/gramado.jpg';

describe('PlacePhoto', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('mostra o brilho de carregamento até a foto chegar e depois a revela', () => {
    const { container } = render(<PlacePhoto src={PHOTO_URL} alt="Foto de Gramado" />);
    const image = screen.getByRole('img', { name: 'Foto de Gramado' });

    expect(image).toHaveAttribute('src', PHOTO_URL);
    expect(image).toHaveClass('opacity-0');
    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument();

    fireEvent.load(image);

    expect(image).toHaveClass('opacity-100');
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument();
  });

  it('já mostra a foto que veio do cache do navegador', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(1280);

    render(<PlacePhoto src={PHOTO_URL} alt="Foto de Gramado" />);

    expect(screen.getByRole('img', { name: 'Foto de Gramado' })).toHaveClass('opacity-100');
  });

  it('troca pelo substituto quando a foto falha', () => {
    const { container } = render(<PlacePhoto src={PHOTO_URL} alt="Foto de Gramado" />);

    fireEvent.error(screen.getByRole('img', { name: 'Foto de Gramado' }));

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('sem foto mostra um substituto decorativo, fora da árvore de acessibilidade', () => {
    const { container } = render(<PlacePhoto src={null} alt="Foto de Gramado" />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
});
