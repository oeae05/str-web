import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule, Map, Users, XIcon, QrCodeIcon, DoorOpen } from 'lucide-angular';

@Component({
  selector: 'app-home-nav-bar',
  imports: [RouterLink, RouterLinkActive, LucideAngularModule],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
  standalone: true,
})
export class HomeNavBar {
  readonly Map = Map;
  readonly UsersIcon = Users;
  protected readonly localStorage = localStorage;

  readonly XIcon = XIcon;
  readonly QrCodeIcon = QrCodeIcon;
  readonly DoorIcon = DoorOpen;

  doDisconnect() {
    localStorage.removeItem('access_token');
    window.location.reload();
  }
}
