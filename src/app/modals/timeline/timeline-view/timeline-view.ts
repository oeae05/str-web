import { Component, OnInit, inject, Input } from '@angular/core';
import {Dot, LucideAngularModule} from 'lucide-angular';
import {ITimelineEvent} from '@interfaces/timelineEvent';
import {IDemonstration, IEquipment} from '@interfaces/response-types';
import {ApiService} from '@services/API/api';
import {toast} from 'ngx-sonner';
import { DatePipe } from '@angular/common'

@Component({
  selector: 'app-timeline-view',
  imports: [
    LucideAngularModule,
    DatePipe
  ],
  templateUrl: './timeline-view.html',
  styleUrl: './timeline-view.scss',
})
export class TimelineView implements OnInit {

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
    status: 'EN_ATTENTE',
    warningPoints: [],
  }

  readonly DotIcon = Dot
  totalDurationMs = 0
  timelineStartDate = new Date()
  timelineEndDate = new Date()

  timelineDropOffEvents: ITimelineEvent[] = []
  timelinePickUpEvents: ITimelineEvent[] = []
  equipmentsList: IEquipment[] = []
  apiServive = inject(ApiService)

  async ngOnInit() {
    await this.loadEquipments()
    if (!this.event) {
      toast.error('Aucun événement fourni pour la timeline.')
      return
    }
    this.timelineStartDate = new Date(this.event.startDate)
    this.timelineEndDate = new Date(this.event.endDate)
    this.timelineDropOffEvents = await this.loadTimelineEvent(this.event, this.timelineDropOffEvents, 'dropOff')
    this.timelinePickUpEvents = await this.loadTimelineEvent(this.event, this.timelinePickUpEvents, 'pickUp')
    this.totalDurationMs = this.timelineEndDate.getTime() - this.timelineStartDate.getTime()
    this.timelineDropOffEvents.sort((a, b) => a.date.getTime() - b.date.getTime())
  }

  getEventPosition(eventDate: Date): number {
    const eventTimeMs = eventDate.getTime()
    const startMs = this.timelineStartDate.getTime()
    if (eventTimeMs < startMs) {
      return 0
    }
    if (eventTimeMs > this.timelineEndDate.getTime()) {
      return 100
    }
    const elapsedMs = eventTimeMs - startMs
    return (elapsedMs / this.totalDurationMs) * 100
  }

  async loadTimelineEvent(event: IDemonstration | null, equipmentList: ITimelineEvent[], type: string): Promise<ITimelineEvent[]> {
    if (!event) return []
    for (const te of event.equipmentPlacements) {
      const equipment = this.equipmentsList.find(e => e.id === te.equipmentId)
      if (equipment) {
        if (type === 'dropOff') {
          equipmentList.push({
            date: new Date(te.dropOffDate),
            title: equipment?.name,
            description:
              event.interestPoints.find(poi => poi.id === te.interestPointId)?.comment ||
              "Placement d'équipement",
          })
        } else if (type === 'pickUp') {
          equipmentList.push({
            date: new Date(te.removalDate),
            title: equipment?.name,
            description:
              event.interestPoints.find(poi => poi.id === te.interestPointId)?.comment ||
              "Placement d'équipement",
          })
        }
      }
    }
    return equipmentList
  }

  async loadEquipments(): Promise<void> {
    return new Promise<void>(resolve => {
      this.apiServive.get<IEquipment[]>('equipments').subscribe(res => {
        if (res.success && res.data) {
          this.equipmentsList = res.data
        } else {
          toast.error('Erreur lors du chargement des équipements')
        }
        resolve()
      })
    })
  }
}
