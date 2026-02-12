import { Component, inject, Input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FileText, LucideAngularModule, Table2 } from 'lucide-angular';
import { ApiService } from '@services/API/api';
import { DownloadService } from '@services/download/download.service';
import { MapService } from '@services/map/map.service';
import { environment } from '@env/environment';

@Component({
  selector: 'app-export-buttons',
  imports: [LucideAngularModule],
  templateUrl: './export-buttons.html',
  styleUrl: './export-buttons.scss',
  standalone: true,
})
export class ExportButtons {
  @Input() demonstrationId?: string | null;

  private api = inject(ApiService);
  private http = inject(HttpClient);
  private mapService = inject(MapService);
  private downloadService = inject(DownloadService);

  async exportAsPDF() {
    const formData = new FormData();

    const mapImage = await this.mapService.captureCurrentMapState();
    if (mapImage) {
      formData.append('mapImage', mapImage, 'map-snapshot.jpeg');
    }

    this.http
      .post(environment.apiUrl + `export/pdf?eventId=${this.demonstrationId}`, formData, {
        responseType: 'blob',
        observe: 'response',
      })
      .subscribe({
        next: (httpResponse) => {
          const blob = httpResponse.body!;
          const fileName = this.downloadService.extractFileName(
            httpResponse.headers.get('Content-Disposition'),
            'export.pdf',
          );
          this.downloadService.downloadBlob(blob, fileName);
        },
      });
  }

  exportAsCSV() {
    this.downloadFile(`export/excel?eventId=${this.demonstrationId}`);
  }

  private downloadFile(endpoint: string) {
    this.api.getFile(endpoint).subscribe((res) => {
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

  readonly FileTextIcon = FileText;
  readonly Table2Icon = Table2;
}
