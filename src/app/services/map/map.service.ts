import { inject, Injectable } from '@angular/core'
import * as L from 'leaflet'
import { environment } from '@env/environment'
import { IEquipment, IPointOfInterest } from '@interfaces/response-types'
import { toSignal } from '@angular/core/rxjs-interop'
import { map } from 'rxjs'
import { ApiService } from '../API/api'

@Injectable({ providedIn: 'root' })
export class MapService {
  private map: L.Map | null = null
  private poiLayer: L.LayerGroup | null = null
  private poiMarkers: Map<number, L.Marker> = new Map<number, L.Marker>()
  apiService = inject(ApiService)
  equipementList = toSignal(
    this.apiService.get<IEquipment[]>('equipments').pipe(map(res => res.data ?? [])),
    { initialValue: [] },
  )

  reloadMapPOIs(pois: IPointOfInterest[]) {
    this.addPOIMarkers(pois)
  }

  setMap(map: L.Map) {
    this.map = map
    if (!this.poiLayer) {
      this.poiLayer = L.layerGroup().addTo(this.map)
    }
  }

  addPOIMarkers(pois: IPointOfInterest[]) {
    if (!this.map) return
    console.log("Adding POI markers to map:", pois)
    if (!this.poiLayer) this.poiLayer = L.layerGroup().addTo(this.map)
    this.poiLayer.clearLayers()
    this.poiMarkers.clear()

    const base = environment.apiUrl.replace(/\/$/, '')
    for (const poi of pois) {
      // build equipments HTML from placements (safe for undefined)
      const placements = poi.equipmentPlacements ?? []
      let equipmentsHtml = ''
      for (const placement of placements) {
        const equipmentId = placement?.equipmentId
        const quantity = placement?.quantity ?? 0
        const found = equipmentId
          ? this.equipementList().find(e => e.id === equipmentId)
          : undefined
        const name = found?.name ?? `#${equipmentId ?? 'unknown'}`
        equipmentsHtml += `<div class="poi-equipments">${name} — x${quantity}</div>`
      }

      const marker = L.marker([poi.latitude, poi.longitude])
      const images = (poi.images || []) as string[]
      const imagesHtml = images.length
        ? `<div style="display: flex; flex-direction: column">${images
            .map(
              img =>
                `<img src="${base}/uploads/${img}" style="width:300px;height:auto;margin-right:6px;" alt=""/>`,
            )
            .join('')}</div>`
        : ''
      const commentHtml = poi.comment ? `<div class="poi-comment"><b>${poi.comment}</b></div>` : ''

      const popupHtml = imagesHtml + commentHtml + equipmentsHtml
      marker.bindPopup(popupHtml)
      marker.addTo(this.poiLayer)
      if (poi.id != null) this.poiMarkers.set(poi.id, marker)
    }
  }

  private buildPlacementPopupHtml(placements: { name: string; quantity: number }[]) {
    const rows = placements.map(p => `<li>${p.name} — x${p.quantity}</li>`).join('')
    return `<div class="placement-popup"><strong>Équipements placés</strong><ul>${rows}</ul></div>`
  }

  panTo(lat: number, lng: number, zoom?: number) {
    if (!this.map) return
    if (typeof zoom === 'number') this.map.flyTo([lat, lng], zoom)
    else this.map.panTo([lat, lng])
  }
}
