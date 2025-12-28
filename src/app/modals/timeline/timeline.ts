import { Component, EventEmitter, Input, Output } from '@angular/core';
import { LucideAngularModule, XIcon } from 'lucide-angular';
import { IDemonstration } from '@interfaces/response-types';
import { GanttView } from '@app/modals/timeline/gantt-view/gantt-view';

@Component({
  selector: 'app-timeline',
  imports: [LucideAngularModule, GanttView],
  templateUrl: './timeline.html',
  styleUrl: './timeline.scss',
  standalone: true,
})
export class Timeline implements OnInit {
  @Input() event: IDemonstration | null = null
  @Output() closeModal = new EventEmitter<boolean>()

  protected readonly XIcon = XIcon;
  changeModalView = false;

  closeTimelineModal() {
    return this.closeModal.emit(false);
  }

  doChangeModalView() {
    this.changeModalView = !this.changeModalView;
  }
}
