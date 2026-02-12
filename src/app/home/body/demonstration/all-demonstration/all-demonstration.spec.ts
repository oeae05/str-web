import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AllDemonstration } from './all-demonstration';
import { DemonstrationService } from '@services/Demonstration/demonstration';
import { Router } from '@angular/router';
import { MapService } from '@services/map/map.service';
import { IDemonstration } from '@interfaces/response-types';
import { toast } from 'ngx-sonner';

// --------------------
// Mocks
// --------------------
const demonstrationMock: IDemonstration = {
  id: 1,
  title: 'Demo test',
  description: 'Description test',
  startDate: new Date('2026-01-10T10:00:00Z').toISOString(),
  endDate: new Date('2026-01-10T12:00:00Z').toISOString(),
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  courses: [],
  zones: [],
  equipmentPlacements: [],
  teams: [],
  interestPoints: [],
  warningPoints: [],
  status: 'EN_ATTENTE',
};

const demonstrationServiceMock = {
  getAllDemonstration: jasmine.createSpy().and.resolveTo([demonstrationMock]),
  addDemonstration: jasmine.createSpy().and.resolveTo(demonstrationMock),
  getDemonstrationById: jasmine.createSpy().and.resolveTo(demonstrationMock),
};

const routerMock = {
  navigate: jasmine.createSpy('navigate'),
};

const mapServiceMock = {
  drawCourses: jasmine.createSpy('drawCourses'),
};

describe('AllDemonstration', () => {
  let component: AllDemonstration;
  let fixture: ComponentFixture<AllDemonstration>;

  beforeEach(async () => {
    // Reset les spies et return values avant chaque test
    demonstrationServiceMock.getAllDemonstration.calls.reset();
    demonstrationServiceMock.getAllDemonstration.and.resolveTo([demonstrationMock]);
    demonstrationServiceMock.addDemonstration.calls.reset();
    demonstrationServiceMock.addDemonstration.and.resolveTo(demonstrationMock);
    demonstrationServiceMock.getDemonstrationById.calls.reset();
    routerMock.navigate.calls.reset();
    mapServiceMock.drawCourses.calls.reset();

    await TestBed.configureTestingModule({
      imports: [AllDemonstration],
      providers: [
        { provide: DemonstrationService, useValue: demonstrationServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: MapService, useValue: mapServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AllDemonstration);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // --------------------
  // Basics
  // --------------------
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load demonstrations on init', async () => {
    await fixture.whenStable();

    expect(demonstrationServiceMock.getAllDemonstration).toHaveBeenCalled();
    expect(component.demonstrations.length).toBe(1);
  });

  // --------------------
  // addDemonstration
  // --------------------
  it('should not add demonstration if title is empty', async () => {
    spyOn(toast, 'error');

    component.newDemonstration = {
      title: '',
      description: '',
      startDate: '2026-01-10',
      endDate: '2026-01-10',
      startTime: '10:00',
      endTime: '12:00',
    };

    await component.addDemonstration();

    expect(toast.error).toHaveBeenCalled();
    expect(demonstrationServiceMock.addDemonstration).not.toHaveBeenCalled();
  });

  it('should not add demonstration if startDate is after endDate', async () => {
    component.newDemonstration = {
      title: 'Demo',
      description: '',
      startDate: '2026-01-11',
      endDate: '2026-01-10',
      startTime: '12:00',
      endTime: '10:00',
    };

    await component.addDemonstration();

    expect(demonstrationServiceMock.addDemonstration).not.toHaveBeenCalled();
  });

  it('should add demonstration when data is valid', async () => {
    component.newDemonstration = {
      title: 'Demo valide',
      description: 'Desc',
      startDate: '2026-01-10',
      endDate: '2026-01-10',
      startTime: '10:00',
      endTime: '12:00',
    };

    await component.addDemonstration();

    expect(demonstrationServiceMock.addDemonstration).toHaveBeenCalled();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/home/demonstration', demonstrationMock.id]);
  });

  // --------------------
  // Navigation
  // --------------------
  it('should navigate to demonstration details', () => {
    component.goToDemonstration(5);

    expect(routerMock.navigate).toHaveBeenCalledWith(['/home/demonstration', 5]);
  });

  // --------------------
  // Filtering
  // --------------------
  it('should filter demonstrations by name', () => {
    component['allDemonstrations'] = [
      demonstrationMock,
      {
        ...demonstrationMock,
        id: 2,
        title: 'Autre demo',
      },
    ];

    component.onFilterChanged({ name: 'autre' });

    expect(component.demonstrations.length).toBe(1);
    expect(component.demonstrations[0].title).toBe('Autre demo');
  });

  it('should filter demonstrations by start date', () => {
    component['allDemonstrations'] = [demonstrationMock];

    component.onFilterChanged({
      startDate: '2026-01-11',
    });

    expect(component.demonstrations.length).toBe(0);
  });

  it('should filter demonstrations by end date', () => {
    component['allDemonstrations'] = [demonstrationMock];

    component.onFilterChanged({
      endDate: '2026-01-09', // Avant le startDate de la demo
    });

    expect(component.demonstrations.length).toBe(0);
  });

  it('should return all demonstrations when filter is empty', () => {
    const demos = [
      demonstrationMock,
      { ...demonstrationMock, id: 2, title: 'Demo 2' },
      { ...demonstrationMock, id: 3, title: 'Demo 3' },
    ];
    component['allDemonstrations'] = demos;

    component.onFilterChanged({ name: '', startDate: '', endDate: '' });

    expect(component.demonstrations.length).toBe(3);
  });

  it('should combine multiple filters (name + startDate)', () => {
    component['allDemonstrations'] = [
      demonstrationMock,
      {
        ...demonstrationMock,
        id: 2,
        title: 'Concert',
        startDate: '2026-02-01T10:00:00Z',
        endDate: '2026-02-01T18:00:00Z',
      },
      {
        ...demonstrationMock,
        id: 3,
        title: 'Festival',
        startDate: '2026-02-15T10:00:00Z',
        endDate: '2026-02-15T18:00:00Z',
      },
    ];

    component.onFilterChanged({
      name: 'fest',
      startDate: '2026-02-01',
    });

    expect(component.demonstrations.length).toBe(1);
    expect(component.demonstrations[0].title).toBe('Festival');
  });

  // --------------------
  // Validation des dates/heures manquantes
  // --------------------
  it('should not add demonstration if startDate is missing', async () => {
    component.newDemonstration = {
      title: 'Demo',
      description: '',
      startDate: '',
      endDate: '2026-01-10',
      startTime: '10:00',
      endTime: '12:00',
    };

    spyOn(window, 'alert');
    await component.addDemonstration();

    expect(window.alert).toHaveBeenCalled();
    expect(demonstrationServiceMock.addDemonstration).not.toHaveBeenCalled();
  });

  it('should not add demonstration if endDate is missing', async () => {
    component.newDemonstration = {
      title: 'Demo',
      description: '',
      startDate: '2026-01-10',
      endDate: '',
      startTime: '10:00',
      endTime: '12:00',
    };

    spyOn(window, 'alert');
    await component.addDemonstration();

    expect(window.alert).toHaveBeenCalled();
  });

  it('should not add demonstration if startTime is missing', async () => {
    component.newDemonstration = {
      title: 'Demo',
      description: '',
      startDate: '2026-01-10',
      endDate: '2026-01-10',
      startTime: '',
      endTime: '12:00',
    };

    spyOn(window, 'alert');
    await component.addDemonstration();

    expect(window.alert).toHaveBeenCalled();
  });

  it('should not add demonstration if endTime is missing', async () => {
    component.newDemonstration = {
      title: 'Demo',
      description: '',
      startDate: '2026-01-10',
      endDate: '2026-01-10',
      startTime: '10:00',
      endTime: '',
    };

    spyOn(window, 'alert');
    await component.addDemonstration();

    expect(window.alert).toHaveBeenCalled();
  });

  // --------------------
  // Filter edge cases
  // --------------------
  it('should be case insensitive when filtering by name', () => {
    component['allDemonstrations'] = [
      { ...demonstrationMock, title: 'CONCERT ROCK' },
      { ...demonstrationMock, id: 2, title: 'Festival Jazz' },
    ];

    component.onFilterChanged({ name: 'CONCERT' });

    expect(component.demonstrations.length).toBe(1);
    expect(component.demonstrations[0].title).toBe('CONCERT ROCK');
  });

  it('should filter correctly with partial name match', () => {
    component['allDemonstrations'] = [
      { ...demonstrationMock, title: 'Concert de Rock' },
      { ...demonstrationMock, id: 2, title: 'Festival de Jazz' },
      { ...demonstrationMock, id: 3, title: 'Rock Festival' },
    ];

    component.onFilterChanged({ name: 'rock' });

    expect(component.demonstrations.length).toBe(2);
  });
});
