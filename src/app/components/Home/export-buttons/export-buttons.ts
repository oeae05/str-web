import { Component } from '@angular/core';
import {FileText, LucideAngularModule, Table2} from 'lucide-angular';
// import {inject} from '@angular/core/primitives/di';
// import {HttpClient} from '@angular/common/http';
// import {ApiService} from '@services/API/api';

@Component({
  selector: 'app-export-buttons',
  imports: [
    LucideAngularModule
  ],
  templateUrl: './export-buttons.html',
  styleUrl: './export-buttons.scss',
})
export class ExportButtons {

  // private http = inject(HttpClient);
  // apiService = inject(ApiService);

  exportAsPDF() {
    // this.apiService.get()
    //   .subscribe((blob: Blob) => {
    //     const url = window.URL.createObjectURL(blob);
    //     const link = document.createElement('a');
    //     link.href = url;
    //     link.download = 'mon-document.pdf';
    //     link.click();
    //     window.URL.revokeObjectURL(url); // libérer la mémoire
    //   });
    return
  }

  protected exportAsCSV() {
    return
  }

  readonly FileTextIcon = FileText;
  readonly Table2Icon = Table2;

}
