import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Check, XIcon } from 'lucide-angular';
import { ICoordinates } from '@interfaces/response-types';

@Component({
  selector: 'app-add-warning-point-modal',
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './add-warning-point-modal.html',
  styleUrl: './add-warning-point-modal.scss',
  standalone: true,
})
export class AddWarningPointModal {
  protected readonly CheckIcon = Check;
  protected readonly XIcon = XIcon;

  description = '';

  @Input() coordinates: ICoordinates | null = null;
  @Output() saved = new EventEmitter<string>();
  @Output() cancelled = new EventEmitter<void>();

  save() {
    this.saved.emit(this.description);
    this.description = '';
  }

  cancel() {
    this.description = '';
    this.cancelled.emit();
  }
}
