import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

export type GeometryType = 'zone' | 'route';

@Component({
  selector: 'app-geometry-action-buttons',
  templateUrl: './geometry-action-buttons.html',
  styleUrls: ['./geometry-action-buttons.scss'],
  standalone: true,
  imports: [CommonModule],
})
export class GeometryActionButtons {
  @Input() geometryType: GeometryType = 'zone';
  @Output() save = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  get title(): string {
    return this.geometryType === 'zone' ? 'Zone' : 'Itinéraire';
  }

  onSave() {
    this.save.emit();
  }

  onCancel() {
    this.cancelled.emit();
  }
}
