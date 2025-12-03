import {Component, EventEmitter, Input, OnInit, Output, inject} from '@angular/core';
import {Dot, LucideAngularModule, XIcon} from 'lucide-angular';
import {DatePipe} from '@angular/common';
import {IDemonstration, IEquipment} from '@interfaces/response-types';
import {ITimelineEvent} from '@interfaces/timelineEvent';
import {toast} from 'ngx-sonner';
import {ApiService} from '@services/API/api';

@Component({
  selector: 'app-timeline',
  imports: [LucideAngularModule, DatePipe],
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
})
export class Timeline implements OnInit {

  @Input() event: IDemonstration | null = {
    id: 0,
    startDate: '',
    endDate: '',
    title: '',
    description: '',
    eventRoute: [[]],
    geometries: [[]],
    createdAt: '',
    updatedAt: '',
    equipmentPlacements: [],
    teams: [],
    interestPoints: [],
    status: "EN_ATTENTE"
  };
  @Output() closeModal = new EventEmitter<boolean>();

  readonly DotIcon = Dot;
  protected readonly XIcon = XIcon;

  totalDurationMs = 0;
  timelineStartDate = new Date()
  timelineEndDate = new Date()

  timelineEvents: ITimelineEvent[] = [
    { date: new Date(2026, 1, 15, 10), title: "Test" },
  ];

  equipmentsList: IEquipment[] = [];
  apiServive = inject(ApiService);

  async ngOnInit() {
    await this.loadEquipments();
    if (!this.event){
      toast.error('Aucun événement fourni pour la timeline.');
      return;
    }
    console.log(this.event)
    this.timelineStartDate = new Date(this.event.startDate);
    this.timelineEndDate = new Date(this.event.endDate);
    this.loadTimelineEvent(this.event);
    this.totalDurationMs = this.timelineEndDate.getTime() - this.timelineStartDate.getTime();
    this.timelineEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  getEventPosition(eventDate: Date): number {
    const eventTimeMs = eventDate.getTime();
    const startMs = this.timelineStartDate.getTime();
    if (eventTimeMs < startMs) {
      return 0;
    }
    if (eventTimeMs > this.timelineEndDate.getTime()) {
      return 100;
    }
    const elapsedMs = eventTimeMs - startMs;
    return (elapsedMs / this.totalDurationMs) * 100;
  }

  closeTimelineModal() {
    return this.closeModal.emit(false);
  }

  async loadTimelineEvent(event: IDemonstration | null): Promise<void> {
    if (!event) return;

    for (const te of event.equipmentPlacements) {

      const equipment = this.equipmentsList.find(e => e.id === te.equipmentId);
      if (equipment){
        this.timelineEvents.push({
          date: new Date(te.dropOffDate),
          title: equipment?.name,
          description: event.interestPoints.find((poi) => poi.id === te.interestPointId)?.comment || 'Placement d\'équipement',
        });
      }
    }
  }

  async loadEquipments(): Promise<void> {
    return new Promise<void>((resolve) => {
      this.apiServive.get<IEquipment[]>('equipments').subscribe((res) => {
        if (res.success && res.data) {
          this.equipmentsList = res.data;
        } else {
          toast.error('Erreur lors du chargement des équipements');
        }
        resolve();
      });
    });
  }
}
