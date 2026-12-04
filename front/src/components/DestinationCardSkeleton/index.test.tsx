import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DestinationCard from '@/components/DestinationCard';
import DestinationCardSkeleton from '@/components/DestinationCardSkeleton';
import { destinationSchema } from '@/services/destinations/schemas';
import { buildDestination, fromApi } from '@/test/fixtures';
import { renderWithProviders } from '@/test/render';

describe('DestinationCardSkeleton', () => {
  it('usa o mesmo layout do cartão carregado', () => {
    const skeleton = render(<DestinationCardSkeleton />).container.firstElementChild;
    const card = renderWithProviders(
      <DestinationCard destination={fromApi(destinationSchema, buildDestination())} />
    ).container.firstElementChild;

    expect(skeleton?.className).toBe(card?.className);
    expect(skeleton?.children[0]?.className).toBe(card?.children[0]?.className);
    expect(skeleton?.children[1]?.className).toBe(card?.children[1]?.className);
  });

  it('tem as linhas de nome, país e nota com a tipografia do cartão', () => {
    const { container } = render(<DestinationCardSkeleton />);

    expect(container.querySelector('.type-title')).toBeInTheDocument();
    expect(container.querySelector('.type-body-sm')).toBeInTheDocument();
    expect(container.querySelector('.type-number')).toBeInTheDocument();
  });
});
