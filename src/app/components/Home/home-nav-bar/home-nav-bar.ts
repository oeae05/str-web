import { Component } from '@angular/core'
import {SyncModal} from '../../sync-modal/sync-modal';
import {RouterLink, RouterLinkActive} from '@angular/router';

@Component({
  selector: 'app-home-nav-bar',
  imports: [SyncModal, RouterLink, RouterLinkActive],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
})
export class HomeNavBar {
  isModalOpen = false;

  openModal() {
    this.isModalOpen = true;
  }

  exportContent() {
    return
  }
}
