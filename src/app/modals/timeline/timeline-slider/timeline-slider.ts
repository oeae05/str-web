import { Component, Input, computed, inject, signal } from '@angular/core';
import { IDemonstration } from '@interfaces/response-types';
import { DatePipe } from '@angular/common';
import { DemonstrationService } from '@services/Demonstration/demonstration';

interface TimeMarker {
  date: Date;
  label: string;
  position: number;
}

@Component({
  selector: 'app-timeline-slider',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './timeline-slider.html',
  styleUrl: './timeline-slider.scss',
})
export class TimelineSlider {
  @Input() demonstration: IDemonstration | null = null;

  demonstrationService = inject(DemonstrationService);

  sliderValue = signal<number>(0);
  isEnabled = signal<boolean>(false);

  // Compute time range from both equipment placements and courses
  timeRange = computed(() => {
    if (
      !this.demonstration?.equipmentPlacements?.length &&
      !this.demonstration?.courses?.length
    ) {
      return { start: new Date(), end: new Date(), duration: 0 };
    }

    const dates: Date[] = [];

    // Include equipment placement dates
    this.demonstration.equipmentPlacements?.forEach((p) => {
      dates.push(new Date(p.dropOffDate), new Date(p.removalDate));
    });

    // Include course dates
    this.demonstration.courses?.forEach((c) => {
      dates.push(new Date(c.startDate), new Date(c.endDate));
    });

    if (dates.length === 0) {
      return { start: new Date(), end: new Date(), duration: 0 };
    }

    const start = new Date(Math.min(...dates.map((d) => d.getTime())));
    const end = new Date(Math.max(...dates.map((d) => d.getTime())));

    // Add 5% margin
    const duration = end.getTime() - start.getTime();
    const margin = duration * 0.05;
    start.setTime(start.getTime() - margin);
    end.setTime(end.getTime() + margin);

    return { start, end, duration: end.getTime() - start.getTime() };
  });

  // Compute time markers for visual display
  timeMarkers = computed((): TimeMarker[] => {
    const { start, end, duration } = this.timeRange();
    if (duration === 0) return [];

    const markers: TimeMarker[] = [];
    const hoursSpan = duration / (1000 * 60 * 60);

    // Choose interval based on duration
    let intervalHours: number;
    if (hoursSpan <= 24) {
      intervalHours = 2;
    } else if (hoursSpan <= 72) {
      intervalHours = 6;
    } else if (hoursSpan <= 168) {
      intervalHours = 12;
    } else {
      intervalHours = 24;
    }

    const current = new Date(start);
    current.setMinutes(0, 0, 0);

    while (current <= end) {
      const position = ((current.getTime() - start.getTime()) / duration) * 100;
      const label =
        intervalHours >= 24
          ? current.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })
          : current.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

      markers.push({ date: new Date(current), label, position });

      current.setHours(current.getHours() + intervalHours);
    }

    return markers;
  });

  // Compute current time based on slider value
  currentTime = computed(() => {
    const { start, duration } = this.timeRange();
    const value = this.sliderValue();
    return new Date(start.getTime() + (duration * value) / 100);
  });

  onSliderChange(event: Event) {
    const value = Number((event.target as HTMLInputElement).value);
    this.sliderValue.set(value);

    if (this.isEnabled()) {
      this.demonstrationService.selectedTime.set(this.currentTime());
    }
  }

  toggleEnabled() {
    const newState = !this.isEnabled();
    this.isEnabled.set(newState);

    if (newState) {
      this.demonstrationService.selectedTime.set(this.currentTime());
      this.demonstrationService.selectedTimeEnabled.set(true);
    } else {
      this.demonstrationService.selectedTime.set(null);
      this.demonstrationService.selectedTimeEnabled.set(false);
    }
  }
}
