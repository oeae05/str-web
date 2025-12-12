import { Component, EventEmitter, Input, Output } from '@angular/core'
import { LucideAngularModule, XIcon } from 'lucide-angular'
import { IDemonstration } from '@interfaces/response-types'
import {GanttView} from '@app/modals/timeline/gantt-view/gantt-view';
import {TimelineView} from '@app/modals/timeline/timeline-view/timeline-view';

@Component({
  selector: 'app-timeline',
  imports: [LucideAngularModule, GanttView, TimelineView],
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
  standalone: true,
})
export class Timeline {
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
  @Output() closeModal = new EventEmitter<boolean>()


  protected readonly XIcon = XIcon
  changeModalView = false;

  closeTimelineModal() {
    return this.closeModal.emit(false)
  }

  doChangeModalView() {
    this.changeModalView = !this.changeModalView
  }
}
