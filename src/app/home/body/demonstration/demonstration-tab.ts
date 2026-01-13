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
import { DemonstrationService } from '@services/Demonstration/demonstration';
import { CourseService } from '@services/Course/course.service';
import { WarningPointsService } from '@services/WarningPoints/warning-points.service';
import { GeometryAction, GeometryType } from '@interfaces/actionType';
import { AddWarningPointModal } from '@app/modals/add-warning-point-modal/add-warning-point-modal';
import { EditTeamModal } from '@app/modals/edit-team-modal/edit-team-modal';
import { TeamsModal } from '@app/modals/teams-modal/teams-modal';
import { EventDetailsModal } from '@app/modals/event-details-modal/event-details-modal';
import { SyncModal } from '@app/modals/sync-modal/sync-modal';
import { CreateZoneModal } from '@app/modals/create-zone-modal/create-zone-modal';
import { EditZoneModal } from '@app/modals/edit-zone-modal/edit-zone-modal';
import { EditCourseModal } from '@app/modals/edit-course-modal/edit-course-modal';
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
    EditZoneModal,
    EditCourseModal,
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

  // Team state
  showTeamsModal = false;
  showEditTeamModal = false;
  editingTeam: ITeam | null = null;

  // Zone editing state
  isEditingZone = false;
  editingZoneIndex: number | null = null;
  currentZoneAction: 'edit' | 'delete' | null = null;
  showEditZonePropertiesModal = false;
  editingZoneForProperties: IZone | null = null;

  // Zone creation state
  showCreateZoneModal = false;
  pendingZoneCoordinates: ICoordinates[] = [];

  // Course editing properties state
  showEditCoursePropertiesModal = false;

  // Geometry management state
  currentGeometryType: GeometryType | null = null;
  currentGeometryAction: GeometryAction | null = null;
  isRecordingGeometry = false;
  geometryCoordinates: ICoordinates[] = [];
  demonstrationService = inject(DemonstrationService);

  private map: L.Map | null = null;
  private tempGeometryLayer: L.Polygon | L.Polyline | null = null;
  courseService = inject(CourseService);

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

  /**
   * Convertit un tableau de zones (IZone[]) en tableau de coordonnées (ICoordinates[][])
   * pour la compatibilité avec le MapService
   */
  private convertZonesToCoordinates(zones: IZone[]): ICoordinates[][] {
    return zones.map((zone) => zone.coordinates);
  }

  /**
   * Nettoie les zones pour le PATCH en retirant id, eventId, createdAt, updatedAt
   * qui sont gérés par le backend
   */
  private cleanZonesForPatch(zones: IZone[]): IZone[] {
    return zones.map((zone) => ({
      name: zone.name,
      description: zone.description,
      coordinates: zone.coordinates,
    })) as IZone[];
  }

  private addZonesToMap(zones: IZone[], makeClickable = false) {
    try {
      const geometries = this.convertZonesToCoordinates(zones);
      if (makeClickable) {
        this.mapService.addZone(geometries, (zoneIndex, zone) => {
          this.onZoneClicked(zoneIndex, zone);
        });
      } else {
        this.mapService.addZone(geometries);
      }
    } catch (err) {
      console.warn('Could not add zone to map', err);
    }
  }

  private addCoursesToMap(courses: ICourse[]) {
    try {
      this.mapService.drawCourses(courses);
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
    // Close all other modals
    this.displayAddEquipmentModal = false;
    this.isTimelineModalOpen = false;
    this.isCreateCourseModalOpen = false;
    this.isCourseListModalOpen = false;
    // Toggle filter modal
    this.displayFilterModalFlag = !this.displayFilterModalFlag;
  }

  async addEquipment() {
    await this.loadDemonstration();
    if (this.demonstration) {
      this.addPOIsToMap(this.POIs);
      this.addZonesToMap(this.demonstration.zones);
      this.addCoursesToMap(this.demonstration.courses);
      this.addEquipmentsToMap(this.demonstration.equipmentPlacements);
    }
    // Close all other modals
    this.displayFilterModalFlag = false;
    this.isTimelineModalOpen = false;
    this.isCreateCourseModalOpen = false;
    this.isCourseListModalOpen = false;
    // Toggle equipment modal
    this.displayAddEquipmentModal = !this.displayAddEquipmentModal;
  }

  openModal() {
    // Close all other modals
    this.displayFilterModalFlag = false;
    this.displayAddEquipmentModal = false;
    this.isTimelineModalOpen = false;
    this.isCreateCourseModalOpen = false;
    this.isCourseListModalOpen = false;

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
    // Close all other modals
    this.displayFilterModalFlag = false;
    this.displayAddEquipmentModal = false;
    this.isCreateCourseModalOpen = false;
    this.isCourseListModalOpen = false;

    this.isTimelineModalOpen = !this.isTimelineModalOpen;
  }

  closeTimelineModal() {
    this.isTimelineModalOpen = false;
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

    // Close all modals
    this.displayFilterModalFlag = false;
    this.displayAddEquipmentModal = false;
    this.isTimelineModalOpen = false;
    this.isCreateCourseModalOpen = false;
    this.isCourseListModalOpen = false;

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

    // Show properties edit modal
    this.showEditCoursePropertiesModal = true;

    // Enter edit mode
    this.mapService.enterEditMode(course);

    toast.info(
      `Mode édition: ${course.name}. Cliquez sur un point pour le modifier/supprimer, ou sur la carte pour ajouter un point.`,
    );
  }

  async saveEditedCourse(updatedRoute?: ICoordinates[]) {
    if (!this.editingCourse) return;

    const route = updatedRoute || this.mapService.getCurrentEditedRoute();
    if (!route) {
      toast.error('Impossible de récupérer la route éditée');
      return;
    }

    this.courseService.patchCourse(this.editingCourse.id, { route }).subscribe((res) => {
      if (res.success) {
        toast.success(`Course "${this.editingCourse?.name}" mise à jour avec succès`);
        this.cancelCourseEdit();
        this.loadDemonstration().then(() => {
          if (this.demonstration) {
            this.addCoursesToMap(this.demonstration.courses);
          }
        });
      } else {
        toast.error('Erreur lors de la mise à jour: ' + (res.error?.message || 'Erreur inconnue'));
      }
    });
  }

  cancelCourseEdit() {
    this.mapService.exitEditMode();
    this.isEditingCourse = false;
    this.editingCourse = null;
    this.showEditCoursePropertiesModal = false;
  }

  async saveCourseProperties(properties: {
    name: string;
    color: string;
    startDate: string;
    endDate: string;
  }) {
    if (!this.editingCourse) return;

    this.courseService
      .patchCourse(this.editingCourse.id, {
        name: properties.name,
        color: properties.color,
        startDate: properties.startDate,
        endDate: properties.endDate,
      })
      .subscribe(async (res) => {
        if (res.success) {
          toast.success(`Propriétés de "${this.editingCourse?.name}" mises à jour`);

          // Close modal
          this.showEditCoursePropertiesModal = false;

          // Reload demonstration
          await this.loadDemonstration();
          if (this.demonstration) {
            this.addCoursesToMap(this.demonstration.courses);
          }
        } else {
          toast.error('Erreur lors de la mise à jour: ' + (res.error?.message || 'Erreur inconnue'));
        }
      });
  }

  cancelCoursePropertiesEdit() {
    this.showEditCoursePropertiesModal = false;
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
    this.isEditingZone = true;
    this.currentZoneAction = null;

    // Set the zone for properties editing
    if (this.demonstration) {
      this.editingZoneForProperties = this.demonstration.zones[zoneIndex];
      this.showEditZonePropertiesModal = true;
    }

    this.mapService.enterZoneEditMode(
      zoneIndex,
      zone,
      (updatedZone) => this.saveEditedZone(updatedZone),
      () => this.cancelZoneEdit(),
    );

    toast.info(
      'Mode édition de zone activé. Cliquez sur un point pour le déplacer/supprimer, ou sur la carte pour ajouter un point.',
    );
  }

  async saveEditedZone(updatedZone?: ICoordinates[]) {
    if (!this.demonstration || this.editingZoneIndex === null) return;

    const coordinates = updatedZone || this.mapService.getCurrentEditedZone();
    if (!coordinates) {
      toast.error('Impossible de récupérer la zone éditée');
      return;
    }

    // Update the zones array
    const zones = [...this.demonstration.zones];
    zones[this.editingZoneIndex] = {
      ...zones[this.editingZoneIndex],
      coordinates: coordinates,
    };

    // Clean zones for PATCH (remove id, eventId, createdAt, updatedAt)
    const cleanedZones = this.cleanZonesForPatch(zones);

    // Save to API - PATCH the complete demonstration
    await this.demonstrationService.patchDemonstration(this.demonstration.id, {
      zones: cleanedZones,
    });

    toast.success('Zone mise à jour avec succès');
    this.cancelZoneEdit();

    // Reload demonstration
    await this.loadDemonstration();
    if (this.demonstration) {
      this.addZonesToMap(this.demonstration.zones);
    }
  }

  cancelZoneEdit() {
    this.mapService.exitZoneEditMode();
    this.isEditingZone = false;
    this.editingZoneIndex = null;
    this.currentZoneAction = null;
    this.showEditZonePropertiesModal = false;
    this.editingZoneForProperties = null;

    // Redraw zones normally
    if (this.demonstration) {
      this.addZonesToMap(this.demonstration.zones);
    }
  }

  async saveZoneProperties(properties: { name: string; description: string }) {
    if (!this.demonstration || this.editingZoneIndex === null) return;

    // Update the zone's properties
    const zones = [...this.demonstration.zones];
    zones[this.editingZoneIndex] = {
      ...zones[this.editingZoneIndex],
      name: properties.name,
      description: properties.description,
    };

    // Clean zones for PATCH
    const cleanedZones = this.cleanZonesForPatch(zones);

    // Save to API
    await this.demonstrationService.patchDemonstration(this.demonstration.id, {
      zones: cleanedZones,
    });

    toast.success('Propriétés de la zone mises à jour');

    // Close modal
    this.showEditZonePropertiesModal = false;
    this.editingZoneForProperties = null;

    // Reload demonstration
    await this.loadDemonstration();
    if (this.demonstration) {
      this.addZonesToMap(this.demonstration.zones);
    }
  }

  cancelZonePropertiesEdit() {
    this.showEditZonePropertiesModal = false;
    this.editingZoneForProperties = null;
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
    this.isPlacingWarningPoint = !this.isPlacingWarningPoint;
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
    // Close other modals
    this.displayFilterModalFlag = false;
    this.displayAddEquipmentModal = false;
    this.isTimelineModalOpen = false;
    this.isCreateCourseModalOpen = false;
    this.isCourseListModalOpen = false;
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
    this.displayFilterModalFlag = false;
    this.displayAddEquipmentModal = false;
    this.isTimelineModalOpen = false;
    this.isCreateCourseModalOpen = false;
    this.isCourseListModalOpen = false;
    this.showDetailsModal = true;
  }
}
