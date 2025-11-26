import { Component, inject, OnInit } from '@angular/core'
import { LocalMapComponent } from '@app/home/body/demonstration/local-map/local-map'
import { DemonstrationDrawer } from '@app/home/body/demonstration/sidebar/demonstration-drawer'
import { ExportButtons } from '@app/home/header/home-nav-bar/export-buttons/export-buttons'
import { PlaceEquipmentModal } from '@app/modals/place-equipment-modal/place-equipment-modal'
import { toSignal } from '@angular/core/rxjs-interop'
import { ApiService } from '@services/API/api'
import { IEquipment, IPointOfInterest } from '@interfaces/response-types'
import { map } from 'rxjs'
import { MapService } from '@services/map/map.service'
import { toast } from 'ngx-sonner'

@Component({
  selector: 'app-demonstration-tab',
  imports: [LocalMapComponent, DemonstrationDrawer, ExportButtons, PlaceEquipmentModal],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
})
export class DemonstrationTab implements OnInit {
  displayModalFlag = false
  apiService = inject(ApiService)
  searchQuery = ''
  mapService = inject(MapService)
  POIs: IPointOfInterest[] = []

  displayModal($event: boolean) {
    this.displayModalFlag = $event
  }

  onSearch(query: string) {
    this.searchQuery = query
  }

  safetyEquipments = toSignal(
    this.apiService.get<IEquipment[]>('equipments').pipe(map(res => res.data ?? [])),
    { initialValue: [] },
  )

  async ngOnInit() {
    await this.loadPOIs()
    this.addPOIsToMap(this.POIs)
  }

  async loadPOIs() {
    return new Promise<void>(resolve => {
      this.apiService.get<IPointOfInterest[]>('interest-points').subscribe(res => {
        if (res.success && res.data) {
          this.POIs = res.data
        } else {
          toast.error('Erreur lors du chargement des POIs')
        }
        resolve()
      })
    })
  }

  // When POIs change, add markers to the map
  private addPOIsToMap(pois: IPointOfInterest[]) {
    try {
      const simple: IPointOfInterest[] = pois.map(p => ({
        id: p.id,
        latitude: p.latitude,
        longitude: p.longitude,
        comment: p.comment,
        images: p.images,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
        equipmentPlacements: p.equipmentPlacements,
      }))
      this.mapService.addPOIMarkers(simple)
    } catch (err) {
      console.warn('Could not add POIs to map', err)
    }
  }
}
