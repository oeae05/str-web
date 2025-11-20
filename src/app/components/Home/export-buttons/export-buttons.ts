import { Component, inject } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { FileText, LucideAngularModule, Table2 } from 'lucide-angular'
import { ApiService } from '@services/API/api'
import { MapService } from '@services/map/map.service'
import { environment } from '@env/environment'
import * as L from 'leaflet'
// @ts-ignore - no types available for leaflet-image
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
    // Récupérer la map existante depuis le MapService
    const map = this.mapService['map'] as L.Map | null

    if (!map) {
      console.error('Map not found')
      this.downloadFile('export/pdf')
      return
    }

    // Convertir la map en image
    leafletImage(map, (err: Error | null, canvas: HTMLCanvasElement) => {
      if (err) {
        console.error('Error converting map to image:', err)
        this.downloadFile('export/pdf')
        return
      }

      // Convertir le canvas en blob
      canvas.toBlob(
        blob => {
          if (blob) {
            console.log('Map image captured:', blob.size, 'bytes')
            this.downloadFileWithMap('export/pdf', blob)
          } else {
            this.downloadFile('export/pdf')
          }
        },
        'image/jpeg',
      )
    })
  }

  exportAsCSV() {
    this.downloadFile('export/excel')
  }

  private downloadFileWithMap(endpoint: string, mapImage: Blob) {
    console.log('Map image captured:', mapImage.size, 'bytes')
    
    const formData = new FormData()
    formData.append('mapImage', mapImage, 'map-snapshot.png')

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
          const disposition = httpResponse.headers.get('Content-Disposition') || ''

          const match = /filename\*?=(?:UTF-8''|")?([^;"']+)/i.exec(disposition)
          const fileName = match ? decodeURIComponent(match[1]) : 'export.pdf'

          const url = window.URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = fileName
          a.click()

          window.URL.revokeObjectURL(url)
        },
        error: err => {
          console.error('Erreur export :', err)
          console.error('Backend endpoint not found. Please create:', environment.apiUrl + endpoint)
        },
      })
  }

  private downloadFile(endpoint: string) {
    this.api.getFile(endpoint).subscribe(res => {
      if (!res.success || !res.data) {
        // @ts-expect-error -- erreur gérée par le service api
        console.error('Erreur export :', res.error)
        return
      }

      const httpResponse = res.data

      const blob = httpResponse.body!
      const disposition = httpResponse.headers.get('Content-Disposition') || ''

      const match = /filename\*?=(?:UTF-8''|")?([^;"']+)/i.exec(disposition)
      const fileName = match ? decodeURIComponent(match[1]) : 'export'

      const url = window.URL.createObjectURL(blob)

      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      a.click()

      // Libération mémoire
      window.URL.revokeObjectURL(url)
    })
  }

  readonly FileTextIcon = FileText
  readonly Table2Icon = Table2
}
