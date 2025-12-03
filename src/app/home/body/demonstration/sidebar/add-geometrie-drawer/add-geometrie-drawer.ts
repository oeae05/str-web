import { Component, OnInit, EventEmitter, Output, inject } from '@angular/core';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LucideAngularModule } from 'lucide-angular';
import { ActivatedRoute } from '@angular/router';
import { IDemonstration, ICoordinates } from '@interfaces/response-types';
import { toast } from 'ngx-sonner';
import { ApiService } from '@services/API/api';
import { MapService } from '@services/map/map.service';
import * as L from 'leaflet';
import {DemonstrationService} from '@services/Demonstration/demonstration';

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

  async ngOnInit() {
    this.routeId = this.route.snapshot.params['id'];
    await this.loadDemonstration();
    this.mapService.getMap().subscribe(map => {
      this.map = map;
      if (this.map) {
        this.map.on('click', this.onMapClick.bind(this));
      }
    });
  }

  closeDrawer() {
    this.closeAddGeometrie.emit();
  }

  async loadDemonstration() {
    return new Promise<void>(resolve => {
      this.apiService.get<IDemonstration>(`event/${this.routeId}`).subscribe(res => {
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
    this.isRecordingZone = true;
    this.isRecordingItineraire = false;
    this.zoneCoordinates = [];
  }

  async enregistrerZone() {
    this.isRecordingZone = false;
    const demonstrationTempo = this.demonstration;
    if (demonstrationTempo) {
      demonstrationTempo.geometries.push(this.zoneCoordinates);
      const test = await this.demonstrationService.patchDemonstration(demonstrationTempo.id, { geometries: demonstrationTempo.geometries}) ;
      console.log("test" , test);
    }
  }

  ajouterItineraire() {
    this.isRecordingItineraire = true;
    this.isRecordingZone = false;
    this.itineraireCoordinates = [];
  }

  async enregistrerItineraire() {
    this.isRecordingItineraire = false;
    const demonstrationTempo = this.demonstration;
    if (demonstrationTempo) {
      demonstrationTempo.eventRoute.push(this.itineraireCoordinates);
      const test = await this.demonstrationService.patchDemonstration(demonstrationTempo.id, {eventRoute: demonstrationTempo.eventRoute});
      console.log("test", test);
    }
  }

  private onMapClick(e: L.LeafletMouseEvent) {
    if (this.isRecordingZone) {
      this.zoneCoordinates.push({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });
    } else if (this.isRecordingItineraire) {
      // For now, we add the coordinate regardless of whether it's on a road or not.
      // To check if the click is on a road, we would need a vector layer of roads and check for intersections.
      this.itineraireCoordinates.push({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });
    }
  }
}
