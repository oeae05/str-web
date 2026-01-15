import { Component, inject, OnInit, OnDestroy, effect } from '@angular/core';
import { LocalMapComponent } from '@app/home/body/demonstration/local-map/local-map';
import { DemonstrationDrawer } from '@app/home/body/demonstration/sidebar/demonstration-drawer';
import { ExportButtons } from '@app/home/header/home-nav-bar/export-buttons/export-buttons';
import { toSignal } from '@angular/core/rxjs-interop';
import { ApiService } from '@services/API/api';
import {
  IDemonstration,
  IEquipment,
  ICoordinates,
  IPointOfInterest,
  IEquipmentPlacement,
  ICourse,
  IWarningPoints,
  IZone,
  ITeam,
} from '@interfaces/response-types';
import { map } from 'rxjs/operators';
import { MapService } from '@services/map/map.service';
import { DemonstrationService } from '@services/Demonstration/demonstration';
import { IStreetSelection, IStreetExport } from '@interfaces/street-types';
import { toast } from 'ngx-sonner';
import { ActivatedRoute, Router } from '@angular/router';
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
  AlertTriangle,
  Users,
  Info,
} from 'lucide-angular';
import { NgIf } from '@angular/common';
import { Timeline } from '@app/modals/timeline/timeline';
import { PlaceEquipmentModal } from '@app/modals/place-equipment-modal/place-equipment-modal';
import { CreateCourseModal } from '@app/modals/create-course-modal/create-course-modal';
import { CourseListModal } from '@app/modals/course-list-modal/course-list-modal';
import { GeometryActionMenu } from './geometry-action-menu/geometry-action-menu';
import { GeometryActionButtons } from './geometry-action-buttons/geometry-action-buttons';
import * as L from 'leaflet';
import { CourseService } from '@services/Course/course.service';
import { WarningPointsService } from '@services/WarningPoints/warning-points.service';
import { GeometryAction, GeometryType } from '@interfaces/actionType';
import { AddWarningPointModal } from '@app/modals/add-warning-point-modal/add-warning-point-modal';
import { EditTeamModal } from '@app/modals/edit-team-modal/edit-team-modal';
import { TeamsModal } from '@app/modals/teams-modal/teams-modal';
import { EventDetailsModal } from '@app/modals/event-details-modal/event-details-modal';
import { SyncModal } from '@app/modals/sync-modal/sync-modal';
import { CreateZoneModal } from '@app/modals/create-zone-modal/create-zone-modal';
import { EditZoneCoordinatesModal } from '@app/modals/edit-zone-coordinates-modal/edit-zone-coordinates-modal';
import { EditCourseCoordinatesModal } from '@app/modals/edit-course-coordinates-modal/edit-course-coordinates-modal';
import { EquipmentDetailsModal } from '@app/modals/equipment-details-modal/equipment-details-modal';
@Component({
  selector: 'app-demonstration-tab',
  imports: [
    LocalMapComponent,
    DemonstrationDrawer,
    ExportButtons,
    LucideAngularModule,
    NgIf,
    Timeline,
    PlaceEquipmentModal,
    CreateCourseModal,
    CourseListModal,
    GeometryActionMenu,
    GeometryActionButtons,
    AddWarningPointModal,
    EditTeamModal,
    TeamsModal,
    EventDetailsModal,
    SyncModal,
    CreateZoneModal,
    EditZoneCoordinatesModal,
    EditCourseCoordinatesModal,
    EquipmentDetailsModal,
  ],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
  standalone: true,
})
export class DemonstrationTab implements OnInit, OnDestroy {
  displayModalFlag = false;
  displayFilterModalFlag = false;
  displayAddEquipmentModal = false;
  apiService = inject(ApiService);
  router = inject(Router);
  searchQuery = '';
  mapService = inject(MapService);
  route = inject(ActivatedRoute);
  POIs: IPointOfInterest[] = [];
  routeId: string | null = null;
  demonstration: IDemonstration | null = null;
  protected readonly SearchIcon = Search;
  protected readonly mousePointer = MousePointer2;
  protected readonly penTool = PenTool;
  protected readonly ChevronLeftIcon = ChevronLeft;
  protected readonly QrCodeIcon = QrCodeIcon;
  protected readonly XIcon = XIcon;
  protected readonly ChartIcon = ChartGantt;
  protected readonly ConstructionIcon = Construction;
  protected readonly shapeIcon = SquareDashedMousePointer;
  protected readonly routeIcon = Route;
  selectedStreet: IStreetSelection | null = null;
  private lastExport: IStreetExport | null = null;
  protected readonly AlertTriangleIcon = AlertTriangle;
  protected readonly UsersIcon = Users;
  protected readonly InfoIcon = Info;

  warningPointsService = inject(WarningPointsService);

  isPlacingWarningPoint = false;
  pendingWarningPointCoords: ICoordinates | null = null;
  showAddWarningPointModal = false;
  warningPoints: IWarningPoints[] = [];

  isModalOpen = false;
  qrCodeUrl = '';
  loading = false;
  isTimelineModalOpen = false;
  isCreateCourseModalOpen = false;
  isCourseListModalOpen = false;
  courseListMode: 'select' | 'delete' | 'edit' = 'select';
  isEditingCourse = false;
  editingCourse: ICourse | null = null;

  // Details State
  showDetailsModal = false;

  // Equipment details modal state
  showEquipmentDetailsModal = false;
  selectedEquipmentPlacement: IEquipmentPlacement | null = null;
  selectedEquipmentName: string = '';

  // Team state
  showTeamsModal = false;
  showEditTeamModal = false;
  editingTeam: ITeam | null = null;

  // Zone editing state
  isEditingZone = false;
  editingZoneIndex: number | null = null;
  editingZoneCoordinates: ICoordinates[] | null = null;
  currentZoneAction: 'edit' | 'delete' | null = null;

  // Zone creation state
  showCreateZoneModal = false;
  pendingZoneCoordinates: ICoordinates[] = [];

  // Geometry management state
  currentGeometryType: GeometryType | null = null;
  currentGeometryAction: GeometryAction | null = null;
  isRecordingGeometry = false;
  geometryCoordinates: ICoordinates[] = [];
  demonstrationService = inject(DemonstrationService);

  private map: L.Map | null = null;
  private tempGeometryLayer: L.Polygon | L.Polyline | null = null;
  private savedMapView: { center: L.LatLng; zoom: number } | null = null;
  courseService = inject(CourseService);

  async onStreetSelected(sel: IStreetSelection) {
    this.selectedStreet = sel;
    this.searchQuery = sel.street;

    // Try to render highlight first (which also zooms)
    const highlightSuccess = await this.mapService.renderStreetHighlight(sel);

    // If highlight didn't work, try zoom-only approach
    if (!highlightSuccess) {
      const zoomSuccess = await this.mapService.zoomToStreet(sel);

      if (!zoomSuccess) {
        toast.error('Rue introuvable dans les tuiles vectorielles');
      }
    }
  }

  onFiltersReset() {
    this.searchQuery = '';
    this.selectedStreet = null;
  }

  safetyEquipments = toSignal(
    this.apiService.get<IEquipment[]>('equipments').pipe(map((res) => res.data ?? [])),
    { initialValue: [] },
  );

  constructor() {
    // React to selected time changes
    effect(() => {
      const selectedTime = this.demonstrationService.selectedTime();
      const isEnabled = this.demonstrationService.selectedTimeEnabled();

      if (isEnabled && selectedTime && this.demonstration) {
        this.filterMapByTime(selectedTime);
      } else if (this.demonstration) {
        // Reset to show all
        this.addEquipmentsToMap(this.demonstration.equipmentPlacements);
        this.addCoursesToMap(this.demonstration.courses);
      }
    });
  }

  async ngOnInit() {
    this.routeId = this.route.snapshot.paramMap.get('id');
    if (!this.routeId) {
      toast.error('ID de route manquant');
      return;
    }
    await this.loadDemonstration();

    this.mapService.getMap().subscribe((map) => {
      this.map = map;
      if (this.map) {
        this.map.on('click', this.onMapClick.bind(this));
        // Load all map elements after the map is ready
        if (this.demonstration) {
          this.addPOIsToMap(this.POIs);
          this.addZonesToMap(this.demonstration.zones);
          this.addCoursesToMap(this.demonstration.courses);
          this.addEquipmentsToMap(this.demonstration.equipmentPlacements);
          this.loadWarningPoints();
        }
      }
    });
  }

  async loadDemonstration() {
    return new Promise<void>((resolve) => {
      this.apiService.get<IDemonstration>(`event/${this.routeId}`).subscribe((res) => {
        if (res.success && res.data) {
          this.demonstration = res.data;
          this.POIs = res.data.interestPoints;
          this.demonstrationService.setCurrentDemonstration(res.data);
        } else {
          toast.error('Erreur lors du chargement de la démonstration');
        }
        resolve();
      });
    });
  }

  ngOnDestroy() {
    this.demonstrationService.clearCurrentDemonstration();
  }

  displayModal($event: boolean) {
    this.displayModalFlag = $event;
  }

  onSearch(query: string) {
    this.searchQuery = query;
  }

  onEquipmentFilterChanged(selectedEquipmentIds: number[] | null) {
    if (!this.demonstration) return;

    if (selectedEquipmentIds === null) {
      this.addEquipmentsToMap(this.demonstration.equipmentPlacements);
    } else if (selectedEquipmentIds.length === 0) {
      this.addEquipmentsToMap([]);
    } else {
      const filteredEquipments = this.demonstration.equipmentPlacements.filter((placement) =>
        selectedEquipmentIds.includes(placement.equipmentId),
      );
      this.addEquipmentsToMap(filteredEquipments);
    }
  }

  private addPOIsToMap(pois: IPointOfInterest[]) {
    try {
      this.mapService.addPOIMarkers(pois);
    } catch (err) {
      console.warn('Could not add POIs to map', err);
    }
  }

  private addEquipmentsToMap(equipments: IEquipmentPlacement[]) {
    try {
      this.mapService.addEquipmentMarkers(equipments);
    } catch (err) {
      console.warn('Could not add equipments to map', err);
    }
  }

  private convertZonesToCoordinates(zones: IZone[]): ICoordinates[][] {
    return zones.map((zone) => zone.coordinates);
  }

  private cleanZonesForPatch(zones: IZone[]): IZone[] {
    return zones.map((zone) => ({
      name: zone.name,
      description: zone.description,
      coordinates: zone.coordinates,
    })) as IZone[];
  }

  private addZonesToMap(zones: IZone[], makeClickable = false, skipFitBounds = false) {
    try {
      const geometries = this.convertZonesToCoordinates(zones);
      if (makeClickable) {
        this.mapService.addZone(
          geometries,
          (zoneIndex, zone) => {
            this.onZoneClicked(zoneIndex, zone);
          },
          skipFitBounds,
        );
      } else {
        this.mapService.addZone(geometries, undefined, skipFitBounds);
      }
    } catch (err) {
      console.warn('Could not add zone to map', err);
    }
  }

  private addCoursesToMap(courses: ICourse[], skipFitBounds = false) {
    try {
      this.mapService.drawCourses(courses, skipFitBounds);
    } catch (err) {
      console.warn('Could not add courses to map', err);
    }
  }

  private filterMapByTime(time: Date) {
    if (!this.demonstration) return;

    // Filter equipment
    const filteredEquipment = this.mapService.filterEquipmentByTime(
      this.demonstration.equipmentPlacements,
      time,
    );

    // Render courses with progress
    this.mapService.drawCoursesWithProgress(this.demonstration.courses, time);

    // Re-render equipment
    this.addEquipmentsToMap(filteredEquipment);

    // Note: Zones, POIs, Warning Points remain displayed (no filtering)
  }

  displayFilterModal() {
    const wasOpen = this.displayFilterModalFlag;
    this.closeAllModals();
    this.displayFilterModalFlag = !wasOpen;
  }

  async addEquipment() {
    // save the actual map view
    if (this.map) {
      this.savedMapView = {
        center: this.map.getCenter(),
        zoom: this.map.getZoom(),
      };
    }

    await this.loadDemonstration();
    if (this.demonstration) {
      this.addPOIsToMap(this.POIs);
      this.addZonesToMap(this.demonstration.zones, false, true); // skipFitBounds = true
      this.addCoursesToMap(this.demonstration.courses, true); // skipFitBounds = true
      this.addEquipmentsToMap(this.demonstration.equipmentPlacements);
    }

    // restore the saved map view
    if (this.map && this.savedMapView) {
      this.map.setView(this.savedMapView.center, this.savedMapView.zoom, { animate: false });
    }

    const wasOpen = this.displayAddEquipmentModal;
    this.closeAllModals();
    this.displayAddEquipmentModal = !wasOpen;
  }

  openModal() {
    this.closeAllModals();
    this.isModalOpen = true;

    if (this.qrCodeUrl || this.loading) return;

    this.loading = true;

    this.apiService.get<string>(`event/${this.demonstration?.id}/qrcode`).subscribe((res) => {
      if (res.success && res.data) {
        this.qrCodeUrl = res.data;
      } else {
        console.error('Erreur API :', res.error);
      }

      this.loading = false;
    });
  }

  closeModal() {
    this.isModalOpen = false;
  }

  openTimelineModal() {
    // save the actual map view
    if (this.map) {
      this.savedMapView = {
        center: this.map.getCenter(),
        zoom: this.map.getZoom(),
      };
    }

    const wasOpen = this.isTimelineModalOpen;
    this.closeAllModals();
    this.isTimelineModalOpen = !wasOpen;

    // Restore the view
    setTimeout(() => {
      if (this.map) {
        if (this.savedMapView) {
          this.map.setView(this.savedMapView.center, this.savedMapView.zoom, { animate: false });
        }
        this.map.invalidateSize();
      }
    }, 100);
  }

  closeTimelineModal() {
    this.isTimelineModalOpen = false;

    // Restore the view
    setTimeout(() => {
      if (this.map) {
        if (this.savedMapView) {
          this.map.setView(this.savedMapView.center, this.savedMapView.zoom, { animate: false });
        }
        this.map.invalidateSize();
      }
    }, 100);
  }

  goBack() {
    this.router.navigate(['/home/demonstrations']);
  }

  // Geometry action handlers
  onZoneAction(action: GeometryAction) {
    this.handleGeometryAction('zone', action);
  }

  onRouteAction(action: GeometryAction) {
    this.handleGeometryAction('route', action);
  }

  private handleGeometryAction(type: GeometryType, action: GeometryAction) {
    this.currentGeometryType = type;
    this.currentGeometryAction = action;

    this.closeAllModals();

    switch (action) {
      case 'create':
        this.startCreatingGeometry();
        break;
      case 'select':
        if (type === 'route') {
          this.courseListMode = 'select';
          this.isCourseListModalOpen = true;
        }
        break;
      case 'edit':
        if (type === 'route') {
          this.courseListMode = 'edit';
          this.isCourseListModalOpen = true;
        } else {
          this.currentZoneAction = 'edit';
          toast.info('Cliquez sur une zone pour la modifier');
          if (this.demonstration) {
            this.addZonesToMap(this.demonstration.zones, true);
          }
        }
        break;
      case 'delete':
        if (type === 'route') {
          this.courseListMode = 'delete';
          this.isCourseListModalOpen = true;
        } else {
          this.currentZoneAction = 'delete';
          toast.info('Cliquez sur une zone pour la supprimer');
          if (this.demonstration) {
            this.addZonesToMap(this.demonstration.zones, true);
          }
        }
        break;
    }
  }

  onCourseSelected(course: ICourse) {
    this.mapService.zoomToCourse(course.id);
    toast.success(`Zoom sur ${course.name}`);
  }

  onCourseEditSelected(course: ICourse) {
    this.editingCourse = course;
    this.isCourseListModalOpen = false;
    this.isEditingCourse = true;
  }

  async onCourseCoordinatesSaved() {
    // Modal handled the save, now clean up and reload
    this.isEditingCourse = false;
    this.editingCourse = null;

    // Reload demonstration
    await this.loadDemonstration();
    if (this.demonstration) {
      this.addCoursesToMap(this.demonstration.courses);
    }
  }

  onCourseCoordinatesCancelled() {
    // Modal handled the cleanup
    this.isEditingCourse = false;
    this.editingCourse = null;

    // Redraw courses normally
    if (this.demonstration) {
      this.addCoursesToMap(this.demonstration.courses);
    }
  }

  // Zone editing handlers
  onZoneClicked(zoneIndex: number, zone: ICoordinates[]) {
    if (this.currentZoneAction === 'edit') {
      this.startEditingZone(zoneIndex, zone);
    } else if (this.currentZoneAction === 'delete') {
      this.deleteZone(zoneIndex);
    }
  }

  startEditingZone(zoneIndex: number, zone: ICoordinates[]) {
    this.editingZoneIndex = zoneIndex;
    this.editingZoneCoordinates = zone;
    this.isEditingZone = true;
    this.currentZoneAction = null;
  }

  async onZoneCoordinatesSaved() {
    // Modal handled the save, now clean up and reload
    this.isEditingZone = false;
    this.editingZoneIndex = null;
    this.editingZoneCoordinates = null;

    // Reload demonstration
    await this.loadDemonstration();
    if (this.demonstration) {
      this.addZonesToMap(this.demonstration.zones);
    }
  }

  onZoneCoordinatesCancelled() {
    // Modal handled the cleanup
    this.isEditingZone = false;
    this.editingZoneIndex = null;
    this.editingZoneCoordinates = null;

    // Redraw zones normally
    if (this.demonstration) {
      this.addZonesToMap(this.demonstration.zones);
    }
  }

  async deleteZone(zoneIndex: number) {
    if (!this.demonstration) return;

    // Get the zone object from the demonstration
    const zoneToDelete = this.demonstration.zones[zoneIndex];
    if (!zoneToDelete) {
      toast.error('Zone introuvable');
      return;
    }

    const zoneName = zoneToDelete.name || `Zone ${zoneIndex + 1}`;
    if (!confirm(`Êtes-vous sûr de vouloir supprimer ${zoneName} ?`)) {
      this.currentZoneAction = null;
      if (this.demonstration) {
        this.addZonesToMap(this.demonstration.zones);
      }
      return;
    }

    // Remove the zone from zones array
    const zones = [...this.demonstration.zones];
    zones.splice(zoneIndex, 1);

    // Clean zones for PATCH (remove id, eventId, createdAt, updatedAt)
    const cleanedZones = this.cleanZonesForPatch(zones);

    // Save to API - PATCH the complete demonstration
    await this.demonstrationService.patchDemonstration(this.demonstration.id, {
      zones: cleanedZones,
    });

    toast.success(`${zoneName} supprimée avec succès`);
    this.currentZoneAction = null;

    // Reload demonstration
    await this.loadDemonstration();
    if (this.demonstration) {
      this.addZonesToMap(this.demonstration.zones);
    }
  }

  private startCreatingGeometry() {
    if (this.currentGeometryType === 'route') {
      this.isCreateCourseModalOpen = true;
      this.resetGeometryState();
    } else if (this.currentGeometryType === 'zone') {
      // Open the zone creation modal
      this.showCreateZoneModal = true;
      this.resetGeometryState();
    }
  }

  async saveGeometry() {
    this.isRecordingGeometry = false;
    if (this.tempGeometryLayer && this.map) {
      this.map.removeLayer(this.tempGeometryLayer);
      this.tempGeometryLayer = null;
    }

    const demonstrationTempo = this.demonstration;
    if (demonstrationTempo && this.geometryCoordinates.length > 0) {
      if (this.currentGeometryType === 'zone') {
        // Store coordinates and show modal to get name and description
        this.pendingZoneCoordinates = [...this.geometryCoordinates];
        this.showCreateZoneModal = true;
      } else if (this.currentGeometryType === 'route') {
        toast.info(
          'Création de course non implémentée - nécessite un appel API pour créer une nouvelle course',
        );
        this.resetGeometryState();
        return;
      }
    } else {
      this.resetGeometryState();
    }
  }

  async saveZoneWithDetails(zoneDetails: {
    name: string;
    description: string;
    coordinates: ICoordinates[];
  }) {
    const demonstrationTempo = this.demonstration;
    if (!demonstrationTempo) {
      toast.error('Erreur: démonstration non chargée');
      return;
    }

    // Create new zone object with user-provided data
    const newZone: Partial<IZone> = {
      name: zoneDetails.name,
      description: zoneDetails.description,
      coordinates: zoneDetails.coordinates,
    };

    // Add zone to zones array and clean for PATCH
    const zones = [...demonstrationTempo.zones, newZone as IZone];
    const cleanedZones = this.cleanZonesForPatch(zones);

    // Save to API - PATCH the complete demonstration
    await this.demonstrationService.patchDemonstration(demonstrationTempo.id, {
      zones: cleanedZones,
    });

    toast.success('Zone créée avec succès');

    // Close modal
    this.showCreateZoneModal = false;

    // Reload demonstration
    await this.loadDemonstration();
    if (this.demonstration) {
      this.addZonesToMap(this.demonstration.zones);
    }
  }

  cancelCreateZoneModal() {
    this.showCreateZoneModal = false;
  }

  cancelGeometry() {
    this.isRecordingGeometry = false;
    if (this.tempGeometryLayer && this.map) {
      this.map.removeLayer(this.tempGeometryLayer);
      this.tempGeometryLayer = null;
    }
    this.resetGeometryState();
    toast.info('Création annulée');
  }

  private resetGeometryState() {
    this.currentGeometryType = null;
    this.currentGeometryAction = null;
    this.geometryCoordinates = [];
  }

  private resetZoneActionState() {
    if (this.currentZoneAction) {
      this.currentZoneAction = null;
      if (this.demonstration) {
        this.addZonesToMap(this.demonstration.zones, false);
      }
    }
  }

  /**
   * Ferme toutes les modals ouvertes
   */
  private closeAllModals() {
    this.displayFilterModalFlag = false;
    this.displayAddEquipmentModal = false;
    this.isModalOpen = false;
    this.isTimelineModalOpen = false;
    this.isCreateCourseModalOpen = false;
    this.isCourseListModalOpen = false;
    this.showTeamsModal = false;
    this.showEditTeamModal = false;
    this.showDetailsModal = false;
    this.showAddWarningPointModal = false;
    this.showCreateZoneModal = false;
    this.showEquipmentDetailsModal = false;
    this.isPlacingWarningPoint = false;
    this.resetZoneActionState();
  }

  private onMapClick(e: L.LeafletMouseEvent) {
    if (this.isPlacingWarningPoint) {
      this.pendingWarningPointCoords = {
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      };
      this.showAddWarningPointModal = true;
      this.isPlacingWarningPoint = false;
      return;
    }

    if (this.isRecordingGeometry && this.currentGeometryType) {
      this.geometryCoordinates.push({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });

      if (this.currentGeometryType === 'zone') {
        this.drawTempZone();
      } else if (this.currentGeometryType === 'route') {
        this.drawTempRoute();
      }
    }
  }

  private drawTempZone() {
    if (!this.map) return;
    const latLngs = this.geometryCoordinates.map((coord) =>
      L.latLng(coord.latitude, coord.longitude),
    );
    if (this.tempGeometryLayer) {
      (this.tempGeometryLayer as L.Polygon).setLatLngs(latLngs);
    } else {
      this.tempGeometryLayer = L.polygon(latLngs, { color: 'grey' }).addTo(this.map);
    }
  }

  private drawTempRoute() {
    if (!this.map) return;
    const latLngs = this.geometryCoordinates.map((coord) =>
      L.latLng(coord.latitude, coord.longitude),
    );
    if (this.tempGeometryLayer) {
      (this.tempGeometryLayer as L.Polyline).setLatLngs(latLngs);
    } else {
      this.tempGeometryLayer = L.polyline(latLngs, { color: 'grey' }).addTo(this.map);
    }
  }

  closeCreateCourseModal() {
    this.isCreateCourseModalOpen = false;
  }

  async onCourseCreated() {
    this.isCreateCourseModalOpen = false;
    await this.loadDemonstration();
    if (this.demonstration) {
      this.addCoursesToMap(this.demonstration.courses);
    }
  }

  closeCourseListModal() {
    this.isCourseListModalOpen = false;
  }

  async onCourseDeleted(courseId: number) {
    if (this.demonstration) {
      this.demonstration.courses = this.demonstration.courses.filter((c) => c.id !== courseId);
      this.addCoursesToMap(this.demonstration.courses);
    }

    await this.loadDemonstration();
    if (this.demonstration) {
      this.addCoursesToMap(this.demonstration.courses);
    }
  }

  startPlacingWarningPoint() {
    const wasPlacing = this.isPlacingWarningPoint;
    this.closeAllModals();
    this.isPlacingWarningPoint = !wasPlacing;
    if (this.isPlacingWarningPoint) {
      toast.info("Cliquez sur la carte pour placer un point d'attention");
    }
  }

  cancelWarningPointModal() {
    this.showAddWarningPointModal = false;
    this.pendingWarningPointCoords = null;
  }

  saveWarningPoint(description: string) {
    if (!this.pendingWarningPointCoords || !this.demonstration) {
      toast.error('Coordonnées manquantes');
      return;
    }

    this.warningPointsService
      .createWarningPoint({
        eventId: this.demonstration.id,
        coordinates: this.pendingWarningPointCoords,
        description: description,
      })
      .subscribe((res) => {
        if (res.success) {
          toast.success("Point d'attention ajouté avec succès");
          this.showAddWarningPointModal = false;
          this.pendingWarningPointCoords = null;
          this.loadWarningPoints();
        } else {
          toast.error("Erreur lors de l'ajout du point d'attention");
        }
      });
  }

  loadWarningPoints() {
    if (!this.demonstration) return;
    this.warningPointsService.getWarningPoints().subscribe((res) => {
      if (res.success && res.data) {
        this.warningPoints = res.data.filter((point) => point.eventId === this.demonstration?.id);
        this.addWarningPointsToMap(this.warningPoints);
      }
    });
  }

  private addWarningPointsToMap(points: IWarningPoints[]) {
    try {
      this.mapService.addWarningPointMarkers(points, (id) => this.deleteWarningPoint(id));
    } catch (err) {
      console.warn('Could not add warning points to map', err);
    }
  }

  deleteWarningPoint(warningPointId: number) {
    this.mapService.removeWarningPointMarker(warningPointId);
    this.warningPointsService.deleteWarningPoint(warningPointId).subscribe((res) => {
      if (res.success) {
        toast.success("Point d'attention supprimé");
      } else {
        toast.error("Erreur lors de la suppression du point d'attention");
        this.loadWarningPoints();
      }
    });
  }

  // Team event handlers
  openTeamsModal() {
    this.closeAllModals();
    this.showTeamsModal = true;
  }

  closeTeamsModal() {
    this.showTeamsModal = false;
  }

  async onTeamCreated() {
    await this.loadDemonstration();
  }

  async onTeamDeleted() {
    await this.loadDemonstration();
  }

  openEditTeamModal(team: ITeam) {
    this.editingTeam = team;
    this.showEditTeamModal = true;
  }

  async closeEditTeamModal() {
    this.showEditTeamModal = false;
    this.editingTeam = null;
    await this.loadDemonstration();
  }

  openDetailsModal() {
    this.closeAllModals();
    this.showDetailsModal = true;
  }

  openEquipmentDetailsModal(data: { placement: IEquipmentPlacement; equipmentName: string }) {
    this.selectedEquipmentPlacement = data.placement;
    this.selectedEquipmentName = data.equipmentName;
    this.showEquipmentDetailsModal = true;
  }

  closeEquipmentDetailsModal() {
    this.showEquipmentDetailsModal = false;
    this.selectedEquipmentPlacement = null;
    this.selectedEquipmentName = '';
  }
}
