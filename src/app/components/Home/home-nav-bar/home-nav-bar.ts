import { Component } from '@angular/core'
import { SyncModal } from '@components/Modals/sync-modal/sync-modal'
import { RouterLink, RouterLinkActive } from '@angular/router'
import { Map, LucideAngularModule } from 'lucide-angular'

@Component({
  selector: 'app-home-nav-bar',
  imports: [SyncModal, RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
})
export class HomeNavBar {
  readonly Map = Map
}
