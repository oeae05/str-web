import { Routes } from '@angular/router';
import { Home } from '@app/home/home';
import { DemonstrationTab } from '@app/home/body/demonstration/demonstration-tab';
import { PlaceEquipmentModal } from '@app/modals/place-equipment-modal/place-equipment-modal';
import { Authentication } from '@app/authentication/authentication';
import { AuthGuard } from '@services/Interceptors/auth-interceptor';
import { TeamsTab } from '@app/home/body/teams/teams-tab';
import { AllDemonstration } from '@app/home/body/demonstration/all-demonstration/all-demonstration';
import { EmployeeManagement } from '@app/home/body/teams/employee-management/employee-management';
import { TeamManagement } from '@app/home/body/teams/team-management/team-management';
import { TeamDetails } from '@app/home/body/teams/team-management/team-details/team-details';
import { Profile } from '@app/home/profile/profile';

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
      { path: 'profile', component: Profile, title: 'Profil - StrasTaRoute' },
      { path: 'demonstration', component: AllDemonstration, title: 'Évènement - StrasTaRoute' },
      {
        path: 'demonstration/:id',
        component: DemonstrationTab,
        title: 'Détail d un évenement - StrasTaRoute',
        children: [
          {
            path: 'equipment',
            component: PlaceEquipmentModal,
            title: 'Évènement - StrasTaRoute',
          },
        ],
      },
      {
        path: 'management',
        component: TeamsTab,
        title: 'Équipes - StrasTaRoute',
        children: [
          { path: '', redirectTo: 'employees', pathMatch: 'full' },
          {
            path: 'employees',
            component: EmployeeManagement,
            title: 'Gestion des employés - StrasTaRoute',
          },
          {
            path: 'teams',
            component: TeamManagement,
            title: 'Gestion des équipes - StrasTaRoute',
          },
          {
            path: 'teams/:id',
            component: TeamDetails,
            title: "Détails de l'équipe - StrasTaRoute",
          },
        ],
      },
    ],
  },
  { path: '**', redirectTo: 'home' },
];
