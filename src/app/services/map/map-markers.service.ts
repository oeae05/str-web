import { inject, Injectable } from '@angular/core';
import * as L from 'leaflet';
import { environment } from '@env/environment';
import { IEquipment, IEquipmentPlacement, IPointOfInterest } from '@interfaces/response-types';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ApiService } from '../API/api';

/**
 * Service responsible for managing POI and equipment markers on the map.
 */
@Injectable({ providedIn: 'root' })
export class MapMarkersService {
  private readonly apiService = inject(ApiService);
  private readonly baseUrl = environment.apiUrl.replace(/\/$/, '');
  private poiMarkers = new Map<number, L.Marker>();

  pois = toSignal(
    this.apiService.get<IPointOfInterest[]>('interest-points').pipe(map((res) => res.data ?? [])),
    { initialValue: [] },
  );

  equipementList = toSignal(
    this.apiService.get<IEquipment[]>('equipments').pipe(map((res) => res.data ?? [])),
    { initialValue: [] },
  );

  addPOIMarkers(pois: IPointOfInterest[], poiLayer: L.LayerGroup, map: L.Map) {
    poiLayer.clearLayers();
    this.poiMarkers.clear();

    pois.forEach((poi) => this.addSinglePOIMarker(poi, poiLayer));

    map.invalidateSize();
  }

  addEquipmentMarkers(equipments: IEquipmentPlacement[], equipmentLayer: L.LayerGroup, map: L.Map) {
    equipmentLayer.clearLayers();

    equipments.forEach((equipmentPlacement) => {
      if (equipmentPlacement.coordinates && equipmentPlacement.coordinates.length > 0) {
        const equipment = this.equipementList().find(
          (e) => e.id === equipmentPlacement.equipmentId,
        );

        if (equipment) {
          const iconUrl = `${this.baseUrl}/uploads/${equipment.image}`;
          const customIcon = L.icon({
            iconUrl: iconUrl,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            popupAnchor: [0, -40],
          });

          const marker = L.marker(
            [
              equipmentPlacement.coordinates[0].latitude,
              equipmentPlacement.coordinates[0].longitude,
            ],
            { icon: customIcon },
          );

          const popupHtml = this.buildEquipmentPopupHtml(equipment, equipmentPlacement.quantity);
          marker.bindPopup(popupHtml);

          marker.addTo(equipmentLayer);
        }
      }
    });

    map.invalidateSize();
  }

  private addSinglePOIMarker(poi: IPointOfInterest, poiLayer: L.LayerGroup) {
    const marker = L.marker([poi.coordinates.latitude, poi.coordinates.longitude]);
    const popupHtml = this.buildPopupHtml(poi);

    marker.bindPopup(popupHtml).addTo(poiLayer);

    if (poi.id != null) {
      this.poiMarkers.set(poi.id, marker);
    }
  }

  private buildPopupHtml(poi: IPointOfInterest): string {
    const imagesHtml = (poi.images ?? [])
      .map(
        (img) =>
          `<img src="${this.baseUrl}/uploads/${img}" style="width:300px;height:auto;margin-bottom:6px;"  alt=""/>`,
      )
      .join('');

    const commentHtml = poi.comment ? `<div class="poi-comment"><b>${poi.comment}</b></div>` : '';

    return `
      <div class="poi-popup">
        ${imagesHtml ? `<div class="poi-images">${imagesHtml}</div>` : ''}
        ${commentHtml}
      </div>
    `;
  }

  private buildEquipmentPopupHtml(equipment: IEquipment, quantity: number): string {
    const imageHtml = equipment.image
      ? `<img src="${this.baseUrl}/uploads/${equipment.image}" style="width:200px;height:auto;margin-bottom:8px;" alt="${equipment.name}"/>`
      : '';

    return `
      <div class="equipment-popup">
        ${imageHtml ? `<div class="equipment-image">${imageHtml}</div>` : ''}
        <div class="equipment-info">
          <div class="equipment-name"><b>${equipment.name}</b></div>
          <div class="equipment-quantity">Quantité: <b>${quantity}</b></div>
        </div>
      </div>
    `;
  }
}
