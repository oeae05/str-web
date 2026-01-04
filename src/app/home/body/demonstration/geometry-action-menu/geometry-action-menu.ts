import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

export type GeometryAction = 'select' | 'create' | 'edit' | 'delete';
export type GeometryType = 'zone' | 'route';

@Component({
  selector: 'app-geometry-action-menu',
  templateUrl: './geometry-action-menu.html',
  styleUrls: ['./geometry-action-menu.scss'],
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
})
export class GeometryActionMenu {
  @Input() geometryType: GeometryType = 'zone';
  @Output() actionSelected = new EventEmitter<GeometryAction>();

  showMenu = false;
  private closeTimeout?: number;

  onActionClick(action: GeometryAction) {
    this.actionSelected.emit(action);
    this.showMenu = false;
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = undefined;
    }
  }

  onMouseEnter() {
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
      this.closeTimeout = undefined;
    }
    this.showMenu = true;
  }

  onMouseLeave() {
    this.closeTimeout = window.setTimeout(() => {
      this.showMenu = false;
      this.closeTimeout = undefined;
    }, 200);
  }
}
