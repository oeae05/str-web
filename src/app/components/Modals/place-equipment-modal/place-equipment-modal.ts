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
}
