import { Component, inject, Input, Output, OnInit, EventEmitter } from '@angular/core'
import { Check, LucideAngularModule } from 'lucide-angular'
import {
  IEquipment,
  IEquipmentPlacement,
  IPointOfInterest,
  ApiRequestOptions,
} from '@interfaces/response-types'
import { FormsModule } from '@angular/forms'
import { ApiService } from '@services/API/api'
import { environment } from '@env/environment'
import { MapService } from '@services/map/map.service'
import { toast } from 'ngx-sonner'

@Component({
  selector: 'app-place-equipment-modal',
  imports: [LucideAngularModule, FormsModule],
  templateUrl: './place-equipment-modal.html',
  styleUrl: './place-equipment-modal.scss',
})
export class PlaceEquipmentModal implements OnInit {
  @Input() ListOfEquipments: IEquipment[] = []
  @Output() closed = new EventEmitter<boolean>()

  readonly CheckIcon = Check
  isModalOpen = false
  protected selectedPOIId = ''
  dropdownOpen = false
  selectedEquipments: Record<number, number> = {}

  apiService = inject(ApiService)
  mapService = inject(MapService)

  POIs: IPointOfInterest[] = []

  async ngOnInit() {
    await this.loadPOIs()
    await this.loadEquipments()

    console.log('POIs chargés :', this.POIs)
    console.log('Equipements chargés :', this.ListOfEquipments)
  }

  async loadPOIs() {
    return new Promise<void>(resolve => {
      this.apiService.get<IPointOfInterest[]>('interest-points').subscribe(res => {
        if (res.success && res.data) {
          this.POIs = res.data
        } else {
          console.error('Erreur chargement POI', res.error)
        }
        resolve()
      })
    })
  }

  async loadEquipments() {
    return new Promise<void>(resolve => {
      if (this.ListOfEquipments?.length > 0) return resolve()

      this.apiService.get<IEquipment[]>('equipments').subscribe(res => {
        if (res.success && res.data) {
          this.ListOfEquipments = res.data
          this.initQuantities()
        } else {
          console.error('Erreur chargement équipements', res.error)
        }
        resolve()
      })
    })
  }

  private initQuantities() {
    if (!this.ListOfEquipments) return
    for (const e of this.ListOfEquipments) {
      const id = e.id
      this.selectedEquipments[id] = this.selectedEquipments[id] ?? 0
    }
  }

  onPOIChange() {
    const id = this.selectedPOIId
    if (!id) return
    const poi = (this.POIs || []).find(p => String(p.id) === String(id))
    if (!poi) return
    const lat = poi.coordinates.latitude
    const lng = poi.coordinates.longitude
    this.mapService.panTo(lat, lng, 16)
  }

  getIconUrl(e: IEquipment): string {
    const file = e.image ?? null
    if (!file) {
      const base = environment.apiUrl.replace(/\/$/, '')
      return `${base}/uploads/placeholder.png`
    }
    const base = environment.apiUrl.replace(/\/$/, '')
    return `${base}/uploads/${file}`
  }

  closeModal() {
    this.isModalOpen = false
    this.closed.emit(false)
  }

  async saveSelection() {
    if (!this.selectedPOIId) {
      toast.error("Aucun Point d'intérets sélectionné")
      return
    }

    const poi = (this.POIs || []).find(p => String(p.id) === String(this.selectedPOIId))
    if (!poi) {
      toast.error("Point d'intérets introuvable")
      return
    }

    const payload: Partial<IEquipmentPlacement>[] = Object.entries(this.selectedEquipments)
      .map(([equipmentId, quantity]) => ({
        equipmentId: Number(equipmentId),
        interestPointId: poi.id,
        quantity: Number(quantity),
        latitude: poi.coordinates.latitude,
        longitude: poi.coordinates.longitude,
      }))
      .filter(p => Number(p.quantity) > 0) // drop zero quantities if any

    if (payload.length === 0) {
      toast.error('Aucun équipement sélectionné')
      return
    }

    const apiRequestOptions: ApiRequestOptions = {
      body: payload,
      params: {},
      headers: {},
    }

    // Wait for POST result, then on success reload POIs, update map and close modal
    this.apiService
      .post<IEquipmentPlacement[]>('equipment-placements', apiRequestOptions)
      .subscribe(async res => {
        if (res.success) {
          // reset local selection
          this.selectedEquipments = {}

          // reload POIs from server so modal has fresh data
          await this.loadPOIs()

          // update map markers with refreshed POIs
          try {
            this.mapService.addPOIMarkers(this.POIs)
          } catch (err) {
            console.warn('Failed to refresh map markers after saving placements', err)
          }

          // notify parent to close modal
          this.closed.emit(false)
        } else {
          toast.error("Erreur lors de l'enregistrement des équipements")
        }
      })
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen
  }

  setQuantity(id: number, qty: number) {
    const q = Math.floor(Number(qty) || 0)
    if (!q || q <= 0) {
      delete this.selectedEquipments[id]
      return
    }
    this.selectedEquipments[id] = q
  }

  get selectedCount(): number {
    return Object.values(this.selectedEquipments).filter(v => Number(v) > 0).length
  }
}
