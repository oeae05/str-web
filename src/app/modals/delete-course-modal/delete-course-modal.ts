import { Component, inject, Input, Output, EventEmitter } from '@angular/core'
import { Trash2 } from 'lucide-angular'
import { LucideAngularModule } from 'lucide-angular'
import { DragDropModule } from '@angular/cdk/drag-drop'
import { CommonModule, DatePipe } from '@angular/common'
import { ICourse } from '@interfaces/response-types'
import { CourseService } from '@services/Course/course.service'
import { toast } from 'ngx-sonner'

@Component({
  selector: 'app-delete-course-modal',
  imports: [LucideAngularModule, DragDropModule, CommonModule, DatePipe],
  templateUrl: './delete-course-modal.html',
  styleUrl: './delete-course-modal.scss',
  standalone: true,
})
export class DeleteCourseModal {
  @Input() courses: ICourse[] = []
  @Output() closed = new EventEmitter<void>()
  @Output() courseDeleted = new EventEmitter<number>()

  readonly TrashIcon = Trash2

  courseService = inject(CourseService)

  closeModal() {
    this.closed.emit()
  }

  deleteCourse(course: ICourse) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la course "${course.name}" ?`)) {
      this.courseService.deleteCourse(course.id).subscribe(res => {
        if (res.success) {
          toast.success(`Course "${course.name}" supprimée avec succès`)
          this.courseDeleted.emit(course.id)
          // Remove course from local array
          this.courses = this.courses.filter(c => c.id !== course.id)
        } else {
          toast.error('Erreur lors de la suppression de la course: ' + (res.error?.message || 'Erreur inconnue'))
        }
      })
    }
  }
}