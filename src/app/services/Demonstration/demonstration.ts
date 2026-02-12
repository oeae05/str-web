import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from '@services/API/api';
import { IDemonstration } from '@interfaces/response-types';

type DemonstrationFilters = Record<string, string | number | boolean>;

@Injectable({
  providedIn: 'root',
})
export class DemonstrationService {
  apiService = inject(ApiService);

  currentDemonstration = signal<IDemonstration | null>(null);
  selectedTime = signal<Date | null>(null);
  selectedTimeEnabled = signal<boolean>(false);

  setCurrentDemonstration(demonstration: IDemonstration | null) {
    this.currentDemonstration.set(demonstration);
  }

  clearCurrentDemonstration() {
    this.currentDemonstration.set(null);
  }

  async getAllDemonstration(filters?: DemonstrationFilters): Promise<IDemonstration[]> {
    return new Promise<IDemonstration[]>((resolve, reject) => {
      const options = { params: filters };
      this.apiService.get<IDemonstration[]>('event', options).subscribe({
        next: (response) => {
          if (response.success && response.data !== null) {
            resolve(response.data);
          } else {
            reject('Failed to fetch demonstrations.');
          }
        },
        error: (err) => {
          reject(err);
        },
      });
    });
  }

  async addDemonstration(demonstration: IDemonstration): Promise<IDemonstration> {
    return new Promise<IDemonstration>((resolve, reject) => {
      const options = {
        body: demonstration,
        params: {},
        headers: {
          'Content-Type': 'application/json',
        },
      };
      this.apiService.post<IDemonstration>('event', options).subscribe({
        next: (response) => {
          if (response.success && response.data !== null) {
            resolve(response.data);
          } else {
            reject('Failed to add demonstration.');
          }
        },
        error: (err) => {
          reject(err);
        },
      });
    });
  }

  async getDemonstrationById(id: number): Promise<IDemonstration | null> {
    return new Promise<IDemonstration | null>((resolve, reject) => {
      this.apiService.get<IDemonstration>(`event/${id}`).subscribe({
        next: (response) => {
          if (response.success && response.data !== null) {
            resolve(response.data);
          } else {
            resolve(null);
          }
        },
        error: (err) => {
          reject(err);
        },
      });
    });
  }

  async patchDemonstration(id: number, demonstration: Partial<IDemonstration>) {
    return new Promise<IDemonstration>((resolve, reject) => {
      const options = {
        body: demonstration,
        params: {},
        headers: {
          'Content-Type': 'application/json',
        },
      };
      this.apiService.patch<IDemonstration>(`event/${id}`, options).subscribe({
        next: (response) => {
          if (response.success && response.data !== null) {
            resolve(response.data);
          } else {
            reject('Failed to update demonstration.');
          }
        },
        error: (err) => {
          reject(err);
        },
      });
    });
  }
}
