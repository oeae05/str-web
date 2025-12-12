import { Injectable } from '@angular/core'
import * as L from 'leaflet'

export interface TileManifestEntry {
  x: string
  files: string[]
}

export interface PlacePoint {
  name: string
  latlng: L.LatLng
}

export interface VectorTileFeature {
  properties: Record<string, unknown>
  loadGeometry(): { x: number; y: number }[][]
}

export interface VectorTileLayer {
  extent?: number
  length: number
  feature(index: number): VectorTileFeature
}

/**
 * Service for loading and processing vector tiles (PBF format).
 */
@Injectable({ providedIn: 'root' })
export class VectorTileService {
  private readonly base = '/assets/tiles_strasbourg/14'
  private readonly Z = 14
  private readonly worldSize = 4096 * Math.pow(2, this.Z)

  async loadManifest(): Promise<TileManifestEntry[]> {
    return fetch(`${this.base}/tiles-manifest.json`)
      .then(r => (r.ok ? r.json() : []))
      .catch(() => [])
  }

  async loadTile(x: number, y: string): Promise<unknown> {
    const pbfMod = await import('pbf')
    const vtMod = await import('@mapbox/vector-tile')
    const Pbf = pbfMod.default || pbfMod
    const VectorTile = vtMod.VectorTile

    const buf = await fetch(`${this.base}/${x}/${y}`).then(r => r.arrayBuffer())
    return new VectorTile(new Pbf(buf))
  }

  toLatLng(px: number, py: number, x: number, y: number, extent: number): L.LatLng {
    const X = x * extent + px
    const Y = y * extent + py
    const lng = (X / this.worldSize) * 360 - 180
    const n = Math.PI - (2 * Math.PI * Y) / this.worldSize
    const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
    return L.latLng(lat, lng)
  }

  extractPlacePoints(
    tile: { layers: Record<string, VectorTileLayer> },
    x: number,
    y: number,
  ): PlacePoint[] {
    const placePoints: PlacePoint[] = []
    const placeLayer = tile.layers['place']
    if (!placeLayer) return placePoints

    const extentP = placeLayer.extent || 4096
    for (let i = 0; i < placeLayer.length; i++) {
      try {
        const f = placeLayer.feature(i)
        const props = f.properties || {}
        const cls = props['class'] ? String(props['class']).toLowerCase() : ''
        if (
          ['ville', 'city', 'town', 'village', 'hamlet', 'suburb', 'neighbourhood'].includes(cls)
        ) {
          const nm = (props['name'] || props['name:fr'] || props['name:en']) as string | undefined
          if (nm) {
            const geom = f.loadGeometry()
            if (geom && geom[0] && geom[0][0]) {
              const p = geom[0][0]
              const ll = this.toLatLng(p.x, p.y, x, y, extentP)
              placePoints.push({ name: String(nm), latlng: ll })
            }
          }
        }
      } catch {
        // Ignore feature errors
      }
    }
    return placePoints
  }

  findNearestPlace(placePoints: PlacePoint[], target: L.LatLng): string | undefined {
    let best: { name: string; d2: number } | undefined
    for (const pp of placePoints) {
      const dLat = target.lat - pp.latlng.lat
      const dLng = target.lng - pp.latlng.lng
      const d2 = dLat * dLat + dLng * dLng
      if (!best || d2 < best.d2) best = { name: pp.name, d2 }
    }
    return best?.name
  }

  extractStreetName(props: Record<string, unknown>): string {
    const rawName =
      props['name'] || props['name:fr'] || props['name:en'] || props['ref'] || props['label'] || ''
    return String(rawName || '').trim()
  }

  extractCityName(props: Record<string, unknown>): string {
    const cityRaw = props['addr:city'] ?? props['is_in:city'] ?? props['city']
    return cityRaw ? String(cityRaw) : ''
  }

  normalizeName(s: string): string {
    return (s || '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
  }
}
