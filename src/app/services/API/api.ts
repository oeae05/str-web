import { Injectable, inject } from '@angular/core'
import { HttpClient, HttpParams, HttpHeaders, HttpErrorResponse } from '@angular/common/http'
import { environment } from '@env/environment'
import { catchError, map, of } from 'rxjs'

export interface ApiRequestOptions {
  params?: Record<string, any>
  body?: any
  headers?: Record<string, string>
}

export interface ApiResponse<T> {
  success: boolean
  status: number
  data: T | null
  error?: any
}

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly BASE_URL = environment.apiUrl
  private http = inject(HttpClient)

  private buildOptions(options?: ApiRequestOptions) {
    return {
      params: new HttpParams({ fromObject: options?.params || {} }),
      headers: new HttpHeaders(options?.headers || {}),
    }
  }

  private formatError(err: any) {
    return err?.error ?? err
  }

  getFile(url: string) {
    return this.http
      .get(this.BASE_URL + url, {
        responseType: 'blob',
        observe: 'response',
      })
      .pipe(
        map((res) => ({
          success: true,
          status: res.status,
          data: res,
        })),
        catchError(err =>
          of({
            success: false,
            status: err.status ?? 500,
            data: null,
            error: err,
          }),
        ),
      )
  }

  get<T>(url: string, options?: ApiRequestOptions) {
    return this.http.get<ApiResponse<T>>(this.BASE_URL + url, this.buildOptions(options)).pipe(
      catchError((err: HttpErrorResponse) =>
        of({
          success: false,
          status: err.status ?? 500,
          data: null,
          error: this.formatError(err),
        } as ApiResponse<T>),
      ),
    )
  }

  post<T>(url: string, options?: ApiRequestOptions) {
    return this.http
      .post<ApiResponse<T>>(this.BASE_URL + url, options?.body, this.buildOptions(options))
      .pipe(
        catchError((err: HttpErrorResponse) =>
          of({
            success: false,
            status: err.status ?? 500,
            data: null,
            error: this.formatError(err),
          } as ApiResponse<T>),
        ),
      )
  }

  patch<T>(url: string, options?: ApiRequestOptions) {
    return this.http
      .patch<ApiResponse<T>>(this.BASE_URL + url, options?.body, this.buildOptions(options))
      .pipe(
        catchError((err: HttpErrorResponse) =>
          of({
            success: false,
            status: err.status ?? 500,
            data: null,
            error: this.formatError(err),
          } as ApiResponse<T>),
        ),
      )
  }

  delete<T>(url: string, options?: ApiRequestOptions) {
    return this.http.delete<ApiResponse<T>>(this.BASE_URL + url, this.buildOptions(options)).pipe(
      catchError((err: HttpErrorResponse) =>
        of({
          success: false,
          status: err.status ?? 500,
          data: null,
          error: this.formatError(err),
        } as ApiResponse<T>),
      ),
    )
  }
}
