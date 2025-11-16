import { Component } from '@angular/core';
import {Check, LucideAngularModule} from "lucide-angular";

@Component({
  selector: 'app-place-equipment-modal',
    imports: [
        LucideAngularModule
    ],
  templateUrl: './place-equipment-modal.html',
  styleUrl: './place-equipment-modal.scss',
})
export class PlaceEquipmentModal {

  readonly CheckIcon = Check;
  PointsOfInterest: never[]= [];

  saveSelection() {
    return
  }
}
