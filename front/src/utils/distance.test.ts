import { describe, expect, it } from 'vitest';
import { formatStraightLine, straightLineKm } from '@/utils/distance';

const PORTO_ALEGRE = { latitude: -30.0346, longitude: -51.2177 };
const GRAMADO = { latitude: -29.378, longitude: -50.876 };

describe('distance', () => {
  it('calcula a distância em linha reta em km inteiros', () => {
    expect(straightLineKm(PORTO_ALEGRE, GRAMADO)).toBe(80);
    expect(straightLineKm(GRAMADO, PORTO_ALEGRE)).toBe(80);
    expect(straightLineKm(GRAMADO, GRAMADO)).toBe(0);
  });

  it('rotula sempre como "em linha reta"', () => {
    expect(formatStraightLine(80)).toBe('80 km em linha reta');
    expect(formatStraightLine(1250)).toBe('1.250 km em linha reta');
    expect(formatStraightLine(0)).toBe('menos de 1 km em linha reta');
  });
});
