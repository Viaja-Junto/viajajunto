import { buildWorldMap, MAP_HEIGHT, MAP_WIDTH, visitedMapIds } from '@/utils/worldMap';
import { cn } from '@/utils/cn';

/** Os contornos não mudam: calculados uma vez, quando o código do perfil carrega. */
const SHAPES = buildWorldMap();

interface CountryMapProps {
  /** `countryCode` (2 letras) dos países visitados. */
  countryCodes: (string | null)[];
}

/**
 * Mapa-múndi com os países visitados em laranja. É só ilustração: a lista ao lado diz os mesmos
 * países em texto, então o leitor de tela pula o desenho.
 */
function CountryMap({ countryCodes }: CountryMapProps) {
  const visited = visitedMapIds(countryCodes);

  return (
    <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden className="h-auto w-full">
      {SHAPES.map((shape) => (
        <path
          key={shape.id}
          d={shape.d}
          className={cn(
            'stroke-surface [stroke-width:0.6] transition-colors duration-(--vj-duration)',
            visited.has(shape.id) ? 'fill-secondary' : 'fill-surface-sunken'
          )}
        />
      ))}
    </svg>
  );
}

export default CountryMap;
