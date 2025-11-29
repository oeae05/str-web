import { Component } from '@angular/core';
import {ITeamMember} from '@interfaces/response-types';
import {LucideAngularModule, Search, User, LayoutList, GitPullRequest, Folder, SquarePen, Trash2, Plus, Delete} from 'lucide-angular';

@Component({
  selector: 'app-employee-management',
  imports: [
    LucideAngularModule
  ],
  templateUrl: './employee-management.html',
  styleUrl: './employee-management.scss',
})
export class EmployeeManagement {

  readonly UserIcon = User;
  readonly SearchIcon = Search;
  readonly ListIcon = LayoutList;
  readonly GraphIcon = GitPullRequest;
  readonly FolderIcon = Folder;
  readonly EditIcon = SquarePen;
  readonly TrashIcon = Trash2;
  readonly PlusIcon = Plus;
  readonly DeleteIcon = Delete;

  employees: ITeamMember[] = [
    { id: 1, firstname: 'Alice', lastname: 'Johnson', createdAt: '', updatedAt: '' },
    { id: 2, firstname: 'Bob', lastname: 'Smith', createdAt: '', updatedAt: '' },
    { id: 3, firstname: 'Charlie', lastname: 'Brown', createdAt: '', updatedAt: '' },
  ];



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
