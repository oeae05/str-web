import { Component, inject } from '@angular/core';
import { HomeNavBar } from '@app/home/header/home-nav-bar/home-nav-bar';
import { Router } from '@angular/router';
import { DemonstrationService } from '@services/Demonstration/demonstration';

@Component({
  selector: 'app-header',
  imports: [HomeNavBar],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  standalone: true,
})
export class Header {
  protected readonly localStorage = localStorage;
  router = inject(Router);
  demonstrationService = inject(DemonstrationService);

  get currentEventTitle(): string | null {
    return this.demonstrationService.currentDemonstration()?.title ?? null;
  }
}
