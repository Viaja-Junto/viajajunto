import { geoEqualEarth, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countries110m from 'world-atlas/countries-110m.json';
import { COUNTRY_NUMERIC_CODE } from '@/constants/countryCodes';

/** Tamanho do desenho (o SVG escala pelo `viewBox`). */
const MAP_WIDTH = 960;
const MAP_HEIGHT = 470;

/** A Antártida ocupa a base inteira do mapa e ninguém viaja para lá pelo app. */
const ANTARCTICA = '010';

interface CountryShape {
  /** Código numérico ISO 3166-1, o id do país no `world-atlas`. */
  id: string;
  /** Contorno do país, pronto para o `d` de um `<path>`. */
  d: string;
}

/** Contornos dos países na projeção Equal Earth (áreas proporcionais), calculados uma vez. */
function buildWorldMap(): CountryShape[] {
  // O JSON do world-atlas é um TopoJSON; o pacote não traz tipos para ele.
  const topology = countries110m as unknown as Topology<{ countries: GeometryCollection }>;
  const shapes = feature(topology, topology.objects.countries).features.filter(
    (country) => country.id !== undefined && country.id !== ANTARCTICA
  );
  const projection = geoEqualEarth().fitSize([MAP_WIDTH, MAP_HEIGHT], {
    type: 'FeatureCollection',
    features: shapes,
  });
  const path = geoPath(projection);

  return shapes.flatMap((country) => {
    const d = path(country);
    return d ? [{ id: String(country.id), d }] : [];
  });
}

/** Ids do mapa dos países visitados, a partir do `countryCode` (2 letras) da API. */
function visitedMapIds(countryCodes: (string | null)[]) {
  return new Set(
    countryCodes.flatMap((code) => {
      const numeric = code ? COUNTRY_NUMERIC_CODE[code.toUpperCase()] : undefined;
      return numeric ? [numeric] : [];
    })
  );
}

export { buildWorldMap, MAP_HEIGHT, MAP_WIDTH, visitedMapIds };
export type { CountryShape };
