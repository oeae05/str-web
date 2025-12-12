import {
  Component,
  AfterViewInit,
  Input,
  OnChanges,
  SimpleChanges,
  inject,
  OnDestroy,
} from '@angular/core'
import * as L from 'leaflet'
import 'leaflet.vectorgrid'
import { MapService } from '@services/map/map.service'
import { VectorTileService } from '@services/map/vector-tile.service'
import { IPointOfInterest } from '@interfaces/response-types'
import { IStreetSelection } from '@interfaces/street-types'

@Component({
  selector: 'app-local-map',
  templateUrl: './local-map.html',
  styleUrls: ['./local-map.scss'],
  standalone: true,
})
export class LocalMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() searchQuery = ''
  @Input() poiList: IPointOfInterest[] = []
  @Input() selectedStreet: IStreetSelection | null = null
  private map!: L.Map
  private vectorLayer!: L.Layer
  private mapService = inject(MapService)
  private vectorTileService = inject(VectorTileService)
  private currentSelectedStreet: IStreetSelection | null = null

  LAT_MIN = 48.45
  LAT_MAX = 48.67
  LON_MIN = 7.65
  LON_MAX = 7.82

  bounds = L.latLngBounds([this.LAT_MIN, this.LON_MIN], [this.LAT_MAX, this.LON_MAX])

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchQuery'] && this.vectorLayer && this.map) {
      this.currentSelectedStreet = null
      this.map.removeLayer(this.vectorLayer)
      this.createVectorLayer()
      this.mapService.addPOIMarkers(this.poiList)
    }

    if (changes['selectedStreet'] && this.map) {
      this.currentSelectedStreet = this.selectedStreet
      // Recreate vector layer to apply city filter
      if (this.vectorLayer) {
        this.map.removeLayer(this.vectorLayer)
      }
      this.createVectorLayer()

      // Render precise street highlight using MapService overlay
      if (this.selectedStreet) {
        this.mapService.renderStreetHighlight(this.selectedStreet)
      }
    }
  }

  ngAfterViewInit(): void {
    this.initMap()
  }

  ngOnDestroy(): void {
    this.map?.remove()
    this.mapService.setMap(null)
  }

  private createStyleFunction() {
    const searchQuery = this.searchQuery.toLowerCase().trim()

    const selectedStreetNormalized = this.vectorTileService.normalizeName(
      this.currentSelectedStreet?.street || '',
    )
    const selectedCityNormalized = this.vectorTileService.normalizeName(
      this.currentSelectedStreet?.city || '',
    )

    // eslint-disable-next-line
    return (properties: any) => {
      const streetName = (
        properties?.name ||
        properties?.['name:fr'] ||
        properties?.['name:en'] ||
        ''
      ).toLowerCase()
      const cityProp = (
        properties?.['addr:city'] ||
        properties?.['is_in:city'] ||
        properties?.['city'] ||
        ''
      ).toLowerCase()

      // If both street AND city are selected, show ONLY that combination
      if (selectedStreetNormalized && selectedCityNormalized) {
        const streetMatches =
          this.vectorTileService.normalizeName(streetName) === selectedStreetNormalized
        const cityMatches =
          this.vectorTileService.normalizeName(cityProp) === selectedCityNormalized

        if (streetMatches && cityMatches) {
          return {
            weight: 1.5,
            color: '#1bccc9',
            opacity: 1,
            fill: false,
          }
        }
        // Do not display other streets
        return {
          weight: 0,
          opacity: 0,
          fill: false,
        }
      }

      // If only street is selected (without city)
      if (selectedStreetNormalized && this.vectorTileService.normalizeName(streetName) === selectedStreetNormalized) {
        return {
          weight: 1.5,
          color: '#1bccc9',
          opacity: 1,
          fill: false,
        }
      }

      // Simple search by query
      if (!selectedStreetNormalized && searchQuery && streetName.includes(searchQuery)) {
        return {
          weight: 1.5,
          color: '#1bccc9',
          opacity: 1,
          fill: false,
        }
      }

      // For other streets, make them transparent but clickable
      return {
        weight: 5, // A wider clickable area
        opacity: 0, // Invisible
      }
    }
  }

  private createVectorLayer(): void {
    const styleFunc = this.createStyleFunction()

    const vectorGridFactory = L.vectorGrid
    if (!vectorGridFactory || typeof vectorGridFactory.protobuf !== 'function') {
      this.vectorLayer = L.layerGroup()
      this.vectorLayer.addTo(this.map)
      setTimeout(() => this.map.invalidateSize(), 100)
      return
    }

    const vectorTileOptions = {
      vectorTileLayerStyles: {
        transportation: styleFunc,
        transportation_name: styleFunc,

        // Keep other layers invisible to improve performance
        aeroway: () => ({ stroke: false, fill: false }),
        building: () => ({ stroke: false, fill: false }),
        housenumber: () => ({ stroke: false, fill: false }),
        landcover: () => ({ stroke: false, fill: false }),
        landuse: () => ({ stroke: false, fill: false }),
        park: () => ({ stroke: false, fill: false }),
        place: () => ({ stroke: false, fill: false }),
        poi: () => ({ stroke: false, fill: false }),
        water: () => ({ stroke: false, fill: false }),
        water_name: () => ({ stroke: false, fill: false }),
        waterway: () => ({ stroke: false, fill: false }),
        mountain_peak: () => ({ stroke: false, fill: false }),
        boundary: () => ({ stroke: false, fill: false }),
        aerodrome_label: () => ({ stroke: false, fill: false }),
      },
      minZoom: 12,
      maxZoom: 18,
      interactive: true,
      maxNativeZoom: 15, // Native tiles stop at zoom level 15
      // Overzoom is automatically enabled for zoom levels 16, 17, and 18
      buffer: 200, // Buffer to render vector tiles outside the viewport
    }

    this.vectorLayer = vectorGridFactory.protobuf(
      '/assets/tiles_strasbourg/{z}/{x}/{y}.pbf',
      vectorTileOptions,
    )

    this.vectorLayer.addTo(this.map)

    // Invalidate map size to ensure it renders correctly, especially in flexible layouts
    setTimeout(() => this.map.invalidateSize(), 100)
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

    // Define tile layers with their respective zoom ranges.
    // Leaflet will automatically manage which layer is visible.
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

    // Add all tile layers to the map.
    this.map.addLayer(fond1)
    this.map.addLayer(fond2)
    this.map.addLayer(fond3)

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
