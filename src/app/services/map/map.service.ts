import { inject, Injectable } from '@angular/core'
import * as L from 'leaflet'
import { ICoordinates, IEquipmentPlacement, IPointOfInterest } from '@interfaces/response-types'
import { IStreet, IStreetSelection } from '@interfaces/street-types'
import { BehaviorSubject } from 'rxjs'
import { MapMarkersService } from './map-markers.service'
import { MapGeometryService } from './map-geometry.service'
import { StreetHighlightService } from './street-highlight.service'

@Injectable({ providedIn: 'root' })
export class MapService {
  private map: L.Map | null = null
  private poiLayer: L.LayerGroup | null = null
  private zoneLayer: L.LayerGroup | null = null
  private routeLayer: L.LayerGroup | null = null
  private equipmentLayer: L.LayerGroup | null = null
  private streetHighlightLayer: L.LayerGroup | null = null

  private readonly mapMarkersService = inject(MapMarkersService)
  private readonly mapGeometryService = inject(MapGeometryService)
  private readonly streetHighlightService = inject(StreetHighlightService)

  private mapSubject = new BehaviorSubject<L.Map | null>(null)

  // Expose services' signals
  pois = this.mapMarkersService.pois
  equipementList = this.mapMarkersService.equipementList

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

  clearStreetHighlights() {
    this.streetHighlightService.clearStreetHighlights(this.streetHighlightLayer)
  }

  addEquipmentMarkers(equipments: IEquipmentPlacement[]) {
    if (!this.map) return
    this.equipmentLayer ??= L.layerGroup().addTo(this.map)
    this.mapMarkersService.addEquipmentMarkers(equipments, this.equipmentLayer, this.map)
  }

  addPOIMarkers(pois: IPointOfInterest[]) {
    if (!this.map) return
    this.poiLayer ??= L.layerGroup().addTo(this.map)
    this.mapMarkersService.addPOIMarkers(pois, this.poiLayer, this.map)
  }

  async zoomToStreet(target: IStreet): Promise<boolean> {
    if (!this.map) return false
    return this.streetHighlightService.zoomToStreet(target, this.map)
  }

  async renderStreetHighlight(target: IStreetSelection): Promise<boolean> {
    if (!this.map) return false
    this.streetHighlightLayer ??= L.layerGroup().addTo(this.map)
    return this.streetHighlightService.renderStreetHighlight(
      target,
      this.map,
      this.streetHighlightLayer,
    )
  }

  filterHighlightedByCity(targetCity?: string): IStreet[] {
    return this.streetHighlightService.filterHighlightedByCity(
      targetCity,
      this.streetHighlightLayer,
    )
  }

  getHighlightedStreets(): IStreet[] {
    return this.streetHighlightService.getHighlightedStreets(this.streetHighlightLayer)
  }

  getRemovedStreets(): IStreet[] {
    return this.streetHighlightService.getRemovedStreets()
  }

  addZone(geometry: ICoordinates[][]) {
    if (!this.map) return
    this.zoneLayer ??= L.layerGroup().addTo(this.map)
    this.mapGeometryService.addZone(geometry, this.zoneLayer, this.map)
  }

  drawPolyline(eventRoutes: ICoordinates[][]) {
    if (!this.map) return
    this.routeLayer ??= L.layerGroup().addTo(this.map)
    this.mapGeometryService.drawPolyline(eventRoutes, this.routeLayer, this.map)
  }

  panTo(lat: number, lng: number, zoom?: number) {
    if (!this.map) return
    this.mapGeometryService.panTo(this.map, lat, lng, zoom)
  }
}
