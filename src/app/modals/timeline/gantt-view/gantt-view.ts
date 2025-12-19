import { Component, Input, computed, signal } from '@angular/core';
import { IDemonstration, IEquipmentPlacement } from '@interfaces/response-types';
import { DatePipe } from '@angular/common';

interface TimeMarker {
  position: number;
  label: string;
}

@Component({
  selector: 'app-gantt-view',
  imports: [DatePipe],
  templateUrl: './gantt-view.html',
  styleUrl: './gantt-view.scss',
})
export class GanttView {
  @Input() event: IDemonstration | null = null;

  getMinDate(): Date {
    if (!this.event) return new Date();
    return new Date(this.event.startDate);
  }

  getMaxDate(): Date {
    if (!this.event) return new Date();
    return new Date(this.event.endDate);
  }

  getTotalDuration(): number {
    return this.getMaxDate().getTime() - this.getMinDate().getTime();
  }

  getTimeMarkers(): TimeMarker[] {
    if (!this.event || this.getTotalDuration() === 0) return [];

    const markers: TimeMarker[] = [];
    const minDate = this.getMinDate();
    const maxDate = this.getMaxDate();
    const totalDuration = this.getTotalDuration();
    const dayMs = 24 * 60 * 60 * 1000;
    const totalDays = Math.ceil(totalDuration / dayMs);

    const interval = totalDays <= 7 ? 1 : totalDays <= 30 ? 7 : 30;

    let current = new Date(minDate);
    current.setHours(0, 0, 0, 0);

    while (current <= maxDate) {
      const position = ((current.getTime() - minDate.getTime()) / totalDuration) * 100;
      if (position >= 0 && position <= 100) {
        markers.push({
          position,
          label: current.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }),
        });
      }
      current.setDate(current.getDate() + interval);
    }

    return markers;
  }

  getDropOffPosition(placement: IEquipmentPlacement): number {
    if (!this.event || this.getTotalDuration() === 0) return 0;
    const dropOff = new Date(placement.dropOffDate).getTime();
    const minDate = this.getMinDate().getTime();
    return ((dropOff - minDate) / this.getTotalDuration()) * 100;
  }

  getRemovalPosition(placement: IEquipmentPlacement): number {
    if (!this.event || this.getTotalDuration() === 0) return 0;
    const removal = new Date(placement.removalDate).getTime();
    const minDate = this.getMinDate().getTime();
    return ((removal - minDate) / this.getTotalDuration()) * 100;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  }

  getLineWidth(placement: IEquipmentPlacement): number {
    return this.getRemovalPosition(placement) - this.getDropOffPosition(placement);
  }
}
