import { ICoordinates } from '@interfaces/response-types';

export function calculateDistanceBetweenPoints(coord1: ICoordinates, coord2: ICoordinates): number {
  const R = 6371; // Earth radius in km
  const dLat = toRadians(coord2.latitude - coord1.latitude);
  const dLon = toRadians(coord2.longitude - coord1.longitude);

  const lat1 = toRadians(coord1.latitude);
  const lat2 = toRadians(coord2.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export function calculateRouteDistance(route: ICoordinates[]): number {
  if (route.length < 2) {
    return 0;
  }

  let totalDistance = 0;

  for (let i = 0; i < route.length - 1; i++) {
    totalDistance += calculateDistanceBetweenPoints(route[i], route[i + 1]);
  }

  // Round to 2 decimal places
  return Math.round(totalDistance * 100) / 100;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}
