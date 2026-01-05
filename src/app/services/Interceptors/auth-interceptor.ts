// File: src/app/guards/auth.guard.ts
import { Injectable, inject } from '@angular/core';
import { CanActivate, CanActivateChild, Router, UrlTree } from '@angular/router';
import { IMe } from '@interfaces/response-types';
import { ApiService } from '@services/API/api';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanActivateChild {
  private apiService = inject(ApiService);
  private router = inject(Router);

  private async check(): Promise<boolean | UrlTree> {
    const result = await firstValueFrom(this.apiService.get<IMe>('users/me'));
    if (result.error) {
      localStorage.removeItem('access_token');
      return this.router.parseUrl('/auth');
    }
    return true;
  }

  async canActivate(): Promise<boolean | UrlTree> {
    return await this.check();
  }

  async canActivateChild(): Promise<boolean | UrlTree> {
    return await this.check();
  }
}
