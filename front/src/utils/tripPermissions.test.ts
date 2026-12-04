import { describe, expect, it } from 'vitest';
import { canEditTrip } from '@/utils/tripPermissions';

describe('canEditTrip', () => {
  it('libera dono e editor e barra quem só lê', () => {
    expect(canEditTrip('OWNER')).toBe(true);
    expect(canEditTrip('EDITOR')).toBe(true);
    expect(canEditTrip('VIEWER')).toBe(false);
  });
});
