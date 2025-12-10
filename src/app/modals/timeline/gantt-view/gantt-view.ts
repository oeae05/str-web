import { Component, Input } from '@angular/core';
import {IDemonstration} from '@interfaces/response-types';
import { DatePipe } from '@angular/common'

@Component({
  selector: 'app-gantt-view',
  imports: [DatePipe],
  templateUrl: './gantt-view.html',
  styleUrl: './gantt-view.scss',
})
export class GanttView {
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
  }
}
