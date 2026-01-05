import { Component, inject, OnInit } from '@angular/core';
import { ITeam } from '@interfaces/response-types';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '@services/API/api';
import { EditTeamModal } from '@app/modals/edit-team-modal/edit-team-modal';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-team-details',
  imports: [EditTeamModal],
  templateUrl: './team-details.html',
  styleUrl: './team-details.scss',
  standalone: true,
})
export class TeamDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);

  teamId = 0;
  team: ITeam | null = null;
  editTeamModalClosed = true;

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

  openEditTeamModal(): void {
    this.editTeamModalClosed = false;
  }

  deleteTeam(): void {
    this.api.delete(`teams/${this.teamId}`).subscribe({
      next: () => {
        toast.success('Team deleted successfully');
        this.router.navigate(['home/management/teams']);
      },
      error: (err) => {
        toast.error('Error deleting team:', err);
      },
    });
  }

  protected closeEditTeamModal($event: boolean): void {
    this.editTeamModalClosed = $event;
    this.fetchTeam(this.teamId);
  }
}
