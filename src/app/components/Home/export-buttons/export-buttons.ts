import { Component } from '@angular/core';
import {FileText, LucideAngularModule, Table2} from 'lucide-angular';

@Component({
  selector: 'app-export-buttons',
  imports: [
    LucideAngularModule
  ],
  templateUrl: './export-buttons.html',
  styleUrl: './export-buttons.scss',
})
export class ExportButtons {

  protected exportAsPDF() {
    return
  }

  protected exportAsCSV() {
    return
  }

  readonly FileTextIcon = FileText;
  readonly Table2Icon = Table2;

}
