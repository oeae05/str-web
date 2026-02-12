import { Component, inject, OnInit } from '@angular/core';
import { IDemonstration, ITeamMember } from '@interfaces/response-types';
import Fuse from 'fuse.js';
import {
  LucideAngularModule,
  Search,
  User,
  LayoutList,
  GitPullRequest,
  Folder,
  SquarePen,
  Trash2,
  Plus,
  Delete,
} from 'lucide-angular';
import { ApiService } from '@services/API/api';
import { EditMemberModal } from '@app/modals/edit-member-modal/edit-member-modal';
import { FormsModule } from '@angular/forms';
import { toast } from 'ngx-sonner';
import { Router } from '@angular/router';

@Component({
  selector: 'app-employee-management',
  imports: [LucideAngularModule, EditMemberModal, FormsModule],
  templateUrl: './employee-management.html',
  styleUrl: './employee-management.scss',
  standalone: true,
})
export class EmployeeManagement implements OnInit {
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
    keys: ['lastName', 'firstName'],
  };

  readonly UserIcon = User;
  readonly SearchIcon = Search;
  readonly ListIcon = LayoutList;
  readonly GraphIcon = GitPullRequest;
  readonly FolderIcon = Folder;
  readonly EditIcon = SquarePen;
  readonly TrashIcon = Trash2;
  readonly PlusIcon = Plus;
  readonly DeleteIcon = Delete;

  apiService = inject(ApiService);

  employeeList: ITeamMember[] = [];
  filteredEmployeeList: ITeamMember[] = [];
  eventList: IDemonstration[] = [];

  firstname = '';
  lastname = '';

  router = inject(Router);

  selectedEmployee: ITeamMember = {
    id: 0,
    firstName: '',
    lastName: '',
    createdAt: '',
    updatedAt: '',
  };

  fuse = new Fuse<ITeamMember>([], this.fuseOptions);

  editMemberModalClosed = true;
  doSearchEmp = '';

  async ngOnInit() {
    await this.fetchEmployeeList();
    await this.fetchEventList();
  }

  async fetchEventList() {
    this.apiService.get<IDemonstration[]>('event').subscribe({
      next: (response) => {
        if (response && response.data) {
          this.eventList = response.data;
        }
      },
      error: (error) => {
        console.error('Error fetching event list:', error);
      },
    });
  }

  async fetchEmployeeList() {
    this.apiService.get<ITeamMember[]>('members').subscribe({
      next: (response) => {
        if (response && response.data) {
          this.employeeList = response.data;
          this.filteredEmployeeList = response.data;
          this.fuse.setCollection(this.employeeList);
        }
      },
      error: (error) => {
        console.error('Error fetching employee list:', error);
      },
    });
  }

  createEmployee() {
    if (this.firstname && this.lastname) {
      const payload = {
        body: {
          firstName: this.firstname,
          lastName: this.lastname,
        },
      };

      this.apiService.post<ITeamMember>('members/single', payload).subscribe({
        next: () => {
          console.log(this.firstname, this.lastname);
          toast.success('Profil créé avec succès !');
          this.fetchEmployeeList();
          this.firstname = '';
          this.lastname = '';
        },
        error: (error) => {
          toast.error('Erreur lors de la création du profil', error);
        },
      });
    } else {
      toast.error('Veuillez renseigner le nom et le prénom du profil.');
    }
  }

  cancelCreateEmployee() {
    this.firstname = '';
    this.lastname = '';
  }

  editEmployee(employee: ITeamMember) {
    this.selectedEmployee = employee;
    this.editMemberModalClosed = false;
  }

  deleteEmployee(employee: ITeamMember) {
    this.apiService.delete(`members/${employee.id}`).subscribe({
      next: () => {
        toast.success('Profil supprimé avec succès !');
        this.fetchEmployeeList();
      },
      error: (error) => {
        toast.error('Erreur lors de la suppression du profil', error);
      },
    });
  }

  onSearch() {
    // 6. If the field is empty, display everyone again
    if (!this.doSearchEmp || this.doSearchEmp.trim() === '') {
      this.filteredEmployeeList = this.employeeList;
      return;
    }

    // 7. Launch the search
    const result = this.fuse.search(this.doSearchEmp);

    // 8. Fuse returns an array of objects { item, refIndex, score }.
    // We must extract "item" to retrieve our ITeamMember object.
    this.filteredEmployeeList = result.map((r) => r.item);
  }

  protected closeEditTeamModal($event: boolean) {
    this.fetchEmployeeList();
    this.editMemberModalClosed = $event;
  }
}
