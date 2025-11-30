import { Component, inject, OnInit } from '@angular/core'
import { LocalMapComponent } from '@app/home/body/demonstration/local-map/local-map'
import { DemonstrationDrawer } from '@app/home/body/demonstration/sidebar/demonstration-drawer'
import { ExportButtons } from '@app/home/header/home-nav-bar/export-buttons/export-buttons'
import { PlaceEquipmentModal } from '@app/modals/place-equipment-modal/place-equipment-modal'
import { toSignal } from '@angular/core/rxjs-interop'
import { ApiService } from '@services/API/api'
import {IDemonstration, IEquipment, IGeometry, IPointOfInterest} from '@interfaces/response-types'
import { map } from 'rxjs'
import { MapService } from '@services/map/map.service'
import { toast } from 'ngx-sonner'
import {ActivatedRoute} from '@angular/router';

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
  route = inject(ActivatedRoute)
  POIs: IPointOfInterest[] = []
  routeId : string | null = null
  demonstration: IDemonstration | null = null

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

    this.routeId = this.route.snapshot.paramMap.get('id')
    if (!this.routeId) {
      toast.error('ID de route manquant')
      return
    }

    await this.loadDemonstration()
    if (this.demonstration) {
      this.addPOIsToMap(this.POIs)
      this.addZoneToMap(this.demonstration.geometry)
    }
  }

  async loadDemonstration() {
    return new Promise<void>(resolve => {
      this.apiService.get<IDemonstration>(`event/${this.routeId}`).subscribe(res => {
        if (res.success && res.data) {
          this.demonstration = res.data
          this.POIs = res.data.eventIps.map(eventIp => eventIp.interestPoint)
        } else {
          toast.error('Erreur lors du chargement de la démonstration')
        }
        resolve()
      })
    })
  }

  private addPOIsToMap(pois: IPointOfInterest[]) {
    try {
      const simple: IPointOfInterest[] = pois.map(p => ({
        id: p.id,
        coordinates: p.coordinates,
        comment: p.comment,
        images: p.images,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt,
      }))
      this.mapService.addPOIMarkers(simple)
    } catch (err) {
      console.warn('Could not add POIs to map', err)
    }
  }

  private addZoneToMap(geometry: IGeometry) {
    try {
      this.mapService.addZone(geometry)
    } catch (err) {
      console.warn('Could not add zone to map', err)
    }
  }
}
