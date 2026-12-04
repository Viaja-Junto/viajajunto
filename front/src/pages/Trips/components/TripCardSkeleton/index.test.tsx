import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TRIP_CARD_CLASSES } from '@/pages/Trips/components/TripCard/styles';
import TripCardSkeleton from '@/pages/Trips/components/TripCardSkeleton';

describe('TripCardSkeleton', () => {
  it('usa o mesmo layout do TripCard', () => {
    const { container } = render(<TripCardSkeleton />);
    const root = container.firstElementChild;

    expect(root).toHaveClass(...TRIP_CARD_CLASSES.root.split(' '));
    expect(root?.firstElementChild).toHaveClass(...TRIP_CARD_CLASSES.cover.split(' '));
    expect(root?.lastElementChild).toHaveClass(...TRIP_CARD_CLASSES.footer.split(' '));
    expect(root).toHaveAttribute('aria-hidden');
  });
});
