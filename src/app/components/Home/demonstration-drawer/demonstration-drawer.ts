import { Component, EventEmitter } from '@angular/core'
import { LucideAngularModule, Search, RefreshCw, CirclePlus } from 'lucide-angular'
import { Output, Input } from '@angular/core'
import { IEquipment } from '@interfaces/response-types'
import { FormsModule, ReactiveFormsModule } from '@angular/forms'
import { MatSelectModule } from '@angular/material/select'
import { MatFormFieldModule } from '@angular/material/form-field'

@Component({
  selector: 'app-demonstration-drawer',
  imports: [
    LucideAngularModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './demonstration-drawer.html',
  styleUrl: './demonstration-drawer.scss',
  standalone: true,
})
export class DemonstrationDrawer {

  readonly SearchIcon = Search
  readonly RefreshIcon = RefreshCw

  showEquipmentModal = false
  dropdownOpen = false
  selectedEquipments: number[] = []
  searchQuery = ''

  @Input() ListOfEquipments: IEquipment[] = []
  @Output() showModal = new EventEmitter<boolean>()
  @Output() searchQueryChanged = new EventEmitter<string>()

  readonly CirclePlus = CirclePlus

  placeNewEquipment() {
    this.showEquipmentModal = true
    this.showModal.emit(this.showEquipmentModal)
    return
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen
  }

  toggleEquipment(id: number) {
    if (this.selectedEquipments.includes(id)) {
      this.selectedEquipments = this.selectedEquipments.filter(e => e !== id)
    } else {
      this.selectedEquipments.push(id)
    }
  }

  onSearchChange(event: Event) {
    const query = (event.target as HTMLInputElement).value
    this.searchQuery = query
  }

  onEnter() {
    this.searchQueryChanged.emit(this.searchQuery)
  }
}
