import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import CountryMap from '@/pages/Profile/components/VisitedCountries/components/CountryMap';

describe('CountryMap', () => {
  it('pinta só os países visitados, e fica fora do leitor de tela', () => {
    const { container } = render(<CountryMap countryCodes={['BR', 'PT', null]} />);
    const svg = container.querySelector('svg');
    const painted = container.querySelectorAll('path.fill-secondary');

    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(painted).toHaveLength(2);
    expect(container.querySelectorAll('path.fill-surface-sunken').length).toBeGreaterThan(150);
  });
});
