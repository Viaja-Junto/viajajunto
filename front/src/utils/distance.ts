/** Raio médio da Terra, em km (o mesmo das contas de haversine de mapas e GPS). */
const EARTH_RADIUS_KM = 6371;

interface Coordinates {
  latitude: number;
  longitude: number;
}

const NUMBER_FORMAT = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

function toRadians(degrees: number) {
  return (degrees * Math.PI) / 180;
}

/**
 * Distância em linha reta (haversine), arredondada em km. É a única conta que o front faz: na
 * estrada, a distância é maior, por isso ela sempre aparece com "em linha reta".
 */
function straightLineKm(from: Coordinates, to: Coordinates) {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLon = toRadians(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(dLon / 2) ** 2;

  return Math.round(2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a)));
}

/** "80 km em linha reta", "1.250 km em linha reta" ou "menos de 1 km em linha reta". */
function formatStraightLine(km: number) {
  if (km < 1) {
    return 'menos de 1 km em linha reta';
  }

  return `${NUMBER_FORMAT.format(km)} km em linha reta`;
}

export { formatStraightLine, straightLineKm };
export type { Coordinates };
