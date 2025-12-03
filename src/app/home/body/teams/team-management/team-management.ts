import { Component, inject, OnChanges, OnInit } from '@angular/core'
import { Router } from '@angular/router'
import Fuse from 'fuse.js'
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
  User,
  Users,
} from 'lucide-angular'
import { ApiRequestOptions, IDemonstration, ITeam, ITeamMember } from '@interfaces/response-types'
import { ApiService } from '@services/API/api'
import { toast } from 'ngx-sonner'
import { DatePipe } from '@angular/common'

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
    keys: [
      "name",
    ]
  };

  readonly UserIcon = User
  readonly SearchIcon = Search
  readonly ListIcon = LayoutList
  readonly MemberIcon = Users
  readonly FolderIcon = Folder
  readonly EditIcon = SquarePen
  readonly TrashIcon = Trash2
  readonly PlusIcon = Plus
  readonly DeleteIcon = Delete

  apiService = inject(ApiService)
  router = inject(Router)

  allMembers: ITeamMember[] = []
  allTeams: ITeam[] = []
  filteredTeamList: ITeam[] = []
  allEvents: IDemonstration[] = []

  teamName = ''
  selectedMembers: number[] = []
  selectedEventId = 0

  eventDropdownOpen = false
  memberDropdownOpen = false
  searchQuery = ''
  selectedTeamId = 0

  fuse = new Fuse<ITeam>([], this.fuseOptions);
  doSearchTeam = '';

  async ngOnInit() {
    await this.fetchMemberList()
    await this.fetchTeamList()
    await this.fetchEventList()
  }

  async ngOnChanges() {
    await this.fetchMemberList()
    await this.fetchTeamList()
    await this.fetchEventList()
  }

  async fetchMemberList() {
    this.apiService.get<ITeamMember[]>('members').subscribe({
      next: response => {
        if (response && response.data) {
          this.allMembers = response.data
          console.log('Member list fetched:', response.data)
        }
      },
      error: error => {
        console.error('Error fetching member list:', error)
      },
    })
  }

  async fetchTeamList() {
    this.apiService.get<ITeam[]>('teams').subscribe({
      next: response => {
        if (response && response.data) {
          this.allTeams = response.data
          this.filteredTeamList = response.data
          this.fuse.setCollection(this.allTeams)
        }
      },
      error: error => {
        console.error('Error fetching team list:', error)
      },
    })
  }

  async fetchEventList() {
    this.apiService.get<IDemonstration[]>('event').subscribe({
      next: response => {
        if (response && response.data) {
          this.allEvents = response.data
          console.log('Event list fetched:', response.data)
        }
      },
      error: error => {
        console.error('Error fetching event list:', error)
      },
    })
  }

  toggleDropdown(type: 'event' | 'member') {
    console.log('toggle activé')
    if (type === 'event') {
      this.eventDropdownOpen = !this.eventDropdownOpen
    } else if (type === 'member') {
      this.memberDropdownOpen = !this.memberDropdownOpen
    }
  }

  addMemberToTeam(id: number) {
    if (this.selectedMembers.includes(id)) {
      this.selectedMembers = this.selectedMembers.filter(e => e !== id)
    } else {
      this.selectedMembers.push(id)
    }
  }

  setSelectedEvent(id: number) {
    this.selectedEventId = id
  }

  cancelCreateTeam() {
    this.teamName = ''
    this.selectedMembers = []
    this.selectedEventId = 0
    this.searchQuery = ''

    this.eventDropdownOpen = false
    this.memberDropdownOpen = false
  }

  createTeam() {
    if (this.teamName === '') {
      toast.error("Veuillez renseigner un nom d'équipe.")
      return
    }

    if (this.selectedMembers.length === 0) {
      toast.error('Veuillez renseigner au moins un membre.')
      return
    }

    if (this.selectedEventId === 0) {
      toast.error('Veuillez renseigner un évènement.')
      return
    }

    console.log('Creating team:', this.teamName, this.selectedMembers, this.selectedEventId)
    const team = {
      name: this.teamName,
      memberIds: this.selectedMembers,
      eventId: this.selectedEventId,
    }

    const payload: ApiRequestOptions = {
      body: team,
    }

    this.apiService.post<ITeam>('teams/single', payload).subscribe({
      next: response => {
        if (response && response.data) {
          toast.success('Team created:', response.data)
          this.allTeams.push(response.data)
          this.cancelCreateTeam()
        }
      },
      error: error => {
        toast.error('Error creating team:', error)
      },
    })
  }

  editTeam(id: number) {
    this.router.navigate(['/home/management/teams', id])
  }

  async deleteTeam(id: number) {
    this.apiService.delete(`teams/${id}`).subscribe({
      next: async res => {
        console.log('Team deleted successfully', res)
        await this.fetchTeamList()
        toast.success('Team deleted successfully')
        await this.router.navigate(['/home/management/teams'])
      },
      error: err => {
        console.error('Error deleting team:', err)
        toast.error('Error deleting team:', err)
      },
    })
  }

  onSearch() {
    if (!this.doSearchTeam || this.doSearchTeam.trim() === '') {
      this.filteredTeamList = this.allTeams;
      return;
    }
    const result = this.fuse.search(this.doSearchTeam);
    this.filteredTeamList = result.map(r => r.item);
  }

  getEventName(eventId: number) {
    const event = this.allEvents.find(e => e.id === eventId)
    return event ? event.title : 'Unknown Event'
  }
}
