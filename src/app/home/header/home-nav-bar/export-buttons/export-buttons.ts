import { Component, inject, Input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FileText, LucideAngularModule, Table2 } from 'lucide-angular';
import { ApiService } from '@services/API/api';
import { MapService } from '@services/map/map.service';
import { environment } from '@env/environment';
import * as L from 'leaflet';
import leafletImage from 'leaflet-image';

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

  exportAsPDF() {
    // Get the existing map from MapService
    const map = this.mapService['map'] as L.Map | null;

    if (!map) {
      this.downloadFile(`export/pdf?eventId=${this.demonstrationId}`);
      return;
    }

    // Store original map bounds to restore after export
    const originalBounds = map.getBounds();

    // Fit to map bounds to remove black strips
    map.fitBounds(map.getBounds(), { padding: [0, 0], animate: false });

    // Small delay to ensure map is fully rendered after fitBounds
    setTimeout(() => {
      // Convert the map to an image
      leafletImage(map, (err: Error | null, canvas: HTMLCanvasElement) => {
        // Restore original view
        map.fitBounds(originalBounds, { animate: false });

        if (err) {
          this.downloadFile(`export/pdf?eventId=${this.demonstrationId}`);
          return;
        }

        // Convert the canvas to blob
        canvas.toBlob(
          (blob) => {
            if (blob) {
              this.downloadFileWithMap(`export/pdf?eventId=${this.demonstrationId}`, blob);
            } else {
              this.downloadFile(`export/pdf?eventId=${this.demonstrationId}`);
            }
          },
          'image/jpeg',
          0.95,
        );
      });
    }, 200);
  }

  exportAsCSV() {
    this.downloadFile(`export/excel?eventId=${this.demonstrationId}`);
  }

  private downloadFileWithMap(endpoint: string, mapImage: Blob) {
    const formData = new FormData();
    formData.append('mapImage', mapImage, 'map-snapshot.jpeg');

    this.http
      .post(environment.apiUrl + endpoint, formData, {
        responseType: 'blob',
        observe: 'response',
      })
      .subscribe({
        next: (httpResponse) => {
          const blob = httpResponse.body!;
          const fileName = this.extractFileName(
            httpResponse.headers.get('Content-Disposition'),
            'export.pdf',
          );
          this.downloadBlob(blob, fileName);
        },
      });
  }

  private downloadFile(endpoint: string) {
    this.api.getFile(endpoint).subscribe((res) => {
      if (!res.success || !res.data) {
        return;
      }

      const httpResponse = res.data;
      const blob = httpResponse.body!;
      const fileName = this.extractFileName(
        httpResponse.headers.get('Content-Disposition'),
        'export',
      );

      this.downloadBlob(blob, fileName);
    });
  }

  private extractFileName(disposition: string | null, defaultName: string): string {
    if (!disposition) return defaultName;
    const match = /filename\*?=(?:UTF-8''|")?([^;"']+)/i.exec(disposition);
    return match ? decodeURIComponent(match[1]) : defaultName;
  }

  private downloadBlob(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();

    // Free memory
    window.URL.revokeObjectURL(url);
  }

  readonly FileTextIcon = FileText;
  readonly Table2Icon = Table2;
}
