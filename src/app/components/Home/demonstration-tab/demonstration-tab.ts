import { Component } from '@angular/core';
import {LocalMap} from '@components/local-map/local-map';
import {DemonstrationDrawer} from '@components/Home/demonstration-drawer/demonstration-drawer';
import {ExportButtons} from '@components/Home/export-buttons/export-buttons';
import {PlaceEquipmentModal} from '@components/Modals/place-equipment-modal/place-equipment-modal';

@Component({
  selector: 'app-demonstration-tab',
  imports: [
    LocalMap,
    DemonstrationDrawer,
    ExportButtons,
    PlaceEquipmentModal
  ],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
})
export class DemonstrationTab {

  displayModalFlag: boolean = false;

  displayModal($event: any) {
    this.displayModalFlag = $event;
  }

}
