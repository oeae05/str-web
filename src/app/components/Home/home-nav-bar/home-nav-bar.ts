import { Component } from '@angular/core'
import {SyncModal} from '../../Modals/sync-modal/sync-modal';
import {RouterLink, RouterLinkActive} from '@angular/router';
import {QrCodeIcon, Map, LucideAngularModule} from 'lucide-angular';

@Component({
  selector: 'app-home-nav-bar',
  imports: [SyncModal, RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
})
export class HomeNavBar {

  readonly Map = Map;
  readonly QrCodeIcon = QrCodeIcon;

  isModalOpen = false;

  openModal() {
    this.isModalOpen = true;
  }

  exportContent() {
    return
  }
}
