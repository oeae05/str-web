import { Component } from '@angular/core';
import {
  Delete,
  Folder,
  GitPullRequest,
  LayoutList,
  LucideAngularModule,
  Plus,
  Search,
  SquarePen,
  Trash2,
  User
} from 'lucide-angular';
import {ITeam, ITeamMember} from '@interfaces/response-types';

@Component({
  selector: 'app-team-management',
  imports: [
    LucideAngularModule
  ],
  templateUrl: './team-management.html',
  styleUrl: './team-management.scss',
})
export class TeamManagement {

  readonly UserIcon = User;
  readonly SearchIcon = Search;
  readonly ListIcon = LayoutList;
  readonly GraphIcon = GitPullRequest;
  readonly FolderIcon = Folder;
  readonly EditIcon = SquarePen;
  readonly TrashIcon = Trash2;
  readonly PlusIcon = Plus;
  readonly DeleteIcon = Delete;

  teamList : ITeam[] = [
    { id: 1, name: 'Alpha Team', createdAt: '2024-01-10T10:00:00Z', updatedAt: '202', members: [] },
    { id: 2, name: 'Beta Team', createdAt: '2024-01-10T10:00:00Z', updatedAt: '202', members: [] },
    { id: 3, name: 'Charlie Team', createdAt: '2024-01-10T10:00:00Z', updatedAt: '202', members: [] },
  ];
  allMembers: ITeamMember[] = [
    { id: 1, firstname: 'Alice', lastname: 'Johnson', createdAt: '', updatedAt: '' },
    { id: 2, firstname: 'Bob', lastname: 'Smith', createdAt: '', updatedAt: '' },
    { id: 3, firstname: 'Charlie', lastname: 'Brown', createdAt: '', updatedAt: '' },
  ];

  selectedMembers: number[] = [];

  dropdownOpen = false;
  searchQuery = '';

  toggleDropdown() {
    console.log("toggle activé")
    this.dropdownOpen = !this.dropdownOpen
  }

  toggleTeams(id: number) {
    if (this.selectedMembers.includes(id)) {
      this.selectedMembers = this.selectedMembers.filter(e => e !== id)
    } else {
      this.selectedMembers.push(id)
    }
  }

  cancelCreateTeam() {
    return
  }

  createTeam() {
    return
  }

  editTeam(team: ITeam) {
    return team
  }

  deleteTeam(team: ITeam) {
    return team
  }

  onSearch($event: any) {
    return $event
  }
}
