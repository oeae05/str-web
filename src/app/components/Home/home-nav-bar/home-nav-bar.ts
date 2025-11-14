import { Component } from '@angular/core'
import {SyncModal} from '../../sync-modal/sync-modal';

@Component({
  selector: 'app-home-nav-bar',
  imports: [SyncModal],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
})
export class HomeNavBar {
  isModalOpen = false;

  openModal() {
    this.isModalOpen = true;
  }

  exportContent() {

  }
}
