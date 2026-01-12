import { Component, inject, Input, Output, OnInit, OnDestroy, EventEmitter } from '@angular/core';
import { Check, LucideAngularModule } from 'lucide-angular';
import {
  IEquipment,
  IEquipmentPlacement,
  IPointOfInterest,
  ICoordinates,
  ApiRequestOptions,
  IDemonstration,
} from '@interfaces/response-types';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@services/API/api';
import { environment } from '@env/environment';
import { MapService } from '@services/map/map.service';
import { toast } from 'ngx-sonner';
import { DragDropModule } from '@angular/cdk/drag-drop';
import * as L from 'leaflet';

@Component({
  selector: 'app-place-equipment-modal',
  imports: [LucideAngularModule, FormsModule, DragDropModule],
  templateUrl: './place-equipment-modal.html',
  styleUrl: './place-equipment-modal.scss',
  standalone: true,
})
export class PlaceEquipmentModal implements OnInit, OnDestroy {
  @Input() ListOfEquipments: IEquipment[] = [];
  @Input() event: IDemonstration | null = {
    id: 0,
    startDate: '',
    endDate: '',
    title: '',
    description: '',
    courses: [],
    zones: [],
    createdAt: '',
    updatedAt: '',
    equipmentPlacements: [],
    teams: [],
    interestPoints: [],
    status: 'EN_ATTENTE',
    warningPoints: [],
  };
  @Output() closed = new EventEmitter<boolean>();

  readonly CheckIcon = Check;
  isModalOpen = false;
  protected selectedPOIId = '-1';
  dropdownOpen = false;
  selectedEquipment: IEquipment | null = null;
  EventPois: IPointOfInterest[] = [];

  apiService = inject(ApiService);
  mapService = inject(MapService);

  selectedDropOffDate = '';
  selectedRemoveDate = '';
  latitude = 0;
  longitude = 0;
  equipmentCoordinate: ICoordinates[] = [];
  isRecordingPoint = false;
  private map: L.Map | null = null;
  private tempMarkers: L.CircleMarker[] = [];
  private tempPolyline: L.Polyline | null = null;

  async ngOnInit() {
    await this.loadEventPois();
    await this.loadEquipments();
    this.mapService.getMap().subscribe((map) => {
      this.map = map;
    });
  }

  ngOnDestroy() {
    console.log('ngOnDestroy - Nettoyage complet');
    this.isRecordingPoint = false;
    this.clearTempMarkers();
    if (this.map && this.mapClickHandler) {
      this.map.off('click', this.mapClickHandler);
      console.log('Event listener supprimé');
    }
  }

  private mapClickHandler: ((e: L.LeafletMouseEvent) => void) | null = null;

  async loadEventPois() {
    if (this.event?.interestPoints && this.event.interestPoints.length > 0) {
      this.EventPois = this.event.interestPoints;
    }
  }

  selectEquipment(equipment: IEquipment) {
    this.selectedEquipment = equipment;
    this.dropdownOpen = false;
    // Démarre automatiquement le mode placement quand un équipement est sélectionné
    this.placerPoint();
  }

  placerPoint() {
    this.annulerPoint();
    this.isRecordingPoint = true;
    this.equipmentCoordinate = [];
    if (this.map) {
      // Créer et stocker le handler pour pouvoir le supprimer plus tard
      this.mapClickHandler = this.onMapClick.bind(this);
      this.map.on('click', this.mapClickHandler);

      // Changer le curseur pour indiquer le mode placement
      this.map.getContainer().style.cursor = 'crosshair';

      console.log('Mode placement activé - Event listener ajouté', {
        zoom: this.map.getZoom(),
        center: this.map.getCenter(),
      });
    }
  }

  annulerPoint() {
    console.log('annulerPoint - Désactivation du mode placement');
    this.isRecordingPoint = false;
    this.equipmentCoordinate = [];
    this.clearTempMarkers();
    if (this.map && this.mapClickHandler) {
      this.map.off('click', this.mapClickHandler);
      this.mapClickHandler = null;
      this.map.getContainer().style.cursor = '';
      console.log('Event listener supprimé');
    }
  }

  private onMapClick(e: L.LeafletMouseEvent) {
    console.log('onMapClick déclenché', {
      isRecordingPoint: this.isRecordingPoint,
      coords: e.latlng,
      originalEvent: e.originalEvent,
    });

    if (!this.isRecordingPoint) {
      console.log('Mode placement non actif - clic ignoré');
      return;
    }

    // Empêche la propagation pour éviter les conflits
    if (e.originalEvent) {
      e.originalEvent.stopPropagation();
    }

    // Pour les véhicules, limiter à 2 points
    if (this.selectedEquipment?.type === 'vehicle' && this.equipmentCoordinate.length >= 2) {
      toast.error('Un véhicule nécessite exactement 2 points (arrière gauche et avant gauche)');
      return;
    }

    this.latitude = e.latlng.lat;
    this.longitude = e.latlng.lng;
    this.equipmentCoordinate.push({
      latitude: this.latitude,
      longitude: this.longitude,
    });
    console.log('Point ajouté:', this.equipmentCoordinate.length, 'points au total', {
      lat: this.latitude,
      lng: this.longitude,
    });
    this.drawTempMarkers();

    // Si c'est un véhicule et qu'on a 2 points, désactiver le mode placement
    if (this.selectedEquipment?.type === 'vehicle' && this.equipmentCoordinate.length === 2) {
      this.isRecordingPoint = false;
      if (this.map) {
        this.map.getContainer().style.cursor = '';
      }
    }
  }

  private clearTempMarkers() {
    this.tempMarkers.forEach((marker) => marker.remove());
    this.tempMarkers = [];
    if (this.tempPolyline) {
      this.tempPolyline.remove();
      this.tempPolyline = null;
    }
  }

  private drawTempMarkers() {
    if (!this.map) return;

    this.clearTempMarkers();

    // Si c'est un véhicule avec 2 points, dessiner un rectangle
    if (this.selectedEquipment?.type === 'vehicle' && this.equipmentCoordinate.length === 2) {
      this.drawVehicleRectangle();
      return;
    }

    this.equipmentCoordinate.forEach((coord) => {
      const marker = L.circleMarker([coord.latitude, coord.longitude], {
        radius: 6,
        fillColor: '#ff6b6b',
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8,
      });
      marker.addTo(this.map!);
      this.tempMarkers.push(marker);
    });

    if (this.equipmentCoordinate.length >= 2) {
      const latLngs = this.equipmentCoordinate.map((c) => L.latLng(c.latitude, c.longitude));
      this.tempPolyline = L.polyline(latLngs, {
        color: '#ff6b6b',
        weight: 3,
        opacity: 0.7,
        dashArray: '10, 5',
      });
      this.tempPolyline.addTo(this.map!);
    }
  }

  private drawVehicleRectangle() {
    if (!this.map || !this.selectedEquipment || this.equipmentCoordinate.length !== 2) return;

    const rearLeft = this.equipmentCoordinate[0];
    const frontLeft = this.equipmentCoordinate[1];

    // Calculer l'angle de rotation basé sur les deux points
    const dLat = frontLeft.latitude - rearLeft.latitude;
    const dLon = frontLeft.longitude - rearLeft.longitude;
    const angle = Math.atan2(dLon, dLat);

    // Récupérer les dimensions du véhicule (en mètres)
    // const vehicleLength = this.selectedEquipment.length;
    const vehicleWidth = this.selectedEquipment.width;

    // Calculer les 4 coins du rectangle
    // Point 1: Arrière gauche (déjà donné)
    const p1 = L.latLng(rearLeft.latitude, rearLeft.longitude);

    // Point 2: Avant gauche (déjà donné)
    const p2 = L.latLng(frontLeft.latitude, frontLeft.longitude);

    // Calculer la largeur en degrés (approximation)
    // 1 mètre ≈ 0.000009 degrés de latitude
    // Pour la longitude, il faut tenir compte de la latitude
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
    const rectangle = L.polygon([p1, p2, p3, p4], {
      color: '#3388ff',
      weight: 3,
      fillColor: '#3388ff',
      fillOpacity: 0.3,
    });
    rectangle.addTo(this.map);

    // Ajouter le rectangle à tempMarkers pour pouvoir le supprimer plus tard
    // Note: polygon n'est pas un CircleMarker, donc on cast pour la compatibilité
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.tempMarkers.push(rectangle as any);

    // Ajouter des marqueurs aux coins pour visualisation
    [p1, p2, p3, p4].forEach((point, index) => {
      const marker = L.circleMarker(point, {
        radius: 4,
        fillColor: index === 0 ? '#ff0000' : '#3388ff', // Rouge pour arrière gauche
        color: '#fff',
        weight: 1,
        opacity: 1,
        fillOpacity: 0.8,
      });
      marker.addTo(this.map!);
      this.tempMarkers.push(marker);
    });
  }

  async loadEquipments() {
    return new Promise<void>((resolve) => {
      if (this.ListOfEquipments?.length > 0) return resolve();

      this.apiService.get<IEquipment[]>('equipments').subscribe((res) => {
        if (res.success && res.data) {
          this.ListOfEquipments = res.data;
        } else {
          console.error('Erreur chargement équipements', res.error);
        }
        resolve();
      });
    });
  }

  onPOIChange() {
    const id = this.selectedPOIId;
    if (!id) return;
    const poi = (this.EventPois || []).find((p) => String(p.id) === String(id));
    if (!poi) return;
    const lat = poi.coordinates.latitude;
    const lng = poi.coordinates.longitude;
    this.mapService.panTo(lat, lng, 16);
  }

  getIconUrl(e: IEquipment): string {
    const file = e.image ?? null;
    if (!file) {
      const base = environment.apiUrl.replace(/\/$/, '');
      return `${base}/uploads/placeholder.png`;
    }
    const base = environment.apiUrl.replace(/\/$/, '');
    return `${base}/uploads/${file}`;
  }

  closeModal() {
    console.log('closeModal - Fermeture du modal');
    this.annulerPoint();
    this.clearTempMarkers();
    this.selectedEquipment = null;
    this.isRecordingPoint = false;
    this.isModalOpen = false;
    this.closed.emit(false);
  }

  async saveSelection() {
    console.log('saveSelection appelé', {
      selectedEquipment: this.selectedEquipment,
      coordinatesCount: this.equipmentCoordinate.length,
      isRecordingPoint: this.isRecordingPoint,
    });

    if (!this.selectedEquipment) {
      toast.error('Aucun équipement sélectionné');
      return;
    }

    if (this.equipmentCoordinate.length === 0) {
      toast.error('Aucun point placé sur la carte. Cliquez sur la carte pour placer des points.');
      console.error('equipmentCoordinate est vide');
      return;
    }

    // Validation spécifique pour les véhicules
    if (this.selectedEquipment.type === 'vehicle' && this.equipmentCoordinate.length !== 2) {
      toast.error('Un véhicule nécessite exactement 2 points (arrière gauche et avant gauche)');
      return;
    }

    // Ajuster les coordonnées du véhicule pour correspondre à sa longueur réelle
    if (this.selectedEquipment.type === 'vehicle' && this.equipmentCoordinate.length === 2) {
      const rearLeft = this.equipmentCoordinate[0];
      const frontLeft = this.equipmentCoordinate[1];

      // Calculer la distance actuelle entre les deux points (en mètres)
      const currentDistance = this.calculateDistance(rearLeft, frontLeft) * 1000;
      const targetDistance = this.selectedEquipment.length; // longueur du véhicule en mètres

      // Si la distance ne correspond pas exactement à la longueur du véhicule, ajuster
      if (Math.abs(currentDistance - targetDistance) > 0.1) {
        // tolérance de 10cm
        // Calculer l'angle entre les deux points
        const dLat = frontLeft.latitude - rearLeft.latitude;
        const dLon = frontLeft.longitude - rearLeft.longitude;
        const angle = Math.atan2(dLon, dLat);

        // Calculer la longueur en degrés
        const metersToLatDegrees = targetDistance / 111320;
        const metersToLonDegrees =
          targetDistance / (111320 * Math.cos((rearLeft.latitude * Math.PI) / 180));

        // Calculer le nouveau point avant gauche à la bonne distance
        const newFrontLeft: ICoordinates = {
          latitude: rearLeft.latitude + metersToLatDegrees * Math.cos(angle),
          longitude: rearLeft.longitude + metersToLonDegrees * Math.sin(angle),
        };

        // Remplacer le deuxième point par le point ajusté
        this.equipmentCoordinate[1] = newFrontLeft;
      }
    }

    if (!this.selectedPOIId) {
      toast.error("Aucun Point d'intérets sélectionné");
      return;
    }

    // Validation des dates
    if (!this.selectedDropOffDate || !this.selectedRemoveDate) {
      toast.error('Veuillez sélectionner les dates de pose et de retrait');
      return;
    }

    const dropOffDate = new Date(this.selectedDropOffDate);
    const removeDate = new Date(this.selectedRemoveDate);
    const eventStartDate = new Date(this.event?.startDate ?? '');
    const eventEndDate = new Date(this.event?.endDate ?? '');

    if (removeDate <= dropOffDate) {
      toast.error('La date de retrait doit être après la date de pose');
      return;
    }

    if (dropOffDate < eventStartDate) {
      toast.error("La date de pose doit être comprise dans les dates de l'événement");
      return;
    }

    if (removeDate > eventEndDate) {
      toast.error("La date de retrait doit être comprise dans les dates de l'événement");
      return;
    }

    // Calcule la quantité basée sur les coordonnées
    const calculatedQuantity = this.calculateQuantity();

    if (this.selectedPOIId !== '-1') {
      const poi = (this.EventPois || []).find((p) => String(p.id) === String(this.selectedPOIId));
      if (!poi) {
        toast.error("Point d'intérets introuvable");
        return;
      }

      const payload: Partial<IEquipmentPlacement>[] = [
        {
          equipmentId: this.selectedEquipment.id,
          eventId: poi.eventId,
          interestPointId: poi.id,
          quantity: calculatedQuantity,
          coordinates: this.equipmentCoordinate,
          dropOffDate: new Date(this.selectedDropOffDate).toISOString(),
          removalDate: new Date(this.selectedRemoveDate).toISOString(),
        },
      ];

      const apiRequestOptions: ApiRequestOptions = {
        body: payload,
        params: {},
        headers: {},
      };
      this.apiService
        .post<IEquipmentPlacement[]>('equipment-placements', apiRequestOptions)
        .subscribe(async (res) => {
          if (res.success) {
            this.selectedEquipment = null;
            this.clearTempMarkers();
            this.equipmentCoordinate = [];
            try {
              this.mapService.addPOIMarkers(this.EventPois);
            } catch (err) {
              console.warn('Échec du rafraîchissement des marqueurs après enregistrement', err);
            }
            this.closed.emit(false);
          } else {
            toast.error("Erreur lors de l'enregistrement des équipements");
          }
        });
    } else {
      const payload: Partial<IEquipmentPlacement>[] = [
        {
          equipmentId: this.selectedEquipment.id,
          eventId: this.event?.id,
          quantity: calculatedQuantity,
          coordinates: this.equipmentCoordinate,
          dropOffDate: new Date(this.selectedDropOffDate).toISOString(),
          removalDate: new Date(this.selectedRemoveDate).toISOString(),
        },
      ];

      const apiRequestOptions: ApiRequestOptions = {
        body: payload,
        params: {},
        headers: {},
      };
      this.apiService
        .post<IEquipmentPlacement[]>('equipment-placements', apiRequestOptions)
        .subscribe(async (res) => {
          if (res.success) {
            this.selectedEquipment = null;
            this.clearTempMarkers();
            this.equipmentCoordinate = [];
            try {
              this.mapService.addPOIMarkers(this.EventPois);
            } catch (err) {
              console.warn('Échec du rafraîchissement des marqueurs après enregistrement', err);
            }
            this.closed.emit(false);
          } else {
            toast.error("Erreur lors de l'enregistrement des équipements");
          }
        });
    }
  }

  private calculateQuantity(): number {
    // Pour les véhicules, la quantité est toujours 1
    if (this.selectedEquipment?.type === 'vehicle') {
      return 1;
    }

    if (this.equipmentCoordinate.length === 1) {
      return 1;
    }

    if (!this.selectedEquipment || this.selectedEquipment.length <= 0) {
      return 1;
    }

    let totalDistance = 0;
    for (let i = 0; i < this.equipmentCoordinate.length - 1; i++) {
      totalDistance +=
        this.calculateDistance(this.equipmentCoordinate[i], this.equipmentCoordinate[i + 1]) * 1000;
    }

    // Calcule la quantité en fonction de la longueur de l'équipement
    return Math.ceil(totalDistance / this.selectedEquipment.length);
  }

  private calculateDistance(coord1: ICoordinates, coord2: ICoordinates): number {
    const R = 6371;
    const dLat = this.deg2rad(coord2.latitude - coord1.latitude);
    const dLon = this.deg2rad(coord2.longitude - coord1.longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(coord1.latitude)) *
        Math.cos(this.deg2rad(coord2.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }
}
