import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import {
  LucideAngularModule,
  X,
  Calendar,
  FileText,
  CheckCircle,
  Clock,
  SquarePen,
  Check,
} from 'lucide-angular';
import { IDemonstration } from '@interfaces/response-types';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  EventDetailsService,
  EditableEventField,
} from '@services/EventDetails/event-details.service';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-event-details-modal',
  imports: [LucideAngularModule, DatePipe, FormsModule],
  templateUrl: './event-details-modal.html',
  styleUrl: './event-details-modal.scss',
  standalone: true,
})
export class EventDetailsModal {
  protected readonly XIcon = X;
  protected readonly CalendarIcon = Calendar;
  protected readonly FileTextIcon = FileText;
  protected readonly CheckIcon = CheckCircle;
  protected readonly ClockIcon = Clock;
  protected readonly EditIcon = SquarePen;
  protected readonly SaveIcon = Check;

  private eventDetailsService = inject(EventDetailsService);

  @Input() demonstration: IDemonstration | null = null;
  @Output() closed = new EventEmitter<void>();
  @Output() updated = new EventEmitter<void>();

  // Editing state
  editingField: EditableEventField | null = null;
  editValues: Record<string, string> = {};

  closeModal() {
    this.closed.emit();
  }

  startEditing(field: EditableEventField) {
    if (!this.demonstration) return;

    this.editingField = field;

    // Initialize edit value based on field
    switch (field) {
      case 'title':
        this.editValues[field] = this.demonstration.title;
        break;
      case 'description':
        this.editValues[field] = this.demonstration.description || '';
        break;
      case 'startDate':
        this.editValues[field] = this.formatDateForInput(this.demonstration.startDate);
        break;
      case 'endDate':
        this.editValues[field] = this.formatDateForInput(this.demonstration.endDate);
        break;
      case 'status':
        this.editValues[field] = this.demonstration.status;
        break;
    }
  }

  cancelEditing() {
    this.editingField = null;
  }

  saveField(field: EditableEventField) {
    if (!this.demonstration || !this.editValues[field]) return;

    const value = this.editValues[field];

    const request$ =
      field === 'status'
        ? this.eventDetailsService.updateStatus(this.demonstration.id, value)
        : this.eventDetailsService.updateField(this.demonstration.id, field, value);

    request$.subscribe({
      next: (res) => {
        if (res.success && res.data) {
          // Update local demonstration object
          (this.demonstration as IDemonstration)[field] = value as never;
          toast.success('Modification enregistrée');
          this.editingField = null;
          this.updated.emit();
        } else {
          toast.error('Erreur lors de la modification');
        }
      },
      error: () => toast.error('Erreur lors de la modification'),
    });
  }

  private formatDateForInput(dateString: string): string {
    const date = new Date(dateString);
    return date.toISOString().slice(0, 16);
  }
}
