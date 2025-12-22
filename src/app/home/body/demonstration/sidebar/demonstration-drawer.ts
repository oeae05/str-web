import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CirclePlus, LucideAngularModule, RefreshCw, Search } from 'lucide-angular';
import { IEquipment } from '@interfaces/response-types';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DragDropModule } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-demonstration-drawer',
  imports: [
    LucideAngularModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
    DragDropModule,
  ],
  templateUrl: './demonstration-drawer.html',
  styleUrl: './demonstration-drawer.scss',
  standalone: true,
})
export class DemonstrationDrawer {
  readonly SearchIcon = Search;
  readonly RefreshIcon = RefreshCw;

  showEquipmentModal = false;
  dropdownOpen = false;
  selectedEquipments: number[] = [];
  searchQuery = '';
  filterEnabled = false;

  @Input() ListOfEquipments: IEquipment[] = [];
  @Output() showModal = new EventEmitter<boolean>();
  @Output() searchQueryChanged = new EventEmitter<string>();
  @Output() equipmentFilterChanged = new EventEmitter<number[]>();

  readonly CirclePlus = CirclePlus;

  placeNewEquipment() {
    this.showEquipmentModal = true;
    this.showModal.emit(this.showEquipmentModal);
    return;
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  toggleEquipment(id: number) {
    if (this.selectedEquipments.includes(id)) {
      this.selectedEquipments = this.selectedEquipments.filter((e) => e !== id);
    } else {
      this.selectedEquipments = [...this.selectedEquipments, id];
    }
    this.emitFilterChange();
  }

  toggleFilterEnabled() {
    this.filterEnabled = !this.filterEnabled;
    if (!this.filterEnabled) {
      this.dropdownOpen = false;
    }
    this.emitFilterChange();
  }

  resetFilters() {
    this.selectedEquipments = [];
    this.filterEnabled = false;
    this.dropdownOpen = false;
    this.emitFilterChange();
  }

  private emitFilterChange() {
    if (this.filterEnabled && this.selectedEquipments.length > 0) {
      this.equipmentFilterChanged.emit(this.selectedEquipments);
    } else {
      this.equipmentFilterChanged.emit([]);
    }
  }

  onSearchChange(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  onEnter() {
    this.searchQueryChanged.emit(this.searchQuery);
  }
}
