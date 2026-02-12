import { Component, EventEmitter, Input, Output, OnInit, inject, OnDestroy } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';
import { CdkDrag } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { ICoordinates, IDemonstration, IZone } from '@interfaces/response-types';
import { MapService } from '@services/map/map.service';
import { DemonstrationService } from '@services/Demonstration/demonstration';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-edit-zone-coordinates-modal',
  imports: [LucideAngularModule, CdkDrag, FormsModule],
  templateUrl: './edit-zone-coordinates-modal.html',
  styleUrl: './edit-zone-coordinates-modal.scss',
  standalone: true,
})
export class EditZoneCoordinatesModal implements OnInit, OnDestroy {
  readonly XIcon = X;

  @Input() zoneIndex!: number;
  @Input() zone!: ICoordinates[];
  @Input() demonstration!: IDemonstration;

  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  name = '';
  description = '';

  private mapService = inject(MapService);
  private demonstrationService = inject(DemonstrationService);

  ngOnInit() {
    // Initialize name and description from the zone
    if (this.demonstration && this.demonstration.zones[this.zoneIndex]) {
      const zoneData = this.demonstration.zones[this.zoneIndex];
      this.name = zoneData.name || '';
      this.description = zoneData.description || '';
    }

    // Enter zone edit mode when modal opens
    this.mapService.enterZoneEditMode(
      this.zoneIndex,
      this.zone,
      (updatedZone) => this.saveWithCoordinates(updatedZone),
      () => this.cancel(),
    );
  }

  ngOnDestroy() {
    // Clean up map edit mode if modal is closed without saving
    this.mapService.exitZoneEditMode();
  }

  async save() {
    // Validate name and description
    if (!this.name.trim()) {
      toast.error('Veuillez entrer un nom pour la zone');
      return;
    }

    if (!this.description.trim()) {
      toast.error('Veuillez entrer une description pour la zone');
      return;
    }

    const coordinates = this.mapService.getCurrentEditedZone();
    if (!coordinates) {
      toast.error('Impossible de récupérer la zone éditée');
      return;
    }
    await this.saveWithCoordinates(coordinates);
  }

  private async saveWithCoordinates(coordinates: ICoordinates[]) {
    if (!this.demonstration) {
      toast.error('Erreur: démonstration non chargée');
      return;
    }

    // Update the zones array with coordinates, name, and description
    const zones = [...this.demonstration.zones];
    zones[this.zoneIndex] = {
      ...zones[this.zoneIndex],
      name: this.name.trim(),
      description: this.description.trim(),
      coordinates: coordinates,
    };

    // Clean zones for PATCH (remove id, eventId, createdAt, updatedAt)
    const cleanedZones = this.cleanZonesForPatch(zones);

    try {
      // Save to API
      await this.demonstrationService.patchDemonstration(this.demonstration.id, {
        zones: cleanedZones,
      });

      toast.success('Zone mise à jour avec succès');
      this.mapService.exitZoneEditMode();
      this.saved.emit();
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde de la zone');
      console.error('Error saving zone:', error);
    }
  }

  cancel() {
    this.mapService.exitZoneEditMode();
    this.cancelled.emit();
  }

  /**
   * Clean zones for PATCH by removing backend-managed fields
   */
  private cleanZonesForPatch(zones: IZone[]): IZone[] {
    return zones.map((zone) => ({
      name: zone.name,
      description: zone.description,
      coordinates: zone.coordinates,
    })) as IZone[];
  }
}
