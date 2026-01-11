import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@services/API/api';
import { ApiResponse, IWarningPoints, ICoordinates } from '@interfaces/response-types';

export interface CreateWarningPointRequest {
  eventId: number;
  coordinates: ICoordinates;
  description: string;
}

@Injectable({
  providedIn: 'root',
})
export class WarningPointsService {
  private apiService = inject(ApiService);

  createWarningPoint(data: CreateWarningPointRequest): Observable<ApiResponse<IWarningPoints>> {
    return this.apiService.post<IWarningPoints>('warning-points/single', { body: data });
  }

  deleteWarningPoint(warningPointId: number): Observable<ApiResponse<unknown>> {
    return this.apiService.delete(`warning-points/${warningPointId}`);
  }

  getWarningPoints(): Observable<ApiResponse<IWarningPoints[]>> {
    return this.apiService.get<IWarningPoints[]>(`warning-points`);
  }
}
