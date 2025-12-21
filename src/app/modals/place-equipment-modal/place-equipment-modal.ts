import { Component, inject, Input, Output, OnInit, EventEmitter } from '@angular/core';
import { Check, LucideAngularModule } from 'lucide-angular';
import {
  IEquipment,
  IEquipmentPlacement,
  IPointOfInterest,
  ApiRequestOptions,
  IDemonstration,
} from '@interfaces/response-types';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@services/API/api';
import { environment } from '@env/environment';
import { MapService } from '@services/map/map.service';
import { toast } from 'ngx-sonner';
import { DragDropModule } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-place-equipment-modal',
  imports: [LucideAngularModule, FormsModule, DragDropModule],
  templateUrl: './place-equipment-modal.html',
  styleUrl: './place-equipment-modal.scss',
  standalone: true,
})
export class PlaceEquipmentModal implements OnInit {
  @Input() ListOfEquipments: IEquipment[] = [];
  @Input() event: IDemonstration | null = {
    id: 0,
    startDate: '',
    endDate: '',
    title: '',
    description: '',
    eventRoute: [[]],
    geometries: [[]],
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
  protected selectedPOIId = '';
  dropdownOpen = false;
  selectedEquipments: Record<number, number> = {};
  EventPois: IPointOfInterest[] = [];

  apiService = inject(ApiService);
  mapService = inject(MapService);

  selectedDropOffDate = '';
  selectedRemoveDate = '';
  latitude = 0;
  longitude = 0;
  equipmentCoordinate = [
    {
      latitude: 0,
      longitude: 0,
    },
  ];
  isRecordingPoint = false;
  private map: L.Map | null = null;

  async ngOnInit() {
    await this.loadEventPois();
    await this.loadEquipments();
    this.mapService.getMap().subscribe((map) => {
      this.map = map;
      if (this.map) {
        this.map.on('click', this.onMapClick.bind(this));
      }
    });
  }

  async loadEventPois() {
    if (this.event?.interestPoints && this.event.interestPoints.length > 0) {
      this.EventPois = this.event.interestPoints;
      if (this.EventPois.length > 0) {
        this.selectedPOIId = String(this.EventPois[0].id);
      }
    }
  }

  placerPoint() {
    this.annulerPoint();
    this.isRecordingPoint = true;
    this.equipmentCoordinate = [];
  }

  annulerPoint() {
    this.equipmentCoordinate = [];
  }

  private onMapClick(e: L.LeafletMouseEvent) {
    if (this.isRecordingPoint) {
      this.latitude = e.latlng.lat;
      this.longitude = e.latlng.lng;
      this.equipmentCoordinate.push({
        latitude: this.latitude,
        longitude: this.longitude,
      });
    }
  }

  async loadEquipments() {
    return new Promise<void>((resolve) => {
      if (this.ListOfEquipments?.length > 0) return resolve();

      this.apiService.get<IEquipment[]>('equipments').subscribe((res) => {
        if (res.success && res.data) {
          this.ListOfEquipments = res.data;
          this.initQuantities();
        } else {
          console.error('Erreur chargement équipements', res.error);
        }
        resolve();
      });
    });
  }

  private initQuantities() {
    if (!this.ListOfEquipments) return;
    for (const e of this.ListOfEquipments) {
      const id = e.id;
      this.selectedEquipments[id] = this.selectedEquipments[id] ?? 0;
    }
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
    this.isModalOpen = false;
    this.closed.emit(false);
  }

  async saveSelection() {
    if (!this.selectedPOIId) {
      toast.error("Aucun Point d'intérets sélectionné");
      return;
    }

    if (this.selectedPOIId !== '-1') {
      const poi = (this.EventPois || []).find((p) => String(p.id) === String(this.selectedPOIId));
      if (!poi) {
        toast.error("Point d'intérets introuvable");
        return;
      }
      const payload: Partial<IEquipmentPlacement>[] = Object.entries(this.selectedEquipments)
        .map(([equipmentId, quantity]) => ({
          equipmentId: Number(equipmentId),
          eventId: poi.eventId,
          interestPointId: poi.id,
          quantity: Number(quantity),
          coordinates: {
            latitude: this.latitude,
            longitude: this.longitude,
          },
          dropOffDate: new Date(this.selectedDropOffDate).toISOString(),
          removalDate: new Date(this.selectedRemoveDate).toISOString(),
        }))
        .filter((p) => Number(p.quantity) > 0);
      if (payload.length === 0) {
        toast.error('Aucun équipement sélectionné');
        return;
      }
      const apiRequestOptions: ApiRequestOptions = {
        body: payload,
        params: {},
        headers: {},
      };
      this.apiService
        .post<IEquipmentPlacement[]>('equipment-placements', apiRequestOptions)
        .subscribe(async (res) => {
          if (res.success) {
            this.selectedEquipments = {};
            try {
              this.mapService.addPOIMarkers(this.EventPois);
            } catch (err) {
              console.warn('Failed to refresh map markers after saving placements', err);
            }
            this.closed.emit(false);
          } else {
            toast.error("Erreur lors de l'enregistrement des équipements");
          }
        });
    } else {
      const payload: Partial<IEquipmentPlacement>[] = Object.entries(this.selectedEquipments)
        .map(([equipmentId, quantity]) => ({
          equipmentId: Number(equipmentId),
          eventId: this.event?.id,
          quantity: Number(quantity),
          coordinates: {
            latitude: this.latitude,
            longitude: this.longitude,
          },
          dropOffDate: new Date(this.selectedDropOffDate).toISOString(),
          removalDate: new Date(this.selectedRemoveDate).toISOString(),
        }))
        .filter((p) => Number(p.quantity) > 0);
      if (payload.length === 0) {
        toast.error('Aucun équipement sélectionné');
        return;
      }
      const apiRequestOptions: ApiRequestOptions = {
        body: payload,
        params: {},
        headers: {},
      };
      this.apiService
        .post<IEquipmentPlacement[]>('equipment-placements', apiRequestOptions)
        .subscribe(async (res) => {
          if (res.success) {
            this.selectedEquipments = {};
            try {
              this.mapService.addPOIMarkers(this.EventPois);
            } catch (err) {
              console.warn('Failed to refresh map markers after saving placements', err);
            }
            this.closed.emit(false);
          } else {
            toast.error("Erreur lors de l'enregistrement des équipements");
          }
        });
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  setQuantity(id: number, qty: number) {
    const q = Math.floor(Number(qty) || 0);
    if (!q || q <= 0) {
      delete this.selectedEquipments[id];
      return;
    }
    this.selectedEquipments[id] = q;
  }

  get selectedCount(): number {
    return Object.values(this.selectedEquipments).filter((v) => Number(v) > 0).length;
  }
}
