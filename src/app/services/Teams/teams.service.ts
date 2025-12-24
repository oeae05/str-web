import { ApiService } from '@services/API/api';
import { Injectable, inject } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TeamsService {
  apiService = inject(ApiService);
}
