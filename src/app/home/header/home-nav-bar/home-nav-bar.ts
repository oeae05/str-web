import { Component } from '@angular/core'
import { SyncModal } from '@app/modals/sync-modal/sync-modal'
import { RouterLink, RouterLinkActive } from '@angular/router'
import { LucideAngularModule, Map, Users } from 'lucide-angular'

@Component({
  selector: 'app-home-nav-bar',
  imports: [SyncModal, RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
  standalone: true,
})
export class HomeNavBar {
  readonly Map = Map
  readonly UsersIcon = Users
  protected readonly localStorage = localStorage
}
