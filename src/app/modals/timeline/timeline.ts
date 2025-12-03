import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import {LucideAngularModule, Dot, XIcon} from 'lucide-angular';
import { DatePipe } from '@angular/common';
import {IDemonstration} from '@interfaces/response-types';
import {ITimelineEvent} from '@interfaces/timelineEvent';
import {toast} from 'ngx-sonner';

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

  private totalDurationMs = 0;

  timelineStartDate = new Date()
  timelineEndDate = new Date()

  timelineEvents: ITimelineEvent[] = [
    { date: new Date(2026, 1, 15, 10), title: "Lancement du projet A" },
    { date: new Date(2026, 1, 15, 11), title: "Milestone B atteint", description: "Vérification des jalons principaux" },
    { date: new Date(2026, 1, 15, 15), title: "Fin de la phase Beta" },
  ];

  ngOnInit() {
    if (!this.event){
      toast.error('Aucun événement fourni pour la timeline.');
      return;
    }

    console.log(this.event)

    this.timelineStartDate = new Date(this.event.startDate);
    this.timelineEndDate = new Date(this.event.endDate);

    // this.loadTimelineEvent(this.event);

    this.totalDurationMs = this.timelineEndDate.getTime() - this.timelineStartDate.getTime();

    this.timelineEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  getEventPosition(eventDate: Date): number {
    const eventTimeMs = eventDate.getTime();
    const startMs = this.timelineStartDate.getTime();

    if (eventTimeMs < startMs) return 0;
    if (eventTimeMs > this.timelineEndDate.getTime()) return 100;

    const elapsedMs = eventTimeMs - startMs;
    return (elapsedMs / this.totalDurationMs) * 100;
  }

  protected readonly XIcon = XIcon;

  closeTimelineModal() {
    return this.closeModal.emit(false);
  }

  // async loadTimelineEvent(event: IDemonstration | null): Promise<void> {
  //   if (!event) return;
  //
  //   // try common property names safely
  //   const rawEvents = event;
  //
  //   for (const te of rawEvents.eventEquipments) {
  //     this.timelineEvents.push({
  //       date: new Date(te.dropOffDate),
  //       title: te.equipmentId,
  //       description: te.description,
  //     });
  //   }
  // }
}
