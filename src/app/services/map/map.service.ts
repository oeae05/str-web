import { inject, Injectable } from '@angular/core'
import * as L from 'leaflet'
import { environment } from '@env/environment'
import {ICoordinates, IEquipment, IPointOfInterest} from '@interfaces/response-types'
import { toSignal } from '@angular/core/rxjs-interop'
import { map } from 'rxjs'
import { ApiService } from '../API/api'
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MapService {
  private map: L.Map | null = null
  private poiLayer: L.LayerGroup | null = null
  private zoneLayer: L.LayerGroup | null = null
  private routeLayer: L.LayerGroup | null = null;
  private poiMarkers = new Map<number, L.Marker>()

  private readonly apiService = inject(ApiService)
  private readonly baseUrl = environment.apiUrl.replace(/\/$/, '')

  private mapSubject = new BehaviorSubject<L.Map | null>(null);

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
    this.mapSubject.next(this.map);

    if (!this.map) {
      if (this.poiLayer && prevMap && prevMap.hasLayer(this.poiLayer)) {
        this.poiLayer.remove()
      }
      if (this.zoneLayer && prevMap && prevMap.hasLayer(this.zoneLayer)) {
        this.zoneLayer.remove()
      }
      if (this.routeLayer && prevMap && prevMap.hasLayer(this.routeLayer)) {
        this.routeLayer.remove()
      }
      return
    }

    if (!this.poiLayer) {
      this.poiLayer = L.layerGroup().addTo(this.map)
    } else if (!this.map.hasLayer(this.poiLayer)) {
      this.poiLayer.addTo(this.map)
    }

    if (!this.zoneLayer) {
      this.zoneLayer = L.layerGroup().addTo(this.map)
    } else if (!this.map.hasLayer(this.zoneLayer)) {
      this.zoneLayer.addTo(this.map)
    }

    if (!this.routeLayer) {
      this.routeLayer = L.layerGroup().addTo(this.map);
    } else if (!this.map.hasLayer(this.routeLayer)) {
      this.routeLayer.addTo(this.map);
    }

    const currentPois = this.pois()
    if (currentPois && currentPois.length) {
      this.addPOIMarkers(currentPois)
    } else {
      this.map.invalidateSize()
    }
  }

  getMap() {
    return this.mapSubject.asObservable();
  }

  clearAllLayers() {
    this.poiLayer?.clearLayers();
    this.zoneLayer?.clearLayers();
    this.routeLayer?.clearLayers();
  }

  addPOIMarkers(pois: IPointOfInterest[]) {
    if (!this.map) return

    this.poiLayer ??= L.layerGroup().addTo(this.map)
    this.poiLayer.clearLayers()
    this.poiMarkers.clear()

    pois.forEach(poi => this.addSinglePOIMarker(poi))

    this.map.invalidateSize()
  }

  addZone(geometry: ICoordinates[][]) {
    if (!this.map) return;

    this.zoneLayer ??= L.layerGroup().addTo(this.map);
    this.zoneLayer.clearLayers();

    if (!geometry) return;

    const bounds = L.latLngBounds([]);

    geometry.forEach(zoneCoordinates => {
      const latLngs = zoneCoordinates.map(c => L.latLng(c.latitude, c.longitude));
      const polygon = L.polygon(latLngs, { color: 'rgb(43, 214, 131)' }).addTo(this.zoneLayer!);
      if (latLngs.length > 0) {
        bounds.extend(polygon.getBounds());
      }
    });

    if (bounds.isValid()) {
      this.map.fitBounds(bounds);
    }
  }

  drawPolyline(eventRoutes: ICoordinates[][]) {
    if (!this.map || !eventRoutes) return;

    this.routeLayer ??= L.layerGroup().addTo(this.map);
    this.routeLayer.clearLayers();

    const bounds = L.latLngBounds([]);

    eventRoutes.forEach(route => {
      if (route && route.length >= 2) {
        const latLngs = route.map(c => L.latLng(c.latitude, c.longitude));
        const polyline = L.polyline(latLngs, { color: 'blue' }).addTo(this.routeLayer!);
        bounds.extend(polyline.getBounds());
      }
    });

    if (bounds.isValid()) {
      this.map.fitBounds(bounds);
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

  panTo(lat: number, lng: number, zoom?: number) {
    if (!this.map) return
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    zoom != null ? this.map.flyTo([lat, lng], zoom) : this.map.panTo([lat, lng])
  }
}
