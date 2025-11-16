import {Component, inject} from '@angular/core';
import {Check, LucideAngularModule} from "lucide-angular";
import {PoiService} from '@services/API/POI/poi-service';
import {IPointOfInterest} from '@interfaces/response-types';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-place-equipment-modal',
  imports: [
    LucideAngularModule,
    FormsModule
  ],
  templateUrl: './place-equipment-modal.html',
  styleUrl: './place-equipment-modal.scss',
})
export class PlaceEquipmentModal {

  POIService = inject(PoiService)
  readonly CheckIcon = Check;
  PointsOfInterest: IPointOfInterest[] = [];
  isModalOpen = false;
  protected selectedPOIId = '';
  EquipmentList = [
    { id: 1, name: 'Glissières béton armé (GBA)', description: '60 cm de large – Longueur de 2 mètres ou 1 mètre' },
    { id: 2, name: 'Blocs de béton', description: 'Bloc de taille 0,6m x 0,6m x 1m ou 0,6m x 0,6m x 2,5m' },
    { id: 3, name: 'Barrière Vauban', description: 'Barrières de 2 mètres' },
    { id: 4, name: 'Barrières Héras', description: 'Barrières de 3,5 mètres, existent avec un voile d’occultation' },
    { id: 5, name: 'Obstacles', description: 'Largeur de module : 0,95m  et 1,05m (extrémités)' },
    { id: 6, name: 'Engins de blocage', description: 'Engins routiers et matériels, ensembles mobiles pour permettre le passage des secours, utilisés pour bloquer les rues. Les longueurs peuvent être de 8m / 9,35m / 9,5m / 11m / 16m' },
  ];

  openModal() {
    this.isModalOpen = true;
    if (this.PointsOfInterest.length === 0) {
      this.fetchPOIs();
    }
  }

  fetchPOIs() {
    return this.POIService.getPOIList().subscribe((response) => {
      try {
        if (response.data) {
          this.PointsOfInterest = response.data;
        }
      } catch (error) {
        console.error('Error fetching POIs:', error);
      }
    });
  }

  saveSelection() {
    return
  }

  onEquipmentCheckboxChange($event: Event) {
    const inputElement = $event.target as HTMLInputElement;
    const equipmentId = inputElement.value;
    if (inputElement.checked) {
      console.log(`Equipment with ID ${equipmentId} selected.`);
    } else {
      console.log(`Equipment with ID ${equipmentId} deselected.`);
    }
  }
}
