import { Component, EventEmitter } from '@angular/core';
import {LucideAngularModule, Search, RefreshCw, CirclePlus} from 'lucide-angular';
import {Output, Input} from '@angular/core';
import {IEquipment} from '@interfaces/response-types';


@Component({
  selector: 'app-demonstration-drawer',
  imports: [
    LucideAngularModule,
  ],
  templateUrl: './demonstration-drawer.html',
  styleUrl: './demonstration-drawer.scss',
})
export class DemonstrationDrawer {

  readonly SearchIcon = Search;
  readonly RefreshIcon = RefreshCw;

  showEquipmentModal: boolean = false;

  @Input() ListOfEquipments: IEquipment[] = [];
  @Output() showModal = new EventEmitter<boolean>();

  readonly CirclePlus = CirclePlus;

  placeNewEquipment() {
    this.showEquipmentModal = true;
    this.showModal.emit(this.showEquipmentModal);
    return
  }
}
