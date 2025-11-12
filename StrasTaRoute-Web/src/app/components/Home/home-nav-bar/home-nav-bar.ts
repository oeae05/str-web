import { Component } from '@angular/core';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-home-nav-bar',
  imports: [
    RouterLink,
  ],
  templateUrl: './home-nav-bar.html',
  styleUrl: './home-nav-bar.scss',
})
export class HomeNavBar {

}
