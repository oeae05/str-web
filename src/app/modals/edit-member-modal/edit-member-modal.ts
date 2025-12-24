import { Component, EventEmitter, inject, Input, Output, OnInit } from '@angular/core';
import { ITeamMember } from '@interfaces/response-types';
import { LucideAngularModule, PlusIcon, XIcon } from 'lucide-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '@services/API/api';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-edit-member-modal',
  imports: [LucideAngularModule, ReactiveFormsModule, FormsModule],
  templateUrl: './edit-member-modal.html',
  styleUrl: './edit-member-modal.scss',
})
export class EditMemberModal implements OnInit {
  @Output() closed = new EventEmitter<boolean>();

  api = inject(ApiService);
  protected newFirstname = '';
  protected newLastname = '';
  protected readonly XIcon = XIcon;
  protected readonly PlusIcon = PlusIcon;

  @Input() member: ITeamMember = {
    id: 0,
    firstName: '',
    lastName: '',
    createdAt: '',
    updatedAt: '',
  };

  ngOnInit() {
    this.newFirstname = this.member.firstName;
    this.newLastname = this.member.lastName;
  }

  protected cancelEditTeam() {
    this.closed.emit(true);
  }

  protected editTeam() {
    if (this.member === null) return;

    const editedMember = {
      firstName: this.newFirstname || this.member.firstName,
      lastName: this.newLastname || this.member.lastName,
    };

    const payload = {
      body: editedMember,
    };

    this.api.patch(`members/${this.member.id}`, payload).subscribe({
      next: () => {
        toast.success('Employé modifié avec succès');
        this.closed.emit(true);
      },
      error: () => {
        toast.error(`Erreur lors de la modification de l'employé`);
      },
    });
  }
}
