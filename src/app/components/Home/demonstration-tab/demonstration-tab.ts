import { Component } from '@angular/core';
import {LocalMap} from '@components/local-map/local-map';
import {DemonstrationDrawer} from '@components/Home/demonstration-drawer/demonstration-drawer';
import {ExportButtons} from '@components/Home/export-buttons/export-buttons';
import {IPointOfInterest} from '@interfaces/response-types';
import {ApiService} from '@services/API/api';
import {inject} from '@angular/core/primitives/di';

@Component({
  selector: 'app-demonstration-tab',
  imports: [
    LocalMap,
    DemonstrationDrawer,
    ExportButtons
  ],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
})
export class DemonstrationTab {

  POIs: IPointOfInterest[] = [];
  apiService = inject(ApiService);

  getPOIs() {
    return this.apiService.get<IPointOfInterest>('points-of-interest');

  }

}
