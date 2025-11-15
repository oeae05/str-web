import { Component } from '@angular/core';
import {LocalMap} from '../../local-map/local-map';
import {DemonstrationDrawer} from '../demonstration-drawer/demonstration-drawer';
import {ExportButtons} from '../export-buttons/export-buttons';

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
export class DemonstrationTab {}
