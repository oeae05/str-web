import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Check, X } from 'lucide-angular';
import { ICourse } from '@interfaces/response-types';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-edit-course-modal',
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './edit-course-modal.html',
  styleUrl: './edit-course-modal.scss',
  standalone: true,
})
export class EditCourseModal implements OnInit {
  readonly CheckIcon = Check;
  readonly XIcon = X;

  @Input() course!: ICourse;
  @Input() eventStartDate!: string;
  @Input() eventEndDate!: string;

  @Output() saved = new EventEmitter<{
    name: string;
    color: string;
    startDate: string;
    endDate: string;
  }>();
  @Output() cancelled = new EventEmitter<void>();

  name = '';
  color = '#FF5733';
  startDate = '';
  endDate = '';

  ngOnInit() {
    if (this.course) {
      this.name = this.course.name || '';
      this.color = this.course.color || '#FF5733';
      this.startDate = this.formatDateForInput(this.course.startDate);
      this.endDate = this.formatDateForInput(this.course.endDate);
    }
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

  save() {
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

    this.saved.emit({
      name: this.name.trim(),
      color: this.color,
      startDate: new Date(this.startDate).toISOString(),
      endDate: new Date(this.endDate).toISOString(),
    });
  }

  cancel() {
    this.cancelled.emit();
  }
}
