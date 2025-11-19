import { Component, OnInit } from '@angular/core'
import * as L from 'leaflet'
import streetsData from '@data/streets_converted.json'

@Component({
  selector: 'app-local-map',
  imports: [],
  templateUrl: './local-map.html',
  styleUrl: './local-map.scss',
})
export class LocalMap implements OnInit {
  private map!: L.Map

  ngOnInit() {
    this.initMap()
    //this.drawStreets();
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [48.58143769039409, 7.734083823246713],
      zoom: 13,
      attributionControl: false,
      zoomControl: true,
      minZoom: 13,
      maxZoom: 16,
    })

    L.tileLayer('assets/tiles_strasbourg/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a class="map-display" href="https://www.strasbourg.eu/">Eurométropole de Strasbourg</a>',
      minZoom: 13,
      maxZoom: 16,
    }).addTo(this.map)
  }

  private drawStreets(): void {
    const allCoords: [number, number][] = []

    for (const rue of (streetsData as any).results) {
      const geom = rue.geo_shape?.geometry

      if (!geom) continue

      if (geom.type === 'Point') {
        const [lon, lat] = geom.coordinates
        const marker = L.circleMarker([lat, lon], { radius: 4, color: 'red' })
        marker.bindPopup(`${rue.libelle_typographique} (${rue.type_voie})`)
        marker.addTo(this.map)
        allCoords.push([lat, lon])
      }

      if (geom.type === 'MultiLineString') {
        for (const line of geom.coordinates) {
          const coords = line.map((c: number[]) => [c[1], c[0]])
          const polyline = L.polyline(coords, { color: 'blue', weight: 2 })
          polyline.bindPopup(`${rue.libelle_typographique} (${rue.type_voie})`)
          polyline.addTo(this.map)
          allCoords.push(...coords)
        }
      }
    }

    if (allCoords.length > 0) {
      this.map.fitBounds(allCoords)
    }
  }
}
