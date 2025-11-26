import { Routes } from '@angular/router'
import { Home } from '@pages/home/home'
import { DemonstrationTab } from '@components/Home/demonstration-tab/demonstration-tab'
import { PlaceEquipmentModal } from '@components/Modals/place-equipment-modal/place-equipment-modal'
import { Authentication } from '@pages/authentication/authentication'
import { AuthGuard } from '@services/Interceptors/auth-interceptor'
import {TeamsTab} from '@components/Home/teams-tab/teams-tab';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'login', component: Authentication, title: 'Login - StrasTaRoute' },
  {
    path: 'home',
    component: Home,
    title: 'StrasTaRoute',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      { path: '', redirectTo: 'demonstration', pathMatch: 'full' },
      {
        path: 'demonstration',
        component: DemonstrationTab,
        title: 'Manifestation - StrasTaRoute',
        children: [
          {
            path: 'equipment',
            component: PlaceEquipmentModal,
            title: 'Manifestation - StrasTaRoute',
          },
        ],
      },
      {
        path: 'teams',
        component: TeamsTab,
        title: 'Équipes - StrasTaRoute',
      }
    ],
  },
  { path: '**', redirectTo: 'home' },
]
