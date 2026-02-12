import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { EmployeeManagement } from './employee-management';
import { ITeamMember } from '@interfaces/response-types';

describe('EmployeeManagement', () => {
  let component: EmployeeManagement;
  let fixture: ComponentFixture<EmployeeManagement>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeManagement],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(EmployeeManagement);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    fixture.detectChanges();
    httpMock.match(() => true);
    expect(component).toBeTruthy();
  });

  describe('createEmployee - Validation', () => {
    beforeEach(() => {
      fixture.detectChanges();
      httpMock.match(() => true);
    });

    it('should NOT create employee when firstname is empty', () => {
      component.firstname = '';
      component.lastname = 'Dupont';

      component.createEmployee();

      const requests = httpMock.match((req) => req.url.includes('members/single'));
      expect(requests.length).toBe(0);
    });

    it('should NOT create employee when lastname is empty', () => {
      component.firstname = 'Jean';
      component.lastname = '';

      component.createEmployee();

      const requests = httpMock.match((req) => req.url.includes('members/single'));
      expect(requests.length).toBe(0);
    });

    it('should NOT create employee when both fields are empty', () => {
      component.firstname = '';
      component.lastname = '';

      component.createEmployee();

      const requests = httpMock.match((req) => req.url.includes('members/single'));
      expect(requests.length).toBe(0);
    });
  });

  describe('cancelCreateEmployee', () => {
    beforeEach(() => {
      fixture.detectChanges();
      httpMock.match(() => true);
    });

    it('should reset firstname and lastname to empty strings', () => {
      component.firstname = 'Jean';
      component.lastname = 'Dupont';

      component.cancelCreateEmployee();

      expect(component.firstname).toBe('');
      expect(component.lastname).toBe('');
    });
  });

  describe('onSearch - Fuse.js', () => {
    beforeEach(() => {
      fixture.detectChanges();
      httpMock.match(() => true);
    });

    it('should return all employees when search query is empty', () => {
      const mockEmployees: ITeamMember[] = [
        { id: 1, firstName: 'Jean', lastName: 'Dupont', createdAt: '', updatedAt: '' },
        { id: 2, firstName: 'Marie', lastName: 'Martin', createdAt: '', updatedAt: '' },
      ];
      component.employeeList = mockEmployees;
      component.filteredEmployeeList = [];
      component.doSearchEmp = '';

      component.onSearch();

      expect(component.filteredEmployeeList).toEqual(mockEmployees);
    });

    it('should return all employees when search query contains only whitespace', () => {
      const mockEmployees: ITeamMember[] = [
        { id: 1, firstName: 'Jean', lastName: 'Dupont', createdAt: '', updatedAt: '' },
      ];
      component.employeeList = mockEmployees;
      component.doSearchEmp = '   ';

      component.onSearch();

      expect(component.filteredEmployeeList).toEqual(mockEmployees);
    });

    it('should filter employees by lastName using Fuse.js', () => {
      const mockEmployees: ITeamMember[] = [
        { id: 1, firstName: 'Jean', lastName: 'Dupont', createdAt: '', updatedAt: '' },
        { id: 2, firstName: 'Marie', lastName: 'Martin', createdAt: '', updatedAt: '' },
        { id: 3, firstName: 'Pierre', lastName: 'Durand', createdAt: '', updatedAt: '' },
      ];
      component.employeeList = mockEmployees;
      component.fuse.setCollection(mockEmployees);
      component.doSearchEmp = 'Dupont';

      component.onSearch();

      expect(component.filteredEmployeeList.length).toBe(1);
      expect(component.filteredEmployeeList[0].lastName).toBe('Dupont');
    });

    it('should filter employees by firstName using Fuse.js', () => {
      const mockEmployees: ITeamMember[] = [
        { id: 1, firstName: 'Jean', lastName: 'Dupont', createdAt: '', updatedAt: '' },
        { id: 2, firstName: 'Marie', lastName: 'Martin', createdAt: '', updatedAt: '' },
        { id: 3, firstName: 'Pierre', lastName: 'Durand', createdAt: '', updatedAt: '' },
      ];
      component.employeeList = mockEmployees;
      component.fuse.setCollection(mockEmployees);
      component.doSearchEmp = 'Marie';

      component.onSearch();

      expect(component.filteredEmployeeList.length).toBe(1);
      expect(component.filteredEmployeeList[0].firstName).toBe('Marie');
    });
  });

  describe('editEmployee', () => {
    beforeEach(() => {
      fixture.detectChanges();
      httpMock.match(() => true);
    });

    it('should set selectedEmployee and open modal', () => {
      const employee: ITeamMember = {
        id: 5,
        firstName: 'Jean',
        lastName: 'Dupont',
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      component.editEmployee(employee);

      expect(component.selectedEmployee).toEqual(employee);
      expect(component.editMemberModalClosed).toBeFalse();
    });
  });
});
