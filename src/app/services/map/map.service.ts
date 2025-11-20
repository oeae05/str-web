import { Injectable } from '@angular/core'
import * as L from 'leaflet'
import { environment } from '@env/environment'
import { IPointOfInterest } from '@interfaces/response-types'

@Injectable({ providedIn: 'root' })
export class MapService {
  private map: L.Map | null = null
  private poiLayer: L.LayerGroup | null = null
  private placementLayer: L.LayerGroup | null = null
  private poiMarkers: Map<number, L.Marker> = new Map<number, L.Marker>()
  setMap(map: L.Map) {
    this.map = map
    if (!this.poiLayer) {
      this.poiLayer = L.layerGroup().addTo(this.map)
    }
  }

  addPOIMarkers(pois: IPointOfInterest[]) {
    if (!this.map) return
    if (!this.poiLayer) this.poiLayer = L.layerGroup().addTo(this.map)
    this.poiLayer.clearLayers()
    this.poiMarkers.clear()

    const base = environment.apiUrl.replace(/\/$/, '')
    for (const poi of pois) {
      const marker = L.marker([poi.latitude, poi.longitude])
      const images = (poi.images || []) as string[]
      const imagesHtml = images.length
        ? `<div class="poi-images">${images
            .map(
              img =>
                `<img src="${base}/uploads/${img}" style="width:120px;height:auto;margin-right:6px;"/>`,
            )
            .join('')}</div>`
        : ''
      const commentHtml = poi.comment ? `<div class="poi-comment">${poi.comment}</div>` : ''
      const popupHtml = imagesHtml + commentHtml
      marker.bindPopup(popupHtml)
      marker.addTo(this.poiLayer)
      if (poi.id != null) this.poiMarkers.set(poi.id, marker)
    }
  }

  /**
   * Attach placements to an existing POI (by id). If POI marker is found, update its popup
   * to include a recap of placements. If not found, fallback to creating a placement marker.
   */
  addPlacementsToPOI(poiId: number, placements: { name: string; quantity: number }[]): void {
    if (!this.map) return
    const marker = this.poiMarkers.get(poiId)
    const placementsHtml = this.buildPlacementPopupHtml(placements)
    if (marker) {
      // merge base comment (if any) with placements list
      const existing =
        marker.getPopup() && marker.getPopup()!.getContent()
          ? String(marker.getPopup()!.getContent())
          : ''
      // If existing already contains placements block, replace it
      const newHtml =
        existing.replace(/<div class="placement-popup">[\s\S]*<\/div>/, '') + placementsHtml
      marker.bindPopup(newHtml)
      // open popup to show recap
      marker.openPopup()
      return
    }

    // fallback: create placement marker near the first placement coordinate if available
    if (placements.length > 0) {
      // we don't have POI coords here — caller should provide POI coords instead if no id
      // fallback behavior: no-op
      return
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
