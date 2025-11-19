import { Component, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet.vectorgrid';

interface FeatureProperties {
  [key: string]: string | number | boolean | undefined;
  osm_id: number;
  class?: string;
}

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
  }
}
