import { describe, expect, it } from 'vitest';
import { cn } from '@/utils/cn';

describe('cn', () => {
  it('junta classes condicionais e resolve conflitos do Tailwind', () => {
    const flags = { active: true, hidden: false };

    expect(cn('px-2 text-sm', flags.active && 'px-4', flags.hidden && 'hidden')).toBe(
      'text-sm px-4'
    );
  });
});
