import { Injectable } from '@angular/core';
import * as L from 'leaflet';
import { ICoordinates } from '@interfaces/response-types';

/**
 * Service responsible for managing geometric shapes (zones, routes) on the map.
 */
@Injectable({ providedIn: 'root' })
export class MapGeometryService {
  addZone(geometry: ICoordinates[][], zoneLayer: L.LayerGroup, map: L.Map) {
    zoneLayer.clearLayers();

    if (!geometry) return;

    const bounds = L.latLngBounds([]);

    geometry.forEach((zoneCoordinates) => {
      const latLngs = zoneCoordinates.map((c) => L.latLng(c.latitude, c.longitude));
      const polygon = L.polygon(latLngs, { color: 'rgb(43, 214, 131)' }).addTo(zoneLayer);
      if (latLngs.length > 0) {
        bounds.extend(polygon.getBounds());
      }
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds);
    }
  }

  drawPolyline(eventRoutes: ICoordinates[][], routeLayer: L.LayerGroup, map: L.Map) {
    if (!eventRoutes) return;

    routeLayer.clearLayers();

    const bounds = L.latLngBounds([]);

    eventRoutes.forEach((route) => {
      if (route && route.length >= 2) {
        const latLngs = route.map((c) => L.latLng(c.latitude, c.longitude));
        const polyline = L.polyline(latLngs, { color: 'blue' }).addTo(routeLayer);
        bounds.extend(polyline.getBounds());
      }
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds);
    }
  }

  panTo(map: L.Map, lat: number, lng: number, zoom?: number) {
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    zoom != null ? map.flyTo([lat, lng], zoom) : map.panTo([lat, lng]);
  }
}
