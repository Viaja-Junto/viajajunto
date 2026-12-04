import { describe, expect, it } from 'vitest';
import { buildWorldMap, visitedMapIds } from '@/utils/worldMap';

describe('buildWorldMap', () => {
  it('desenha os países, sem a Antártida', () => {
    const shapes = buildWorldMap();
    const ids = shapes.map((shape) => shape.id);

    expect(shapes.length).toBeGreaterThan(150);
    expect(ids).toContain('076');
    expect(ids).not.toContain('010');
    expect(shapes.every((shape) => shape.d.startsWith('M'))).toBe(true);
  });
});

describe('visitedMapIds', () => {
  it('converte o código de 2 letras da API no id do mapa e ignora o que não conhece', () => {
    expect(visitedMapIds(['BR', 'ar', null, 'XX'])).toEqual(new Set(['076', '032']));
  });
});
