import { Routes } from '@angular/router';
import {Home} from './pages/home/home';
import {DemonstrationTab} from './components/Home/demonstration-tab/demonstration-tab';
import {UserTab} from './components/Home/user-tab/user-tab';
import {Authentication} from './pages/authentication/authentication';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    component: Home,
    title: 'StrasTaRoute',
    children: [
      { path: '', redirectTo: 'demonstration', pathMatch: 'full' },
      { path: 'demonstration', component: DemonstrationTab, title: 'Manifestation - StrasTaRoute' },
    ],
  },
  { path: '**', redirectTo: 'home' },
]
