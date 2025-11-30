import { Component, inject, OnInit} from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'
import {
  Delete,
  Folder,
  LayoutList,
  LucideAngularModule,
  Plus,
  Search,
  SquarePen,
  Trash2,
  User
} from 'lucide-angular';
import {ApiRequestOptions, ITeam, ITeamMember} from '@interfaces/response-types';
import {ApiService} from '@services/API/api';
import {toast} from 'ngx-sonner';

@Component({
  selector: 'app-team-management',
  imports: [
    LucideAngularModule,
    FormsModule
  ],
  templateUrl: './team-management.html',
  styleUrl: './team-management.scss',
})
export class TeamManagement implements OnInit {

  readonly UserIcon = User;
  readonly SearchIcon = Search;
  readonly ListIcon = LayoutList;
  readonly FolderIcon = Folder;
  readonly EditIcon = SquarePen;
  readonly TrashIcon = Trash2;
  readonly PlusIcon = Plus;
  readonly DeleteIcon = Delete;

  apiService = inject(ApiService);
  router = inject(Router);

  allMembers: ITeamMember[] = [];
  allTeams: ITeam[] = [];

  teamName = '';
  selectedMembers: number[] = [];

  dropdownOpen = false;
  searchQuery = '';
  selectedTeamId = 0;

  async ngOnInit() {
    await this.fetchMemberList()
    await this.fetchTeamList()
  }

  async fetchMemberList() {
    this.apiService.get<ITeamMember[]>('members').subscribe(
      {
        next: (response) => {
          if (response && response.data) {
            this.allMembers = response.data
            console.log("Member list fetched:", response.data);
          }
        },
        error: (error) => {
          console.error('Error fetching member list:', error);
        }
      }
    )
  }

  async fetchTeamList() {
    this.apiService.get<ITeam[]>('teams').subscribe(
      {
        next: (response) => {
          if (response && response.data) {
            this.allTeams = response.data
            console.log("Team list fetched:", response.data);
          }
        },
        error: (error) => {
          console.error('Error fetching member list:', error);
        }
      }
    )
  }

  toggleDropdown() {
    console.log("toggle activé")
    this.dropdownOpen = !this.dropdownOpen
  }

  addMemberToTeam(id : number) {
    if (this.selectedMembers.includes(id)) {
      this.selectedMembers = this.selectedMembers.filter(e => e !== id)
    } else {
      this.selectedMembers.push(id)
    }
  }

  cancelCreateTeam() {
    this.teamName = ''
    this.selectedMembers = []
    this.searchQuery = ''

    this.dropdownOpen = false
  }

  createTeam() {
    console.log("Creating team:", this.teamName, this.selectedMembers);
    const team = {
      name: this.teamName,
      memberIds: this.selectedMembers,
      eventId: []
    }

    const payload: ApiRequestOptions = {
      body: team
    }

    this.apiService.post<ITeam>('teams/single', payload).subscribe(
      {
        next: (response) => {
          if (response && response.data) {
            toast.success("Team created:", response.data);
            this.allTeams.push(response.data)
            this.cancelCreateTeam()
          }
        },
        error: (error) => {
          toast.error('Error creating team:', error);
        }
      }
    );
  }

  editTeam(id: number) {
    this.router.navigate(['/home/management/teams', id]);
  }

  deleteTeam(id: number) {
    return id
  }

  onSearch($event: any) {
    return $event
  }
}
