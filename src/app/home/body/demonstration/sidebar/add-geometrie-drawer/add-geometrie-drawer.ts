import { Component, OnInit, EventEmitter, Output, inject } from '@angular/core';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LucideAngularModule } from 'lucide-angular';
import { ActivatedRoute } from '@angular/router';
import { IDemonstration, ICoordinates } from '@interfaces/response-types';
import { toast } from 'ngx-sonner';
import { ApiService } from '@services/API/api';
import { MapService } from '@services/map/map.service';
import * as L from 'leaflet';
import { DemonstrationService } from '@services/Demonstration/demonstration';

@Component({
  selector: 'app-add-geometrie-drawer',
  templateUrl: './add-geometrie-drawer.html',
  styleUrls: ['./add-geometrie-drawer.scss'],
  standalone: true,
  imports: [DragDropModule, LucideAngularModule],
})
export class AddGeometrieDrawer implements OnInit {
  @Output() closeAddGeometrie = new EventEmitter<void>();
  routeId: number | null = null;
  route = inject(ActivatedRoute);
  apiService = inject(ApiService);
  mapService = inject(MapService);
  demonstrationService = inject(DemonstrationService);
  demonstration: IDemonstration | undefined;
  isRecordingZone = false;
  isRecordingItineraire = false;
  zoneCoordinates: ICoordinates[] = [];
  itineraireCoordinates: ICoordinates[] = [];

  private map: L.Map | null = null;
  private tempZoneLayer: L.Polygon | null = null;
  private tempItineraireLayer: L.Polyline | null = null;

  async ngOnInit() {
    this.routeId = this.route.snapshot.params['id'];
    await this.loadDemonstration();
    this.mapService.getMap().subscribe((map) => {
      this.map = map;
      if (this.map) {
        this.map.on('click', this.onMapClick.bind(this));
      }
    });
  }

  closeDrawer() {
    this.annulerItineraire();
    this.annulerZone();
    this.closeAddGeometrie.emit();
  }

  async loadDemonstration() {
    return new Promise<void>((resolve) => {
      this.apiService.get<IDemonstration>(`event/${this.routeId}`).subscribe((res) => {
        if (res.success && res.data) {
          this.demonstration = res.data;
        } else {
          toast.error('Erreur lors du chargement de la démonstration');
        }
        resolve();
      });
    });
  }

  ajouterZone() {
    this.annulerItineraire();
    this.isRecordingZone = true;
    this.isRecordingItineraire = false;
    this.zoneCoordinates = [];
  }

  async enregistrerZone() {
    this.isRecordingZone = false;
    if (this.tempZoneLayer && this.map) {
      this.map.removeLayer(this.tempZoneLayer);
      this.tempZoneLayer = null;
    }
    const demonstrationTempo = this.demonstration;
    if (demonstrationTempo && this.zoneCoordinates.length > 0) {
      demonstrationTempo.geometries.push(this.zoneCoordinates);
      await this.demonstrationService.patchDemonstration(demonstrationTempo.id, {
        geometries: demonstrationTempo.geometries,
      });
      window.location.reload();
    }
    this.zoneCoordinates = [];
  }

  annulerZone() {
    this.isRecordingZone = false;
    this.zoneCoordinates = [];
    if (this.tempZoneLayer && this.map) {
      this.map.removeLayer(this.tempZoneLayer);
      this.tempZoneLayer = null;
    }
  }

  ajouterItineraire() {
    this.annulerZone();
    this.isRecordingItineraire = true;
    this.isRecordingZone = false;
    this.itineraireCoordinates = [];
  }

  async enregistrerItineraire() {
    this.isRecordingItineraire = false;
    if (this.tempItineraireLayer && this.map) {
      this.map.removeLayer(this.tempItineraireLayer);
      this.tempItineraireLayer = null;
    }
    const demonstrationTempo = this.demonstration;
    if (demonstrationTempo && this.itineraireCoordinates.length > 0) {
      demonstrationTempo.eventRoute.push(this.itineraireCoordinates);
      await this.demonstrationService.patchDemonstration(demonstrationTempo.id, {
        eventRoute: demonstrationTempo.eventRoute,
      });
      window.location.reload();
    }
    this.itineraireCoordinates = [];
  }

  annulerItineraire() {
    this.isRecordingItineraire = false;
    this.itineraireCoordinates = [];
    if (this.tempItineraireLayer && this.map) {
      this.map.removeLayer(this.tempItineraireLayer);
      this.tempItineraireLayer = null;
    }
  }

  private onMapClick(e: L.LeafletMouseEvent) {
    if (this.isRecordingZone) {
      this.zoneCoordinates.push({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });
      this.drawTempZone();
    } else if (this.isRecordingItineraire) {
      this.itineraireCoordinates.push({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });
      this.drawTempItineraire();
    }
  }

  private drawTempZone() {
    if (!this.map) return;
    const latLngs = this.zoneCoordinates.map((coord) => L.latLng(coord.latitude, coord.longitude));
    if (this.tempZoneLayer) {
      this.tempZoneLayer.setLatLngs(latLngs);
    } else {
      this.tempZoneLayer = L.polygon(latLngs, { color: 'grey' }).addTo(this.map);
    }
  }

  private drawTempItineraire() {
    if (!this.map) return;
    const latLngs = this.itineraireCoordinates.map((coord) =>
      L.latLng(coord.latitude, coord.longitude),
    );
    if (this.tempItineraireLayer) {
      this.tempItineraireLayer.setLatLngs(latLngs);
    } else {
      this.tempItineraireLayer = L.polyline(latLngs, { color: 'grey' }).addTo(this.map);
    }
  }
}
