import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from '@services/API/api';
import { ITeamAction } from '@interfaces/response-types';

@Injectable({
  providedIn: 'root',
})
export class GanttService {
  private api = inject(ApiService);

  teamActions = signal<ITeamAction[]>([]);
  private currentEventId: number | null = null;

  loadTeamActions(eventId: number) {
    this.currentEventId = eventId;
    this.api.get<ITeamAction[]>(`team-actions?eventId=${eventId}`).subscribe((res) => {
      this.teamActions.set(res.data ?? []);
    });
  }

  private reloadTeamActions() {
    if (this.currentEventId) {
      this.loadTeamActions(this.currentEventId);
    }
  }

  async patchTeamAction(id: number, updates: Partial<ITeamAction>) {
    return new Promise<ITeamAction>((resolve, reject) => {
      const options = {
        body: updates,
        params: {},
        headers: {
          'Content-Type': 'application/json',
        },
      };
      this.api.patch<ITeamAction>(`team-actions/${id}`, options).subscribe({
        next: (response) => {
          if (response.success && response.data !== null) {
            this.reloadTeamActions();
            resolve(response.data);
          } else {
            reject('Failed to update team action.');
          }
        },
        error: (err) => {
          reject(err);
        },
      });
    });
  }

  async deleteTeamAction(id: number) {
    return new Promise<void>((resolve, reject) => {
      this.api.delete<void>(`team-actions/${id}`).subscribe({
        next: (response) => {
          if (response.success) {
            this.reloadTeamActions();
            resolve();
          } else {
            reject('Failed to delete team action.');
          }
        },
        error: (err) => {
          reject(err);
        },
      });
    });
  }

  async createTeamAction(teamAction: Omit<ITeamAction, 'id'>) {
    return new Promise<ITeamAction>((resolve, reject) => {
      const options = {
        body: teamAction,
        params: {},
        headers: {
          'Content-Type': 'application/json',
        },
      };
      this.api.post<ITeamAction>('team-actions', options).subscribe({
        next: (response) => {
          if (response.success && response.data !== null) {
            this.reloadTeamActions();
            resolve(response.data);
          } else {
            reject('Failed to create team action.');
          }
        },
        error: (err) => {
          reject(err);
        },
      });
    });
  }

  getTeamActionForPlacement(
    placementId: number,
    action: 'DROPOFF' | 'REMOVE',
  ): ITeamAction | undefined {
    return this.teamActions().find(
      (ta) => ta.equipmentPlacementId === placementId && ta.action === action,
    );
  }
}
