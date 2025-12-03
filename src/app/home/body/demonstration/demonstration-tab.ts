import { Component, inject, OnInit } from '@angular/core'
import { LocalMapComponent } from '@app/home/body/demonstration/local-map/local-map'
import { DemonstrationDrawer } from '@app/home/body/demonstration/sidebar/demonstration-drawer'
import { ExportButtons } from '@app/home/header/home-nav-bar/export-buttons/export-buttons'
import { toSignal } from '@angular/core/rxjs-interop'
import { ApiService } from '@services/API/api'
import {
  IDemonstration,
  IEquipment,
  ICoordinates,
  IPointOfInterest,
  IEquipmentPlacement,
} from '@interfaces/response-types'
import {map} from 'rxjs/operators'
import { MapService } from '@services/map/map.service'
import { toast } from 'ngx-sonner'
import { ActivatedRoute, Router } from '@angular/router'
import {
  LucideAngularModule,
  Search,
  MousePointer2,
  PenTool,
  QrCodeIcon,
  XIcon,
  ChevronLeft,
  ChartGantt,
  Construction,
} from 'lucide-angular'
import { NgIf } from '@angular/common'
import { AddGeometrieDrawer } from './sidebar/add-geometrie-drawer/add-geometrie-drawer'
import { Timeline } from '@app/modals/timeline/timeline'
import { PlaceEquipmentModal } from '@app/modals/place-equipment-modal/place-equipment-modal'
@Component({
  selector: 'app-demonstration-tab',
  imports: [
    LocalMapComponent,
    DemonstrationDrawer,
    ExportButtons,
    LucideAngularModule,
    NgIf,
    AddGeometrieDrawer,
    Timeline,
    PlaceEquipmentModal,
  ],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
  standalone: true,
})
export class DemonstrationTab implements OnInit {
  displayModalFlag = false
  displayFilterModalFlag = false
  displayAddGeometrieModal = false
  displayAddEquipmentModal = false
  apiService = inject(ApiService)
  router = inject(Router)
  searchQuery = ''
  mapService = inject(MapService)
  route = inject(ActivatedRoute)
  POIs: IPointOfInterest[] = []
  routeId: string | null = null
  demonstration: IDemonstration | null = null
  protected readonly SearchIcon = Search
  protected readonly mousePointer = MousePointer2
  protected readonly penTool = PenTool
  protected readonly ChevronLeftIcon = ChevronLeft
  protected readonly QrCodeIcon = QrCodeIcon
  protected readonly XIcon = XIcon
  protected readonly ChartIcon = ChartGantt
  protected readonly ConstructionIcon = Construction
  selectedStreet: { street: string; city?: string; full?: string } | null = null

  isModalOpen = false
  qrCodeUrl = ''
  loading = false
  isTimelineModalOpen = false

  async onStreetSelected(sel: { street: string; city?: string; full?: string }) {
    this.selectedStreet = sel
    this.searchQuery = sel.street
    // Render highlight and then zoom; this also records highlighted streets
    try {
      const ok = await this.mapService.renderStreetHighlight(sel)
      if (!ok) await this.mapService.zoomToStreet(sel)
      // Upstream filtering already avoids drawing wrong-city segments; get logical removals
      const removed = this.mapService.getRemovedStreets()

      // After filtering, generate the TXT including kept and removed streets
      this.exportSelectionTxt({ street: sel.street, city: sel.city }, removed)
    } catch (err) {
      console.warn('renderStreetHighlight failed', err)
    }
  }

  private exportSelectionTxt(
    query: { street: string; city?: string },
    removed: { street: string; city?: string }[] = [],
  ) {
    try {
      const highlighted = this.mapService.getHighlightedStreets()
      const lines: string[] = []
      const qCity = (query.city || '').trim()
      lines.push(`Requête: ${query.street}${qCity ? ', ' + qCity : ''}`)
      lines.push('Rues dessinées:')
      if (highlighted.length === 0) {
        lines.push('- (aucune)')
      } else {
        for (const s of highlighted) {
          const city = (s.city || '').trim()
          lines.push(`- ${s.street}${city ? ', ' + city : ''}`)
        }
      }

      if (removed.length > 0) {
        lines.push('')
        lines.push('Rues effacées (hors ville sélectionnée):')
        for (const s of removed) {
          const city = (s.city || '').trim()
          lines.push(`- ${s.street}${city ? ', ' + city : ''}`)
        }
      }
      const content = lines.join('\n') + '\n'
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const cityPart = qCity ? `_${qCity.replace(/\s+/g, '_')}` : ''
      a.download = `selection_${query.street.replace(/\s+/g, '_')}${cityPart}.txt`
      a.href = url
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.warn('exportSelectionTxt error', err)
    }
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
      this.addZoneToMap(this.demonstration.geometries)
      this.addRouteToMap(this.demonstration.eventRoute)
      this.addEquipmentsToMap(this.demonstration.equipmentPlacements)
    }
  }

  async loadDemonstration() {
    return new Promise<void>(resolve => {
      this.apiService.get<IDemonstration>(`event/${this.routeId}`).subscribe(res => {
        if (res.success && res.data) {
          this.demonstration = res.data
          this.POIs = res.data.interestPoints
        } else {
          toast.error('Erreur lors du chargement de la démonstration')
        }
        resolve()
      })
    })
  }

  displayModal($event: boolean) {
    this.displayModalFlag = $event
  }

  onSearch(query: string) {
    this.searchQuery = query
  }

  private addPOIsToMap(pois: IPointOfInterest[]) {
    try {
      this.mapService.addPOIMarkers(pois)
    } catch (err) {
      console.warn('Could not add POIs to map', err)
    }
  }

  private addEquipmentsToMap(equipments: IEquipmentPlacement[]) {
    try {
      this.mapService.addEquipmentMarkers(equipments)
    } catch (err) {
      console.warn('Could not add equipments to map', err)
    }
  }

  private addZoneToMap(geometry: ICoordinates[][]) {
    try {
      this.mapService.addZone(geometry)
    } catch (err) {
      console.warn('Could not add zone to map', err)
    }
  }

  private addRouteToMap(route: ICoordinates[][]) {
    try {
      this.mapService.drawPolyline(route)
    } catch (err) {
      console.warn('Could not add route to map', err)
    }
  }

  displayFilterModal() {
    this.displayFilterModalFlag = !this.displayFilterModalFlag
    this.displayAddGeometrieModal = false
    this.displayAddEquipmentModal = false
  }

  addGeometrie() {
    this.displayFilterModalFlag = false
    this.displayAddEquipmentModal = false
    this.displayAddGeometrieModal = !this.displayAddGeometrieModal
  }

  async addEquipment() {
    await this.loadDemonstration()
    if (this.demonstration) {
      this.addPOIsToMap(this.POIs)
      this.addZoneToMap(this.demonstration.geometries)
      this.addRouteToMap(this.demonstration.eventRoute)
      this.addEquipmentsToMap(this.demonstration.equipmentPlacements)
    }
    this.displayFilterModalFlag = false
    this.displayAddGeometrieModal = false
    this.displayAddEquipmentModal = !this.displayAddEquipmentModal
  }

  openModal() {
    this.isModalOpen = true

    if (this.qrCodeUrl || this.loading) return

    this.loading = true

    this.apiService.get<string>(`event/${this.demonstration?.id}/qrcode`).subscribe(res => {
      if (res.success && res.data) {
        this.qrCodeUrl = res.data
      } else {
        console.error('Erreur API :', res.error)
      }

      this.loading = false
    })
  }

  closeModal() {
    this.isModalOpen = false
  }

  openTimelineModal() {
    this.isTimelineModalOpen = true
  }

  closeTimelineModal() {
    this.isTimelineModalOpen = false
  }

  goBack() {
    this.router.navigate(['/home/demonstrations'])
  }
}
