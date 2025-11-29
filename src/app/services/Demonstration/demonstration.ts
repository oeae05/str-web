import { Injectable, inject } from '@angular/core'
import { ApiService } from '@services/API/api'
import { IDemonstration } from '@interfaces/response-types'

type DemonstrationFilters = Record<string, string | number | boolean>;

@Injectable({
  providedIn: 'root',
})
export class DemonstrationService {
  apiService = inject(ApiService)

  async getAllDemonstration(filters?: DemonstrationFilters): Promise<IDemonstration[]> {
    return new Promise<IDemonstration[]>((resolve, reject) => {
      const options = { params: filters };
      this.apiService.get<IDemonstration[]>('event', options).subscribe({
        next: response => {
          if (response.success && response.data !== null) {
            resolve(response.data)
          } else {
            reject('Failed to fetch demonstrations.')
          }
        },
        error: err => {
          reject(err)
        },
      })
    })
  }

  /*{
  "equipmentId": 1,
  "interestPointId": 1,
  "startDate": "2026-03-15T08:00:00.000Z",
  "endDate": "2026-03-15T14:00:00.000Z",
  "title": "Marathon du Printemps Strasbourgeois",
  "description": "Course semi-marathon à travers les quartiers historiques de Strasbourg",
  "eventRoute": "Grand'Rue, Rue du Dôme, Quai des Bateliers, Place de la République, Avenue de la Forêt Noire",
  "geometry": [
    { "latitude": 48.5844, "longitude": 7.7521 },
    { "latitude": 48.5824, "longitude": 7.7511 },
    { "latitude": 48.5804, "longitude": 7.7461 },
    { "latitude": 48.5874, "longitude": 7.7451 },
    { "latitude": 48.5894, "longitude": 7.7571 }
  ]
}*/
  async addDemonstration(demonstration: IDemonstration): Promise<IDemonstration> {
    return new Promise<IDemonstration>((resolve, reject) => {
      const options = {
        body: demonstration,
        params: {},
        headers: {
          'Content-Type': 'application/json',
        },
      }
      this.apiService.post<IDemonstration>('event', options).subscribe({
        next: response => {
          if (response.success && response.data !== null) {
            resolve(response.data)
          } else {
            reject('Failed to add demonstration.')
          }
        },
        error: err => {
          reject(err)
        },
      })
    })
  }

  async deleateDemonstration(demonstrationId: number): Promise<boolean> {
    return new Promise<boolean>((resolve, reject) => {
      this.apiService.get<boolean>(`event/${demonstrationId}`).subscribe({
        next: response => {
          if (response.success && response.data !== null) {
            resolve(response.data)
          } else {
            reject('Failed to delete demonstration.')
          }
        },
        error: err => {
          reject(err)
        },
      })
    })
  }
}
