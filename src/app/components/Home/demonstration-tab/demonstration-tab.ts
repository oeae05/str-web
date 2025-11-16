import { Component } from '@angular/core';
import {LocalMapComponent} from '@components/local-map/local-map';
import {DemonstrationDrawer} from '@components/Home/demonstration-drawer/demonstration-drawer';
import {ExportButtons} from '@components/Home/export-buttons/export-buttons';

@Component({
  selector: 'app-demonstration-tab',
  imports: [
    LocalMapComponent,
    DemonstrationDrawer,
    ExportButtons
  ],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
})
export class DemonstrationTab {}
