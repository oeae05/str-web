import { Component, AfterViewInit, inject } from '@angular/core'
import * as L from 'leaflet'
import 'leaflet.vectorgrid'
import { MapService } from '@services/map/map.service'

@Component({
  selector: 'app-local-map',
  templateUrl: './local-map.html',
  styleUrls: ['./local-map.scss'],
})
export class LocalMapComponent implements AfterViewInit {
  private map!: L.Map
  private mapService = inject(MapService)

  LAT_MIN = 48.45
  LAT_MAX = 48.67
  LON_MIN = 7.65
  LON_MAX = 7.82

  bounds = L.latLngBounds([this.LAT_MIN, this.LON_MIN], [this.LAT_MAX, this.LON_MAX])

  ngAfterViewInit(): void {
    this.initMap()
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [48.5734, 7.7521],
      zoom: 14,
      maxBounds: this.bounds,
      maxBoundsViscosity: 1.0,
      maxZoom: 18,
      minZoom: 14,
    })

    const fond1 = L.tileLayer('/assets/tiles_strasbourg_fond_part1/{z}/{x}/{y}.png', {
      minZoom: 14,
      maxZoom: 16,
    })
    const fond2 = L.tileLayer('/assets/tiles_strasbourg_fond_part2/{z}/{x}/{y}.png', {
      minZoom: 17,
      maxZoom: 17,
    })
    const fond3 = L.tileLayer('/assets/tiles_strasbourg_fond_part3/{z}/{x}/{y}.png', {
      minZoom: 18,
      maxZoom: 18,
    })
    //const fond4 = L.tileLayer('/assets/tiles_strasbourg_fond_part4/{z}/{x}/{y}.png', { minZoom: 19, maxZoom:19});

    // On commence avec le fond correspondant au zoom initial
    const zoom = this.map.getZoom()
    if (zoom >= 14 && zoom <= 16) fond1.addTo(this.map)
    else if (zoom == 17) fond2.addTo(this.map)
    else if (zoom == 18) fond3.addTo(this.map)
    //else if (zoom == 19) fond4.addTo(this.map);

    this.map.on('zoomend', () => {
      const z = this.map.getZoom()

      const layers = [
        { layer: fond1, min: 14, max: 16 },
        { layer: fond2, min: 17, max: 17 },
        { layer: fond3, min: 18, max: 18 },
        //{ layer: fond4, min: 19, max: 19 }
      ]

      layers.forEach(l => {
        console.log('Zoom : ' + z)
        if (z >= l.min && z <= l.max) {
          if (!this.map.hasLayer(l.layer)) this.map.addLayer(l.layer)
        } else {
          if (this.map.hasLayer(l.layer)) this.map.removeLayer(l.layer)
        }
      })
    })

    const vectorTileOptions = {
      vectorTileLayerStyles: {
        waterway: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        water: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        water_name: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        transportation: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        transportation_name: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        poi: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        place: {
          weight: 2,
          color: 'rgb(0,0,0,0)',
          fill: true,
          fillColor: 'rgb(0,0,0,0)',
          fillOpacity: 0.2,
        },
        park: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        landuse: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        landcover: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        housenumber: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        building: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
        aeroway: {
          weight: 2,
          color: 'rgba(0,0,0,0)',
          fill: true,
          fillColor: 'rgba(0,0,0,0)',
          fillOpacity: 0.2,
        },
      },
      minZoom: 14,
      maxZoom: 16,
    }

    // const vectorLayer = L.vectorGrid.protobuf(
    const vectorGrid = L.vectorGrid
    if (!vectorGrid || typeof vectorGrid.protobuf !== 'function') {
      return
    }

    const vectorLayer = vectorGrid.protobuf(
      '/assets/tiles_strasbourg/{z}/{x}/{y}.pbf',
      vectorTileOptions,
    )
    vectorLayer.addTo(this.map)

    // expose map instance to MapService so other components can add markers / pan
    this.mapService.setMap(this.map)
  }
}

// Fix Leaflet default icon paths so marker images are found under /assets
// @ts-expect-error - no types available
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/assets/marker-icon-2x.png',
  iconUrl: '/assets/marker-icon.png',
  shadowUrl: '/assets/marker-shadow.png',
})
