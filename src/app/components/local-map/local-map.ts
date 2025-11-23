import { Component, AfterViewInit, Input, OnChanges, SimpleChanges, inject } from '@angular/core'
import * as L from 'leaflet'
import 'leaflet.vectorgrid'
import { MapService } from '@services/map/map.service'

@Component({
  selector: 'app-local-map',
  templateUrl: './local-map.html',
  styleUrls: ['./local-map.scss'],
})
export class LocalMapComponent implements AfterViewInit, OnChanges {
  @Input() searchQuery = ''
  private map!: L.Map
  private vectorLayer!: L.VectorGrid
  private mapService = inject(MapService)

  LAT_MIN = 48.45
  LAT_MAX = 48.67
  LON_MIN = 7.65
  LON_MAX = 7.82

  bounds = L.latLngBounds([this.LAT_MIN, this.LON_MIN], [this.LAT_MAX, this.LON_MAX])

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchQuery'] && this.vectorLayer && this.map) {
      console.log('Search query in map:', this.searchQuery)

      this.map.removeLayer(this.vectorLayer)

      this.createVectorLayer()
    }
  }

  ngAfterViewInit(): void {
    this.initMap()
  }

  private createStyleFunction() {
    const searchQuery = this.searchQuery.toLowerCase().trim()
    // eslint-disable-next-line
    return (properties: any) => {
      const streetName = (properties?.name || '').toLowerCase()

      if (streetName) {
        console.log('Feature name:', properties.name, '| Searching for:', this.searchQuery)
      }

      if (searchQuery && streetName && streetName.includes(searchQuery)) {
        console.log('✓ MATCH FOUND:', properties.name)
        return {
          weight: 1.5,
          color: '#1bccc9',
          opacity: 1,
          fill: false,
        }
      }

      return {
        weight: 0,
        color: 'rgba(0,0,0,0)',
        opacity: 0,
        fill: false,
        stroke: false,
      }
    }
  }

  private createVectorLayer(): void {
    const styleFunc = this.createStyleFunction()

    const vectorTileOptions = {
      vectorTileLayerStyles: {
        transportation: styleFunc,
        transportation_name: styleFunc,

        // vector tiles contains
        aeroway: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        building: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        housenumber: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        landcover: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        landuse: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        park: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        place: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        poi: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        water: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        water_name: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
        waterway: () => ({ weight: 0, opacity: 0, fill: false, stroke: false }),
      },
      minZoom: 12,
      maxZoom: 18,
      interactive: false,
      maxNativeZoom: 15, /// Native tiles stop at zoom level 15
      // Overzoom is automatically enabled for zoom levels 16, 17, and 18
    }

    this.vectorLayer = (L.vectorGrid).protobuf(
      '/assets/tiles_strasbourg/{z}/{x}/{y}.pbf',
      vectorTileOptions,
    )

    this.vectorLayer.addTo(this.map)

    setTimeout(() => {
      this.map.invalidateSize()
    }, 100)
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [48.5734, 7.7521],
      zoom: 12,
      maxBounds: this.bounds,
      maxBoundsViscosity: 1.0,
      maxZoom: 18,
      minZoom: 12,
    })

    const fond1 = L.tileLayer('/assets/tiles_strasbourg_fond_part1/{z}/{x}/{y}.png', {
      minZoom: 12,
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

    const zoom = this.map.getZoom()
    if (zoom >= 12 && zoom <= 16) fond1.addTo(this.map)
    else if (zoom == 17) fond2.addTo(this.map)
    else if (zoom == 18) fond3.addTo(this.map)

    this.map.on('zoomend', () => {
      const z = this.map.getZoom()
      const layers = [
        { layer: fond1, min: 12, max: 16 },
        { layer: fond2, min: 17, max: 17 },
        { layer: fond3, min: 18, max: 18 },
      ]
      layers.forEach(l => {
        if (z >= l.min && z <= l.max) {
          if (!this.map.hasLayer(l.layer)) this.map.addLayer(l.layer)
        } else {
          if (this.map.hasLayer(l.layer)) this.map.removeLayer(l.layer)
        }
      })

      if (this.vectorLayer) {
        this.map.removeLayer(this.vectorLayer)
        this.createVectorLayer()
      }
    })

    this.createVectorLayer()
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
