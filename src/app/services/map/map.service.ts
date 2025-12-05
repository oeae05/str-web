import { inject, Injectable } from '@angular/core'
import * as L from 'leaflet'
import { environment } from '@env/environment'
import {
  ICoordinates,
  IEquipment,
  IEquipmentPlacement,
  IPointOfInterest,
} from '@interfaces/response-types'
import { toSignal } from '@angular/core/rxjs-interop'
import { map } from 'rxjs'
import { ApiService } from '../API/api'
import { BehaviorSubject } from 'rxjs'
interface StreetInfoLayer extends L.Layer {
  __streetInfo?: { street: string; city?: string }
}

@Injectable({ providedIn: 'root' })
export class MapService {
  private map: L.Map | null = null
  private poiLayer: L.LayerGroup | null = null
  private zoneLayer: L.LayerGroup | null = null
  private routeLayer: L.LayerGroup | null = null
  private equipmentLayer: L.LayerGroup | null = null
  private poiMarkers = new Map<number, L.Marker>()
  private streetHighlightLayer: L.LayerGroup | null = null
  private highlightedStreets: { street: string; city?: string }[] = []
  private removedStreets: { street: string; city?: string }[] = []

  private readonly apiService = inject(ApiService)
  private readonly baseUrl = environment.apiUrl.replace(/\/$/, '')

  private mapSubject = new BehaviorSubject<L.Map | null>(null)

  pois = toSignal(
    this.apiService.get<IPointOfInterest[]>('interest-points').pipe(map(res => res.data ?? [])),
    { initialValue: [] },
  )

  equipementList = toSignal(
    this.apiService.get<IEquipment[]>('equipments').pipe(map(res => res.data ?? [])),
    { initialValue: [] },
  )

  /**
   * Attach a Leaflet map instance (or detach with null).
   * Ensures existing poiLayer is attached to the active map and markers are re-rendered.
   */
  setMap(map: L.Map | null) {
    if (map === this.map) return

    const prevMap = this.map
    this.map = map
    this.mapSubject.next(this.map)

    if (!this.map) {
      if (this.poiLayer && prevMap && prevMap.hasLayer(this.poiLayer)) {
        this.poiLayer.remove()
      }
      if (this.streetHighlightLayer && prevMap && prevMap.hasLayer(this.streetHighlightLayer)) {
        this.streetHighlightLayer.remove()
      }
      if (this.zoneLayer && prevMap && prevMap.hasLayer(this.zoneLayer)) {
        this.zoneLayer.remove()
      }
      if (this.routeLayer && prevMap && prevMap.hasLayer(this.routeLayer)) {
        this.routeLayer.remove()
      }
      if (this.equipmentLayer && prevMap && prevMap.hasLayer(this.equipmentLayer)) {
        this.equipmentLayer.remove()
      }
      this.highlightedStreets = []
      this.removedStreets = []
      return
    }

    if (!this.poiLayer) {
      this.poiLayer = L.layerGroup().addTo(this.map)
    } else if (!this.map.hasLayer(this.poiLayer)) {
      this.poiLayer.addTo(this.map)
    }

    if (!this.streetHighlightLayer) {
      this.streetHighlightLayer = L.layerGroup().addTo(this.map)
    } else if (!this.map.hasLayer(this.streetHighlightLayer)) {
      this.streetHighlightLayer.addTo(this.map)
    }

    if (!this.zoneLayer) {
      this.zoneLayer = L.layerGroup().addTo(this.map)
    } else if (!this.map.hasLayer(this.zoneLayer)) {
      this.zoneLayer.addTo(this.map)
    }

    if (!this.routeLayer) {
      this.routeLayer = L.layerGroup().addTo(this.map)
    } else if (!this.map.hasLayer(this.routeLayer)) {
      this.routeLayer.addTo(this.map)
    }

    if (!this.equipmentLayer) {
      this.equipmentLayer = L.layerGroup().addTo(this.map)
    } else if (!this.map.hasLayer(this.equipmentLayer)) {
      this.equipmentLayer.addTo(this.map)
    }

    const currentPois = this.pois()
    if (currentPois && currentPois.length) {
      this.addPOIMarkers(currentPois)
    } else {
      this.map.invalidateSize()
    }
  }

  getMap() {
    return this.mapSubject.asObservable()
  }

  clearAllLayers() {
    this.poiLayer?.clearLayers()
    this.zoneLayer?.clearLayers()
    this.routeLayer?.clearLayers()
    this.equipmentLayer?.clearLayers()
  }

  addEquipmentMarkers(equipments: IEquipmentPlacement[]) {
    if (!this.map) return
    this.equipmentLayer ??= L.layerGroup().addTo(this.map)
    this.equipmentLayer.clearLayers()

    equipments.forEach(equipmentPlacement => {
      console.log('Processing placement:', equipmentPlacement)
      if (equipmentPlacement.coordinates) {
        const equipment = this.equipementList().find(e => e.id === equipmentPlacement.equipmentId)
        console.log(`Looking for equipment ID ${equipmentPlacement.equipmentId}, found:`, equipment)

        if (equipment) {
          const iconUrl = `${this.baseUrl}/uploads/${equipment.image}`
          console.log('Creating marker with icon:', iconUrl)
          const customIcon = L.icon({
            iconUrl: iconUrl,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            popupAnchor: [0, -40],
          })

          const marker = L.marker(
            [equipmentPlacement.coordinates.latitude, equipmentPlacement.coordinates.longitude],
            { icon: customIcon },
          )

          const popupHtml = this.buildEquipmentPopupHtml(equipment, equipmentPlacement.quantity)
          marker.bindPopup(popupHtml)

          marker.addTo(this.equipmentLayer!)
        }
      }
    })

    this.map.invalidateSize()
  }

  addPOIMarkers(pois: IPointOfInterest[]) {
    if (!this.map) return

    this.poiLayer ??= L.layerGroup().addTo(this.map)
    this.poiLayer.clearLayers()
    this.poiMarkers.clear()

    pois.forEach(poi => this.addSinglePOIMarker(poi))

    this.map.invalidateSize()
  }
  async zoomToStreet(target: { street: string; city?: string }): Promise<boolean> {
    if (!this.map) return false

    const pbfMod = await import('pbf')
    const vtMod = await import('@mapbox/vector-tile')
    const Pbf = pbfMod.default || pbfMod
    const VectorTile = vtMod.VectorTile

    const base = '/assets/tiles_strasbourg/14'
    const manifest: { x: string; files: string[] }[] = await fetch(`${base}/tiles-manifest.json`)
      .then(r => (r.ok ? r.json() : []))
      .catch(() => [])

    const targetStreetN = this.normalizeName(target.street)
    const tokens = targetStreetN.split(' ').filter(Boolean)
    const targetCityN = this.normalizeName(target.city || '')

    const Z = 14
    const worldSize = 4096 * Math.pow(2, Z) // extent * 2^z
    const bounds = L.latLngBounds([])

    const cityMatches = (cityCandidates: string[]): boolean => {
      if (!targetCityN) return true
      const any = cityCandidates
        .map(c => this.normalizeName(c))
        .some(cn => cn.includes(targetCityN) || targetCityN.includes(cn))
      return any
    }

    const toLatLng = (px: number, py: number, x: number, y: number, extent: number) => {
      const X = x * extent + px
      const Y = y * extent + py
      const lng = (X / worldSize) * 360 - 180
      const n = Math.PI - (2 * Math.PI * Y) / worldSize
      const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
      return L.latLng(lat, lng)
    }

    let found = false

    for (const entry of manifest) {
      const x = Number(entry.x)
      if (!Number.isFinite(x)) continue

      for (const file of entry.files || []) {
        const yStr = String(file).replace(/\.pbf$/i, '')
        const y = Number(yStr)
        if (!Number.isFinite(y)) continue

        try {
          const buf = await fetch(`${base}/${x}/${file}`).then(r => r.arrayBuffer())
          const tile = new VectorTile(new Pbf(buf))

          // Tenter de déduire la ville via la couche "place"
          const citiesInTile: string[] = []
          const placeLayer = tile.layers['place']
          if (placeLayer) {
            for (let i = 0; i < placeLayer.length; i++) {
              try {
                const f = placeLayer.feature(i)
                const props = f.properties || {}
                const cls = (props['class'] ? String(props['class']).toLowerCase() : '')
                if (['ville','city','town','village','hamlet','suburb','neighbourhood'].includes(cls)) {
                  const nm = props['name'] || props['name:fr'] || props['name:en']
                  if (nm) citiesInTile.push(String(nm))
                }
              } catch (err) {
                console.debug('place layer feature error', err)
              }
            }
          }

          const scanLayer = async (layerName: string) => {
            const layer = tile.layers[layerName]
            if (!layer) return
            const extent = layer.extent || 4096

            for (let i = 0; i < layer.length; i++) {
              try {
                const feature = layer.feature(i)
                const props = feature.properties || {}

                // Récupérer le nom de voie
                const rawName =
                  props['name'] ||
                  props['name:fr'] ||
                  props['name:en'] ||
                  props['ref'] ||
                  props['label'] ||
                  ''
                const nm = String(rawName || '').trim()
                if (!nm) continue

                const norm = this.normalizeName(nm)
                if (!tokens.every(t => norm.includes(t))) continue

                // Filtre ville si renseignée
                const cityRaw = props['addr:city'] ?? props['is_in:city'] ?? props['city']
                const cityCandidates = [
                  ...(cityRaw ? [String(cityRaw)] : []),
                  ...citiesInTile,
                ]
                if (!cityMatches(cityCandidates)) continue

                // Géométrie -> bounds
                const lines: { x: number; y: number }[][] = feature.loadGeometry()
                for (const line of lines) {
                  for (const p of line) {
                    const ll = toLatLng(p.x, p.y, x, y, extent)
                    bounds.extend(ll)
                  }
                }
                found = true
              } catch (err) {
                console.debug('scanLayer feature error', err)
              }
            }
          }

          // Les routes sont généralement dans "transportation"
          await scanLayer('transportation')
          // Selon le style, certains noms/segments peuvent aussi se trouver ici
          await scanLayer('transportation_name')
        } catch (err) {
          console.debug('tile error', err)
        }
      }
    }

    if (found && bounds.isValid()) {
      this.map.fitBounds(bounds.pad(0.1), { maxZoom: 17 })
      return true
    }
    return false
  }

  /**
   * Render only the selected street geometry as a dedicated highlight overlay.
   * Clears any previous street highlight before drawing.
   */
  async renderStreetHighlight(target: { street: string; city?: string; full?: string }): Promise<boolean> {
    if (!this.map) return false

    // Prepare/clear layer
    this.streetHighlightLayer ??= L.layerGroup().addTo(this.map)
    this.streetHighlightLayer.clearLayers()
    this.highlightedStreets = []
    this.removedStreets = []

    const pbfMod = await import('pbf')
    const vtMod = await import('@mapbox/vector-tile')
    const Pbf = pbfMod.default || pbfMod
    const VectorTile = vtMod.VectorTile

    const base = '/assets/tiles_strasbourg/14'
    const manifest: { x: string; files: string[] }[] = await fetch(`${base}/tiles-manifest.json`)
      .then(r => (r.ok ? r.json() : []))
      .catch(() => [])

    // Prefer exact match using the full suggestion string "Street, City" if provided
    let streetExact = (target.street || '').trim()
    let cityExact = (target.city || '').trim()
    if (target.full && typeof target.full === 'string') {
      const parts = target.full.split(',').map(s => s.trim())
      if (parts.length >= 1 && parts[0]) streetExact = parts[0]
      if (parts.length >= 2 && parts[1]) cityExact = parts[1]
    }
    const targetStreetN = this.normalizeName(streetExact)
    const targetCityN = this.normalizeName(cityExact)

    const Z = 14
    const worldSize = 4096 * Math.pow(2, Z)
    const bounds = L.latLngBounds([])

    const pickMatchingCity = (cityCandidates: string[]): string | undefined => {
      const normalized = cityCandidates.map(c => this.normalizeName(c))
      if (targetCityN) {
        const idx = normalized.findIndex(cn => cn === targetCityN)
        if (idx >= 0) return cityCandidates[idx]
        return undefined
      }
      // If no specific city requested, prefer the first candidate
      return cityCandidates[0]
    }

    const toLatLng = (px: number, py: number, x: number, y: number, extent: number) => {
      const X = x * extent + px
      const Y = y * extent + py
      const lng = (X / worldSize) * 360 - 180
      const n = Math.PI - (2 * Math.PI * Y) / worldSize
      const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)))
      return L.latLng(lat, lng)
    }

    let found = false

    for (const entry of manifest) {
      const x = Number(entry.x)
      if (!Number.isFinite(x)) continue

      for (const file of entry.files || []) {
        const yStr = String(file).replace(/\.pbf$/i, '')
        const y = Number(yStr)
        if (!Number.isFinite(y)) continue

        try {
          const buf = await fetch(`${base}/${x}/${file}`).then(r => r.arrayBuffer())
          const tile = new VectorTile(new Pbf(buf))

          const citiesInTile: string[] = []
          const placeLayer = tile.layers['place']
          if (placeLayer) {
            for (let i = 0; i < placeLayer.length; i++) {
              try {
                const f = placeLayer.feature(i)
                const props = f.properties || {}
                const cls = (props['class'] ? String(props['class']).toLowerCase() : '')
                if (['ville','city','town','village','hamlet','suburb','neighbourhood'].includes(cls)) {
                  const nm = props['name'] || props['name:fr'] || props['name:en']
                  if (nm) citiesInTile.push(String(nm))
                }
              } catch (err) {
                console.debug('place layer feature error', err)
              }
            }
          }

          const drawLayer = async (layerName: string) => {
            const layer = tile.layers[layerName]
            if (!layer) return
            const extent = layer.extent || 4096

            for (let i = 0; i < layer.length; i++) {
              try {
                const feature = layer.feature(i)
                const props = feature.properties || {}

                const rawName =
                  props['name'] ||
                  props['name:fr'] ||
                  props['name:en'] ||
                  props['ref'] ||
                  props['label'] ||
                  ''
                const nm = String(rawName || '').trim()
                if (!nm) continue

                const norm = this.normalizeName(nm)
                // Exact street equality required
                if (norm !== targetStreetN) continue

                const cityRaw = props['addr:city'] ?? props['is_in:city'] ?? props['city']
                const cityCandidates = [
                  ...(cityRaw ? [String(cityRaw)] : []),
                  ...citiesInTile,
                ]
                const matchedCity = pickMatchingCity(cityCandidates)
                // If a specific city was requested and none matched, mark as removed and skip drawing
                if (targetCityN && !matchedCity) {
                  const removedCity = cityCandidates[0]
                  this.removedStreets.push({ street: nm, city: removedCity })
                  continue
                }

                const lines: { x: number; y: number }[][] = feature.loadGeometry()
                for (const line of lines) {
                  const latlngs: L.LatLng[] = []
                  for (const p of line) {
                    const ll = toLatLng(p.x, p.y, x, y, extent)
                    latlngs.push(ll)
                  }
                  const poly = L.polyline(latlngs, { color: '#1bccc9', weight: 3, opacity: 1 }).addTo(this.streetHighlightLayer!)
                  ;(poly as StreetInfoLayer).__streetInfo = { street: nm, city: matchedCity }
                  // Extend bounds only for drawn segments
                  for (const ll of latlngs) bounds.extend(ll)
                }
                // Track the highlighted street for later export (use matched city)
                this.highlightedStreets.push({ street: nm, city: matchedCity })
                found = true
              } catch (err) {
                console.debug('drawLayer feature error', err)
              }
            }
          }

          await drawLayer('transportation')
          await drawLayer('transportation_name')
        } catch (err) {
          console.debug('tile error', err)
        }
      }
    }

    if (found && bounds.isValid()) {
      this.map.fitBounds(bounds.pad(0.1), { maxZoom: 17 })
      return true
    }
    return false
  }

  /**
   * After rendering, keep only segments whose city matches targetCity.
   * Returns the list of segments (street, city) that were removed.
   */
  filterHighlightedByCity(targetCity?: string): { street: string; city?: string }[] {
    if (!this.streetHighlightLayer || !targetCity) {
      this.removedStreets = []
      return []
    }

    const targetCityN = this.normalizeName(targetCity)
    const removed: { street: string; city?: string }[] = []

    this.streetHighlightLayer.eachLayer(layer => {
      const info = (layer as unknown as StreetInfoLayer).__streetInfo as { street: string; city?: string } | undefined
      if (!info) return
      const cN = this.normalizeName(info.city || '')
      if (cN !== targetCityN) {
        removed.push({ street: info.street, city: info.city })
        layer.remove()
      }
    })

    // Recompute highlightedStreets from remaining layers (dedup)
    const keptMap = new Map<string, { street: string; city?: string }>()
    this.streetHighlightLayer.eachLayer(layer => {
      const info = (layer as unknown as StreetInfoLayer).__streetInfo as { street: string; city?: string } | undefined
      if (!info) return
      const key = `${this.normalizeName(info.street)}||${this.normalizeName(info.city || '')}`
      keptMap.set(key, { street: info.street, city: info.city })
    })
    this.highlightedStreets = Array.from(keptMap.values())
    this.removedStreets = removed
    return removed
  }

  /**
   * Returns a de-duplicated list of currently highlighted streets (street + optional city).
   */
  getHighlightedStreets(): { street: string; city?: string }[] {
    // Prefer reading from actual layers to ensure state is current
    if (this.streetHighlightLayer) {
      const keptMap = new Map<string, { street: string; city?: string }>()
      this.streetHighlightLayer.eachLayer(layer => {
        const info = (layer as unknown as StreetInfoLayer).__streetInfo as { street: string; city?: string } | undefined
        if (!info) return
        const key = `${this.normalizeName(info.street)}||${this.normalizeName(info.city || '')}`
        keptMap.set(key, { street: info.street, city: info.city })
      })
      return Array.from(keptMap.values())
    }
    // Fallback to internal tracking if layer missing
    const seen = new Set<string>()
    const out: { street: string; city?: string }[] = []
    for (const s of this.highlightedStreets) {
      const key = `${(s.street || '').trim().toLowerCase()}||${(s.city || '').trim().toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push(s)
    }
    return out
  }

  /** Returns the list of logically removed streets (not drawn because wrong city). */
  getRemovedStreets(): { street: string; city?: string }[] {
    const seen = new Set<string>()
    const out: { street: string; city?: string }[] = []
    for (const s of this.removedStreets) {
      const key = `${(s.street || '').trim().toLowerCase()}||${(s.city || '').trim().toLowerCase()}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push(s)
    }
    return out
  }

  private normalizeName(s: string): string {
    return (s || '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
  }

  addZone(geometry: ICoordinates[][]) {
    if (!this.map) return

    this.zoneLayer ??= L.layerGroup().addTo(this.map)
    this.zoneLayer.clearLayers()

    if (!geometry) return

    const bounds = L.latLngBounds([])

    geometry.forEach(zoneCoordinates => {
      const latLngs = zoneCoordinates.map(c => L.latLng(c.latitude, c.longitude))
      const polygon = L.polygon(latLngs, { color: 'rgb(43, 214, 131)' }).addTo(this.zoneLayer!)
      if (latLngs.length > 0) {
        bounds.extend(polygon.getBounds())
      }
    })

    if (bounds.isValid()) {
      this.map.fitBounds(bounds)
    }
  }

  drawPolyline(eventRoutes: ICoordinates[][]) {
    if (!this.map || !eventRoutes) return

    this.routeLayer ??= L.layerGroup().addTo(this.map)
    this.routeLayer.clearLayers()

    const bounds = L.latLngBounds([])

    eventRoutes.forEach(route => {
      if (route && route.length >= 2) {
        const latLngs = route.map(c => L.latLng(c.latitude, c.longitude))
        const polyline = L.polyline(latLngs, { color: 'blue' }).addTo(this.routeLayer!)
        bounds.extend(polyline.getBounds())
      }
    })

    if (bounds.isValid()) {
      this.map.fitBounds(bounds)
    }
  }

  private addSinglePOIMarker(poi: IPointOfInterest) {
    const marker = L.marker([poi.coordinates.latitude, poi.coordinates.longitude])
    const popupHtml = this.buildPopupHtml(poi)

    marker.bindPopup(popupHtml).addTo(this.poiLayer!)

    if (poi.id != null) {
      this.poiMarkers.set(poi.id, marker)
    }
  }

  private buildPopupHtml(poi: IPointOfInterest): string {
    const imagesHtml = (poi.images ?? [])
      .map(
        img =>
          `<img src="${this.baseUrl}/uploads/${img}" style="width:300px;height:auto;margin-bottom:6px;"  alt=""/>`,
      )
      .join('')

    const commentHtml = poi.comment ? `<div class="poi-comment"><b>${poi.comment}</b></div>` : ''

    return `
      <div class="poi-popup">
        ${imagesHtml ? `<div class="poi-images">${imagesHtml}</div>` : ''}
        ${commentHtml}
      </div>
    `
  }

  private buildEquipmentRow(id?: number, quantity = 0) {
    const equip = this.equipementList().find(e => e.id === id)
    const name = equip?.name ?? `#${id ?? 'unknown'}`
    return `<div class="poi-equipments">${name} — x${quantity}</div>`
  }

  private buildEquipmentPopupHtml(equipment: IEquipment, quantity: number): string {
    const imageHtml = equipment.image
      ? `<img src="${this.baseUrl}/uploads/${equipment.image}" style="width:200px;height:auto;margin-bottom:8px;" alt="${equipment.name}"/>`
      : ''

    return `
      <div class="equipment-popup">
        ${imageHtml ? `<div class="equipment-image">${imageHtml}</div>` : ''}
        <div class="equipment-info">
          <div class="equipment-name"><b>${equipment.name}</b></div>
          <div class="equipment-quantity">Quantité: <b>${quantity}</b></div>
        </div>
      </div>
    `
  }

  panTo(lat: number, lng: number, zoom?: number) {
    if (!this.map) return
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    zoom != null ? this.map.flyTo([lat, lng], zoom) : this.map.panTo([lat, lng])
  }
}
