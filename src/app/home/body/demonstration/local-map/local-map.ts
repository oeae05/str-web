import { Component, AfterViewInit, Input, OnChanges, SimpleChanges, inject } from '@angular/core'
import * as L from 'leaflet'
import 'leaflet.vectorgrid'
import { MapService } from '@services/map/map.service'

interface PlaceFeature {
  coordinates: [number, number]
  properties: {
    name?: string
    class?: string
    [key: string]: unknown
  }
}

interface BoundaryFeature {
  geometry: {
    type: string
    coordinates: number[][][] | number[][][][]
  }
  properties: {
    name?: string
    admin_level?: number | string
    [key: string]: unknown
  }
}

@Component({
  selector: 'app-local-map',
  templateUrl: './local-map.html',
  styleUrls: ['./local-map.scss'],
})
export class LocalMapComponent implements AfterViewInit, OnChanges {
  @Input() searchQuery = '' // Format: "nom de rue, ville" ou juste "nom de rue"
  private map!: L.Map
  private vectorLayer!: L.VectorGrid
  private mapService = inject(MapService)

  // Stockage des features
  private boundaryFeatures: BoundaryFeature[] = []
  private placeFeatures: PlaceFeature[] = []
  private namedBoundaries: BoundaryFeature[] = [] // Boundaries avec noms après jointure
  private selectedCityBoundary: BoundaryFeature | null = null
  private boundariesLoaded = false

  LAT_MIN = 48.45
  LAT_MAX = 48.67
  LON_MIN = 7.65
  LON_MAX = 7.82

  bounds = L.latLngBounds([this.LAT_MIN, this.LON_MIN], [this.LAT_MAX, this.LON_MAX])

  /**
   * Effectue la jointure spatiale : associe chaque place (nom de ville)
   * à sa boundary (polygone) en vérifiant si le point est dans le polygone
   */
  private performSpatialJoin(): void {
    console.log('🔗 Début de la jointure spatiale...')
    this.namedBoundaries = []

    for (const boundary of this.boundaryFeatures) {
      const geometry = boundary.geometry

      if (!geometry || !geometry.coordinates) {
        continue
      }

      // Gérer les différents types de géométrie (Polygon ou MultiPolygon)
      let polygons: number[][][] = []

      if (geometry.type === 'Polygon') {
        polygons = [geometry.coordinates[0] as number[][]]
      } else if (geometry.type === 'MultiPolygon') {
        polygons = (geometry.coordinates as number[][][][]).map((poly: number[][][]) => poly[0])
      }

      // Trouver le point place correspondant
      for (const place of this.placeFeatures) {
        const isInside = polygons.some(polygon => this.isPointInPolygon(place.coordinates, polygon))

        if (isInside) {
          // Créer une nouvelle boundary avec le nom de la place
          this.namedBoundaries.push({
            geometry: geometry,
            properties: {
              ...boundary.properties,
              name: place.properties.name,
              place_class: place.properties.class,
            }
          })
          console.log(`  ✅ ${place.properties.name} (${place.properties.class}) associé à sa boundary`)
          break // Un seul point par boundary
        }
      }
    }

    console.log(`🔗 Jointure terminée: ${this.namedBoundaries.length} villes avec boundaries`)
  }

  /**
   * Vérifie si un point est à l'intérieur d'un polygone (algorithme ray casting)
   */
  private isPointInPolygon(point: [number, number], polygon: number[][]): boolean {
    const [x, y] = point
    let inside = false

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i][0]
      const yi = polygon[i][1]
      const xj = polygon[j][0]
      const yj = polygon[j][1]

      const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi

      if (intersect) {
        inside = !inside
      }
    }

    return inside
  }

  /**
   * Vérifie si un point est à l'intérieur de la boundary de la ville sélectionnée
   */
  private isPointInSelectedCity(point: [number, number]): boolean {
    if (!this.selectedCityBoundary) {
      return true // Si pas de ville spécifiée, on accepte tous les points
    }

    const geometry = this.selectedCityBoundary.geometry

    if (!geometry || !geometry.coordinates) {
      return true
    }

    // Gérer les différents types de géométrie (Polygon ou MultiPolygon)
    let polygons: number[][][] = []

    if (geometry.type === 'Polygon') {
      polygons = [geometry.coordinates[0] as number[][]]
    } else if (geometry.type === 'MultiPolygon') {
      polygons = (geometry.coordinates as number[][][][]).map((poly: number[][][]) => poly[0])
    }

    // Vérifier si le point est dans un des polygones
    return polygons.some(polygon => this.isPointInPolygon(point, polygon))
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchQuery'] && this.vectorLayer && this.map) {
      // Si les boundaries ne sont pas encore chargées et qu'une ville est spécifiée
      const searchParts = this.searchQuery.split(',').map(s => s.trim())
      const hasCityQuery = searchParts.length > 1 && searchParts[1]

      if (hasCityQuery && !this.boundariesLoaded) {
        console.log('⏳ Attente du chargement des boundaries...')
        // Attendre que les boundaries soient chargées
        const checkInterval = setInterval(() => {
          if (this.boundariesLoaded) {
            clearInterval(checkInterval)
            console.log('✓ Boundaries chargées, application du filtre ville')
            this.map.removeLayer(this.vectorLayer)
            this.createVectorLayer()
          }
        }, 100)

        // Timeout après 5 secondes
        setTimeout(() => {
          clearInterval(checkInterval)
          if (!this.boundariesLoaded) {
            console.warn('⚠ Timeout: boundaries pas chargées après 5s')
          }
        }, 5000)
      } else {
        // When the search query changes, remove the old vector layer and create a new one
        // with an updated style function to highlight the search results.
        this.map.removeLayer(this.vectorLayer)
        this.createVectorLayer()
      }
    }
  }

  ngAfterViewInit(): void {
    this.initMap()
  }

  private createStyleFunction() {
    // Parser la requête de recherche: "nom de rue, ville" ou "nom de rue"
    const searchParts = this.searchQuery.split(',').map(s => s.trim().toLowerCase())
    const streetQuery = searchParts[0] || ''
    const cityQuery = searchParts[1] || ''

    console.log('========================================')
    console.log('=== NOUVELLE RECHERCHE ===')
    console.log('Rue:', streetQuery || '(aucune)')
    console.log('Ville:', cityQuery || '(aucune)')
    console.log('Boundaries chargées:', this.boundariesLoaded ? 'OUI' : 'NON')
    console.log('Villes avec noms:', this.namedBoundaries.length)

    // Trouver la boundary de la ville si spécifiée
    if (cityQuery && this.boundariesLoaded) {
      this.selectedCityBoundary = this.namedBoundaries.find(
        boundary => boundary.properties.name?.toLowerCase().includes(cityQuery)
      ) || null

      if (this.selectedCityBoundary) {
        console.log('✓ Ville trouvée:', this.selectedCityBoundary.properties.name)
        console.log('  → Les rues seront filtrées pour cette ville uniquement')
      } else {
        console.warn('✗ Ville non trouvée:', cityQuery)
        console.log('Villes disponibles:', this.namedBoundaries.map(b => b.properties.name).join(', '))
      }
    } else {
      this.selectedCityBoundary = null
      if (cityQuery && !this.boundariesLoaded) {
        console.warn('⚠ Ville spécifiée mais boundaries pas encore chargées!')
        console.log('  → Toutes les rues avec ce nom seront affichées (pas de filtre)')
      } else if (!cityQuery) {
        console.log('  → Pas de filtre ville: toutes les rues correspondantes seront affichées')
      }
    }
    console.log('========================================')

    let matchCount = 0

    // eslint-disable-next-line
    return (properties: any, zoom: number, geometryDimension: number, geometry: any) => {
      const streetName = (properties?.name || '').toLowerCase()

      if (streetQuery && streetName && streetName.includes(streetQuery)) {
        // Si une ville est spécifiée, vérifier que la rue est dans cette ville
        if (this.selectedCityBoundary && geometry && geometry.coordinates) {
          // Pour les LineStrings (rues), prendre le premier point
          let point: [number, number] | null = null

          if (geometry.type === 'LineString' && geometry.coordinates.length > 0) {
            point = geometry.coordinates[0]
          } else if (geometry.type === 'MultiLineString' && geometry.coordinates.length > 0 && geometry.coordinates[0].length > 0) {
            point = geometry.coordinates[0][0]
          }

          // Si on a un point, vérifier s'il est dans la ville
          if (point) {
            const isInCity = this.isPointInSelectedCity(point)

            if (matchCount < 5) {
              console.log(`${isInCity ? '✓' : '✗'} "${properties.name}" [${point[0].toFixed(4)}, ${point[1].toFixed(4)}] → ${isInCity ? 'AFFICHÉ' : 'MASQUÉ'}`)
              matchCount++
            }

            if (!isInCity) {
              // La rue n'est pas dans la ville sélectionnée
              return {
                weight: 0,
                opacity: 0,
                fill: false,
                stroke: false,
              }
            }
          }
        } else if (matchCount < 5) {
          console.log(`✓ "${properties.name}" → AFFICHÉ (pas de filtre ville)`)
          matchCount++
        }

        // La rue correspond et est dans la bonne ville (ou pas de ville spécifiée)
        return {
          weight: 1.5,
          color: '#1bccc9',
          opacity: 1,
          fill: false,
        }
      }

      // Default style for non-matching features (makes them invisible)
      return {
        weight: 0,
        opacity: 0,
        fill: false,
        stroke: false,
      }
    }
  }

  private createVectorLayer(): void {
    console.log('🚀 createVectorLayer appelée, boundariesLoaded=', this.boundariesLoaded)

    // Système de debug pour voir toutes les couches
    const layerDebugInfo: Record<string, number> = {}

    // Toujours réinitialiser lors de la première création
    const isFirstLoad = !this.boundariesLoaded
    if (isFirstLoad) {
      this.boundaryFeatures = []
      this.placeFeatures = []
      this.namedBoundaries = []
      console.log('🔄 Premier chargement - collecte activée')
    } else {
      console.log('⏭️ Rechargement - pas de collecte')
    }

    const styleFunc = this.createStyleFunction()

    // eslint-disable-next-line
    const vectorTileOptions: any = {
      vectorTileLayerStyles: {
        // Apply the dynamic style only to the layers we want to search
        transportation: styleFunc,
        transportation_name: styleFunc,

        // Keep other layers invisible to improve performance
        aeroway: () => ({ stroke: false, fill: false }),
        building: () => ({ stroke: false, fill: false }),
        housenumber: () => ({ stroke: false, fill: false }),
        landcover: () => ({ stroke: false, fill: false }),
        landuse: () => ({ stroke: false, fill: false }),
        park: () => ({ stroke: false, fill: false }),
        poi: () => ({ stroke: false, fill: false }),
        water: () => ({ stroke: false, fill: false }),
        water_name: () => ({ stroke: false, fill: false }),
        waterway: () => ({ stroke: false, fill: false }),
        mountain_peak: () => ({ stroke: false, fill: false }),
        aerodrome_label: () => ({ stroke: false, fill: false }),

        // Couche place - juste pour le debug, la collecte se fait via layeradd
        place: (properties: any, zoom: number, geometryDimension: number, geometry: any) => {
          layerDebugInfo['place'] = (layerDebugInfo['place'] || 0) + 1
          return { stroke: false, fill: false }
        },

        // Couche boundary - juste pour le debug, la collecte se fait via layeradd
        boundary: (properties: any, zoom: number, geometryDimension: number, geometry: any) => {
          layerDebugInfo['boundary'] = (layerDebugInfo['boundary'] || 0) + 1

          // Rendre très légèrement visible pour forcer l'instanciation (invisible à l'œil)
          return {
            weight: 0.01,
            color: 'transparent',
            fillColor: 'transparent',
            fillOpacity: 0.001,
            opacity: 0.001,
            stroke: true,
            fill: true,
          }
        },
      },
      minZoom: 12,
      maxZoom: 18,
      interactive: true, // Important pour forcer l'instanciation des features
      maxNativeZoom: 15, // Native tiles stop at zoom level 15
      // Overzoom is automatically enabled for zoom levels 16, 17, and 18
      buffer: 200, // Buffer to render vector tiles outside the viewport
      getFeatureId: (feature: unknown) => {
        // eslint-disable-next-line
        const f = feature as any
        return f.properties?.osm_id || Math.random()
      },
    }

    this.vectorLayer = L.vectorGrid.protobuf(
      '/assets/tiles_strasbourg/{z}/{x}/{y}.pbf',
      vectorTileOptions,
    )
    console.log('📐 VectorLayer créée')

    // Effectuer la jointure spatiale après le chargement
    if (isFirstLoad) {
      setTimeout(() => {
        console.log('========================================')
        console.log('📊 STATISTIQUES DES COUCHES CHARGÉES:')
        Object.entries(layerDebugInfo).forEach(([layer, count]) => {
          console.log(`  - ${layer}: ${count} features`)
        })
        console.log('========================================')
        console.log(`📍 Places collectées: ${this.placeFeatures.length}`)
        console.log(`🔷 Boundaries collectées: ${this.boundaryFeatures.length}`)

        if (this.placeFeatures.length > 0) {
          console.log('Exemples de villes (places):')
          this.placeFeatures.slice(0, 5).forEach(p => {
            console.log(`  - ${p.properties.name} (${p.properties.class})`)
          })
        }

        // Effectuer la jointure spatiale
        if (this.placeFeatures.length > 0 && this.boundaryFeatures.length > 0) {
          this.performSpatialJoin()
        } else {
          console.warn('⚠️ Impossible de faire la jointure spatiale')
          if (this.placeFeatures.length === 0) console.warn('  → Aucune place collectée')
          if (this.boundaryFeatures.length === 0) console.warn('  → Aucune boundary collectée')
        }

        this.boundariesLoaded = true
        console.log('========================================')
        console.log(`✅ ${this.namedBoundaries.length} VILLES PRÊTES POUR LA RECHERCHE`)
        if (this.namedBoundaries.length > 0) {
          console.log('Villes disponibles:')
          this.namedBoundaries.forEach(b => {
            console.log(`  - ${b.properties.name}`)
          })
        }
        console.log('========================================')
      }, 2000) // Augmenter à 2 secondes pour être sûr
    }

    this.vectorLayer.addTo(this.map)
    console.log('🗺️ VectorLayer ajoutée à la carte')
    console.log('🔍 Map zoom:', this.map.getZoom(), '| Center:', this.map.getCenter())

    // NOUVELLE APPROCHE : Utiliser l'événement layeradd pour collecter les features
    if (isFirstLoad) {
      this.vectorLayer.on('layeradd', (e: any) => {
        const layer = e.layer
        const props = layer.properties

        // Collecter les places (noms de villes)
        if (props && props.name && ['city', 'town', 'village'].includes(props.class)) {
          const geojson = layer.toGeoJSON()
          const coords = geojson.geometry.coordinates as [number, number]

          const exists = this.placeFeatures.some(f => f.properties.name === props.name)
          if (!exists && coords[0] !== 0 && coords[1] !== 0) {
            if (this.placeFeatures.length < 5) {
              console.log('✅ Place collectée via layeradd:', props.name, coords)
            }
            this.placeFeatures.push({
              coordinates: coords,
              properties: props
            })
          }
        }

        // Collecter les boundaries (zones de villes)
        if (props && (props.admin_level === 8 || props.admin_level === '8')) {
          const geojson = layer.toGeoJSON()

          const exists = this.boundaryFeatures.some(
            f => JSON.stringify(f.geometry.coordinates) === JSON.stringify(geojson.geometry.coordinates)
          )

          if (!exists) {
            if (this.boundaryFeatures.length < 3) {
              console.log('✅ Boundary collectée via layeradd (admin_level 8)')
            }
            this.boundaryFeatures.push({
              geometry: geojson.geometry,
              properties: props
            })
          }
        }
      })
    }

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
