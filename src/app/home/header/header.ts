import { Component } from '@angular/core';
import { HomeNavBar } from '@app/home/header/home-nav-bar/home-nav-bar';
import { Router } from '@angular/router';
import { inject } from '@angular/core';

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
}
