import { Component, inject, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { Check, X, MapPin } from 'lucide-angular';
import { LucideAngularModule } from 'lucide-angular';
import { FormsModule } from '@angular/forms';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { CourseService } from '@services/Course/course.service';
import { MapService } from '@services/map/map.service';
import { ICoordinates } from '@interfaces/response-types';
import { calculateRouteDistance } from '@utils/distance.utils';
import { toast } from 'ngx-sonner';
import { CreateCourseRequest } from '../../interfaces/CreateCourseRequest';

/* eslint-disable @typescript-eslint/no-explicit-any */
declare const L: any;

@Component({
  selector: 'app-create-course-modal',
  imports: [LucideAngularModule, FormsModule, DragDropModule, CommonModule],
  templateUrl: './create-course-modal.html',
  styleUrl: './create-course-modal.scss',
  standalone: true,
})
export class CreateCourseModal implements OnInit, OnDestroy {
  @Input() eventId!: number;
  @Input() eventStartDate!: string;
  @Input() eventEndDate!: string;
  @Output() closed = new EventEmitter<boolean>();
  @Output() courseCreated = new EventEmitter<void>();

  readonly CheckIcon = Check;
  readonly XIcon = X;
  readonly MapPinIcon = MapPin;

  courseService = inject(CourseService);
  mapService = inject(MapService);

  // Form fields
  name = '';
  startDate = '';
  endDate = '';
  color = '#FF5733';
  minSpeed = 0;
  highSpeed = 0;
  route: ICoordinates[] = [];

  isRecordingRoute = false;
  private map: L.Map | null = null;
  private routeMarkers: L.Marker[] = [];
  private routeLine: L.Polyline | null = null;
  private mapClickHandler: ((e: L.LeafletMouseEvent) => void) | null = null;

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
    this.isRecordingRoute = false;

    // Remove the map event listener
    if (this.map && this.mapClickHandler) {
      this.map.off('click', this.mapClickHandler);
    }

    // Clean up map elements
    this.clearMapElements();
  }

  get calculatedDistance(): number {
    return calculateRouteDistance(this.route);
  }

  startRecordingRoute() {
    this.isRecordingRoute = true;
    this.route = [];
    this.clearMapElements();
    toast.info('Cliquez sur la carte pour créer le parcours');
  }

  stopRecordingRoute() {
    this.isRecordingRoute = false;
    toast.success(
      `Parcours enregistré: ${this.route.length} points, ${this.calculatedDistance.toFixed(2)} km`,
    );
  }

  clearRoute() {
    this.route = [];
    this.isRecordingRoute = false;
    this.clearMapElements();
  }

  private onMapClick(e: L.LeafletMouseEvent) {
    if (this.isRecordingRoute) {
      const coordinates: ICoordinates = {
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      };
      this.route.push(coordinates);
      this.addMarkerToMap(coordinates);
      this.updateRouteLine();
    }
  }

  private addMarkerToMap(coord: ICoordinates) {
    if (!this.map) return;

    const marker = L.marker([coord.latitude, coord.longitude], {
      icon: L.divIcon({
        className: 'route-point-marker',
        html: `<div style="background: ${this.color}; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white;"></div>`,
        iconSize: [12, 12],
      }),
    }).addTo(this.map);

    this.routeMarkers.push(marker);
  }

  private updateRouteLine() {
    if (!this.map) return;

    if (this.routeLine) {
      this.map.removeLayer(this.routeLine);
    }

    if (this.route.length > 1) {
      const latLngs = this.route.map(
        (coord) => [coord.latitude, coord.longitude] as [number, number],
      );
      this.routeLine = L.polyline(latLngs, {
        color: this.color,
        weight: 4,
        opacity: 0.7,
      }).addTo(this.map);
    }
  }

  private clearMapElements() {
    this.routeMarkers.forEach((marker) => {
      if (this.map) {
        this.map.removeLayer(marker);
      }
    });
    this.routeMarkers = [];

    if (this.routeLine && this.map) {
      this.map.removeLayer(this.routeLine);
      this.routeLine = null;
    }
  }

  closeModal() {
    this.clearMapElements();
    this.closed.emit(false);
  }

  async saveCourse() {
    // Validation
    if (!this.name.trim()) {
      toast.error('Veuillez entrer un nom pour la course');
      return;
    }

    if (this.route.length < 2) {
      toast.error('Le parcours doit contenir au moins 2 points');
      return;
    }

    if (!this.startDate) {
      toast.error('Veuillez sélectionner une date de début');
      return;
    }

    if (!this.endDate) {
      toast.error('Veuillez sélectionner une date de fin');
      return;
    }

    if (new Date(this.endDate) <= new Date(this.startDate)) {
      toast.error('La date de fin doit être après la date de début');
      return;
    }

    if (this.minSpeed <= 0 || this.highSpeed <= 0) {
      toast.error('Les vitesses doivent être supérieures à 0');
      return;
    }

    if (this.highSpeed <= this.minSpeed) {
      toast.error('La vitesse maximale doit être supérieure à la vitesse minimale');
      return;
    }

    // Validate that course is within event time bounds
    const courseStart = new Date(this.startDate);
    const courseEnd = new Date(this.endDate);
    const eventStart = new Date(this.eventStartDate);
    const eventEnd = new Date(this.eventEndDate);

    if (courseStart <= eventStart) {
      toast.error("La course doit commencer après le début de l'événement");
      return;
    }

    if (courseEnd >= eventEnd) {
      toast.error("La course doit se terminer avant la fin de l'événement");
      return;
    }

    const courseData: CreateCourseRequest = {
      eventId: this.eventId,
      name: this.name,
      route: this.route,
      startDate: new Date(this.startDate).toISOString(),
      endDate: new Date(this.endDate).toISOString(),
      color: this.color,
      minSpeed: this.minSpeed,
      highSpeed: this.highSpeed,
    };

    this.courseService.createCourse(courseData).subscribe((res) => {
      if (res.success) {
        toast.success('Course créée avec succès');
        this.clearMapElements();
        this.courseCreated.emit();
        this.closed.emit(true);
      } else {
        toast.error(
          'Erreur lors de la création de la course: ' + (res.error?.message || 'Erreur inconnue'),
        );
      }
    });
  }

  removeLastPoint() {
    if (this.route.length > 0) {
      this.route.pop();

      // Remove last marker
      const lastMarker = this.routeMarkers.pop();
      if (lastMarker && this.map) {
        this.map.removeLayer(lastMarker);
      }

      this.updateRouteLine();
    }
  }
}
