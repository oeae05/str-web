import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateCourseModal } from './create-course-modal';
import { CourseService } from '@services/Course/course.service';
import { MapService } from '@services/map/map.service';
import { of } from 'rxjs';
import { toast } from 'ngx-sonner';
import { ICourse } from '@interfaces/response-types';

describe('CreateCourseModal', () => {
  let component: CreateCourseModal;
  let fixture: ComponentFixture<CreateCourseModal>;
  let courseServiceMock: jasmine.SpyObj<CourseService>;
  let mapServiceMock: jasmine.SpyObj<MapService>;

  beforeEach(async () => {
    courseServiceMock = jasmine.createSpyObj('CourseService', ['createCourse']);
    courseServiceMock.createCourse.and.returnValue(
      of({ success: true, status: 201, data: { id: 1 } as unknown as ICourse }),
    );

    mapServiceMock = jasmine.createSpyObj('MapService', ['getMap']);
    mapServiceMock.getMap.and.returnValue(of(null));

    await TestBed.configureTestingModule({
      imports: [CreateCourseModal],
      providers: [
        { provide: CourseService, useValue: courseServiceMock },
        { provide: MapService, useValue: mapServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateCourseModal);
    component = fixture.componentInstance;

    // Set required inputs
    component.eventId = 1;
    component.eventStartDate = '2026-01-01T00:00:00Z';
    component.eventEndDate = '2026-01-31T23:59:59Z';

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // --------------------
  // Validation: Nom
  // --------------------
  describe('Validation: Nom du parcours', () => {
    it('should not save if name is empty', async () => {
      spyOn(toast, 'error');

      component.name = '';
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
      component.minSpeed = 5;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Veuillez entrer un nom pour la course');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if name is only spaces', async () => {
      spyOn(toast, 'error');

      component.name = '   ';
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
      component.minSpeed = 5;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Veuillez entrer un nom pour la course');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });
  });

  // --------------------
  // Validation: Route
  // --------------------
  describe('Validation: Route/Parcours', () => {
    it('should not save if route has no points', async () => {
      spyOn(toast, 'error');

      component.name = 'Test Course';
      component.route = [];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
      component.minSpeed = 5;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Le parcours doit contenir au moins 2 points');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if route has only 1 point', async () => {
      spyOn(toast, 'error');

      component.name = 'Test Course';
      component.route = [{ latitude: 48.8566, longitude: 2.3522 }];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
      component.minSpeed = 5;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Le parcours doit contenir au moins 2 points');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });
  });

  // --------------------
  // Validation: Dates
  // --------------------
  describe('Validation: Dates', () => {
    beforeEach(() => {
      component.name = 'Test Course';
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.minSpeed = 5;
      component.highSpeed = 15;
    });

    it('should not save if startDate is missing', async () => {
      spyOn(toast, 'error');

      component.startDate = '';
      component.endDate = '2026-01-10T18:00';

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Veuillez sélectionner une date de début');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if endDate is missing', async () => {
      spyOn(toast, 'error');

      component.startDate = '2026-01-10T10:00';
      component.endDate = '';

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Veuillez sélectionner une date de fin');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if endDate is before startDate', async () => {
      spyOn(toast, 'error');

      component.startDate = '2026-01-15T10:00';
      component.endDate = '2026-01-10T18:00';

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('La date de fin doit être après la date de début');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if endDate equals startDate', async () => {
      spyOn(toast, 'error');

      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T10:00';

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('La date de fin doit être après la date de début');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if course starts before event', async () => {
      spyOn(toast, 'error');

      component.eventStartDate = '2026-01-10T00:00:00Z';
      component.startDate = '2026-01-09T10:00'; // Avant l'evenement
      component.endDate = '2026-01-15T18:00';

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith(
        "La course doit commencer après le début de l'événement",
      );
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if course ends after event', async () => {
      spyOn(toast, 'error');

      component.eventEndDate = '2026-01-20T23:59:59Z';
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-25T18:00'; // Apres l'evenement

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith(
        "La course doit se terminer avant la fin de l'événement",
      );
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });
  });

  // --------------------
  // Validation: Vitesses
  // --------------------
  describe('Validation: Vitesses', () => {
    beforeEach(() => {
      component.name = 'Test Course';
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
    });

    it('should not save if minSpeed is 0', async () => {
      spyOn(toast, 'error');

      component.minSpeed = 0;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Les vitesses doivent être supérieures à 0');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if highSpeed is 0', async () => {
      spyOn(toast, 'error');

      component.minSpeed = 5;
      component.highSpeed = 0;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Les vitesses doivent être supérieures à 0');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if minSpeed is negative', async () => {
      spyOn(toast, 'error');

      component.minSpeed = -5;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith('Les vitesses doivent être supérieures à 0');
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if highSpeed equals minSpeed', async () => {
      spyOn(toast, 'error');

      component.minSpeed = 10;
      component.highSpeed = 10;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith(
        'La vitesse maximale doit être supérieure à la vitesse minimale',
      );
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });

    it('should not save if highSpeed is less than minSpeed', async () => {
      spyOn(toast, 'error');

      component.minSpeed = 15;
      component.highSpeed = 10;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith(
        'La vitesse maximale doit être supérieure à la vitesse minimale',
      );
      expect(courseServiceMock.createCourse).not.toHaveBeenCalled();
    });
  });

  // --------------------
  // Happy Path: Creation reussie
  // --------------------
  describe('Creation reussie', () => {
    it('should call createCourse with valid data', async () => {
      spyOn(toast, 'success');

      component.name = 'Course Test';
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
      component.minSpeed = 5;
      component.highSpeed = 15;
      component.color = '#FF0000';

      await component.saveCourse();

      expect(courseServiceMock.createCourse).toHaveBeenCalled();
      const callArgs = courseServiceMock.createCourse.calls.mostRecent().args[0];
      expect(callArgs.name).toBe('Course Test');
      expect(callArgs.eventId).toBe(1);
      expect(callArgs.route.length).toBe(2);
      expect(callArgs.minSpeed).toBe(5);
      expect(callArgs.highSpeed).toBe(15);
      expect(callArgs.color).toBe('#FF0000');
    });

    it('should emit courseCreated and closed on success', async () => {
      spyOn(component.courseCreated, 'emit');
      spyOn(component.closed, 'emit');

      component.name = 'Course Test';
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
      component.minSpeed = 5;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(component.courseCreated.emit).toHaveBeenCalled();
      expect(component.closed.emit).toHaveBeenCalledWith(true);
    });
  });

  // --------------------
  // Gestion de la route
  // --------------------
  describe('Gestion de la route', () => {
    it('should calculate distance from route', () => {
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];

      const distance = component.calculatedDistance;

      expect(distance).toBeGreaterThanOrEqual(0);
      expect(typeof distance).toBe('number');
    });

    it('should return 0 distance for empty route', () => {
      component.route = [];

      expect(component.calculatedDistance).toBe(0);
    });

    it('should return 0 distance for single point', () => {
      component.route = [{ latitude: 48.8566, longitude: 2.3522 }];

      expect(component.calculatedDistance).toBe(0);
    });

    it('should remove last point from route', () => {
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
        { latitude: 48.8586, longitude: 2.3542 },
      ];

      component.removeLastPoint();

      expect(component.route.length).toBe(2);
      expect(component.route[1].latitude).toBe(48.8576);
    });

    it('should handle removeLastPoint on empty route', () => {
      component.route = [];

      component.removeLastPoint();

      expect(component.route.length).toBe(0);
    });

    it('should clear route when clearRoute is called', () => {
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.isRecordingRoute = true;

      component.clearRoute();

      expect(component.route.length).toBe(0);
      expect(component.isRecordingRoute).toBeFalse();
    });
  });

  // --------------------
  // Enregistrement de la route
  // --------------------
  describe('Enregistrement de la route', () => {
    it('should enable recording mode', () => {
      spyOn(toast, 'info');

      component.startRecordingRoute();

      expect(component.isRecordingRoute).toBeTrue();
      expect(component.route.length).toBe(0);
      expect(toast.info).toHaveBeenCalledWith('Cliquez sur la carte pour créer le parcours');
    });

    it('should disable recording mode', () => {
      spyOn(toast, 'success');
      component.isRecordingRoute = true;
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];

      component.stopRecordingRoute();

      expect(component.isRecordingRoute).toBeFalse();
      expect(toast.success).toHaveBeenCalled();
    });

    it('should clear route when starting new recording', () => {
      component.route = [{ latitude: 48.8566, longitude: 2.3522 }];

      component.startRecordingRoute();

      expect(component.route.length).toBe(0);
    });
  });

  // --------------------
  // Fermeture du modal
  // --------------------
  describe('Fermeture du modal', () => {
    it('should emit closed with false when closeModal is called', () => {
      spyOn(component.closed, 'emit');

      component.closeModal();

      expect(component.closed.emit).toHaveBeenCalledWith(false);
    });
  });

  // --------------------
  // Gestion des erreurs API
  // --------------------
  describe('Gestion des erreurs API', () => {
    it('should show error toast when API returns error', async () => {
      spyOn(toast, 'error');
      courseServiceMock.createCourse.and.returnValue(
        of({
          success: false,
          status: 500,
          data: null,
          error: { message: 'Erreur serveur', statusCode: 500 },
        }),
      );

      component.name = 'Course Test';
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
      component.minSpeed = 5;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith(
        'Erreur lors de la création de la course: Erreur serveur',
      );
    });

    it('should handle unknown error from API', async () => {
      spyOn(toast, 'error');
      courseServiceMock.createCourse.and.returnValue(
        of({ success: false, status: 500, data: null }),
      );

      component.name = 'Course Test';
      component.route = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3532 },
      ];
      component.startDate = '2026-01-10T10:00';
      component.endDate = '2026-01-10T18:00';
      component.minSpeed = 5;
      component.highSpeed = 15;

      await component.saveCourse();

      expect(toast.error).toHaveBeenCalledWith(
        'Erreur lors de la création de la course: Erreur inconnue',
      );
    });
  });
});
