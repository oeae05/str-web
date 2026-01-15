import { Component, EventEmitter, Input, Output, OnInit, inject, OnDestroy } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';
import { CdkDrag } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { ICoordinates, ICourse } from '@interfaces/response-types';
import { MapService } from '@services/map/map.service';
import { CourseService } from '@services/Course/course.service';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-edit-course-coordinates-modal',
  imports: [LucideAngularModule, CdkDrag, FormsModule],
  templateUrl: './edit-course-coordinates-modal.html',
  styleUrl: './edit-course-coordinates-modal.scss',
  standalone: true,
})
export class EditCourseCoordinatesModal implements OnInit, OnDestroy {
  readonly XIcon = X;

  @Input() course!: ICourse;
  @Input() eventStartDate!: string;
  @Input() eventEndDate!: string;

  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  name = '';
  color = '#FF5733';
  startDate = '';
  endDate = '';

  private mapService = inject(MapService);
  private courseService = inject(CourseService);

  ngOnInit() {
    // Initialize properties from the course
    if (this.course) {
      this.name = this.course.name || '';
      this.color = this.course.color || '#FF5733';
      this.startDate = this.formatDateForInput(this.course.startDate);
      this.endDate = this.formatDateForInput(this.course.endDate);
    }

    // Enter course edit mode when modal opens
    this.mapService.enterEditMode(this.course);
  }

  ngOnDestroy() {
    // Clean up map edit mode if modal is closed without saving
    this.mapService.exitEditMode();
  }

  private formatDateForInput(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  async save() {
    // Validation
    if (!this.name.trim()) {
      toast.error('Veuillez entrer un nom pour la course');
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

    // Get edited route coordinates
    const route = this.mapService.getCurrentEditedRoute();
    if (!route) {
      toast.error('Impossible de récupérer la route éditée');
      return;
    }

    await this.saveWithCoordinates(route);
  }

  private async saveWithCoordinates(route: ICoordinates[]) {
    try {
      // Save to API with all properties and coordinates
      this.courseService
        .patchCourse(this.course.id, {
          name: this.name.trim(),
          color: this.color,
          startDate: new Date(this.startDate).toISOString(),
          endDate: new Date(this.endDate).toISOString(),
          route: route,
        })
        .subscribe((res) => {
          if (res.success) {
            toast.success(`Course "${this.name}" mise à jour avec succès`);
            this.mapService.exitEditMode();
            this.saved.emit();
          } else {
            toast.error(
              'Erreur lors de la mise à jour: ' + (res.error?.message || 'Erreur inconnue'),
            );
          }
        });
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde de la course');
      console.error('Error saving course:', error);
    }
  }

  cancel() {
    this.mapService.exitEditMode();
    this.cancelled.emit();
  }
}
