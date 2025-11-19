// api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { environment } from '@env/environment';
import { Observable, map } from 'rxjs';

export interface ApiRequestOptions {
  params?: Record<string, any>;
  body?: any;
  headers?: Record<string, string>;
}

export interface APIResponse<T> {
  success: boolean;
  status: number;
  data: T | null;
  error?: any;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private baseURL = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private buildOptions(options?: ApiRequestOptions) {
    return {
      params: new HttpParams({ fromObject: options?.params ?? {} }),
      headers: new HttpHeaders(options?.headers ?? {})
    };
  }

  private wrap<T>(obs: Observable<T>): Observable<APIResponse<T>> {
    return obs.pipe(
      map((data) => ({
        success: true,
        status: 200,
        data
      }))
    );
  }

  get<T>(url: string, options?: ApiRequestOptions) {
    return this.wrap(this.http.get<T>(this.baseURL + url, this.buildOptions(options)));
  }

  post<T>(url: string, options?: ApiRequestOptions) {
    return this.wrap(this.http.post<T>(this.baseURL + url, options?.body, this.buildOptions(options)));
  }

  patch<T>(url: string, options?: ApiRequestOptions) {
    return this.wrap(this.http.patch<T>(this.baseURL + url, options?.body, this.buildOptions(options)));
  }

  delete<T>(url: string, options?: ApiRequestOptions) {
    return this.wrap(this.http.delete<T>(this.baseURL + url, this.buildOptions(options)));
  }
}
