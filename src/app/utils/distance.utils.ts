import { ICoordinates } from '@interfaces/response-types'

/**
 * Calcule la distance entre deux points GPS en utilisant la formule de Haversine
 * @param coord1 Premier point (latitude, longitude)
 * @param coord2 Deuxième point (latitude, longitude)
 * @returns Distance en kilomètres
 */
export function calculateDistanceBetweenPoints(coord1: ICoordinates, coord2: ICoordinates): number {
  const R = 6371 // Rayon de la Terre en km
  const dLat = toRadians(coord2.latitude - coord1.latitude)
  const dLon = toRadians(coord2.longitude - coord1.longitude)

  const lat1 = toRadians(coord1.latitude)
  const lat2 = toRadians(coord2.latitude)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  return R * c
}

/**
 * Calcule la distance totale d'un parcours (route)
 * @param route Array de coordonnées GPS
 * @returns Distance totale en kilomètres (arrondie à 2 décimales)
 */
export function calculateRouteDistance(route: ICoordinates[]): number {
  if (route.length < 2) {
    return 0
  }

  let totalDistance = 0

  for (let i = 0; i < route.length - 1; i++) {
    totalDistance += calculateDistanceBetweenPoints(route[i], route[i + 1])
  }

  // Arrondir à 2 décimales
  return Math.round(totalDistance * 100) / 100
}

/**
 * Convertit des degrés en radians
 * @param degrees Angle en degrés
 * @returns Angle en radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}