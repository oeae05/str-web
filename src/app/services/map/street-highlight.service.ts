import { inject, Injectable } from '@angular/core';
import * as L from 'leaflet';
import { CityBoundariesService } from './city-boundaries.service';
import { VectorTileService, VectorTileLayer } from './vector-tile.service';
import { IStreet, IStreetSelection } from '@interfaces/street-types';

interface StreetInfoLayer extends L.Layer {
  __streetInfo?: IStreet;
}

/**
 * Service responsible for street highlighting and street-related operations.
 */
@Injectable({ providedIn: 'root' })
export class StreetHighlightService {
  private readonly cityBoundariesService = inject(CityBoundariesService);
  private readonly vectorTileService = inject(VectorTileService);
  private highlightedStreets: IStreet[] = [];
  private removedStreets: IStreet[] = [];

  clearStreetHighlights(streetHighlightLayer: L.LayerGroup | null) {
    streetHighlightLayer?.clearLayers();
    this.highlightedStreets = [];
    this.removedStreets = [];
  }

  async zoomToStreet(target: IStreet, map: L.Map): Promise<boolean> {
    const manifest = await this.vectorTileService.loadManifest();

    const targetStreetN = this.vectorTileService.normalizeName(target.street);
    const targetStreetNoPrefix = this.vectorTileService.removeStreetPrefix(targetStreetN);
    const tokens = targetStreetNoPrefix.split(' ').filter(Boolean);
    const targetCityN = this.vectorTileService.normalizeName(target.city || '');

    const bounds = L.latLngBounds([]);
    let found = false;

    for (const entry of manifest) {
      const x = Number(entry.x);
      if (!Number.isFinite(x)) continue;

      for (const file of entry.files || []) {
        const yStr = String(file).replace(/\.pbf$/i, '');
        const y = Number(yStr);
        if (!Number.isFinite(y)) continue;

        try {
          const tile = (await this.vectorTileService.loadTile(x, file)) as {
            layers: Record<string, VectorTileLayer>;
          };
          const placePoints = this.vectorTileService.extractPlacePoints(tile, x, y);
          const citiesInTile = placePoints.map((pp) => pp.name);

          const scanLayer = (layerName: string) => {
            const layer = tile.layers[layerName];
            if (!layer) return;
            const extent = layer.extent || 4096;

            for (let i = 0; i < layer.length; i++) {
              try {
                const feature = layer.feature(i);
                const props = feature.properties || {};
                const nm = this.vectorTileService.extractStreetName(props);
                if (!nm) continue;

                const norm = this.vectorTileService.normalizeName(nm);
                const normNoPrefix = this.vectorTileService.removeStreetPrefix(norm);

                // Check if all tokens from the search match the street name (without prefix)
                const matches = tokens.every((t) => normNoPrefix.includes(t));
                if (!matches) continue;

                const cityRawNorm = this.vectorTileService.normalizeName(
                  this.vectorTileService.extractCityName(props),
                );
                if (targetCityN) {
                  if (cityRawNorm) {
                    if (cityRawNorm !== targetCityN) continue;
                  } else {
                    const tileHasCity = citiesInTile
                      .map((c) => this.vectorTileService.normalizeName(c))
                      .some((cn) => cn === targetCityN);
                    if (!tileHasCity) continue;
                  }
                }

                const lines = feature.loadGeometry();
                for (const line of lines) {
                  for (const p of line) {
                    const ll = this.vectorTileService.toLatLng(p.x, p.y, x, y, extent);
                    bounds.extend(ll);
                  }
                }
                found = true;
              } catch {
                // Ignore feature errors
              }
            }
          };

          scanLayer('transportation');
          scanLayer('transportation_name');
        } catch {
          // Ignore tile errors
        }
      }
    }

    if (found && bounds.isValid()) {
      map.fitBounds(bounds.pad(0.1), { maxZoom: 17 });
      return true;
    }
    return false;
  }

  async renderStreetHighlight(
    target: IStreetSelection,
    map: L.Map,
    streetHighlightLayer: L.LayerGroup,
  ): Promise<boolean> {
    if (target?.city) {
      await this.cityBoundariesService.ensureCityBoundaries();
    }

    streetHighlightLayer.clearLayers();
    this.highlightedStreets = [];
    this.removedStreets = [];

    const { streetExact, cityExact } = this.parseTarget(target);
    const targetStreetN = this.vectorTileService.normalizeName(streetExact);
    const targetCityN = this.vectorTileService.normalizeName(cityExact);
    const bounds = L.latLngBounds([]);
    let found = false;

    const manifest = await this.vectorTileService.loadManifest();

    for (const entry of manifest) {
      const x = Number(entry.x);
      if (!Number.isFinite(x)) continue;

      for (const file of entry.files || []) {
        const yStr = String(file).replace(/\.pbf$/i, '');
        const y = Number(yStr);
        if (!Number.isFinite(y)) continue;

        try {
          const tile = (await this.vectorTileService.loadTile(x, file)) as {
            layers: Record<string, VectorTileLayer>;
          };
          const placePoints = this.vectorTileService.extractPlacePoints(tile, x, y);

          const processLayer = (layerName: string) => {
            const layer = tile.layers[layerName];
            if (!layer) return;
            const extent = layer.extent || 4096;

            for (let i = 0; i < layer.length; i++) {
              try {
                found =
                  this.processStreetFeature(
                    layer.feature(i),
                    x,
                    y,
                    extent,
                    targetStreetN,
                    targetCityN,
                    cityExact,
                    placePoints,
                    streetHighlightLayer,
                    bounds,
                  ) || found;
              } catch {
                // Ignore feature errors
              }
            }
          };

          processLayer('transportation');
          processLayer('transportation_name');
        } catch {
          // Ignore tile errors
        }
      }
    }

    if (found && bounds.isValid()) {
      map.fitBounds(bounds.pad(0.1), { maxZoom: 17 });
      return true;
    }
    return false;
  }

  private parseTarget(target: IStreetSelection): { streetExact: string; cityExact: string } {
    let streetExact = (target.street || '').trim();
    let cityExact = (target.city || '').trim();
    if (target.full && typeof target.full === 'string') {
      const parts = target.full.split(',').map((s) => s.trim());
      if (parts.length >= 1 && parts[0]) streetExact = parts[0];
      if (parts.length >= 2 && parts[1]) cityExact = parts[1];
    }
    return { streetExact, cityExact };
  }

  private processStreetFeature(
    feature: { properties: Record<string, unknown>; loadGeometry(): { x: number; y: number }[][] },
    x: number,
    y: number,
    extent: number,
    targetStreetN: string,
    targetCityN: string,
    cityExact: string,
    placePoints: { name: string; latlng: L.LatLng }[],
    streetHighlightLayer: L.LayerGroup,
    bounds: L.LatLngBounds,
  ): boolean {
    const props = feature.properties || {};
    const nm = this.vectorTileService.extractStreetName(props);
    if (!nm) return false;

    const norm = this.vectorTileService.normalizeName(nm);
    if (norm !== targetStreetN) return false;

    const cityRawStr = this.vectorTileService.extractCityName(props);
    const lines = feature.loadGeometry();
    let found = false;

    for (const line of lines) {
      const latlngs: L.LatLng[] = [];
      for (const p of line) {
        const ll = this.vectorTileService.toLatLng(p.x, p.y, x, y, extent);
        latlngs.push(ll);
      }
      if (latlngs.length === 0) continue;

      const centroid = this.calculateCentroid(latlngs);
      const matchedCity = this.determineCity(
        latlngs,
        targetCityN,
        cityExact,
        cityRawStr,
        placePoints,
        centroid,
        nm,
      );
      if (!matchedCity) continue;

      const drawRuns = (pts: L.LatLng[]) => {
        const poly = L.polyline(pts, { color: '#FF0000', weight: 3, opacity: 1 }).addTo(
          streetHighlightLayer,
        );
        (poly as StreetInfoLayer).__streetInfo = { street: nm, city: matchedCity };
        for (const ll of pts) bounds.extend(ll);
        this.highlightedStreets.push({ street: nm, city: matchedCity });
        found = true;
      };

      if (targetCityN && matchedCity) {
        this.drawCityFilteredSegments(latlngs, matchedCity, drawRuns);
      } else {
        drawRuns(latlngs);
      }
    }
    return found;
  }

  private calculateCentroid(latlngs: L.LatLng[]): L.LatLng {
    const c = latlngs.reduce((acc, v) => ({ lat: acc.lat + v.lat, lng: acc.lng + v.lng }), {
      lat: 0,
      lng: 0,
    });
    return L.latLng(c.lat / latlngs.length, c.lng / latlngs.length);
  }

  private determineCity(
    latlngs: L.LatLng[],
    targetCityN: string,
    cityExact: string,
    cityRawStr: string,
    placePoints: { name: string; latlng: L.LatLng }[],
    centroid: L.LatLng,
    streetName: string,
  ): string | undefined {
    if (targetCityN) {
      const insideAny = latlngs.some((p) =>
        this.cityBoundariesService.cityContainsLatLng(cityExact, p),
      );
      if (!insideAny) {
        this.removedStreets.push({ street: streetName, city: cityRawStr || undefined });
        return undefined;
      }
      return cityExact;
    }
    return cityRawStr || this.vectorTileService.findNearestPlace(placePoints, centroid);
  }

  private drawCityFilteredSegments(
    latlngs: L.LatLng[],
    matchedCity: string,
    drawRuns: (pts: L.LatLng[]) => void,
  ) {
    const inside: boolean[] = latlngs.map((p) =>
      this.cityBoundariesService.cityContainsLatLng(matchedCity, p),
    );
    let run: L.LatLng[] = [];
    for (let i = 0; i < latlngs.length; i++) {
      if (inside[i]) {
        run.push(latlngs[i]);
      } else if (run.length >= 2) {
        drawRuns(run);
        run = [];
      } else {
        run = [];
      }
    }
    if (run.length >= 2) drawRuns(run);
  }

  filterHighlightedByCity(
    targetCity: string | undefined,
    streetHighlightLayer: L.LayerGroup | null,
  ): IStreet[] {
    if (!streetHighlightLayer || !targetCity) {
      this.removedStreets = [];
      return [];
    }

    const targetCityN = this.vectorTileService.normalizeName(targetCity);
    const removed: IStreet[] = [];

    streetHighlightLayer.eachLayer((layer) => {
      const info = (layer as unknown as StreetInfoLayer).__streetInfo as IStreet | undefined;
      if (!info) return;
      const cN = this.vectorTileService.normalizeName(info.city || '');
      if (cN !== targetCityN) {
        removed.push({ street: info.street, city: info.city });
        layer.remove();
      }
    });

    const keptMap = new Map<string, IStreet>();
    streetHighlightLayer.eachLayer((layer) => {
      const info = (layer as unknown as StreetInfoLayer).__streetInfo as IStreet | undefined;
      if (!info) return;
      const key = `${this.vectorTileService.normalizeName(info.street)}||${this.vectorTileService.normalizeName(info.city || '')}`;
      keptMap.set(key, { street: info.street, city: info.city });
    });
    this.highlightedStreets = Array.from(keptMap.values());
    this.removedStreets = removed;
    return removed;
  }

  getHighlightedStreets(streetHighlightLayer: L.LayerGroup | null): IStreet[] {
    if (streetHighlightLayer) {
      const keptMap = new Map<string, IStreet>();
      streetHighlightLayer.eachLayer((layer) => {
        const info = (layer as unknown as StreetInfoLayer).__streetInfo as IStreet | undefined;
        if (!info) return;
        const key = `${this.vectorTileService.normalizeName(info.street)}||${this.vectorTileService.normalizeName(info.city || '')}`;
        keptMap.set(key, { street: info.street, city: info.city });
      });
      return Array.from(keptMap.values());
    }

    return this.deduplicateStreets(this.highlightedStreets);
  }

  getRemovedStreets(): IStreet[] {
    return this.deduplicateStreets(this.removedStreets);
  }

  private deduplicateStreets(streets: IStreet[]): IStreet[] {
    const seen = new Set<string>();
    const out: IStreet[] = [];
    for (const s of streets) {
      const key = `${(s.street || '').trim().toLowerCase()}||${(s.city || '').trim().toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(s);
    }
    return out;
  }
}
