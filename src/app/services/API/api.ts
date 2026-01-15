import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { environment } from '@env/environment';
import { catchError, map, of } from 'rxjs';
import { ApiRequestOptions, ApiResponse } from '@interfaces/response-types';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly BASE_URL = environment.apiUrl;
  private http = inject(HttpClient);

  private buildOptions(options?: ApiRequestOptions) {
    const fromObject: Record<string, string | string[]> = {};

    if (options?.params) {
      for (const [key, value] of Object.entries(options.params)) {
        if (value == null) continue; // skip null/undefined

        if (Array.isArray(value)) {
          fromObject[key] = value.map((v) => String(v));
        } else if (typeof value === 'object') {
          fromObject[key] = JSON.stringify(value);
        } else {
          fromObject[key] = String(value);
        }
      }
    }

    return {
      params: new HttpParams({ fromObject }),
      headers: new HttpHeaders(options?.headers || {}),
    };
  }

  private formatError(err: unknown) {
    // @ts-expect-error -- err can be of any type
    return err?.error ?? err;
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
        catchError((err) =>
          of({
            success: false,
            status: err.status ?? 500,
            data: null,
            error: err,
          }),
        ),
      );
  }

  postFile(url: string, formData: FormData) {
    return this.http
      .post(this.BASE_URL + url, formData, {
        responseType: 'blob',
        observe: 'response',
      })
      .pipe(
        map((res) => ({
          success: true,
          status: res.status,
          data: res,
        })),
        catchError((err) =>
          of({
            success: false,
            status: err.status ?? 500,
            data: null,
            error: err,
          }),
        ),
      );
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
    );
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
      );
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
      );
  }

  delete<T>(url: string, options?: ApiRequestOptions) {
    const httpOptions = {
      ...this.buildOptions(options),
      body: options?.body,
    };
    return this.http.delete<ApiResponse<T>>(this.BASE_URL + url, httpOptions).pipe(
      catchError((err: HttpErrorResponse) =>
        of({
          success: false,
          status: err.status ?? 500,
          data: null,
          error: this.formatError(err),
        } as ApiResponse<T>),
      ),
    );
  }
}
