import {
  Component,
  AfterViewInit,
  Input,
  OnChanges,
  SimpleChanges,
  inject,
  OnDestroy,
} from '@angular/core';
import * as L from 'leaflet';
import 'leaflet.vectorgrid';
import { MapService } from '@services/map/map.service';
import { IPointOfInterest } from '@interfaces/response-types';
import { IStreetSelection } from '@interfaces/street-types';

@Component({
  selector: 'app-local-map',
  templateUrl: './local-map.html',
  styleUrls: ['./local-map.scss'],
  standalone: true,
})
export class LocalMapComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() searchQuery = '';
  @Input() poiList: IPointOfInterest[] = [];
  @Input() selectedStreet: IStreetSelection | null = null;
  private map!: L.Map;
  private vectorLayer!: L.Layer;
  private mapService = inject(MapService);
  private tileLayer!: L.TileLayer;

  private transparentOverlayLayer!: L.Rectangle;

  LAT_MIN = 48.43;
  LAT_MAX = 48.68;
  LON_MIN = 7.58;
  LON_MAX = 7.88;

  bounds = L.latLngBounds([this.LAT_MIN, this.LON_MIN], [this.LAT_MAX, this.LON_MAX]);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['searchQuery'] && this.vectorLayer && this.map) {
      this.map.removeLayer(this.vectorLayer);
      this.createVectorLayer();
      this.mapService.addPOIMarkers(this.poiList);
    }

    // Note: selectedStreet highlighting and zoom is now handled in demonstration-tab.ts
    // to avoid duplicate calls and ensure proper async/await handling
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.mapService.setMap(null);
  }

  private createStyleFunction() {
    const searchQuery = this.searchQuery.toLowerCase().trim();
    const selectedStreetNorm = (this.selectedStreet?.street || '').toLowerCase().trim();
    const selectedCityNorm = (this.selectedStreet?.city || '').toLowerCase().trim();
    // eslint-disable-next-line
    return (properties: any) => {
      const streetName = (
        properties?.name ||
        properties?.['name:fr'] ||
        properties?.['name:en'] ||
        ''
      ).toLowerCase();
      const cityProp = (
        properties?.['addr:city'] ||
        properties?.['is_in:city'] ||
        properties?.['city'] ||
        ''
      ).toLowerCase();

      const matchesStreet = selectedStreetNorm
        ? streetName === selectedStreetNorm
        : searchQuery && streetName.includes(searchQuery);
      const matchesCity = selectedCityNorm ? cityProp && cityProp === selectedCityNorm : true;

      if (matchesStreet && matchesCity) {
        return {
          weight: 1.5,
          color: '#FF0000',
          opacity: 1,
          fill: false,
        };
      }

      // For other streets, make them transparent but clickable
      return {
        weight: 5, // A wider clickable area
        opacity: 0, // Invisible
      };
    };
  }

  private createVectorLayer(): void {
    const styleFunc = this.createStyleFunction();

    const vectorGridFactory = L.vectorGrid;
    if (!vectorGridFactory || typeof vectorGridFactory.protobuf !== 'function') {
      this.vectorLayer = L.layerGroup();
      this.vectorLayer.addTo(this.map);
      setTimeout(() => this.map.invalidateSize(), 100);
      return;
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
      maxZoom: 20,
      interactive: true,
      maxNativeZoom: 15, // Native tiles stop at zoom level 15
      // Overzoom is automatically enabled for zoom levels 16-20
      buffer: 200, // Buffer to render vector tiles outside the viewport
    };

    this.vectorLayer = vectorGridFactory.protobuf(
      '/assets/tiles_strasbourg/{z}/{x}/{y}.pbf',
      vectorTileOptions,
    );

    this.vectorLayer.addTo(this.map);

    // Invalidate map size to ensure it renders correctly, especially in flexible layouts
    setTimeout(() => this.map.invalidateSize(), 100);
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [48.5734, 7.7521],
      zoom: 12,
      maxBounds: this.bounds,
      maxBoundsViscosity: 1.0,
      maxZoom: 20,
      minZoom: 12,
    });

    // Define tile layer from API
    this.tileLayer = L.tileLayer('http://localhost:3000/tiles/{z}/{x}/{y}.png', {
      minZoom: 12,
      maxZoom: 20,
      attribution: 'StrasTaRoute',
    });

    // Add tile layer to map
    this.tileLayer.addTo(this.map);

    // Add a transparent overlay to capture interactions
    this.transparentOverlayLayer = L.rectangle(this.bounds, {
      color: '#000',
      weight: 0,
      fillOpacity: 0,
      interactive: true,
      pane: 'overlayPane',
    }).addTo(this.map);

    this.createVectorLayer();

    if (
      this.vectorLayer &&
      'bringToFront' in this.vectorLayer &&
      typeof (this.vectorLayer as L.Layer & { bringToFront?: () => void }).bringToFront ===
        'function'
    ) {
      (this.vectorLayer as L.Layer & { bringToFront?: () => void }).bringToFront!();
    }

    this.mapService.setMap(this.map);
  }
}

// Fix Leaflet default icon paths so marker images are found under /assets
// @ts-expect-error - no types available
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: '/assets/marker-icon-2x.png',
  iconUrl: '/assets/marker-icon.png',
  shadowUrl: '/assets/marker-shadow.png',
});
