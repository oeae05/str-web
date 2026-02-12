import { Component, EventEmitter, inject, Input, Output, OnInit, OnChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Calendar, LucideAngularModule, Plus, SquarePen, Trash2, Users, X } from 'lucide-angular';
import { IDemonstration, ITeam, ITeamMember } from '@interfaces/response-types';
import { ApiService } from '@services/API/api';
import { DownloadService } from '@services/download/download.service';
import { MapService } from '@services/map/map.service';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-teams-modal',
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './teams-modal.html',
  styleUrl: './teams-modal.scss',
  standalone: true,
})
export class TeamsModal implements OnInit, OnChanges {
  protected readonly UsersIcon = Users;
  protected readonly PlusIcon = Plus;
  protected readonly EditIcon = SquarePen;
  protected readonly TrashIcon = Trash2;
  protected readonly XIcon = X;
  protected readonly CalendarIcon = Calendar;

  private apiService = inject(ApiService);
  private downloadService = inject(DownloadService);
  private mapService = inject(MapService);

  @Input() demonstration: IDemonstration | null = null;
  @Output() closed = new EventEmitter<void>();
  @Output() teamCreated = new EventEmitter<void>();
  @Output() teamDeleted = new EventEmitter<void>();
  @Output() editTeam = new EventEmitter<ITeam>();

  // Create form state
  newTeamName = '';
  selectedMemberIds: number[] = [];
  allMembers: ITeamMember[] = [];
  memberDropdownOpen = false;
  eventTeams: ITeam[] = [];

  async ngOnInit() {
    await this.fetchMembers();
    await this.fetchTeams();
  }

  async ngOnChanges() {
    await this.fetchTeams();
  }

  async fetchTeams() {
    if (!this.demonstration) return;

    this.apiService.get<ITeam[]>(`teams`).subscribe({
      next: (res) => {
        if (res && res.data) {
          this.eventTeams = res.data.filter((team) => team.eventId === this.demonstration!.id);
        }
      },
    });
  }

  async fetchMembers() {
    this.apiService.get<ITeamMember[]>('members').subscribe({
      next: (res) => {
        if (res && res.data) {
          this.allMembers = res.data;
        }
      },
    });
  }

  closeModal() {
    this.closed.emit();
  }

  toggleMemberDropdown() {
    this.memberDropdownOpen = !this.memberDropdownOpen;
  }

  toggleMember(id: number) {
    if (this.selectedMemberIds.includes(id)) {
      this.selectedMemberIds = this.selectedMemberIds.filter((m) => m !== id);
    } else {
      this.selectedMemberIds = [...this.selectedMemberIds, id];
    }
  }

  createTeam() {
    if (!this.newTeamName.trim() || !this.demonstration) return;

    const payload = {
      body: {
        name: this.newTeamName,
        memberIds: this.selectedMemberIds,
        eventId: this.demonstration.id,
      },
    };

    this.apiService.post<ITeam>('teams/single', payload).subscribe({
      next: (res) => {
        if (res.success) {
          toast.success('Équipe créée');
          this.resetCreateForm();
          this.fetchTeams();
          this.teamCreated.emit();
        }
      },
      error: () => toast.error('Erreur lors de la création'),
    });
  }

  private resetCreateForm() {
    this.newTeamName = '';
    this.selectedMemberIds = [];
    this.memberDropdownOpen = false;
  }

  openEditTeamModal(team: ITeam) {
    this.editTeam.emit(team);
  }

  deleteTeam(teamId: number) {
    if (!confirm('Supprimer cette équipe ?')) return;

    this.apiService.delete(`teams/${teamId}`).subscribe({
      next: (res) => {
        if (res.success) {
          toast.success('Équipe supprimée');
          this.resetCreateForm();
          this.teamDeleted.emit();
        }
      },
      error: () => toast.error('Erreur lors de la suppression'),
    });
  }

  generatePlanning(teamId: number) {
    if (!this.demonstration) return;

    this.mapService.captureEventScreenshot(this.demonstration.id, teamId).then((mapImage) => {
      const formData = new FormData();
      if (mapImage) {
        formData.append('mapImage', mapImage, 'map.png');
      }

      this.apiService
        .postFile(`export/planning?eventId=${this.demonstration!.id}&teamId=${teamId}`, formData)
        .subscribe((res) => {
          if (!res.success || !res.data) {
            toast.error('Erreur lors du téléchargement du planning');
            return;
          }

          const httpResponse = res.data;
          const blob = httpResponse.body!;
          const fileName = this.downloadService.extractFileName(
            httpResponse.headers.get('Content-Disposition'),
            'planning.pdf',
          );

          this.downloadService.downloadBlob(blob, fileName);
          toast.success('Planning téléchargé');
        });
    });
  }
}
