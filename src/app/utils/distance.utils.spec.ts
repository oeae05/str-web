import { calculateDistanceBetweenPoints, calculateRouteDistance } from './distance.utils';
import { ICoordinates } from '@interfaces/response-types';

describe('distance.utils', () => {
  // --------------------
  // calculateDistanceBetweenPoints (Haversine)
  // --------------------
  describe('calculateDistanceBetweenPoints', () => {
    it('should return 0 for identical coordinates', () => {
      const coord: ICoordinates = { latitude: 48.8566, longitude: 2.3522 }; // Paris

      const result = calculateDistanceBetweenPoints(coord, coord);

      expect(result).toBe(0);
    });

    it('should calculate correct distance between Paris and Lyon (~392 km)', () => {
      const paris: ICoordinates = { latitude: 48.8566, longitude: 2.3522 };
      const lyon: ICoordinates = { latitude: 45.764, longitude: 4.8357 };

      const result = calculateDistanceBetweenPoints(paris, lyon);

      // Distance reelle environ 392 km, tolerance de 5%
      expect(result).toBeGreaterThan(390);
      expect(result).toBeLessThan(400);
    });

    it('should calculate correct distance between Strasbourg and Paris (~398 km)', () => {
      const strasbourg: ICoordinates = { latitude: 48.5734, longitude: 7.7521 };
      const paris: ICoordinates = { latitude: 48.8566, longitude: 2.3522 };

      const result = calculateDistanceBetweenPoints(strasbourg, paris);

      expect(result).toBeGreaterThan(390);
      expect(result).toBeLessThan(410);
    });

    it('should calculate short distances correctly (~100m)', () => {
      const point1: ICoordinates = { latitude: 48.8566, longitude: 2.3522 };
      const point2: ICoordinates = { latitude: 48.8575, longitude: 2.3522 }; // ~100m au nord

      const result = calculateDistanceBetweenPoints(point1, point2);

      expect(result).toBeGreaterThan(0.09);
      expect(result).toBeLessThan(0.11);
    });

    it('should be symmetric (A->B = B->A)', () => {
      const paris: ICoordinates = { latitude: 48.8566, longitude: 2.3522 };
      const lyon: ICoordinates = { latitude: 45.764, longitude: 4.8357 };

      const distanceAB = calculateDistanceBetweenPoints(paris, lyon);
      const distanceBA = calculateDistanceBetweenPoints(lyon, paris);

      expect(distanceAB).toBeCloseTo(distanceBA, 10);
    });

    it('should handle equator coordinates', () => {
      const point1: ICoordinates = { latitude: 0, longitude: 0 };
      const point2: ICoordinates = { latitude: 0, longitude: 1 };

      const result = calculateDistanceBetweenPoints(point1, point2);

      // 1 degre a l'equateur = environ 111 km
      expect(result).toBeGreaterThan(110);
      expect(result).toBeLessThan(112);
    });

    it('should handle negative coordinates (southern hemisphere)', () => {
      const sydney: ICoordinates = { latitude: -33.8688, longitude: 151.2093 };
      const melbourne: ICoordinates = { latitude: -37.8136, longitude: 144.9631 };

      const result = calculateDistanceBetweenPoints(sydney, melbourne);

      // Distance Sydney-Melbourne environ 714 km
      expect(result).toBeGreaterThan(700);
      expect(result).toBeLessThan(730);
    });
  });

  // --------------------
  // calculateRouteDistance
  // --------------------
  describe('calculateRouteDistance', () => {
    it('should return 0 for empty route', () => {
      const result = calculateRouteDistance([]);

      expect(result).toBe(0);
    });

    it('should return 0 for single point route', () => {
      const route: ICoordinates[] = [{ latitude: 48.8566, longitude: 2.3522 }];

      const result = calculateRouteDistance(route);

      expect(result).toBe(0);
    });

    it('should calculate distance for 2 points', () => {
      const route: ICoordinates[] = [
        { latitude: 48.8566, longitude: 2.3522 }, // Paris
        { latitude: 45.764, longitude: 4.8357 }, // Lyon
      ];

      const result = calculateRouteDistance(route);

      expect(result).toBeGreaterThan(390);
      expect(result).toBeLessThan(400);
    });

    it('should sum distances for multiple points', () => {
      // Paris -> Lyon -> Marseille
      const route: ICoordinates[] = [
        { latitude: 48.8566, longitude: 2.3522 }, // Paris
        { latitude: 45.764, longitude: 4.8357 }, // Lyon
        { latitude: 43.2965, longitude: 5.3698 }, // Marseille
      ];

      const parisLyon = calculateDistanceBetweenPoints(route[0], route[1]);
      const lyonMarseille = calculateDistanceBetweenPoints(route[1], route[2]);
      const expectedTotal = Math.round((parisLyon + lyonMarseille) * 100) / 100;

      const result = calculateRouteDistance(route);

      expect(result).toBe(expectedTotal);
    });

    it('should round to 2 decimal places', () => {
      const route: ICoordinates[] = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8567, longitude: 2.3523 },
      ];

      const result = calculateRouteDistance(route);

      // Verifie que le resultat a au plus 2 decimales
      const decimals = result.toString().split('.')[1];
      if (decimals) {
        expect(decimals.length).toBeLessThanOrEqual(2);
      }
    });

    it('should handle circular route (return to start)', () => {
      const start: ICoordinates = { latitude: 48.8566, longitude: 2.3522 };
      const route: ICoordinates[] = [
        start,
        { latitude: 48.86, longitude: 2.36 },
        { latitude: 48.85, longitude: 2.36 },
        start, // Retour au depart
      ];

      const result = calculateRouteDistance(route);

      expect(result).toBeGreaterThan(0);
    });

    it('should handle very long routes', () => {
      // Route avec 100 points
      const route: ICoordinates[] = [];
      for (let i = 0; i < 100; i++) {
        route.push({
          latitude: 48.8566 + i * 0.001,
          longitude: 2.3522 + i * 0.001,
        });
      }

      const result = calculateRouteDistance(route);

      expect(result).toBeGreaterThan(0);
      expect(typeof result).toBe('number');
      expect(isNaN(result)).toBeFalse();
    });
  });
});
