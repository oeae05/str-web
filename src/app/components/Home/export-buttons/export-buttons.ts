import { Component, inject } from '@angular/core'
import { FileText, LucideAngularModule, Table2 } from 'lucide-angular'
import { ApiService } from '@services/API/api'
@Component({
  selector: 'app-export-buttons',
  imports: [LucideAngularModule],
  templateUrl: './export-buttons.html',
  styleUrl: './export-buttons.scss',
})
export class ExportButtons {
  private api = inject(ApiService)

  exportAsPDF() {
    this.downloadFile('export/pdf')
  }

  exportAsCSV() {
    this.downloadFile('export/excel')
  }

  private downloadFile(endpoint: string) {
    this.api.getFile(endpoint).subscribe((res) => {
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
