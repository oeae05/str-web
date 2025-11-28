import { Routes } from '@angular/router'
import { Home } from '@app/home/home'
import { DemonstrationTab } from '@app/home/body/demonstration/demonstration-tab'
import { PlaceEquipmentModal } from '@app/modals/place-equipment-modal/place-equipment-modal'
import { Authentication } from '@app/authentication/authentication'
import { AuthGuard } from '@services/Interceptors/auth-interceptor'
import { TeamsTab } from '@app/home/body/teams/teams-tab'
import {AllDemonstration} from '@app/home/body/demonstration/all-demonstration/all-demonstration';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'auth', component: Authentication, title: 'Authentification - StrasTaRoute' },
  {
    path: 'home',
    component: Home,
    title: 'StrasTaRoute',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard],
    children: [
      { path: '', redirectTo: 'demonstration', pathMatch: 'full' },
      { path : 'demonstration',
        component: AllDemonstration,
        title: 'Manifestation - StrasTaRoute',
        children:[
      {
        path: 'demonstration/:id',
        component: DemonstrationTab,
        title: 'Détail d une manifestation - StrasTaRoute',
        children: [
          {
            path: 'equipment',
            component: PlaceEquipmentModal,
            title: 'Manifestation - StrasTaRoute',
          },
        ],
      }]},
      {
        path: 'teams',
        component: TeamsTab,
        title: 'Équipes - StrasTaRoute',
      },
    ],
  },
  { path: '**', redirectTo: 'home' },
]
