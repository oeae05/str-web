import { inject, Injectable } from '@angular/core'
import { ApiRequestOptions, ApiService } from '@services/API/api'
import { IAuthResponse } from '@interfaces/response-types'

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  apiService = inject(ApiService)

  login(username: string, password: string) {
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
