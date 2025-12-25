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
  ICourse,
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
  SquareDashedMousePointer,
  Route,
} from 'lucide-angular'
import { NgIf, NgFor, DatePipe } from '@angular/common'
import { Timeline } from '@app/modals/timeline/timeline'
import { PlaceEquipmentModal } from '@app/modals/place-equipment-modal/place-equipment-modal'
import { CreateCourseModal } from '@app/modals/create-course-modal/create-course-modal'
import { DeleteCourseModal } from '@app/modals/delete-course-modal/delete-course-modal'
import { GeometryActionMenu, GeometryAction, GeometryType } from './geometry-action-menu/geometry-action-menu'
import { GeometryActionButtons } from './geometry-action-buttons/geometry-action-buttons'
import * as L from 'leaflet'
import { DemonstrationService } from '@services/Demonstration/demonstration'
@Component({
  selector: 'app-demonstration-tab',
  imports: [
    LocalMapComponent,
    DemonstrationDrawer,
    ExportButtons,
    LucideAngularModule,
    NgIf,
    NgFor,
    DatePipe,
    Timeline,
    PlaceEquipmentModal,
    CreateCourseModal,
    DeleteCourseModal,
    GeometryActionMenu,
    GeometryActionButtons,
  ],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
  standalone: true,
})
export class DemonstrationTab implements OnInit {
  displayModalFlag = false
  displayFilterModalFlag = false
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
  protected readonly shapeIcon = SquareDashedMousePointer
  protected readonly routeIcon = Route

  isModalOpen = false
  qrCodeUrl = ''
  loading = false
  isTimelineModalOpen = false
  isCreateCourseModalOpen = false
  isDeleteCourseModalOpen = false

  // Geometry management state
  currentGeometryType: GeometryType | null = null
  currentGeometryAction: GeometryAction | null = null
  isRecordingGeometry = false
  geometryCoordinates: ICoordinates[] = []
  demonstrationService = inject(DemonstrationService)

  private map: L.Map | null = null
  private tempGeometryLayer: L.Polygon | L.Polyline | null = null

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
      this.addCoursesToMap(this.demonstration.courses)
      this.addEquipmentsToMap(this.demonstration.equipmentPlacements)
    }

    // Subscribe to map instance
    this.mapService.getMap().subscribe(map => {
      this.map = map
      if (this.map) {
        this.map.on('click', this.onMapClick.bind(this))
      }
    })
  }

  async loadDemonstration() {
    return new Promise<void>(resolve => {
      this.apiService.get<IDemonstration>(`event/${this.routeId}`).subscribe(res => {
        if (res.success && res.data) {
          this.demonstration = res.data
          this.POIs = res.data.interestPoints
          console.log('Demonstration chargée:', this.demonstration)
          console.log('Courses:', this.demonstration.courses)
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

  private addCoursesToMap(courses: ICourse[]) {
    console.log('addCoursesToMap - courses:', courses)
    try {
      this.mapService.drawCourses(courses)
    } catch (err) {
      console.warn('Could not add courses to map', err)
    }
  }

  displayFilterModal() {
    this.displayFilterModalFlag = !this.displayFilterModalFlag
    this.displayAddEquipmentModal = false
  }

  async addEquipment() {
    await this.loadDemonstration()
    if (this.demonstration) {
      this.addPOIsToMap(this.POIs)
      this.addZoneToMap(this.demonstration.geometries)
      this.addCoursesToMap(this.demonstration.courses)
      this.addEquipmentsToMap(this.demonstration.equipmentPlacements)
    }
    this.displayFilterModalFlag = false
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

  // Geometry action handlers
  onZoneAction(action: GeometryAction) {
    this.handleGeometryAction('zone', action)
  }

  onRouteAction(action: GeometryAction) {
    this.handleGeometryAction('route', action)
  }

  private handleGeometryAction(type: GeometryType, action: GeometryAction) {
    console.log('handleGeometryAction - type:', type, 'action:', action)
    this.currentGeometryType = type
    this.currentGeometryAction = action
    console.log('currentGeometryType:', this.currentGeometryType, 'currentGeometryAction:', this.currentGeometryAction)

    // Close other modals
    this.displayFilterModalFlag = false
    this.displayAddEquipmentModal = false

    switch (action) {
      case 'create':
        this.startCreatingGeometry()
        break
      case 'select':
        if (type === 'route') {
          console.log('Mode sélection pour route - affichage du panneau')
          toast.info('Sélectionnez une course dans la liste')
        } else {
          toast.info('Mode sélection - Fonctionnalité à implémenter')
        }
        break
      case 'edit':
        toast.info('Mode modification - Fonctionnalité à implémenter')
        break
      case 'delete':
        if (type === 'route') {
          this.isDeleteCourseModalOpen = true
        } else {
          toast.info('Mode suppression pour zones - Fonctionnalité à implémenter')
        }
        break
    }
  }

  onCourseClick(course: ICourse) {
    this.mapService.zoomToCourse(course.id)
    toast.success(`Zoom sur ${course.name}`)
  }

  closeCourseSelection() {
    this.currentGeometryAction = null
    this.currentGeometryType = null
  }

  private startCreatingGeometry() {
    if (this.currentGeometryType === 'route') {
      // Pour les routes, on ouvre le modal de création de course
      this.isCreateCourseModalOpen = true
      this.resetGeometryState()
    } else {
      // Pour les zones, on garde le comportement actuel de dessin sur la carte
      this.isRecordingGeometry = true
      this.geometryCoordinates = []
      toast.info(
        `Cliquez sur la carte pour ajouter des points à ${this.currentGeometryType === 'zone' ? 'la zone' : "l'itinéraire"}`,
      )
    }
  }

  async saveGeometry() {
    this.isRecordingGeometry = false
    if (this.tempGeometryLayer && this.map) {
      this.map.removeLayer(this.tempGeometryLayer)
      this.tempGeometryLayer = null
    }

    const demonstrationTempo = this.demonstration
    if (demonstrationTempo && this.geometryCoordinates.length > 0) {
      if (this.currentGeometryType === 'zone') {
        demonstrationTempo.geometries.push(this.geometryCoordinates)
        await this.demonstrationService.patchDemonstration(demonstrationTempo.id, {
          geometries: demonstrationTempo.geometries,
        })
      } else if (this.currentGeometryType === 'route') {
        // Pour les routes, on doit créer une nouvelle course via l'API
        // car les coordonnées sont maintenant dans les courses, pas dans eventRoute
        toast.info('Création de course non implémentée - nécessite un appel API pour créer une nouvelle course')
        this.resetGeometryState()
        return
      }
      window.location.reload()
    }

    this.resetGeometryState()
  }

  cancelGeometry() {
    this.isRecordingGeometry = false
    if (this.tempGeometryLayer && this.map) {
      this.map.removeLayer(this.tempGeometryLayer)
      this.tempGeometryLayer = null
    }
    this.resetGeometryState()
    toast.info('Création annulée')
  }

  private resetGeometryState() {
    this.currentGeometryType = null
    this.currentGeometryAction = null
    this.geometryCoordinates = []
  }

  private onMapClick(e: L.LeafletMouseEvent) {
    if (this.isRecordingGeometry && this.currentGeometryType) {
      this.geometryCoordinates.push({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      })

      if (this.currentGeometryType === 'zone') {
        this.drawTempZone()
      } else if (this.currentGeometryType === 'route') {
        this.drawTempRoute()
      }
    }
  }

  private drawTempZone() {
    if (!this.map) return
    const latLngs = this.geometryCoordinates.map(coord => L.latLng(coord.latitude, coord.longitude))
    if (this.tempGeometryLayer) {
      ;(this.tempGeometryLayer as L.Polygon).setLatLngs(latLngs)
    } else {
      this.tempGeometryLayer = L.polygon(latLngs, { color: 'grey' }).addTo(this.map)
    }
  }

  private drawTempRoute() {
    if (!this.map) return
    const latLngs = this.geometryCoordinates.map(coord => L.latLng(coord.latitude, coord.longitude))
    if (this.tempGeometryLayer) {
      ;(this.tempGeometryLayer as L.Polyline).setLatLngs(latLngs)
    } else {
      this.tempGeometryLayer = L.polyline(latLngs, { color: 'grey' }).addTo(this.map)
    }
  }

  closeCreateCourseModal() {
    this.isCreateCourseModalOpen = false
  }

  async onCourseCreated() {
    this.isCreateCourseModalOpen = false
    await this.loadDemonstration()
    if (this.demonstration) {
      this.addCoursesToMap(this.demonstration.courses)
    }
  }

  closeDeleteCourseModal() {
    this.isDeleteCourseModalOpen = false
  }

  async onCourseDeleted(courseId: number) {
    await this.loadDemonstration()
    if (this.demonstration) {
      this.addCoursesToMap(this.demonstration.courses)
    }
  }
}
