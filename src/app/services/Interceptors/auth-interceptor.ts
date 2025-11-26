// File: src/app/guards/auth.guard.ts
import { Injectable, inject } from '@angular/core'
import {
  CanActivate,
  CanActivateChild,
  Router,
  UrlTree,
} from '@angular/router'
import {IMe} from '@interfaces/response-types';
import {ApiService} from '@services/API/api';
import {firstValueFrom} from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {
  private apiService = inject(ApiService)
  private router = inject(Router)

  private async check(): Promise<boolean | UrlTree> {

      const result = await firstValueFrom(this.apiService.get<IMe>('users/me'))

      console.log('User info fetched successfully:', result)

    if (result.error) {
      console.log('AuthGuard: erreur lors de la récupération des informations utilisateur:', result)
      localStorage.removeItem('access_token')
      return this.router.parseUrl('/auth')
    }

    if (result.success && result.data) {
      const apiSuccess = result.data?.success
      console.log('AuthGuard: utilisateur authentifié via API, success:', apiSuccess)
    }

    return true
  }

  async canActivate(): Promise<boolean | UrlTree> {
    return await this.check()
  }

  async canActivateChild(): Promise<boolean | UrlTree> {
    return await this.check()
  }
}
