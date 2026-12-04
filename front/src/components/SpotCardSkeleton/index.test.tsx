import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SpotCard from '@/components/SpotCard';
import { SPOT_CARD_CLASSES } from '@/components/SpotCard/styles';
import SpotCardSkeleton from '@/components/SpotCardSkeleton';
import { touristSpotSchema } from '@/services/touristSpots/schemas';
import { buildTouristSpot, fromApi } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';

describe('SpotCardSkeleton', () => {
  it('usa o mesmo layout do cartão carregado', () => {
    const skeleton = render(<SpotCardSkeleton />).container.firstElementChild;
    const card = renderWithProviders(
      <SpotCard spot={fromApi(touristSpotSchema, buildTouristSpot())} />
    ).container.firstElementChild;

    for (const className of SPOT_CARD_CLASSES.root.split(' ')) {
      expect(skeleton).toHaveClass(className);
      expect(card).toHaveClass(className);
    }
    expect(skeleton?.children[1]?.className).toBe(card?.children[1]?.className);
  });

  it('tem uma linha para cada texto do cartão', () => {
    const { container } = render(<SpotCardSkeleton />);

    expect(container.querySelectorAll('.type-title, .type-body-sm, .type-number')).toHaveLength(3);
  });
});
