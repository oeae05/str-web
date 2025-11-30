import { Component, EventEmitter, Output,inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import {FileText, LucideAngularModule} from 'lucide-angular';
import {plusIcon} from '@cds/core/icon';
import { IDemonstrationFilter } from '@interfaces/demonstration-filter';
@Component({
  selector: 'app-demonstration-filter',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    LucideAngularModule
  ],
  templateUrl: './demonstration-filter.html',
  styleUrl: './demonstration-filter.scss',
})
export class DemonstrationFilter {
  @Output() filterChanged = new EventEmitter<IDemonstrationFilter>();
  fb = inject(FormBuilder)

  filterForm = this.fb.group({
    name: [''],
    startDate: [''],
    endDate: [''],
  });

  applyFilter() {
    console.log('Filtres appliqués :', this.filterForm.value);
    this.filterChanged.emit(this.filterForm.value);
  }

  protected readonly FileTextIcon = FileText;
  protected readonly plusIcon = plusIcon;

  resetFilter() {
    this.filterForm.reset({
      name: '',
      startDate: '',
      endDate: ''
    });
    this.applyFilter();
  }
}
