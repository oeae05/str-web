import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CirclePlus, LucideAngularModule, RefreshCw, Search, X } from 'lucide-angular';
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
  readonly CirclePlus = CirclePlus;

  showEquipmentModal = false;
  dropdownOpen = false;
  selectedEquipments: number[] = [];
  searchQuery = '';
  filterEnabled = false;

  @Input() ListOfEquipments: IEquipment[] = [];
  @Output() showModal = new EventEmitter<boolean>();
  @Output() searchQueryChanged = new EventEmitter<string>();
  @Output() equipmentFilterChanged = new EventEmitter<number[] | null>();
  @Output() closed = new EventEmitter<void>();

  placeNewEquipment() {
    this.showEquipmentModal = true;
    this.showModal.emit(this.showEquipmentModal);
    return;
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  closeModal() {
    this.closed.emit();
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
    if (!this.filterEnabled) {
      this.equipmentFilterChanged.emit(null);
    } else {
      this.equipmentFilterChanged.emit(this.selectedEquipments);
    }
  }

  onSearchChange(event: Event) {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  onEnter() {
    this.searchQueryChanged.emit(this.searchQuery);
  }

  protected readonly XIcon = X;
}
