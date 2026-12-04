import { describe, expect, it } from 'vitest';
import { getInitials } from '@/utils/initials';

describe('getInitials', () => {
  it('usa o primeiro e o último nome', () => {
    expect(getInitials('Ana Maria Souza')).toBe('AS');
    expect(getInitials('  bruno  ')).toBe('B');
    expect(getInitials('élio lima')).toBe('ÉL');
  });

  it('usa "?" sem nome', () => {
    expect(getInitials('   ')).toBe('?');
  });
});
