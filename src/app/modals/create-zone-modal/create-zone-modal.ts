import { Component, EventEmitter, Output, OnInit, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Check, X, MapPin } from 'lucide-angular';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { MapService } from '@services/map/map.service';
import { ICoordinates } from '@interfaces/response-types';
import { toast } from 'ngx-sonner';
import * as L from 'leaflet';

@Component({
  selector: 'app-create-zone-modal',
  imports: [FormsModule, LucideAngularModule, DragDropModule, CommonModule],
  templateUrl: './create-zone-modal.html',
  styleUrl: './create-zone-modal.scss',
  standalone: true,
})
export class CreateZoneModal implements OnInit, OnDestroy {
  readonly CheckIcon = Check;
  readonly XIcon = X;
  readonly MapPinIcon = MapPin;
  mapService = inject(MapService);
  name = '';
  description = '';
  coordinates: ICoordinates[] = [];
  private readonly ZONE_COLOR = '#2bd683';

  isDrawingZone = false;
  private map: L.Map | null = null;
  private zoneMarkers: L.Marker[] = [];
  private zonePolygon: L.Polygon | null = null;
  private mapClickHandler: ((e: L.LeafletMouseEvent) => void) | null = null;

  @Output() saved = new EventEmitter<{
    name: string;
    description: string;
    coordinates: ICoordinates[];
  }>();
  @Output() cancelled = new EventEmitter<void>();

  ngOnInit() {
    this.mapClickHandler = this.onMapClick.bind(this);
    this.mapService.getMap().subscribe((map) => {
      this.map = map;
      if (this.map && this.mapClickHandler) {
        this.map.on('click', this.mapClickHandler);
      }
    });
  }

  ngOnDestroy() {
    this.isDrawingZone = false;

    // Remove the map event listener
    if (this.map && this.mapClickHandler) {
      this.map.off('click', this.mapClickHandler);
    }

    // Clean up map elements
    this.clearMapElements();
  }

  startDrawingZone() {
    this.isDrawingZone = true;
    this.coordinates = [];
    this.clearMapElements();
    toast.info('Cliquez sur la carte pour dessiner la zone');
  }

  stopDrawingZone() {
    this.isDrawingZone = false;
    toast.success(`Zone enregistrée: ${this.coordinates.length} points`);
  }

  clearZone() {
    this.coordinates = [];
    this.isDrawingZone = false;
    this.clearMapElements();
  }

  private onMapClick(e: L.LeafletMouseEvent) {
    if (this.isDrawingZone) {
      const coord: ICoordinates = {
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      };
      this.coordinates.push(coord);
      this.addMarkerToMap(coord);
      this.updateZonePolygon();
    }
  }

  private addMarkerToMap(coord: ICoordinates) {
    if (!this.map) return;

    const marker = L.marker([coord.latitude, coord.longitude], {
      icon: L.divIcon({
        className: 'zone-point-marker',
        html: `<div style="background: ${this.ZONE_COLOR}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white;"></div>`,
        iconSize: [12, 12],
      }),
    }).addTo(this.map);

    this.zoneMarkers.push(marker);
  }

  private updateZonePolygon() {
    if (!this.map) return;

    if (this.zonePolygon) {
      this.map.removeLayer(this.zonePolygon);
    }

    if (this.coordinates.length > 2) {
      const latLngs = this.coordinates.map(
        (coord) => [coord.latitude, coord.longitude] as [number, number],
      );
      this.zonePolygon = L.polygon(latLngs, {
        color: this.ZONE_COLOR,
        weight: 2,
        fillColor: this.ZONE_COLOR,
        fillOpacity: 0.3,
      }).addTo(this.map);
    }
  }

  private clearMapElements() {
    this.zoneMarkers.forEach((marker) => {
      if (this.map) {
        this.map.removeLayer(marker);
      }
    });
    this.zoneMarkers = [];

    if (this.zonePolygon && this.map) {
      this.map.removeLayer(this.zonePolygon);
      this.zonePolygon = null;
    }
  }

  closeModal() {
    this.clearMapElements();
    this.cancelled.emit();
  }

  saveZone() {
    // Validation
    if (!this.name.trim()) {
      toast.error('Veuillez entrer un nom pour la zone');
      return;
    }

    if (!this.description.trim()) {
      toast.error('Veuillez entrer une description pour la zone');
      return;
    }

    if (this.coordinates.length < 3) {
      toast.error('La zone doit contenir au moins 3 points');
      return;
    }

    this.saved.emit({
      name: this.name.trim(),
      description: this.description.trim(),
      coordinates: this.coordinates,
    });

    this.clearMapElements();
  }

  removeLastPoint() {
    if (this.coordinates.length > 0) {
      this.coordinates.pop();

      // Remove last marker
      const lastMarker = this.zoneMarkers.pop();
      if (lastMarker && this.map) {
        this.map.removeLayer(lastMarker);
      }

      this.updateZonePolygon();
    }
  }
}
