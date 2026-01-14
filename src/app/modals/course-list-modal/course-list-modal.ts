import { Component, inject, Input, Output, EventEmitter } from '@angular/core';
import { Trash2, X } from 'lucide-angular';
import { LucideAngularModule } from 'lucide-angular';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule, DatePipe } from '@angular/common';
import { ICourse } from '@interfaces/response-types';
import { CourseService } from '@services/Course/course.service';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-course-list-modal',
  imports: [LucideAngularModule, DragDropModule, CommonModule, DatePipe],
  templateUrl: './course-list-modal.html',
  styleUrl: './course-list-modal.scss',
  standalone: true,
})
export class CourseListModal {
  @Input() courses: ICourse[] = [];
  @Input() mode: 'select' | 'delete' | 'edit' = 'select';
  @Output() closed = new EventEmitter<void>();
  @Output() courseDeleted = new EventEmitter<number>();
  @Output() courseSelected = new EventEmitter<ICourse>();
  @Output() courseEditSelected = new EventEmitter<ICourse>();

  readonly TrashIcon = Trash2;

  courseService = inject(CourseService);

  get modalTitle(): string {
    if (this.mode === 'delete') return 'Supprimer des parcours';
    if (this.mode === 'edit') return 'Modifier une parcours';
    return 'Sélectionner un parcours';
  }

  closeModal() {
    this.closed.emit();
  }

  onCourseClick(course: ICourse) {
    if (this.mode === 'edit') {
      this.courseEditSelected.emit(course);
    } else {
      this.courseSelected.emit(course);
    }
  }

  deleteCourse(course: ICourse, event: Event) {
    event.stopPropagation();
    if (confirm(`Êtes-vous sûr de vouloir supprimer le parcours "${course.name}" ?`)) {
      this.courseService.deleteCourse(course.id).subscribe((res) => {
        if (res.success) {
          toast.success(`Parcours "${course.name}" supprimée avec succès`);
          this.courseDeleted.emit(course.id);
        } else {
          toast.error(
            'Erreur lors de la suppression de la Parcours: ' +
              (res.error?.message || 'Erreur inconnue'),
          );
        }
      });
    }
  }

  protected readonly XIcon = X;
}
