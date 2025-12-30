import { inject, Injectable } from '@angular/core';
import * as L from 'leaflet';
import { environment } from '@env/environment';
import {
  ICoordinates,
  IEquipment,
  IEquipmentPlacement,
  IPointOfInterest,
} from '@interfaces/response-types';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ApiService } from '../API/api';
import { BehaviorSubject } from 'rxjs';
import { IStreet, IStreetSelection } from '@interfaces/street-types';
import { MapMarkersService } from './map-markers.service';
import { MapGeometryService } from './map-geometry.service';
import { StreetHighlightService } from './street-highlight.service';

@Injectable({ providedIn: 'root' })
export class MapService {
  private map: L.Map | null = null;
  private poiLayer: L.LayerGroup | null = null;
  private zoneLayer: L.LayerGroup | null = null;
  private routeLayer: L.LayerGroup | null = null;
  private equipmentLayer: L.LayerGroup | null = null;
  private poiMarkers = new Map<number, L.Marker>();
  private streetHighlightLayer: L.LayerGroup | null = null;

  private readonly apiService = inject(ApiService);
  private readonly baseUrl = environment.apiUrl.replace(/\/$/, '');
  private readonly mapMarkersService = inject(MapMarkersService);
  private readonly mapGeometryService = inject(MapGeometryService);
  private readonly streetHighlightService = inject(StreetHighlightService);

  private mapSubject = new BehaviorSubject<L.Map | null>(null);

  pois = toSignal(
    this.apiService.get<IPointOfInterest[]>('interest-points').pipe(map((res) => res.data ?? [])),
    { initialValue: [] },
  );

  equipementList = toSignal(
    this.apiService.get<IEquipment[]>('equipments').pipe(map((res) => res.data ?? [])),
    { initialValue: [] },
  );

  /**
   * Attach a Leaflet map instance (or detach with null).
   * Ensures existing poiLayer is attached to the active map and markers are re-rendered.
   */
  setMap(map: L.Map | null) {
    if (map === this.map) return;

    const prevMap = this.map;
    this.map = map;
    this.mapSubject.next(this.map);

    if (!this.map) {
      if (this.poiLayer && prevMap && prevMap.hasLayer(this.poiLayer)) {
        this.poiLayer.remove();
      }
      if (this.streetHighlightLayer && prevMap && prevMap.hasLayer(this.streetHighlightLayer)) {
        this.streetHighlightLayer.remove();
      }
      if (this.streetHighlightLayer && prevMap && prevMap.hasLayer(this.streetHighlightLayer)) {
        this.streetHighlightLayer.remove();
      }
      if (this.zoneLayer && prevMap && prevMap.hasLayer(this.zoneLayer)) {
        this.zoneLayer.remove();
      }
      if (this.routeLayer && prevMap && prevMap.hasLayer(this.routeLayer)) {
        this.routeLayer.remove();
      }
      if (this.equipmentLayer && prevMap && prevMap.hasLayer(this.equipmentLayer)) {
        this.equipmentLayer.remove();
      }
      return;
    }

    if (!this.poiLayer) {
      this.poiLayer = L.layerGroup().addTo(this.map);
    } else if (!this.map.hasLayer(this.poiLayer)) {
      this.poiLayer.addTo(this.map);
    }

    if (!this.streetHighlightLayer) {
      this.streetHighlightLayer = L.layerGroup().addTo(this.map);
    } else if (!this.map.hasLayer(this.streetHighlightLayer)) {
      this.streetHighlightLayer.addTo(this.map);
    }

    if (!this.zoneLayer) {
      this.zoneLayer = L.layerGroup().addTo(this.map);
    } else if (!this.map.hasLayer(this.zoneLayer)) {
      this.zoneLayer.addTo(this.map);
    }

    if (!this.routeLayer) {
      this.routeLayer = L.layerGroup().addTo(this.map);
    } else if (!this.map.hasLayer(this.routeLayer)) {
      this.routeLayer.addTo(this.map);
    }

    if (!this.equipmentLayer) {
      this.equipmentLayer = L.layerGroup().addTo(this.map);
    } else if (!this.map.hasLayer(this.equipmentLayer)) {
      this.equipmentLayer.addTo(this.map);
    }

    this.map.invalidateSize();
  }

  getMap() {
    return this.mapSubject.asObservable();
  }

  clearAllLayers() {
    this.poiLayer?.clearLayers();
    this.zoneLayer?.clearLayers();
    this.routeLayer?.clearLayers();
    this.equipmentLayer?.clearLayers();
  }

  clearStreetHighlights() {
    this.streetHighlightService.clearStreetHighlights(this.streetHighlightLayer);
  }

  addEquipmentMarkers(equipments: IEquipmentPlacement[]) {
    if (!this.map) return;
    this.equipmentLayer ??= L.layerGroup().addTo(this.map);
    this.equipmentLayer.clearLayers();
    this.mapMarkersService.addEquipmentMarkers(equipments, this.equipmentLayer, this.map);

    equipments.forEach((equipmentPlacement) => {
      console.log('Processing placement:', equipmentPlacement);
      if (equipmentPlacement.coordinates) {
        const equipment = this.equipementList().find(
          (e) => e.id === equipmentPlacement.equipmentId,
        );
        console.log(
          `Looking for equipment ID ${equipmentPlacement.equipmentId}, found:`,
          equipment,
        );

        if (equipment) {
          const iconUrl = `${this.baseUrl}/uploads/${equipment.image}`;
          console.log('Creating marker with icon:', iconUrl);
          const customIcon = L.icon({
            iconUrl: iconUrl,
            iconSize: [40, 40],
            iconAnchor: [20, 40],
            popupAnchor: [0, -40],
          });

          const marker = L.marker(
            [equipmentPlacement.coordinates.latitude, equipmentPlacement.coordinates.longitude],
            { icon: customIcon },
          );

          const popupHtml = this.buildEquipmentPopupHtml(equipment, equipmentPlacement.quantity);
          marker.bindPopup(popupHtml);

          marker.addTo(this.equipmentLayer!);
        }
      }
    });

    this.map.invalidateSize();
  }

  addPOIMarkers(pois: IPointOfInterest[]) {
    if (!this.map) return;

    this.poiLayer ??= L.layerGroup().addTo(this.map);
    this.poiLayer.clearLayers();
    this.poiMarkers.clear();

    pois.forEach((poi) => this.addSinglePOIMarker(poi));

    this.map.invalidateSize();
  }
  async zoomToStreet(target: IStreet): Promise<boolean> {
    if (!this.map) return false;
    return this.streetHighlightService.zoomToStreet(target, this.map);
  }

  async renderStreetHighlight(target: IStreetSelection): Promise<boolean> {
    if (!this.map) return false;
    this.streetHighlightLayer ??= L.layerGroup().addTo(this.map);
    return this.streetHighlightService.renderStreetHighlight(
      target,
      this.map,
      this.streetHighlightLayer,
    );
  }

  filterHighlightedByCity(targetCity?: string): IStreet[] {
    return this.streetHighlightService.filterHighlightedByCity(
      targetCity,
      this.streetHighlightLayer,
    );
  }

  getHighlightedStreets(): IStreet[] {
    return this.streetHighlightService.getHighlightedStreets(this.streetHighlightLayer);
  }

  getRemovedStreets(): IStreet[] {
    return this.streetHighlightService.getRemovedStreets();
  }

  addZone(geometry: ICoordinates[][]) {
    if (!this.map) return;

    this.zoneLayer ??= L.layerGroup().addTo(this.map);
    this.zoneLayer.clearLayers();

    if (!geometry) return;

    const bounds = L.latLngBounds([]);

    geometry.forEach((zoneCoordinates) => {
      const latLngs = zoneCoordinates.map((c) => L.latLng(c.latitude, c.longitude));
      const polygon = L.polygon(latLngs, { color: 'rgb(43, 214, 131)' }).addTo(this.zoneLayer!);
      if (latLngs.length > 0) {
        bounds.extend(polygon.getBounds());
      }
    });

    if (bounds.isValid()) {
      this.map.fitBounds(bounds);
    }
  }

  drawPolyline(eventRoutes: ICoordinates[][]) {
    if (!this.map || !eventRoutes) return;

    this.routeLayer ??= L.layerGroup().addTo(this.map);
    this.routeLayer.clearLayers();

    const bounds = L.latLngBounds([]);

    eventRoutes.forEach((route) => {
      if (route && route.length >= 2) {
        const latLngs = route.map((c) => L.latLng(c.latitude, c.longitude));
        const polyline = L.polyline(latLngs, { color: 'blue' }).addTo(this.routeLayer!);
        bounds.extend(polyline.getBounds());
      }
    });

    if (bounds.isValid()) {
      this.map.fitBounds(bounds);
    }
  }

  private addSinglePOIMarker(poi: IPointOfInterest) {
    const marker = L.marker([poi.coordinates.latitude, poi.coordinates.longitude]);
    const popupHtml = this.buildPopupHtml(poi);

    marker.bindPopup(popupHtml).addTo(this.poiLayer!);

    marker.on('popupopen', () => {
      if (poi.images && poi.images.length >= 2) {
        this.initCarousel(poi);
      }
      this.initPopupButtons(poi, marker);
    });

    if (poi.id != null) {
      this.poiMarkers.set(poi.id, marker);
    }
  }

  private initCarousel(poi: IPointOfInterest) {
    const carouselId = `carousel-${poi.id ?? Math.random()}`;
    const carousel = document.getElementById(carouselId);
    if (!carousel) {
      return;
    }

    const slides = carousel.querySelectorAll('.carousel-slide');
    const indicators = carousel.querySelectorAll('.carousel-indicator');
    const prevBtn = carousel.querySelector('.carousel-prev');
    const nextBtn = carousel.querySelector('.carousel-next');
    let currentIndex = 0;

    const showSlide = (index: number) => {
      slides.forEach((slide, i) => {
        (slide as HTMLElement).style.display = i === index ? 'block' : 'none';
      });
      indicators.forEach((indicator, i) => {
        (indicator as HTMLElement).style.background = i === index ? '#333' : '#bbb';
      });
      currentIndex = index;
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const newIndex = (currentIndex - 1 + slides.length) % slides.length;
        showSlide(newIndex);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const newIndex = (currentIndex + 1) % slides.length;
        showSlide(newIndex);
      });
    }

    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        showSlide(index);
      });
    });
  }

  private initPopupButtons(poi: IPointOfInterest, marker: L.Marker) {
    const deleteBtn = document.getElementById(`delete-poi-${poi.id}`);

    if (deleteBtn) {
      deleteBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (confirm("Êtes-vous sûr de vouloir supprimer ce point d'intérêt ?")) {
          try {
            await this.apiService.delete(`interest-points/${poi.id}`).toPromise();

            // Remove marker from map
            if (this.poiMarkers.has(poi.id!)) {
              const markerToRemove = this.poiMarkers.get(poi.id!);
              markerToRemove?.remove();
              this.poiMarkers.delete(poi.id!);
            }

            // Close popup
            marker.closePopup();
          } catch (error) {
            console.error('Error deleting POI:', error);
            alert("Erreur lors de la suppression du point d'intérêt");
          }
        }
      });
    }
  }

  private buildPopupHtml(poi: IPointOfInterest): string {
    console.log('Building popup HTML for POI:', poi);
    const images = poi.images ?? [];
    const hasImages = images.length > 0;
    const carouselId = `carousel-${poi.id ?? Math.random()}`;

    let imagesHtml: string;
    if (hasImages && images.length >= 2) {
      const imageSlides = images
        .map(
          (img, index) =>
            `<div class="carousel-slide" style="display:${index === 0 ? 'block' : 'none'};">
              <img src="${this.baseUrl}/uploads/${img}" style="width:300px;height:auto;" alt="Image ${index + 1}"/>
            </div>`,
        )
        .join('');

      const indicators = images
        .map(
          (_, index) =>
            `<span class="carousel-indicator" data-index="${index}" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${index === 0 ? '#333' : '#bbb'};margin:0 4px;cursor:pointer;"></span>`,
        )
        .join('');

      imagesHtml = `
        <div class="poi-carousel" id="${carouselId}" style="position:relative;width:300px;">
          <div class="carousel-container">
            ${imageSlides}
          </div>
          ${
            images.length > 1
              ? `
            <button class="carousel-btn carousel-prev" style="position:absolute;top:50%;left:5px;transform:translateY(-50%);background:rgba(255,255,255,0.8);border:none;border-radius:50%;width:30px;height:30px;cursor:pointer;font-size:18px;line-height:1;">‹</button>
            <button class="carousel-btn carousel-next" style="position:absolute;top:50%;right:5px;transform:translateY(-50%);background:rgba(255,255,255,0.8);border:none;border-radius:50%;width:30px;height:30px;cursor:pointer;font-size:18px;line-height:1;">›</button>
            <div class="carousel-indicators" style="text-align:center;padding:8px 0;">
              ${indicators}
            </div>
          `
              : ''
          }
        </div>
      `;
    } else {
      imagesHtml = images.length
        ? `<div class="poi-images"><img src="${this.baseUrl}/uploads/${images[0]}" style="width:300px;height:auto;" alt="Image 1"/></div>`
        : '';
    }
    const commentHtml = poi.comment ? `<div class="poi-comment"><b>${poi.comment}</b></div>` : '';

    const deleteButtonHtml = poi.id
      ? `
      <div style="margin-top: 12px; text-align: center;">
        <button id="delete-poi-${poi.id}" style="background-color: #dc3545; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: 500;">
          🗑️ Supprimer
        </button>
      </div>
    `
      : '';

    return `<div class="poi-popup">${imagesHtml}${commentHtml}${deleteButtonHtml}</div>`;
  }

  private buildEquipmentRow(id?: number, quantity = 0) {
    const equip = this.equipementList().find((e) => e.id === id);
    const name = equip?.name ?? `#${id ?? 'unknown'}`;
    return `<div class="poi-equipments">${name} — x${quantity}</div>`;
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

  panTo(lat: number, lng: number, zoom?: number) {
    if (!this.map) return;
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    zoom != null ? this.map.flyTo([lat, lng], zoom) : this.map.panTo([lat, lng]);
    this.mapGeometryService.panTo(this.map, lat, lng, zoom);
  }
}
