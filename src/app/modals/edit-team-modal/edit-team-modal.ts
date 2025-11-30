import {Component, EventEmitter, Input, Output, inject, OnInit} from '@angular/core';
import {FormsModule} from "@angular/forms";
import { LucideAngularModule, Plus, XIcon} from "lucide-angular";
import {ITeam, ITeamMember} from '@interfaces/response-types';
import {ApiService} from '@services/API/api';

@Component({
  selector: 'app-edit-team-modal',
    imports: [
        FormsModule,
        LucideAngularModule
    ],
  templateUrl: './edit-team-modal.html',
  styleUrl: './edit-team-modal.scss',
})
export class EditTeamModal implements OnInit {
  protected readonly PlusIcon = Plus;
  protected readonly XIcon = XIcon;

  newTeamName = '';

  @Input() team: ITeam | null = null;
  @Output() closed = new EventEmitter<boolean>();

  api = inject(ApiService);

  protected selectedMembers: number[] = [];
  protected allMembers: ITeamMember[] = [];
  protected dropdownOpen = false;

  ngOnInit() {
    this.fetchMemberList();
    if (this.team) {
      this.selectedMembers = this.team.members.map(member => member.id);
      this.newTeamName = this.team.name;
    }
  }

  fetchMemberList() {
    this.api.get<ITeamMember[]>('members').subscribe({
      next: (res) => {
        if (res && res.data) {
          this.allMembers = res.data;
        }
      },
      error: (err) => {
        console.error('Error fetching members:', err);
      },
    });
  }

  editTeam() {
    if (this.team === null) return;

    const editedTeam = {
      name: this.newTeamName || this.team.name,
      memberIds: this.selectedMembers.length > 0 ? this.selectedMembers : this.team.members.map(member => member.id),
    }

    const payload = {
        body: editedTeam,
    }

    this.api.patch(`teams/${this.team.id}`, payload).subscribe({
      next: (res) => {
        console.log('Team edited successfully', res);
        this.closed.emit(true);
      },
      error: (err) => {
        console.error('Error editing team:', err);
      },
    });
  }

  cancelEditTeam() {
    this.closed.emit(true);
  }

  toggleDropdown() {
    console.log("toggle activé")
    this.dropdownOpen = !this.dropdownOpen
  }

  addMemberToTeam(id: number) {
    if (this.selectedMembers.includes(id)) {
      this.selectedMembers = this.selectedMembers.filter(e => e !== id)
    } else {
      this.selectedMembers.push(id)
    }
  }


}
