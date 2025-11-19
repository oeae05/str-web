import { Component, inject, Input } from '@angular/core'
import { Check, LucideAngularModule } from 'lucide-angular'
import { IEquipment, IPointOfInterest } from '@interfaces/response-types'
import { FormsModule } from '@angular/forms'
import { ApiService } from '@services/API/api'
import { toSignal } from '@angular/core/rxjs-interop'
import { map } from 'rxjs'

@Component({
  selector: 'app-place-equipment-modal',
  imports: [LucideAngularModule, FormsModule],
  templateUrl: './place-equipment-modal.html',
  styleUrl: './place-equipment-modal.scss',
})
export class PlaceEquipmentModal {
  @Input() ListOfEquipments: IEquipment[] = []

  readonly CheckIcon = Check
  isModalOpen = false
  protected selectedPOIId = ''
  dropdownOpen = false;
  selectedEquipments: number[] = [];

  apiService = inject(ApiService)

  POIs = toSignal(
    this.apiService.get<IPointOfInterest[]>('interest-points').pipe(map(res => res.data ?? [])),
    { initialValue: [] },
  )

  openModal() {
    this.isModalOpen = true
  }

  saveSelection() {
    return
  }

  onEquipmentCheckboxChange($event: Event) {
    const inputElement = $event.target as HTMLInputElement
    const equipmentId = inputElement.value
    if (inputElement.checked) {
      console.log(`Equipment with ID ${equipmentId} selected.`)
    } else {
      console.log(`Equipment with ID ${equipmentId} deselected.`)
    }
  }


  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  toggleEquipment(id: number) {
    if (this.selectedEquipments.includes(id)) {
      this.selectedEquipments = this.selectedEquipments.filter(e => e !== id);
    } else {
      this.selectedEquipments.push(id);
    }
  }
}
