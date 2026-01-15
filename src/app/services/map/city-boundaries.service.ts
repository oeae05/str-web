import { Injectable, inject } from '@angular/core';
import * as L from 'leaflet';
import { VectorTileService } from './vector-tile.service';

/**
 * Service responsible for managing city boundaries and geographic containment checks.
 */
@Injectable({ providedIn: 'root' })
export class CityBoundariesService {
  private readonly vectorTileService = inject(VectorTileService);
  private cityBoundaries: Map<
    string,
    { geom: GeoJSON.Geometry; geomSwap: GeoJSON.Geometry }
  > | null = null;

  async ensureCityBoundaries(): Promise<void> {
    if (this.cityBoundaries) return;
    try {
      const res = await fetch('/assets/cities-boundaries.json', { cache: 'no-store' });
      if (!res.ok) {
        this.cityBoundaries = new Map();
        return;
      }
      const gj = (await res.json()) as GeoJSON.FeatureCollection;
      const map = new Map<string, { geom: GeoJSON.Geometry; geomSwap: GeoJSON.Geometry }>();
      const features = Array.isArray(gj?.features) ? gj.features : [];
      for (const f of features) {
        const name = f?.properties?.['name'] || f?.properties?.['nom'] || f?.properties?.['NAME'];
        const geom = f?.geometry;
        if (!name || !geom) continue;
        if (geom.type !== 'Polygon' && geom.type !== 'MultiPolygon') continue;
        const nn = this.vectorTileService.normalizeName(String(name));
        const swap = (g: GeoJSON.Geometry): GeoJSON.Geometry => {
          if (!g) return g;
          if (g.type === 'Polygon') {
            return {
              type: 'Polygon',
              coordinates: (g as GeoJSON.Polygon).coordinates.map((ring) =>
                ring.map((c) => [c[1], c[0]]),
              ),
            } as GeoJSON.Polygon;
          }
          if (g.type === 'MultiPolygon') {
            return {
              type: 'MultiPolygon',
              coordinates: (g as GeoJSON.MultiPolygon).coordinates.map((poly) =>
                poly.map((ring) => ring.map((c) => [c[1], c[0]])),
              ),
            } as GeoJSON.MultiPolygon;
          }
          return g;
        };
        map.set(nn, { geom, geomSwap: swap(geom) });
      }
      this.cityBoundaries = map;
    } catch {
      this.cityBoundaries = new Map();
    }
  }

  cityContainsLatLng(city: string, latlng: L.LatLng): boolean {
    if (!this.cityBoundaries) return false;
    const nn = this.vectorTileService.normalizeName(city);
    const entry = this.cityBoundaries.get(nn);
    if (!entry) return false;
    const lonLat: [number, number] = [latlng.lng, latlng.lat];
    const latLon: [number, number] = [latlng.lat, latlng.lng];
    return (
      this.pointInFeature(lonLat, entry.geom) ||
      this.pointInFeature(latLon, entry.geom) ||
      this.pointInFeature(lonLat, entry.geomSwap) ||
      this.pointInFeature(latLon, entry.geomSwap)
    );
  }

  private pointInFeature(pt: [number, number], geom: GeoJSON.Geometry): boolean {
    if (!geom) return false;
    if (geom.type === 'Polygon')
      return this.pointInPolygonRings(
        pt,
        (geom as GeoJSON.Polygon).coordinates as unknown as [number, number][][],
      );
    if (geom.type === 'MultiPolygon')
      return (geom as GeoJSON.MultiPolygon).coordinates.some((poly) =>
        this.pointInPolygonRings(pt, poly as unknown as [number, number][][]),
      );
    return false;
  }

  private pointInPolygonRings(pt: [number, number], coordinates: [number, number][][]): boolean {
    if (!Array.isArray(coordinates) || coordinates.length === 0) return false;
    const outer = coordinates[0] as [number, number][];
    if (!this.inRing(pt, outer)) return false;
    for (let i = 1; i < coordinates.length; i++) {
      if (this.inRing(pt, coordinates[i] as [number, number][])) return false;
    }
    return true;
  }

  private inRing(pt: [number, number], ring: [number, number][]): boolean {
    const x = pt[0],
      y = pt[1];
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0],
        yi = ring[i][1];
      const xj = ring[j][0],
        yj = ring[j][1];
      const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi || 1e-12) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }
}
