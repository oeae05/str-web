import { Component, inject, OnChanges, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import Fuse from 'fuse.js';
import { FormsModule } from '@angular/forms';
import {
  Calendar,
  Delete,
  Folder,
  LayoutList,
  LucideAngularModule,
  Plus,
  Search,
  SquarePen,
  Trash2,
  User,
  Users,
} from 'lucide-angular';
import { ApiRequestOptions, IDemonstration, ITeam, ITeamMember } from '@interfaces/response-types';
import { ApiService } from '@services/API/api';
import { toast } from 'ngx-sonner';
import { DatePipe } from '@angular/common';
import { DownloadService } from '@services/download/download.service';
import { MapService } from '@services/map/map.service';

@Component({
  selector: 'app-team-management',
  imports: [LucideAngularModule, FormsModule, DatePipe],
  templateUrl: './team-management.html',
  styleUrl: './team-management.scss',
  standalone: true,
})
export class TeamManagement implements OnInit, OnChanges {
  fuseOptions = {
    isCaseSensitive: false,
    // includeScore: false,
    // ignoreDiacritics: false,
    // shouldSort: true,
    // includeMatches: true,
    // findAllMatches: false,
    minMatchCharLength: 1,
    // location: 0,
    threshold: 0.3,
    // distance: 100,
    // useExtendedSearch: false,
    // ignoreLocation: false,
    // ignoreFieldNorm: false,
    // fieldNormWeight: 1,
    keys: ['name'],
  };

  readonly UserIcon = User;
  readonly SearchIcon = Search;
  readonly ListIcon = LayoutList;
  readonly MemberIcon = Users;
  readonly FolderIcon = Folder;
  readonly EditIcon = SquarePen;
  readonly CalendarIcon = Calendar;
  readonly TrashIcon = Trash2;
  readonly PlusIcon = Plus;
  readonly DeleteIcon = Delete;

  apiService = inject(ApiService);
  router = inject(Router);
  downloadService = inject(DownloadService);
  mapService = inject(MapService);

  allMembers: ITeamMember[] = [];
  allTeams: ITeam[] = [];
  filteredTeamList: ITeam[] = [];
  allEvents: IDemonstration[] = [];

  teamName = '';
  selectedMembers: number[] = [];
  selectedEventId = 0;

  eventDropdownOpen = false;
  memberDropdownOpen = false;
  searchQuery = '';
  selectedTeamId = 0;

  fuse = new Fuse<ITeam>([], this.fuseOptions);
  doSearchTeam = '';

  async ngOnInit() {
    await this.fetchMemberList();
    await this.fetchTeamList();
    await this.fetchEventList();
  }

  async ngOnChanges() {
    await this.fetchMemberList();
    await this.fetchTeamList();
    await this.fetchEventList();
  }

  async fetchMemberList() {
    this.apiService.get<ITeamMember[]>('members').subscribe({
      next: (response) => {
        if (response && response.data) {
          this.allMembers = response.data;
        }
      },
      error: (error) => {
        toast.error('Error fetching member list ', error);
      },
    });
  }

  async fetchTeamList() {
    this.apiService.get<ITeam[]>('teams').subscribe({
      next: (response) => {
        if (response && response.data) {
          this.allTeams = response.data;
          this.filteredTeamList = response.data;
          this.fuse.setCollection(this.allTeams);
        }
      },
      error: (error) => {
        console.error('Error fetching team list:', error);
      },
    });
  }

  async fetchEventList() {
    this.apiService.get<IDemonstration[]>('event').subscribe({
      next: (response) => {
        if (response && response.data) {
          this.allEvents = response.data;
        }
      },
      error: () => {
        toast.error('Erreur lors du chargement des évènements');
      },
    });
  }

  toggleDropdown(type: 'event' | 'member') {
    if (type === 'event') {
      this.eventDropdownOpen = !this.eventDropdownOpen;
    } else if (type === 'member') {
      this.memberDropdownOpen = !this.memberDropdownOpen;
    }
  }

  addMemberToTeam(id: number) {
    if (this.selectedMembers.includes(id)) {
      this.selectedMembers = this.selectedMembers.filter((e) => e !== id);
    } else {
      this.selectedMembers.push(id);
    }
  }

  setSelectedEvent(id: number) {
    this.selectedEventId = id;
  }

  cancelCreateTeam() {
    this.teamName = '';
    this.selectedMembers = [];
    this.selectedEventId = 0;
    this.searchQuery = '';

    this.eventDropdownOpen = false;
    this.memberDropdownOpen = false;
  }

  createTeam() {
    if (this.teamName === '') {
      toast.error("Veuillez renseigner un nom d'équipe.");
      return;
    }
    if (this.selectedMembers.length === 0) {
      toast.error('Veuillez renseigner au moins un employé.');
      return;
    }
    if (this.selectedEventId === 0) {
      toast.error('Veuillez renseigner un évènement.');
      return;
    }
    const team = {
      name: this.teamName,
      memberIds: this.selectedMembers,
      eventId: this.selectedEventId,
    };
    const payload: ApiRequestOptions = {
      body: team,
    };
    this.apiService.post<ITeam>('teams/single', payload).subscribe({
      next: (response) => {
        if (response && response.data) {
          toast.success('Team created:', response.data);
          this.allTeams.push(response.data);
          this.cancelCreateTeam();
        }
      },
      error: (error) => {
        toast.error('Error creating team:', error);
      },
    });
  }

  editTeam(id: number) {
    this.router.navigate(['/home/management/teams', id]);
  }

  async generatePlanning(teamId: number, eventId: number) {
    // Capture map screenshot for the event and team
    const mapImage = await this.mapService.captureEventScreenshot(eventId, teamId);

    const formData = new FormData();
    if (mapImage) {
      formData.append('mapImage', mapImage, 'map.png');
    }

    this.apiService
      .postFile(`export/planning?eventId=${eventId}&teamId=${teamId}`, formData)
      .subscribe((res) => {
        if (!res.success || !res.data) {
          return;
        }

        const httpResponse = res.data;
        const blob = httpResponse.body!;
        const fileName = this.downloadService.extractFileName(
          httpResponse.headers.get('Content-Disposition'),
          'export',
        );

        this.downloadService.downloadBlob(blob, fileName);
      });
  }

  async deleteTeam(id: number) {
    this.apiService.delete(`teams/${id}`).subscribe({
      next: async () => {
        await this.fetchTeamList();
        toast.success('Team deleted successfully');
        await this.router.navigate(['/home/management/teams']);
      },
      error: (err) => {
        console.error('Error deleting team:', err);
        toast.error('Error deleting team:', err);
      },
    });
  }

  onSearch() {
    if (!this.doSearchTeam || this.doSearchTeam.trim() === '') {
      this.filteredTeamList = this.allTeams;
      return;
    }
    const result = this.fuse.search(this.doSearchTeam);
    this.filteredTeamList = result.map((r) => r.item);
  }

  getEventName(eventId: number) {
    const event = this.allEvents.find((e) => e.id === eventId);
    return event ? event.title : 'Unknown Event';
  }
}
