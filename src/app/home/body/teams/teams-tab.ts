import { Component } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';
import { LucideAngularModule, Users, User } from 'lucide-angular';

@Component({
  selector: 'app-teams-tab',
  imports: [LucideAngularModule, RouterModule, RouterOutlet],
  templateUrl: './teams-tab.html',
  styleUrl: './teams-tab.scss',
})
export class TeamsTab {
  readonly TeamIcon = Users;
  readonly UserIcon = User;
}
