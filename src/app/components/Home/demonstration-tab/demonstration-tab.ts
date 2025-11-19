import { Component, inject } from '@angular/core';
import {LocalMap} from '@components/local-map/local-map';
import {DemonstrationDrawer} from '@components/Home/demonstration-drawer/demonstration-drawer';
import {ExportButtons} from '@components/Home/export-buttons/export-buttons';
import {IPointOfInterest} from '@interfaces/response-types';
import {ApiService} from '@services/API/api';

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
    return this.apiService.get<IPointOfInterest>('interest-points');

  }

}
