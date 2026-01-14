import { Injectable, inject } from '@angular/core';
import { ApiService } from '@services/API/api';
import { IDemonstration, ApiResponse } from '@interfaces/response-types';
import { Observable } from 'rxjs';

export type EditableEventField = 'title' | 'description' | 'startDate' | 'endDate' | 'status';

@Injectable({
  providedIn: 'root',
})
export class EventDetailsService {
  private apiService = inject(ApiService);

  updateField(
    eventId: number,
    field: EditableEventField,
    value: string,
  ): Observable<ApiResponse<IDemonstration>> {
    const body = { [field]: value };
    return this.apiService.patch<IDemonstration>(`event/${eventId}`, { body });
  }

  updateStatus(eventId: number, status: string): Observable<ApiResponse<IDemonstration>> {
    const body = { status };
    return this.apiService.patch<IDemonstration>(`event/${eventId}/status`, { body });
  }

  deleteEvent(eventId: number): Observable<ApiResponse<null>> {
    return this.apiService.delete(`event/${eventId}`);
  }
}
