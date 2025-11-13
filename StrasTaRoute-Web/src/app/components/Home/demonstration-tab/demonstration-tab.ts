import { Component } from '@angular/core';
import {LocalMap} from '../../local-map/local-map';

@Component({
  selector: 'app-demonstration-tab',
  imports: [
    LocalMap
  ],
  templateUrl: './demonstration-tab.html',
  styleUrl: './demonstration-tab.scss',
})
export class DemonstrationTab {

}
