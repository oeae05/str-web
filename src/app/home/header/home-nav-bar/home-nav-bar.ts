import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  Map,
  Users,
  XIcon,
  QrCodeIcon,
  DoorOpen,
  UserCircle,
} from 'lucide-angular';

@Component({
  selector: 'app-home-nav-bar',
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
  standalone: true,
})
export class HomeNavBar {
  protected router = inject(Router);
  readonly Map = Map;
  readonly UsersIcon = Users;
  readonly UserCircleIcon = UserCircle;
  protected readonly localStorage = localStorage;

  readonly XIcon = XIcon;
  readonly QrCodeIcon = QrCodeIcon;
  readonly DoorIcon = DoorOpen;

  doDisconnect() {
    localStorage.removeItem('access_token');
    window.location.reload();
  }
}
