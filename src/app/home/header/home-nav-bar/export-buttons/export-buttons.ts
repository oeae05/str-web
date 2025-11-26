import { Component, inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { FileText, LucideAngularModule, Table2 } from 'lucide-angular'
import { ApiService } from '@services/API/api'
import { MapService } from '@services/map/map.service'
import { environment } from '@env/environment'
import * as L from 'leaflet'
import leafletImage from 'leaflet-image'

@Component({
  selector: 'app-export-buttons',
  imports: [LucideAngularModule],
  templateUrl: './export-buttons.html',
  styleUrl: './export-buttons.scss',
})
export class ExportButtons {
  private api = inject(ApiService)
  private http = inject(HttpClient)
  private mapService = inject(MapService)

  exportAsPDF() {
    // Get the existing map from MapService
    const map = this.mapService['map'] as L.Map | null

    if (!map) {
      console.error('Map not found')
      this.downloadFile('export/pdf')
      return
    }

    // Convert the map to an image
    leafletImage(map, (err: Error | null, canvas: HTMLCanvasElement) => {
      if (err) {
        console.error('Error converting map to image:', err)
        this.downloadFile('export/pdf')
        return
      }

      // Convert the canvas to blob
      canvas.toBlob(
        blob => {
          if (blob) {
            console.log('Map image captured:', blob.size, 'bytes')
            this.downloadFileWithMap('export/pdf', blob)
          } else {
            console.error('Failed to convert canvas to blob')
            this.downloadFile('export/pdf')
          }
        },
        'image/jpeg',
        0.95,
      )
    })
  }

  exportAsCSV() {
    this.downloadFile('export/excel')
  }

  private downloadFileWithMap(endpoint: string, mapImage: Blob) {
    console.log('Sending map image:', mapImage.size, 'bytes')

    const formData = new FormData()
    formData.append('mapImage', mapImage, 'map-snapshot.jpeg')

    console.log('Sending to:', environment.apiUrl + endpoint)

    this.http
      .post(environment.apiUrl + endpoint, formData, {
        responseType: 'blob',
        observe: 'response',
      })
      .subscribe({
        next: httpResponse => {
          console.log('PDF received successfully')
          const blob = httpResponse.body!
          const fileName = this.extractFileName(
            httpResponse.headers.get('Content-Disposition'),
            'export.pdf',
          )
          this.downloadBlob(blob, fileName)
        },
        error: err => {
          console.error('Export error:', err)
          console.error('Backend endpoint not found. Please create:', environment.apiUrl + endpoint)
        },
      })
  }

  private downloadFile(endpoint: string) {
    this.api.getFile(endpoint).subscribe(res => {
      if (!res.success || !res.data) {
        // @ts-expect-error -- error handled by api service
        console.error('Export error:', res.error)
        return
      }

      const httpResponse = res.data
      const blob = httpResponse.body!
      const fileName = this.extractFileName(
        httpResponse.headers.get('Content-Disposition'),
        'export',
      )

      this.downloadBlob(blob, fileName)
    })
  }

  private extractFileName(disposition: string | null, defaultName: string): string {
    if (!disposition) return defaultName
    const match = /filename\*?=(?:UTF-8''|")?([^;"']+)/i.exec(disposition)
    return match ? decodeURIComponent(match[1]) : defaultName
  }

  private downloadBlob(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    a.click()

    // Free memory
    window.URL.revokeObjectURL(url)
  }

  readonly FileTextIcon = FileText
  readonly Table2Icon = Table2
}
