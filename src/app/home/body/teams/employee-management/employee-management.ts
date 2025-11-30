import { Component, inject, OnInit } from '@angular/core';
import {ITeamMember} from '@interfaces/response-types';
import {LucideAngularModule, Search, User, LayoutList, GitPullRequest, Folder, SquarePen, Trash2, Plus, Delete} from 'lucide-angular';
import {ApiService} from '@services/API/api';


@Component({
  selector: 'app-employee-management',
  imports: [
    LucideAngularModule
  ],
  templateUrl: './employee-management.html',
  styleUrl: './employee-management.scss',
})
export class EmployeeManagement implements OnInit {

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

  async ngOnInit() {
    await this.fetchEmployeeList();
  }

  async fetchEmployeeList() {
    this.apiService.get<ITeamMember[]>('members').subscribe({
      next: (response) => {
        if (response && response.data) {
          console.log("Employee list fetched:", response.data);
          this.employeeList = response.data;
        }
      },
      error: (error) => {
        console.error('Error fetching employee list:', error);
      }
    });
  }


  createEmployee() {
    return
  }

  cancelCreateEmployee() {
    return
  }

  editEmployee(employee: ITeamMember) {
    return employee
  }

  deleteEmployee(employee: ITeamMember) {
    return employee
  }

  onSearch($event: any) {
    return $event
  }
}
