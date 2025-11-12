import { Component } from '@angular/core';
import {HomeNavBar} from '../../components/Home/home-nav-bar/home-nav-bar';
import {RouterOutlet} from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [
    HomeNavBar,
    RouterOutlet
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {

}
