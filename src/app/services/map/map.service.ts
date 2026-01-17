import { inject, Injectable } from '@angular/core';
import * as L from 'leaflet';
import leafletImage from 'leaflet-image';
import { environment } from '@env/environment';
import {
  ICoordinates,
  IEquipment,
  IEquipmentPlacement,
  IPointOfInterest,
  ICourse,
  IWarningPoints,
  ITeamAction,
} from '@interfaces/response-types';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { ApiService } from '../API/api';
import { BehaviorSubject } from 'rxjs';
import { DemonstrationService } from '../Demonstration/demonstration';
import { IStreet, IStreetSelection } from '@interfaces/street-types';
import { MapGeometryService } from './map-geometry.service';
import { StreetHighlightService } from './street-highlight.service';

@Injectable({ providedIn: 'root' })
export class MapService {
  private map: L.Map | null = null;
  private poiLayer: L.LayerGroup | null = null;
  private zoneLayer: L.LayerGroup | null = null;
  private routeLayer: L.LayerGroup | null = null;
  private equipmentLayer: L.LayerGroup | null = null;
  private editLayer: L.LayerGroup | null = null;
  private warningPointLayer: L.LayerGroup | null = null;
  private poiMarkers = new Map<number, L.Marker>();
  private warningPointMarkers = new Map<number, L.Marker>();
  private equipmentMarkers = new Map<number, L.Marker>();
  private streetHighlightLayer: L.LayerGroup | null = null;
  private coursePolylines = new Map<number, L.Polyline[]>();

  // Course editing state
  private editingCourse: ICourse | null = null;
  private editMarkers: L.CircleMarker[] = [];
  private editPolyline: L.Polyline | null = null;
  private editingPointIndex: number | null = null;

  // Zone editing state
  private editingZoneIndex: number | null = null;
  private editingZone: ICoordinates[] | null = null;
  private zoneEditMarkers: L.CircleMarker[] = [];
  private zoneEditPolygon: L.Polygon | null = null;
  private editingZonePointIndex: number | null = null;
  private zonePolygons = new Map<number, L.Polygon>();
  private onZoneEditSave: ((updated: ICoordinates[]) => void) | null = null;
  private onZoneEditCancel: (() => void) | null = null;

  private readonly apiService = inject(ApiService);
  private readonly baseUrl = environment.apiUrl.replace(/\/$/, '');
  private readonly mapGeometryService = inject(MapGeometryService);
  private readonly streetHighlightService = inject(StreetHighlightService);

  private mapSubject = new BehaviorSubject<L.Map | null>(null);

  private demonstrationService = inject(DemonstrationService);
  private api = inject(ApiService);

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
      if (this.editLayer && prevMap && prevMap.hasLayer(this.editLayer)) {
        this.editLayer.remove();
      }
      if (this.warningPointLayer && prevMap && prevMap.hasLayer(this.warningPointLayer)) {
        this.warningPointLayer.remove();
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

    if (!this.editLayer) {
      this.editLayer = L.layerGroup().addTo(this.map);
    } else if (!this.map.hasLayer(this.editLayer)) {
      this.editLayer.addTo(this.map);
    }

    if (!this.warningPointLayer) {
      this.warningPointLayer = L.layerGroup().addTo(this.map);
    } else if (!this.map.hasLayer(this.warningPointLayer)) {
      this.warningPointLayer.addTo(this.map);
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
    this.warningPointLayer?.clearLayers();
    this.warningPointMarkers.clear();
    this.equipmentMarkers.clear();
    this.exitEditMode();
  }

  clearStreetHighlights() {
    this.streetHighlightService.clearStreetHighlights(this.streetHighlightLayer);
  }

  addEquipmentMarkers(equipments: IEquipmentPlacement[]) {
    if (!this.map) return;
    this.equipmentLayer ??= L.layerGroup().addTo(this.map);
    this.equipmentLayer.clearLayers();
    this.equipmentMarkers.clear();

    equipments.forEach((equipmentPlacement) => {
      if (equipmentPlacement.coordinates && equipmentPlacement.coordinates.length > 0) {
        const equipment = this.equipementList().find(
          (e) => e.id === equipmentPlacement.equipmentId,
        );

        if (equipment) {
          const coords = equipmentPlacement.coordinates;

          // Calculate the total number of equipment needed based on line distance
          let calculatedQuantity = equipmentPlacement.quantity;

          // Pour les véhicules avec 2 points, dessiner un rectangle
          if (equipment.type === 'vehicle' && coords.length === 2) {
            this.drawVehicleRectangle(coords[0], coords[1], equipment);
            calculatedQuantity = 1; // Un véhicule = quantité 1
          } else if (coords.length >= 2) {
            // Draw polyline connecting all coordinates
            const latLngs = coords.map((c) => L.latLng(c.latitude, c.longitude));
            L.polyline(latLngs, {
              color: '#ff0062',
              weight: 2,
              opacity: 0.8,
              dashArray: '10, 5',
            }).addTo(this.equipmentLayer!);

            // Calculate total line distance in meters
            let totalDistance = 0;
            for (let i = 0; i < coords.length - 1; i++) {
              totalDistance += this.calculateDistance(coords[i], coords[i + 1]) * 1000; // Convert km to meters
            }

            // Calculate quantity based on equipment length (assuming length is in meters)
            if (equipment.length > 0 && totalDistance > 0) {
              calculatedQuantity = Math.ceil(totalDistance / equipment.length);
            }
          }

          // Calculate midpoint for marker placement
          const midpoint = this.calculateMidpoint(coords);

          const iconUrl = `${this.baseUrl}/uploads/${equipment.image}`;
          const customIcon = L.icon({
            iconUrl: iconUrl,
            iconSize: [40, 40],
            iconAnchor: [20, 20],
            popupAnchor: [0, -20],
          });

          const marker = L.marker([midpoint.latitude, midpoint.longitude], { icon: customIcon });

          const popupHtml = this.buildEquipmentPopupHtml(
            equipment,
            calculatedQuantity,
            equipmentPlacement.id,
          );
          marker.bindPopup(popupHtml);

          // Store marker for later reference
          if (equipmentPlacement.id != null) {
            this.equipmentMarkers.set(equipmentPlacement.id, marker);
          }

          // Initialize delete button on popup open
          marker.on('popupopen', () => {
            this.initEquipmentPopupButtons(equipmentPlacement.id, marker);
          });

          marker.addTo(this.equipmentLayer!);
        }
      }
    });

    this.map.invalidateSize();
  }

  private drawVehicleRectangle(
    rearLeft: ICoordinates,
    frontLeft: ICoordinates,
    equipment: IEquipment,
  ) {
    if (!this.equipmentLayer) return;

    // Calculer l'angle de rotation basé sur les deux points
    const dLat = frontLeft.latitude - rearLeft.latitude;
    const dLon = frontLeft.longitude - rearLeft.longitude;
    const angle = Math.atan2(dLon, dLat);

    // Récupérer les dimensions du véhicule (en mètres)
    const vehicleWidth = equipment.width;

    // Calculer les 4 coins du rectangle
    // Point 1: Arrière gauche
    const p1 = L.latLng(rearLeft.latitude, rearLeft.longitude);

    // Point 2: Avant gauche
    const p2 = L.latLng(frontLeft.latitude, frontLeft.longitude);

    // Calculer la largeur en degrés
    const metersToLatDegrees = vehicleWidth / 111320;
    const metersToLonDegrees =
      vehicleWidth / (111320 * Math.cos((rearLeft.latitude * Math.PI) / 180));

    // Vecteur perpendiculaire pour la largeur (rotation de 90 degrés)
    const perpAngle = angle - Math.PI / 2;
    const widthLatOffset = metersToLatDegrees * Math.cos(perpAngle);
    const widthLonOffset = metersToLonDegrees * Math.sin(perpAngle);

    // Point 3: Avant droite
    const p3 = L.latLng(frontLeft.latitude + widthLatOffset, frontLeft.longitude + widthLonOffset);

    // Point 4: Arrière droite
    const p4 = L.latLng(rearLeft.latitude + widthLatOffset, rearLeft.longitude + widthLonOffset);

    // Dessiner le rectangle
    L.polygon([p1, p2, p3, p4], {
      color: '#3388ff',
      weight: 3,
      fillColor: '#3388ff',
      fillOpacity: 0.3,
    }).addTo(this.equipmentLayer);
  }

  private calculateMidpoint(coords: ICoordinates[]): ICoordinates {
    if (coords.length === 1) {
      return coords[0];
    }

    // Calculate the midpoint along the polyline
    let totalDistance = 0;
    const distances: number[] = [];

    for (let i = 0; i < coords.length - 1; i++) {
      const dist = this.calculateDistance(coords[i], coords[i + 1]);
      distances.push(dist);
      totalDistance += dist;
    }

    const halfDistance = totalDistance / 2;
    let accumulatedDistance = 0;

    for (let i = 0; i < distances.length; i++) {
      if (accumulatedDistance + distances[i] >= halfDistance) {
        // The midpoint is on this segment
        const segmentProgress = (halfDistance - accumulatedDistance) / distances[i];
        const lat =
          coords[i].latitude + (coords[i + 1].latitude - coords[i].latitude) * segmentProgress;
        const lng =
          coords[i].longitude + (coords[i + 1].longitude - coords[i].longitude) * segmentProgress;
        return { latitude: lat, longitude: lng };
      }
      accumulatedDistance += distances[i];
    }

    // Fallback to geometric center
    const avgLat = coords.reduce((sum, c) => sum + c.latitude, 0) / coords.length;
    const avgLng = coords.reduce((sum, c) => sum + c.longitude, 0) / coords.length;
    return { latitude: avgLat, longitude: avgLng };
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

  addZone(
    geometry: ICoordinates[][],
    onZoneClick?: (zoneIndex: number, zone: ICoordinates[]) => void,
    skipFitBounds = false,
  ) {
    if (!this.map) return;

    this.zoneLayer ??= L.layerGroup().addTo(this.map);
    this.zoneLayer.clearLayers();
    this.zonePolygons.clear();

    if (!geometry) return;

    const bounds = L.latLngBounds([]);

    geometry.forEach((zoneCoordinates, index) => {
      const latLngs = zoneCoordinates.map((c) => L.latLng(c.latitude, c.longitude));
      const polygon = L.polygon(latLngs, {
        color: 'rgb(43, 214, 131)',
        fillOpacity: 0.2,
        weight: 3,
      }).addTo(this.zoneLayer!);

      // Make zone clickable if callback provided
      if (onZoneClick) {
        polygon.on('click', (e: L.LeafletMouseEvent) => {
          // Prevent the click from propagating to the map
          L.DomEvent.stopPropagation(e);
          onZoneClick(index, zoneCoordinates);
        });
        polygon.on('mouseover', () => {
          polygon.setStyle({ fillOpacity: 0.4, weight: 5 });
        });
        polygon.on('mouseout', () => {
          polygon.setStyle({ fillOpacity: 0.2, weight: 3 });
        });
      }

      this.zonePolygons.set(index, polygon);

      if (latLngs.length > 0) {
        bounds.extend(polygon.getBounds());
      }
    });

    if (!skipFitBounds && bounds.isValid()) {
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

  drawCourses(courses: ICourse[], skipFitBounds = false) {
    if (!this.map || !courses) {
      return;
    }

    this.routeLayer ??= L.layerGroup().addTo(this.map);
    this.routeLayer.clearLayers();
    this.coursePolylines.clear();

    const bounds = L.latLngBounds([]);

    courses.forEach((course) => {
      if (!course.route || course.route.length < 2) {
        console.warn('drawCourses - parcours sans route ou route trop courte:', course.name);
        return;
      }

      // Convert coordinates to LatLng for Leaflet
      const latLngs = course.route.map((c) => L.latLng(c.latitude, c.longitude));

      // Create the polyline with the course color
      const polyline = L.polyline(latLngs, {
        color: course.color || 'blue',
        weight: 4,
        opacity: 0.7,
      }).addTo(this.routeLayer!);

      polyline.bindPopup(`<div class="course-popup"><b>${course.name}</b></div>`);
      bounds.extend(polyline.getBounds());

      // Store the polyline for later zoom
      this.coursePolylines.set(course.id, [polyline]);
    });

    if (!skipFitBounds && bounds.isValid()) {
      this.map.fitBounds(bounds);
    } else if (!skipFitBounds) {
      console.warn('drawCourses - bounds invalides, pas de zoom');
    }
  }

  zoomToCourse(courseId: number) {
    if (!this.map) return;

    const polylines = this.coursePolylines.get(courseId);
    if (!polylines || polylines.length === 0) return;

    const bounds = L.latLngBounds([]);
    polylines.forEach((polyline) => {
      bounds.extend(polyline.getBounds());
    });

    if (bounds.isValid()) {
      this.map.fitBounds(bounds, { padding: [50, 50] });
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

  private initEquipmentPopupButtons(placementId: number, marker: L.Marker) {
    const deleteBtn = document.getElementById(`delete-equipment-${placementId}`);

    if (deleteBtn) {
      deleteBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (confirm('Êtes-vous sûr de vouloir supprimer cet équipement ?')) {
          try {
            await this.apiService.delete(`equipment-placements/${placementId}`).toPromise();

            // Remove marker from map
            if (this.equipmentMarkers.has(placementId)) {
              const markerToRemove = this.equipmentMarkers.get(placementId);
              markerToRemove?.remove();
              this.equipmentMarkers.delete(placementId);
            }

            // Close popup
            marker.closePopup();
          } catch (error) {
            console.error('Error deleting equipment:', error);
            alert("Erreur lors de la suppression de l'équipement");
          }
        }
      });
    }
  }

  private buildPopupHtml(poi: IPointOfInterest): string {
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

  private buildEquipmentPopupHtml(
    equipment: IEquipment,
    quantity: number,
    placementId: number,
  ): string {
    const imageHtml = equipment.image
      ? `<img src="${this.baseUrl}/uploads/${equipment.image}" style="width:200px;height:auto;margin-bottom:8px;" alt="${equipment.name}"/>`
      : '';

    const deleteButtonHtml = `
      <div style="margin-top: 12px; text-align: center;">
        <button id="delete-equipment-${placementId}" style="background-color: #dc3545; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: 500;">
          Supprimer
        </button>
      </div>
    `;

    return `
      <div class="equipment-popup">
        ${imageHtml ? `<div class="equipment-image">${imageHtml}</div>` : ''}
        <div class="equipment-info">
          <div class="equipment-name"><b>${equipment.name}</b></div>
          <div class="equipment-quantity">Quantité: <b>${quantity}</b></div>
        </div>
        ${deleteButtonHtml}
      </div>
    `;
  }

  panTo(lat: number, lng: number, zoom?: number) {
    if (!this.map) return;
    // eslint-disable-next-line @typescript-eslint/no-unused-expressions
    zoom != null ? this.map.flyTo([lat, lng], zoom) : this.map.panTo([lat, lng]);
    this.mapGeometryService.panTo(this.map, lat, lng, zoom);
  }

  // Course editing methods
  enterEditMode(course: ICourse) {
    if (!this.map) return;

    this.editingCourse = course;
    this.editLayer ??= L.layerGroup().addTo(this.map);
    this.editLayer.clearLayers();

    // Create editable markers for each point
    course.route.forEach((coord, index) => {
      this.createEditMarker(coord, index);
    });

    // Draw the polyline
    this.redrawEditPolyline();

    // Zoom to course
    this.zoomToCourse(course.id);

    // Handle map clicks for adding points
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.handleEditMapClick(e);
    });
  }

  exitEditMode() {
    if (!this.map) return;

    // Remove event listeners
    this.map.off('click');

    // Clear edit layer
    this.editLayer?.clearLayers();

    // Reset state
    this.editingCourse = null;
    this.editMarkers = [];
    this.editPolyline = null;
    this.editingPointIndex = null;
  }

  private createEditMarker(coord: ICoordinates, index: number) {
    if (!this.map || !this.editingCourse) return;

    const marker = L.circleMarker([coord.latitude, coord.longitude], {
      radius: 8,
      fillColor: this.editingCourse.color || 'blue',
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.8,
    });

    // Create popup with edit/delete buttons
    const popupContent = this.buildEditPointPopup(index);
    marker.bindPopup(popupContent);

    marker.on('popupopen', () => {
      this.initEditPointButtons(index);
    });

    marker.addTo(this.editLayer!);
    this.editMarkers[index] = marker;
  }

  private buildEditPointPopup(index: number): string {
    return `
      <div class="edit-point-popup" style="text-align: center;">
        <div style="margin-bottom: 8px;"><b>Point ${index + 1}</b></div>
        <div style="display: flex; gap: 8px; justify-content: center;">
          <button id="edit-point-${index}" style="background-color: #007bff; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">
            ✏️ Modifier
          </button>
          <button id="delete-point-${index}" style="background-color: #dc3545; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">
            🗑️ Supprimer
          </button>
        </div>
      </div>
    `;
  }

  private initEditPointButtons(index: number) {
    const editBtn = document.getElementById(`edit-point-${index}`);
    const deleteBtn = document.getElementById(`delete-point-${index}`);

    if (editBtn) {
      editBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.startEditingPoint(index);
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.deletePoint(index);
      });
    }
  }

  private startEditingPoint(index: number) {
    this.editingPointIndex = index;
    // Close all popups
    this.editMarkers.forEach((marker) => marker.closePopup());
    // Highlight the marker being edited
    this.editMarkers[index].setStyle({ fillColor: 'orange', radius: 10 });
  }

  private deletePoint(index: number) {
    if (!this.editingCourse || this.editingCourse.route.length <= 2) {
      alert('Une course doit avoir au moins 2 points');
      return;
    }

    // Remove from route
    this.editingCourse.route.splice(index, 1);

    // Rebuild markers
    this.rebuildEditMarkers();
  }

  private handleEditMapClick(e: L.LeafletMouseEvent) {
    if (!this.editingCourse) return;

    const newCoord: ICoordinates = {
      latitude: e.latlng.lat,
      longitude: e.latlng.lng,
    };

    // If editing a specific point, replace it
    if (this.editingPointIndex !== null) {
      this.editingCourse.route[this.editingPointIndex] = newCoord;
      this.editingPointIndex = null;
      this.rebuildEditMarkers();
      return;
    }

    // Otherwise, add to start or end based on proximity
    const route = this.editingCourse.route;
    const firstPoint = route[0];
    const lastPoint = route[route.length - 1];

    const distToFirst = this.calculateDistance(newCoord, firstPoint);
    const distToLast = this.calculateDistance(newCoord, lastPoint);

    if (distToFirst < distToLast) {
      route.unshift(newCoord);
    } else {
      route.push(newCoord);
    }

    this.rebuildEditMarkers();
  }

  private calculateDistance(coord1: ICoordinates, coord2: ICoordinates): number {
    const lat1 = coord1.latitude;
    const lon1 = coord1.longitude;
    const lat2 = coord2.latitude;
    const lon2 = coord2.longitude;

    const R = 6371; // Radius of Earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  private rebuildEditMarkers() {
    if (!this.editingCourse) return;

    // Clear existing markers
    this.editLayer?.clearLayers();
    this.editMarkers = [];

    // Recreate markers
    this.editingCourse.route.forEach((coord, index) => {
      this.createEditMarker(coord, index);
    });

    // Redraw polyline
    this.redrawEditPolyline();
  }

  private redrawEditPolyline() {
    if (!this.map || !this.editingCourse) return;

    // Remove old polyline
    if (this.editPolyline) {
      this.editPolyline.remove();
    }

    // Draw new polyline
    const latLngs = this.editingCourse.route.map((c) => L.latLng(c.latitude, c.longitude));
    this.editPolyline = L.polyline(latLngs, {
      color: this.editingCourse.color || 'blue',
      weight: 3,
      opacity: 0.6,
      dashArray: '10, 5',
    }).addTo(this.editLayer!);
  }

  getCurrentEditedRoute(): ICoordinates[] | null {
    return this.editingCourse?.route || null;
  }

  isInEditMode(): boolean {
    return this.editingCourse !== null || this.editingZone !== null;
  }

  // Zone editing methods
  enterZoneEditMode(
    zoneIndex: number,
    zone: ICoordinates[],
    onSave: (updated: ICoordinates[]) => void,
    onCancel: () => void,
  ) {
    if (!this.map) return;

    this.editingZoneIndex = zoneIndex;
    this.editingZone = [...zone];
    this.onZoneEditSave = onSave;
    this.onZoneEditCancel = onCancel;

    this.editLayer ??= L.layerGroup().addTo(this.map);
    this.editLayer.clearLayers();

    // Hide the original zone
    const originalPolygon = this.zonePolygons.get(zoneIndex);
    if (originalPolygon) {
      originalPolygon.setStyle({ opacity: 0, fillOpacity: 0 });
      // Remove click handler from the original polygon
      originalPolygon.off('click');
    }

    // Create editable markers for each point
    zone.forEach((coord, index) => {
      this.createZoneEditMarker(coord, index);
    });

    // Draw the polygon
    this.redrawZoneEditPolygon();

    // Add click handler after a small delay to prevent the selection click from being captured
    setTimeout(() => {
      if (this.map) {
        this.map.on('click', this.handleZoneEditMapClick.bind(this));
      }
    }, 100);
  }

  exitZoneEditMode() {
    if (!this.map) return;

    // Remove event listeners
    this.map.off('click', this.handleZoneEditMapClick.bind(this));

    // Restore original zone visibility
    if (this.editingZoneIndex !== null) {
      const originalPolygon = this.zonePolygons.get(this.editingZoneIndex);
      if (originalPolygon) {
        originalPolygon.setStyle({ opacity: 1, fillOpacity: 0.2 });
      }
    }

    // Clear edit layer
    this.editLayer?.clearLayers();

    // Reset state
    this.editingZoneIndex = null;
    this.editingZone = null;
    this.zoneEditMarkers = [];
    this.zoneEditPolygon = null;
    this.editingZonePointIndex = null;
    this.onZoneEditSave = null;
    this.onZoneEditCancel = null;
  }

  private createZoneEditMarker(coord: ICoordinates, index: number) {
    if (!this.map || !this.editingZone) return;

    const marker = L.circleMarker([coord.latitude, coord.longitude], {
      radius: 8,
      fillColor: 'rgb(43, 214, 131)',
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.8,
    });

    // Create popup with edit/delete buttons
    const popupContent = this.buildEditZonePointPopup(index);
    marker.bindPopup(popupContent);

    marker.on('popupopen', () => {
      this.initEditZonePointButtons(index);
    });

    marker.addTo(this.editLayer!);
    this.zoneEditMarkers[index] = marker;
  }

  private buildEditZonePointPopup(index: number): string {
    return `
      <div class="edit-point-popup" style="text-align: center;">
        <div style="margin-bottom: 8px;"><b>Point ${index + 1}</b></div>
        <div style="display: flex; gap: 8px; justify-content: center;">
          <button id="edit-zone-point-${index}" style="background-color: #007bff; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">
            ✏️ Déplacer
          </button>
          <button id="delete-zone-point-${index}" style="background-color: #dc3545; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">
            🗑️ Supprimer
          </button>
        </div>
      </div>
    `;
  }

  private initEditZonePointButtons(index: number) {
    const editBtn = document.getElementById(`edit-zone-point-${index}`);
    const deleteBtn = document.getElementById(`delete-zone-point-${index}`);

    if (editBtn) {
      editBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.startEditingZonePoint(index);
      });
    }

    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.deleteZonePoint(index);
      });
    }
  }

  private startEditingZonePoint(index: number) {
    this.editingZonePointIndex = index;
    // Close all popups
    this.zoneEditMarkers.forEach((marker) => marker.closePopup());
    // Highlight the marker being edited
    this.zoneEditMarkers[index].setStyle({ fillColor: 'orange', radius: 10 });
  }

  private deleteZonePoint(index: number) {
    if (!this.editingZone || this.editingZone.length <= 3) {
      alert('Une zone doit avoir au moins 3 points');
      return;
    }

    // Remove from zone
    this.editingZone.splice(index, 1);

    // Rebuild markers
    this.rebuildZoneEditMarkers();
  }

  private handleZoneEditMapClick(e: L.LeafletMouseEvent) {
    if (!this.editingZone) return;

    const newCoord: ICoordinates = {
      latitude: e.latlng.lat,
      longitude: e.latlng.lng,
    };

    // If editing a specific point, replace it
    if (this.editingZonePointIndex !== null) {
      this.editingZone[this.editingZonePointIndex] = newCoord;
      this.editingZonePointIndex = null;
      this.rebuildZoneEditMarkers();
      return;
    }

    // Otherwise, insert point between the two closest points
    const insertIndex = this.findClosestEdge(newCoord, this.editingZone);
    this.editingZone.splice(insertIndex + 1, 0, newCoord);

    this.rebuildZoneEditMarkers();
  }

  private findClosestEdge(point: ICoordinates, polygon: ICoordinates[]): number {
    let minDist = Infinity;
    let closestEdgeIndex = 0;

    for (let i = 0; i < polygon.length; i++) {
      const p1 = polygon[i];
      const p2 = polygon[(i + 1) % polygon.length];

      const dist = this.distanceToSegment(point, p1, p2);
      if (dist < minDist) {
        minDist = dist;
        closestEdgeIndex = i;
      }
    }

    return closestEdgeIndex;
  }

  private distanceToSegment(point: ICoordinates, p1: ICoordinates, p2: ICoordinates): number {
    const x = point.longitude;
    const y = point.latitude;
    const x1 = p1.longitude;
    const y1 = p1.latitude;
    const x2 = p2.longitude;
    const y2 = p2.latitude;

    const A = x - x1;
    const B = y - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;

    if (lenSq !== 0) {
      param = dot / lenSq;
    }

    let xx, yy;

    if (param < 0) {
      xx = x1;
      yy = y1;
    } else if (param > 1) {
      xx = x2;
      yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }

    const dx = x - xx;
    const dy = y - yy;
    return Math.sqrt(dx * dx + dy * dy);
  }

  private rebuildZoneEditMarkers() {
    if (!this.editingZone) return;

    // Clear existing markers
    this.editLayer?.clearLayers();
    this.zoneEditMarkers = [];

    // Recreate markers
    this.editingZone.forEach((coord, index) => {
      this.createZoneEditMarker(coord, index);
    });

    // Redraw polygon
    this.redrawZoneEditPolygon();
  }

  private redrawZoneEditPolygon() {
    if (!this.map || !this.editingZone) return;

    // Remove old polygon
    if (this.zoneEditPolygon) {
      this.zoneEditPolygon.remove();
    }

    // Draw new polygon
    const latLngs = this.editingZone.map((c) => L.latLng(c.latitude, c.longitude));
    this.zoneEditPolygon = L.polygon(latLngs, {
      color: 'rgb(43, 214, 131)',
      weight: 3,
      opacity: 0.6,
      fillOpacity: 0.3,
      dashArray: '10, 5',
    }).addTo(this.editLayer!);
  }

  getCurrentEditedZone(): ICoordinates[] | null {
    return this.editingZone ? [...this.editingZone] : null;
  }

  isEditingZone(): boolean {
    return this.editingZone !== null;
  }

  // Warning Points methods
  addWarningPointMarkers(points: IWarningPoints[], onDelete: (id: number) => void) {
    if (!this.map) return;

    this.warningPointLayer ??= L.layerGroup().addTo(this.map);
    this.warningPointLayer.clearLayers();
    this.warningPointMarkers.clear();

    const icon = L.divIcon({
      className: 'warning-point-marker',
      html: '<div class="warning-marker-inner"></div>',
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    points.forEach((point) => {
      const marker = L.marker([point.coordinates.latitude, point.coordinates.longitude], { icon });

      const popupContent = this.buildWarningPointPopupHtml(point);
      marker.bindPopup(popupContent);

      marker.on('popupopen', () => {
        this.initWarningPointPopupButtons(point.id, onDelete, marker);
      });

      marker.addTo(this.warningPointLayer!);

      if (point.id != null) {
        this.warningPointMarkers.set(point.id, marker);
      }
    });
  }

  private buildWarningPointPopupHtml(point: IWarningPoints): string {
    return `
      <div class="warning-point-popup" style="min-width: 150px;">
        <div style="font-weight: 600; margin-bottom: 8px; color: #f59e0b;">Point d'attention</div>
        <div style="margin-bottom: 12px; color: #333;">${point.description || 'Aucune description'}</div>
        <div style="text-align: center;">
          <button id="delete-warning-point-${point.id}" style="background-color: #dc3545; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 14px; font-weight: 500;">
            Supprimer
          </button>
        </div>
      </div>
    `;
  }

  private initWarningPointPopupButtons(
    pointId: number,
    onDelete: (id: number) => void,
    marker: L.Marker,
  ) {
    const deleteBtn = document.getElementById(`delete-warning-point-${pointId}`);

    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        marker.closePopup();
        onDelete(pointId);
      });
    }
  }

  clearWarningPointLayer() {
    this.warningPointLayer?.clearLayers();
    this.warningPointMarkers.clear();
  }

  removeWarningPointMarker(pointId: number) {
    const marker = this.warningPointMarkers.get(pointId);
    if (marker) {
      marker.remove();
      this.warningPointMarkers.delete(pointId);
    }
  }

  // Time-based filtering methods

  /**
   * Calculate the total distance of a route in kilometers
   */
  calculateRouteDistance(route: ICoordinates[]): number {
    if (!route || route.length < 2) return 0;

    let totalDistance = 0;
    for (let i = 0; i < route.length - 1; i++) {
      totalDistance += this.calculateDistance(route[i], route[i + 1]);
    }
    return totalDistance;
  }

  /**
   * Find the index in the route array at a given distance from the start
   */
  private findRouteIndexAtDistance(route: ICoordinates[], targetDistance: number): number {
    if (!route || route.length < 2) return 0;

    let accumulatedDistance = 0;

    for (let i = 0; i < route.length - 1; i++) {
      const segmentDistance = this.calculateDistance(route[i], route[i + 1]);
      if (accumulatedDistance + segmentDistance >= targetDistance) {
        return i;
      }
      accumulatedDistance += segmentDistance;
    }

    return route.length - 1;
  }

  /**
   * Get exact coordinates at a specific distance along the route
   * Uses linear interpolation between route points
   */
  private getCoordinatesAtDistance(
    route: ICoordinates[],
    targetDistance: number,
  ): ICoordinates | null {
    if (!route || route.length < 2) return null;

    let accumulatedDistance = 0;

    for (let i = 0; i < route.length - 1; i++) {
      const segmentDistance = this.calculateDistance(route[i], route[i + 1]);

      if (accumulatedDistance + segmentDistance >= targetDistance) {
        // Interpolate within this segment
        const remainingDistance = targetDistance - accumulatedDistance;
        const ratio = remainingDistance / segmentDistance;

        const lat = route[i].latitude + (route[i + 1].latitude - route[i].latitude) * ratio;
        const lng = route[i].longitude + (route[i + 1].longitude - route[i].longitude) * ratio;

        return { latitude: lat, longitude: lng };
      }

      accumulatedDistance += segmentDistance;
    }

    // Beyond route end, return last point
    return route[route.length - 1];
  }

  /**
   * Filter equipment placements by time
   * Shows equipment if: dropOffDate <= time < removalDate
   */
  filterEquipmentByTime(equipments: IEquipmentPlacement[], time: Date): IEquipmentPlacement[] {
    return equipments.filter((eq) => {
      const dropOffTime = new Date(eq.dropOffDate).getTime();
      const removalTime = new Date(eq.removalDate).getTime();
      const selectedTime = time.getTime();

      return dropOffTime <= selectedTime && removalTime > selectedTime;
    });
  }

  /**
   * Draw courses with progress visualization based on selected time
   * Replaces drawCourses() when time filtering is active
   */
  drawCoursesWithProgress(courses: ICourse[], selectedTime: Date) {
    if (!this.map || !courses) return;

    this.routeLayer ??= L.layerGroup().addTo(this.map);
    this.routeLayer.clearLayers();
    this.coursePolylines.clear();

    const timeMs = selectedTime.getTime();

    courses.forEach((course) => {
      if (!course.route || course.route.length < 2) return;

      const startMs = new Date(course.startDate).getTime();
      const endMs = new Date(course.endDate).getTime();

      // Case 1: Course hasn't started yet - don't show
      if (timeMs < startMs) {
        return;
      }

      // Case 2: Course is in progress - show partial
      if (timeMs >= startMs && timeMs <= endMs) {
        this.drawProgressiveCourse(course, selectedTime);
        return;
      }

      // Case 3: Course completed - show full route
      const latLngs = course.route.map((c) => L.latLng(c.latitude, c.longitude));
      const polyline = L.polyline(latLngs, {
        color: course.color || 'blue',
        weight: 4,
        opacity: 0.7,
      }).addTo(this.routeLayer!);

      polyline.bindPopup(`<div class="course-popup"><b>${course.name}</b></div>`);
      this.coursePolylines.set(course.id, [polyline]);
    });
  }

  /**
   * Draw a course in progress with completed and remaining portions
   */
  private drawProgressiveCourse(course: ICourse, selectedTime: Date) {
    if (!this.routeLayer) return;

    const startMs = new Date(course.startDate).getTime();
    const endMs = new Date(course.endDate).getTime();
    const timeMs = selectedTime.getTime();
    const progress = (timeMs - startMs) / (endMs - startMs);

    // Calculate total route distance
    const totalDistance = this.calculateRouteDistance(course.route);

    // Calculate distances for fastest and slowest runners
    const elapsedHours = (timeMs - startMs) / (1000 * 60 * 60);
    const fastestDistance = course.highSpeed * elapsedHours;
    const slowestDistance = course.minSpeed * elapsedHours;

    // Find split point in route based on progress
    const progressDistance = totalDistance * progress;
    const splitIndex = this.findRouteIndexAtDistance(course.route, progressDistance);

    // Draw completed portion (full color)
    const completedRoute = course.route.slice(0, splitIndex + 1);
    if (completedRoute.length >= 2) {
      const completedLatLngs = completedRoute.map((c) => L.latLng(c.latitude, c.longitude));
      const completedPolyline = L.polyline(completedLatLngs, {
        color: course.color || 'blue',
        weight: 4,
        opacity: 0.9,
      }).addTo(this.routeLayer!);

      completedPolyline.bindPopup(
        `<div class="course-popup"><b>${course.name}</b><br/>Progression: ${Math.round(progress * 100)}%</div>`,
      );
    }

    // Draw remaining portion (faded)
    const remainingRoute = course.route.slice(splitIndex);
    if (remainingRoute.length >= 2) {
      const remainingLatLngs = remainingRoute.map((c) => L.latLng(c.latitude, c.longitude));
      L.polyline(remainingLatLngs, {
        color: course.color || 'blue',
        weight: 4,
        opacity: 0.3,
        dashArray: '10, 5',
      }).addTo(this.routeLayer!);
    }

    // Add runner position markers
    this.addRunnerMarkers(course, slowestDistance, fastestDistance, totalDistance);

    this.coursePolylines.set(course.id, []);
  }

  /**
   * Add circular markers showing theoretical positions of fastest and slowest runners
   */
  private addRunnerMarkers(
    course: ICourse,
    slowestDistance: number,
    fastestDistance: number,
    totalDistance: number,
  ) {
    if (!this.routeLayer) return;

    // Clamp distances to route length
    const clampedSlowest = Math.min(slowestDistance, totalDistance);
    const clampedFastest = Math.min(fastestDistance, totalDistance);

    // Get coordinates at these distances
    const slowestPos = this.getCoordinatesAtDistance(course.route, clampedSlowest);
    const fastestPos = this.getCoordinatesAtDistance(course.route, clampedFastest);

    // Draw slowest runner marker (course color)
    if (slowestPos) {
      L.circleMarker([slowestPos.latitude, slowestPos.longitude], {
        radius: 6,
        fillColor: course.color || 'blue',
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8,
      })
        .bindPopup(
          `<div style="text-align: center;"><b>${course.name}</b><br/>Plus lent: ${course.minSpeed} km/h<br/>Distance: ${clampedSlowest.toFixed(2)} km</div>`,
        )
        .addTo(this.routeLayer!);
    }

    // Draw fastest runner marker (yellow/gold)
    if (fastestPos) {
      L.circleMarker([fastestPos.latitude, fastestPos.longitude], {
        radius: 6,
        fillColor: '#ffcc00',
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8,
      })
        .bindPopup(
          `<div style="text-align: center;"><b>${course.name}</b><br/>Plus rapide: ${course.highSpeed} km/h<br/>Distance: ${clampedFastest.toFixed(2)} km</div>`,
        )
        .addTo(this.routeLayer!);
    }
  }

  private createTempMapContainer(): HTMLDivElement {
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '1200px';
    container.style.height = '800px';
    document.body.appendChild(container);
    return container;
  }

  private createTempMap(container: HTMLDivElement): L.Map {
    const tempMap = L.map(container, {
      zoomControl: false,
      attributionControl: false,
      preferCanvas: true,
    });

    L.tileLayer(`${this.baseUrl}/tiles/{z}/{x}/{y}.png`, {
      maxZoom: 20,
    }).addTo(tempMap);

    return tempMap;
  }

  private async captureMapAsBlob(
    tempMap: L.Map,
    drawCallback?: (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => void,
  ): Promise<Blob | null> {
    return new Promise((resolve) => {
      try {
        leafletImage(tempMap, (err: Error | null, canvas: HTMLCanvasElement) => {
          if (err) {
            return resolve(null);
          }
          if (drawCallback) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
              drawCallback(canvas, ctx);
            }
          }
          canvas.toBlob(
            (blob) => {
              resolve(blob);
            },
            'image/jpeg',
            0.95,
          );
        });
      } catch (error) {
        console.error('Error capturing map as blob:', error);
        resolve(null);
      }
    });
  }

  private cleanupTempMap(tempMap: L.Map, container: HTMLDivElement): void {
    tempMap.remove();
    document.body.removeChild(container);
  }

  private cloneLayer(layer: L.Layer): L.Layer | null {
    if (layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
      const polyline = layer as L.Polyline;
      return L.polyline(polyline.getLatLngs() as L.LatLng[], polyline.options);
    } else if (layer instanceof L.Polygon) {
      const polygon = layer as L.Polygon;
      return L.polygon(polygon.getLatLngs() as L.LatLng[][], polygon.options);
    } else if (layer instanceof L.Marker) {
      const marker = layer as L.Marker;
      return L.marker(marker.getLatLng(), marker.options);
    } else if (layer instanceof L.CircleMarker) {
      const circleMarker = layer as L.CircleMarker;
      return L.circleMarker(circleMarker.getLatLng(), circleMarker.options);
    }
    return null;
  }

  private copyLayersToBounds(
    sourceLayer: L.LayerGroup | null | undefined,
    targetLayer: L.LayerGroup,
    bounds: L.LatLngBounds,
  ): void {
    if (!sourceLayer) return;

    sourceLayer.eachLayer((layer) => {
      const clonedLayer = this.cloneLayer(layer);
      if (clonedLayer) {
        clonedLayer.addTo(targetLayer);

        if ('getBounds' in clonedLayer && typeof clonedLayer.getBounds === 'function') {
          bounds.extend(clonedLayer.getBounds());
        } else if ('getLatLng' in clonedLayer && typeof clonedLayer.getLatLng === 'function') {
          bounds.extend(clonedLayer.getLatLng());
        }
      }
    });
  }

  async captureCurrentMapState(): Promise<Blob | null> {
    if (!this.map) {
      return null;
    }

    const container = this.createTempMapContainer();

    try {
      const tempMap = this.createTempMap(container);

      // Create a layer group for the temp map
      const tempLayerGroup = L.layerGroup().addTo(tempMap);
      const bounds = L.latLngBounds([]);

      // Copy all visible layers from the main map to the temp map and extend bounds
      this.copyLayersToBounds(this.equipmentLayer, tempLayerGroup, bounds);

      if (!bounds.isValid()) {
        this.cleanupTempMap(tempMap, container);
        return null;
      }

      tempMap.fitBounds(bounds, { padding: [50, 50], animate: false });
      const image = await this.captureMapAsBlob(tempMap);
      this.cleanupTempMap(tempMap, container);
      return image;
    } catch (error) {
      console.error('Error capturing map as blob:', error);
      document.body.removeChild(container);
      return null;
    }
  }

  async captureEventScreenshot(eventId: number, teamId: number): Promise<Blob | null> {
    const eventData = await this.demonstrationService.getDemonstrationById(eventId);
    const teamActionsResponse = await this.api
      .get<ITeamAction[]>(`team-actions?eventId=${eventId}&teamId=${teamId}`)
      .toPromise();
    const teamActions: ITeamAction[] = teamActionsResponse?.data ?? [];
    const flattenActions = teamActions.map((action) => action.equipmentPlacementId);
    const filteredEquipmentPlacements =
      eventData?.equipmentPlacements.filter((placement: IEquipmentPlacement) =>
        flattenActions.includes(placement.id),
      ) || [];

    if (!eventData) {
      return null;
    }

    const container = this.createTempMapContainer();
    try {
      const tempMap = this.createTempMap(container);
      const bounds = L.latLngBounds([]);
      const placementLabels: { ll: L.LatLng; id: number; color: string }[] = [];
      const coursePolylines: L.Polyline[] = [];

      // Draw courses/routes on the temp map
      if (eventData.courses && eventData.courses.length > 0) {
        eventData.courses.forEach((course: ICourse) => {
          if (course.route && course.route.length >= 2) {
            const latLngs = course.route.map((c) => L.latLng(c.latitude, c.longitude));
            const polyline = L.polyline(latLngs, {
              color: course.color || 'blue',
              weight: 4,
              opacity: 0.7,
            }).addTo(tempMap);
            coursePolylines.push(polyline);
            bounds.extend(polyline.getBounds());
          }
        });
      }

      if (filteredEquipmentPlacements.length > 0) {
        filteredEquipmentPlacements.forEach((placement: IEquipmentPlacement) => {
          if (placement.coordinates && placement.coordinates.length > 0) {
            const ll = L.latLng(
              placement.coordinates[0].latitude,
              placement.coordinates[0].longitude,
            );
            const actionsForPlacement = teamActions.filter(
              (a) => a.equipmentPlacementId === placement.id,
            );
            const hasDropoff = actionsForPlacement.some((a) => a.action === 'DROPOFF');
            const hasRemoval = actionsForPlacement.some((a) => a.action === 'REMOVE');
            let circleColor: string;
            if (hasDropoff && hasRemoval) {
              circleColor = '#3388ff';
            } else if (hasDropoff) {
              circleColor = '#22c55e';
            } else if (hasRemoval) {
              circleColor = '#ef4444';
            } else {
              circleColor = '#888888';
            }
            placementLabels.push({ ll, id: placement.id, color: circleColor });
            bounds.extend(ll);
          }
        });
      }
      if (!bounds.isValid()) {
        this.cleanupTempMap(tempMap, container);
        return null;
      }
      tempMap.fitBounds(bounds, { padding: [20, 20], animate: false });
      await new Promise((res) => setTimeout(res, 1000));
      const image = await this.captureMapAsBlob(
        tempMap,
        (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
          placementLabels.forEach(({ ll, id, color }) => {
            const point = tempMap.latLngToContainerPoint(ll);
            const radius = 14;
            ctx.beginPath();
            ctx.arc(point.x, point.y, radius, 0, 2 * Math.PI);
            ctx.fillStyle = color;
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#ffffff';
            ctx.fillText(String(id), point.x, point.y);
          });
        },
      );
      this.cleanupTempMap(tempMap, container);
      return image;
    } catch (error) {
      console.error('Error capturing map as blob:', error);
      document.body.removeChild(container);
      return null;
    }
  }
}
