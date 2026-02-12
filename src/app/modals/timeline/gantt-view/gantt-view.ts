import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { IDemonstration, IEquipment, IEquipmentPlacement, ITeam } from '@interfaces/response-types';
import { DatePipe } from '@angular/common';
import { ApiService } from '@services/API/api';
import { GanttService } from '@services/timeline/gantt-service';
import { DemonstrationService } from '@services/Demonstration/demonstration';
import { MapService } from '@services/map/map.service';

interface TimeMarker {
  date: Date;
  label: string;
  position: number;
}

interface GanttItem {
  placement: IEquipmentPlacement;
  dropOffPosition: number;
  removalPosition: number;
  lineWidth: number;
}

@Component({
  selector: 'app-gantt-view',
  imports: [DatePipe],
  templateUrl: './gantt-view.html',
  styleUrl: './gantt-view.scss',
})
export class GanttView implements OnInit {
  private ganttService = inject(GanttService);
  private apiService = inject(ApiService);
  private demonstrationService = inject(DemonstrationService);
  private mapService = inject(MapService);
  private eventSignal = signal<IDemonstration | null>(null);
  private equipmentsList: IEquipment[] = [];

  constructor() {
    effect(() => {
      const event = this.eventSignal();
      if (event?.id) {
        this.ganttService.loadTeamActions(event.id);
      }
    });
  }

  @Input()
  set event(value: IDemonstration | null) {
    this.eventSignal.set(value);
  }
  get event(): IDemonstration | null {
    return this.eventSignal();
  }

  @Output() openEquipmentModal = new EventEmitter<{
    placement: IEquipmentPlacement;
    equipmentName: string;
  }>();

  ngOnInit() {
    this.apiService.get<IEquipment[]>('equipments').subscribe((res) => {
      if (res.success && res.data) {
        this.equipmentsList = res.data;
      }
    });
  }

  timeRange = computed(() => {
    const event = this.eventSignal();
    if (!event?.equipmentPlacements?.length) {
      return { start: new Date(), end: new Date(), duration: 0 };
    }

    const dates = event.equipmentPlacements.flatMap((p) => [
      new Date(p.dropOffDate),
      new Date(p.removalDate),
    ]);

    const start = new Date(Math.min(...dates.map((d) => d.getTime())));
    const end = new Date(Math.max(...dates.map((d) => d.getTime())));

    // Ajouter une marge de 5%
    const duration = end.getTime() - start.getTime();
    const margin = duration * 0.05;
    start.setTime(start.getTime() - margin);
    end.setTime(end.getTime() + margin);

    return { start, end, duration: end.getTime() - start.getTime() };
  });

  timeMarkers = computed((): TimeMarker[] => {
    const { start, end, duration } = this.timeRange();
    if (duration === 0) return [];

    const markers: TimeMarker[] = [];
    const hoursSpan = duration / (1000 * 60 * 60);

    // Choisir l'intervalle selon la durée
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
    current.setHours(Math.ceil(current.getHours() / intervalHours) * intervalHours);

    while (current <= end) {
      const position = ((current.getTime() - start.getTime()) / duration) * 100;
      markers.push({
        date: new Date(current),
        label: this.formatMarkerLabel(current, intervalHours),
        position,
      });
      current.setHours(current.getHours() + intervalHours);
    }

    return markers;
  });

  ganttItems = computed((): GanttItem[] => {
    const event = this.eventSignal();
    if (!event?.equipmentPlacements?.length) return [];

    const { start, duration } = this.timeRange();
    if (duration === 0) return [];

    return event.equipmentPlacements.map((placement) => {
      const dropOff = new Date(placement.dropOffDate);
      const removal = new Date(placement.removalDate);

      const dropOffPosition = ((dropOff.getTime() - start.getTime()) / duration) * 100;
      const removalPosition = ((removal.getTime() - start.getTime()) / duration) * 100;

      return {
        placement,
        dropOffPosition,
        removalPosition,
        lineWidth: removalPosition - dropOffPosition,
      };
    });
  });

  selectedTimePosition = computed(() => {
    const selectedTime = this.demonstrationService.selectedTime();
    const isEnabled = this.demonstrationService.selectedTimeEnabled();
    if (!isEnabled || !selectedTime) return null;

    const { start, duration } = this.timeRange();
    if (duration === 0) return null;

    const timeMs = selectedTime.getTime() - start.getTime();
    return (timeMs / duration) * 100;
  });

  private formatMarkerLabel(date: Date, intervalHours: number): string {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    if (intervalHours >= 24) {
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
    }

    if (date.getHours() === 0) {
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
    }

    return `${hours}:${minutes}`;
  }

  getEquipmentName(equipmentId: number): string {
    const equipment = this.equipmentsList.find((e) => e.id === equipmentId);
    return equipment?.name ?? `Équipement #${equipmentId}`;
  }

  openDropdown = signal<{ placementId: number; actionType: 'DROPOFF' | 'REMOVE' } | null>(null);

  toggleDropdown(placementId: number, actionType: 'DROPOFF' | 'REMOVE', event: Event) {
    event.stopPropagation();
    const current = this.openDropdown();
    if (current?.placementId === placementId && current?.actionType === actionType) {
      this.openDropdown.set(null);
    } else {
      this.openDropdown.set({ placementId, actionType });
    }
  }

  isDropdownOpen(placementId: number, actionType: 'DROPOFF' | 'REMOVE'): boolean {
    const current = this.openDropdown();
    return current?.placementId === placementId && current?.actionType === actionType;
  }

  getAssignedTeam(placementId: number, actionType: 'DROPOFF' | 'REMOVE'): ITeam | undefined {
    const teamAction = this.ganttService.getTeamActionForPlacement(placementId, actionType);
    if (!teamAction) return undefined;
    return this.event?.teams.find((team) => team.id === teamAction.teamId);
  }

  async assignTeam(
    placementId: number,
    action: 'DROPOFF' | 'REMOVE',
    teamId: number,
    event: Event,
  ) {
    event.stopPropagation();
    const existingAction = this.ganttService.getTeamActionForPlacement(
      placementId,

      action,
    );

    if (existingAction) {
      await this.ganttService.patchTeamAction(existingAction.id, { teamId });
    } else {
      await this.ganttService.createTeamAction({
        teamId,
        eventId: this.event!.id,
        equipmentPlacementId: placementId,
        action,
      });
    }
    this.openDropdown.set(null);
  }

  async removeTeamAssignment(placementId: number, actionType: 'DROPOFF' | 'REMOVE', event: Event) {
    event.stopPropagation();
    const existingAction = this.ganttService.getTeamActionForPlacement(placementId, actionType);
    if (existingAction) {
      await this.ganttService.deleteTeamAction(existingAction.id);
    }
    this.openDropdown.set(null);
  }

  getAssignmentStatus(placementId: number): 'complete' | 'incomplete' {
    const hasDropoff = !!this.ganttService.getTeamActionForPlacement(placementId, 'DROPOFF');
    const hasRemove = !!this.ganttService.getTeamActionForPlacement(placementId, 'REMOVE');
    return hasDropoff && hasRemove ? 'complete' : 'incomplete';
  }

  selectPlacement(placementId: number) {
    const placement = this.eventSignal()?.equipmentPlacements.find((p) => p.id === placementId);
    if (!placement) return;

    // Zoomer sur l'équipement si des coordonnées sont disponibles
    if (placement.coordinates?.length) {
      const coords = placement.coordinates;
      const lat = coords.reduce((sum, c) => sum + c.latitude, 0) / coords.length;
      const lng = coords.reduce((sum, c) => sum + c.longitude, 0) / coords.length;
      this.mapService.panTo(lat, lng, 18);
    }

    // Émettre l'événement pour ouvrir la modale
    this.openEquipmentModal.emit({
      placement,
      equipmentName: this.getEquipmentName(placement.equipmentId),
    });
  }
}
