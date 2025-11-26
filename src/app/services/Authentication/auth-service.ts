import { inject, Injectable } from '@angular/core'
import { ApiRequestOptions, ApiService } from '@services/API/api'
import {IAuthResponse} from '@interfaces/response-types'

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  apiService = inject(ApiService)

  async isAdminExist(): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      this.apiService.get<boolean>('users/admin/exist').subscribe({
        next: (exist) => {
          if (exist.success && exist.data !== null) {
            console.log("Admin existing:", exist.data);
            localStorage.setItem('adminExist', exist.data ? 'true' : 'false');
            resolve(exist.data);
          } else {
            console.log("Error checking existence of an admin.");
            localStorage.setItem('adminExist', 'false');
            resolve(false);
          }
        },
        error: (err) => {
          console.error(err);
          localStorage.setItem('adminExist', 'false');
          resolve(false);
        }
      });
    });
  }

  signup(username: string, password: string) {
    const config = {
      username: username,
      password: password,
    }

    const options: ApiRequestOptions = {
      body: config,
      params: {},
      headers: {
        'Content-Type': 'application/json',
      },
    }

    return this.apiService.post<IAuthResponse>('auth/signup', options)
  }

  signin(username: string, password: string) {
    const config = {
      username: username,
      password: password,
    }

    const options: ApiRequestOptions = {
      body: config,
      params: {},
      headers: {
        'Content-Type': 'application/json',
      },
    }

    return this.apiService.post<IAuthResponse>('auth/signin', options)
  }
}
