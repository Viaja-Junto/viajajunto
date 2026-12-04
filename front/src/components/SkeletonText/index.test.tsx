import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SkeletonText from '@/components/SkeletonText';

describe('SkeletonText', () => {
  it('ocupa a linha da tipografia real, com a barra na largura pedida', () => {
    const { container } = render(<SkeletonText typography="type-title" className="w-32" />);
    const line = container.firstElementChild;

    expect(line).toHaveClass('type-title');
    expect(line).toHaveAttribute('aria-hidden', 'true');
    expect(line?.firstElementChild).toHaveClass('h-[1em]', 'w-32', 'bg-surface-sunken');
  });
});
