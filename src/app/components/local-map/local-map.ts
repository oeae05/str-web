import { Component, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet.vectorgrid';


// Define a more specific type for feature properties
interface FeatureProperties {
  [key: string]: string | number | boolean | undefined;
  osm_id: number;
  class?: string;
}

// Define the structure of a feature for type safety
interface VectorGridFeature {
  properties: FeatureProperties;
}

@Component({
  selector: 'app-local-map',
  templateUrl: './local-map.html',
  styleUrls: ['./local-map.scss']
})
export class LocalMapComponent implements AfterViewInit {
  private map!: L.Map;

  ngAfterViewInit(): void {
    this.initMap();
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [48.5734, 7.7521],
      zoom: 14
    });

    L.tileLayer(
      'assets/tiles_strasbourg_fond/{z}/{x}/{y}.png',
      {
        maxZoom: 16,
        minZoom: 14,
        maxNativeZoom: 16
      }
    ).addTo(this.map);

    const vectorTileOptions: L.VectorGridOptions = {
      rendererFactory: L.canvas,
      vectorTileLayerStyles: {
        water: {
          fill: true,
          fillColor: '#a8d5e5',
          color: '#a8d5e5',
          weight: 1,
        },
        waterway: {
          fill: false,
          color: '#a8d5e5',
          weight: 1.5
        },
        landuse: (properties: unknown): L.PathOptions => {
          const props = properties as FeatureProperties;
          const style: L.PathOptions = {
            fill: true,
            weight: 0,
            fillOpacity: 0.7
          };
          switch (props.class) {
            case 'residential':
              style.fillColor = '#e0e0e0';
              break;
            case 'industrial':
            case 'commercial':
              style.fillColor = '#d1d1d1';
              break;
            default:
              style.fillColor = '#f2f2f2';
          }
          return style;
        },
        landcover: {
          fill: true,
          fillColor: '#cde8c9',
          weight: 0,
          fillOpacity: 0.5
        },
        park: {
          fill: true,
          fillColor: '#c8facc',
          weight: 0
        },
        building: {
          fill: true,
          fillColor: '#d9d0c9',
          fillOpacity: 0.7,
          color: '#b3a8a1',
          weight: 1
        },
        transportation: (properties: unknown, zoom: number): L.PathOptions => {
          const props = properties as FeatureProperties;
          const style: L.PathOptions = {
            fill: false,
            weight: (zoom > 14) ? 2 : 1
          };
          switch (props.class) {
            case 'motorway':
              style.color = '#fcd6a4';
              style.weight = (zoom > 12) ? 3 : 1.5;
              break;
            case 'primary':
              style.color = '#fde6c5';
              style.weight = (zoom > 13) ? 2.5 : 1;
              break;
            case 'secondary':
            case 'tertiary':
              style.color = '#ffffff';
              break;
            default:
              style.color = '#f2f2f2';
          }
          return style;
        },
        transportation_name: {
          fill: false,
          color: '#666',
          weight: 0,
        },
        poi: {
          weight: 0
        }
      },
      interactive: true,
      getFeatureId: (f: unknown) => (f as VectorGridFeature).properties.osm_id
    };

    const vectorGrid = L.vectorGrid.protobuf('assets/tiles_strasbourg_vecteur/{z}/{x}/{y}.pbf', vectorTileOptions)
      .addTo(this.map);

    vectorGrid.on('click', (e: L.LeafletMouseEvent & { layer: VectorGridFeature }) => {
      console.log('Clicked on feature:', e.layer.properties);
      L.popup()
        .setContent(JSON.stringify(e.layer.properties, null, 2))
        .setLatLng(e.latlng)
        .openOn(this.map);
    });
  }
}
