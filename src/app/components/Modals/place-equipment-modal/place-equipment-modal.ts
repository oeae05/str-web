import { Component, inject, Input, OnInit } from '@angular/core'
import { Check, LucideAngularModule } from 'lucide-angular'
import { IEquipment, IPointOfInterest } from '@interfaces/response-types'
import { FormsModule } from '@angular/forms'
import { ApiService } from '@services/API/api'
import { toSignal } from '@angular/core/rxjs-interop'
import { map } from 'rxjs'
import { environment } from '@env/environment'
import { MapService } from '@services/map/map.service'

@Component({
  selector: 'app-place-equipment-modal',
  imports: [LucideAngularModule, FormsModule],
  templateUrl: './place-equipment-modal.html',
  styleUrl: './place-equipment-modal.scss',
})
export class PlaceEquipmentModal implements OnInit {
  @Input() ListOfEquipments: IEquipment[] = []

  readonly CheckIcon = Check
  isModalOpen = false
  protected selectedPOIId = ''
  dropdownOpen = false
  // map of equipmentId -> quantity
  selectedEquipments: Record<number, number> = {}

  apiService = inject(ApiService)
  mapService = inject(MapService)

  POIs = toSignal(
    this.apiService.get<IPointOfInterest[]>('interest-points').pipe(map(res => res.data ?? [])),
    { initialValue: [] },
  )

  ngOnInit(): void {
    // If parent didn't provide equipments via Input, fetch from API
    if (!this.ListOfEquipments || this.ListOfEquipments.length === 0) {
      this.apiService.get<IEquipment[]>('equipments').subscribe((res) => {
        if (res.success && res.data) {
          this.ListOfEquipments = res.data
          this.initQuantities()
        } else {
          console.error('Failed to load equipments', res.error)
        }
      })
    }
    // Also load POIs and add markers to the map
    this.apiService.get<IPointOfInterest[]>('interest-points').subscribe((res) => {
      if (res.success && res.data) {
        this.addPOIsToMap(res.data)
      }
    })
  }

  private initQuantities() {
    if (!this.ListOfEquipments) return
    for (const e of this.ListOfEquipments) {
      const id = (e as any).id
      if (typeof id === 'number') {
        // set default quantity to 0
        this.selectedEquipments[id] = this.selectedEquipments[id] ?? 0
      }
    }
  }

  // When POIs change, add markers to the map
  private addPOIsToMap(pois: IPointOfInterest[]) {
    try {
      const simple = pois.map(p => ({ id: (p as any).id ?? null, latitude: (p as any).latitude, longitude: (p as any).longitude, comment: (p as any).comment, images: (p as any).images ?? [] }))
      this.mapService.addPOIMarkers(simple)
    } catch (err) {
      console.warn('Could not add POIs to map', err)
    }
  }

  onPOIChange() {
    const id = this.selectedPOIId
    if (!id) return
    const poi = (this.POIs() || []).find(p => String((p as any).id) === String(id))
    if (!poi) return
    const lat = (poi as any).latitude
    const lng = (poi as any).longitude
    if (typeof lat === 'number' && typeof lng === 'number') this.mapService.panTo(lat, lng, 16)
  }

  getIconUrl(e: IEquipment): string {
    const file = (e as any).image ?? (e as any).icon ?? null
    if (!file) {
      const base = environment.apiUrl.replace(/\/$/, '')
      return `${base}/uploads/placeholder.png`
    }
    const base = environment.apiUrl.replace(/\/$/, '')
    return `${base}/uploads/${file}`
  }

  openModal() {
    this.isModalOpen = true
  }

  saveSelection() {
    // Build placements array from selectedEquipments
    if (!this.selectedPOIId) {
      console.warn('No POI selected')
      return
    }

    const poi = (this.POIs() || []).find(p => String((p as any).id) === String(this.selectedPOIId))
    if (!poi) {
      console.warn('Selected POI not found')
      return
    }

    const placements: Array<{ name: string; quantity: number }> = []
    for (const [idStr, qty] of Object.entries(this.selectedEquipments)) {
      const q = Number(qty ?? 0)
      if (!q || q <= 0) continue
      const id = Number(idStr)
      const eq = this.ListOfEquipments.find(e => (e as any).id === id)
      if (!eq) continue
      placements.push({ name: (eq as any).name ?? `#${id}`, quantity: q })
    }

    if (placements.length === 0) {
      console.warn('No equipments selected')
      return
    }

    const lat = (poi as any).latitude
    const lng = (poi as any).longitude
    if (typeof lat === 'number' && typeof lng === 'number') {
      // attach placements to the POI marker (don't create a new separate marker)
      const poiId = (poi as any).id ?? null
      if (poiId != null) {
        this.mapService.addPlacementsToPOI(poiId, placements)
      } else {
        // fallback: create a placement marker at POI coords
        this.mapService.addPlacementMarker(lat, lng, placements)
      }
      // close modal
      this.isModalOpen = false
      // reset selection
      this.selectedEquipments = {}
    } else {
      console.warn('POI missing coordinates')
    }
  }

  onEquipmentCheckboxChange($event: Event) {
    const inputElement = $event.target as HTMLInputElement
    const equipmentId = Number(inputElement.value)
    if (inputElement.checked) {
      // default quantity = 1
      this.selectedEquipments[equipmentId] = this.selectedEquipments[equipmentId] ?? 1
    } else {
      delete this.selectedEquipments[equipmentId]
    }
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen
  }

  toggleEquipment(id: number) {
    if (this.selectedEquipments[id]) {
      delete this.selectedEquipments[id]
    } else {
      this.selectedEquipments[id] = 1
    }
  }

  setQuantity(id: number, qty: number) {
    const q = Math.floor(Number(qty) || 0)
    if (!q || q <= 0) {
      delete this.selectedEquipments[id]
      return
    }
    this.selectedEquipments[id] = q
  }

  // number of equipments with quantity > 0
  get selectedCount(): number {
    return Object.values(this.selectedEquipments).filter(v => Number(v) > 0).length
  }
}
