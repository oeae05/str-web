import { Component, inject, OnInit } from '@angular/core';
import {ITeam} from '@interfaces/response-types';
import {ActivatedRoute} from '@angular/router';
import {ApiService} from '@services/API/api';

@Component({
  selector: 'app-team-details',
  imports: [],
  templateUrl: './team-details.html',
  styleUrl: './team-details.scss',
})
export class TeamDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  teamId = 0;
  team: ITeam | null = null;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (id) {
        this.teamId = +id;
        this.fetchTeam(this.teamId);
      }
    });
  }

  fetchTeam(id: number): void {
    this.api.get<ITeam>(`teams/${id}`).subscribe({
      next: (res) => {
        if (res && res.data) {
          this.team = res.data;
        }
      },
      error: (err) => {
        console.error('Error fetching team:', err);
      },
    });
  }

  editTeam(): void {
    // navigate or open edit UI
  }

  deleteTeam(): void {
    // delete logic
  }

}
