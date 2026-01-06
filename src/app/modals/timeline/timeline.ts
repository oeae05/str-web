import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { LucideAngularModule, XIcon } from 'lucide-angular';
import { HttpClient } from '@angular/common/http';
import { IDemonstration } from '@interfaces/response-types';
import { GanttView } from '@app/modals/timeline/gantt-view/gantt-view';
import { ApiService } from '@services/API/api';
import { DownloadService } from '@services/download/download.service';

@Component({
  selector: 'app-timeline',
  imports: [LucideAngularModule, GanttView],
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
  };
  @Output() closeModal = new EventEmitter<boolean>();

  protected readonly XIcon = XIcon;
  changeModalView = false;
  constructor(private http: HttpClient) { }

  private api = inject(ApiService);
  private downloadService = inject(DownloadService);

  exportGanttAsPDF() {
    if (!this.event?.id) return;
    this.api.getFile(`export/gantt?eventId=${this.event.id}`).subscribe((res) => {
      if (!res.success || !res.data) {
        return;
      }

      const httpResponse = res.data;
      const blob = httpResponse.body!;
      const fileName = this.downloadService.extractFileName(
        httpResponse.headers.get('Content-Disposition'),
        'export',
      );

      this.downloadService.downloadBlob(blob, fileName);
    });
  }

  closeTimelineModal() {
    return this.closeModal.emit(false);
  }

  doChangeModalView() {
    this.changeModalView = !this.changeModalView;
  }
}
