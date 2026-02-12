import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CourseListModal } from './course-list-modal';
import { CourseService } from '@services/Course/course.service';
import { ICourse } from '@interfaces/response-types';
import { of, throwError } from 'rxjs';
import { toast } from 'ngx-sonner';

describe('CourseListModal', () => {
  let component: CourseListModal;
  let fixture: ComponentFixture<CourseListModal>;
  let courseServiceMock: jasmine.SpyObj<CourseService>;

  const mockCourse: ICourse = {
    id: 1,
    eventId: 1,
    name: 'Course Test',
    route: [
      { latitude: 48.8566, longitude: 2.3522 },
      { latitude: 48.8576, longitude: 2.3532 },
    ],
    startDate: '2026-01-10T10:00:00Z',
    endDate: '2026-01-10T18:00:00Z',
    color: '#FF0000',
    distance: 10.5,
    minSpeed: 5,
    highSpeed: 15,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };

  beforeEach(async () => {
    courseServiceMock = jasmine.createSpyObj('CourseService', ['deleteCourse']);
    courseServiceMock.deleteCourse.and.returnValue(of({ success: true, status: 200, data: null }));

    await TestBed.configureTestingModule({
      imports: [CourseListModal],
      providers: [{ provide: CourseService, useValue: courseServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(CourseListModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // --------------------
  // modalTitle getter
  // --------------------
  describe('modalTitle', () => {
    it('should return "Supprimer des parcours" when mode is delete', () => {
      component.mode = 'delete';

      expect(component.modalTitle).toBe('Supprimer des parcours');
    });

    it('should return "Modifier un parcours" when mode is edit', () => {
      component.mode = 'edit';

      expect(component.modalTitle).toBe('Modifier un parcours');
    });

    it('should return "Sélectionner un parcours" when mode is select', () => {
      component.mode = 'select';

      expect(component.modalTitle).toBe('Sélectionner un parcours');
    });

    it('should default to select mode title', () => {
      // Mode par defaut
      expect(component.modalTitle).toBe('Sélectionner un parcours');
    });
  });

  // --------------------
  // closeModal
  // --------------------
  describe('closeModal', () => {
    it('should emit closed event', () => {
      spyOn(component.closed, 'emit');

      component.closeModal();

      expect(component.closed.emit).toHaveBeenCalled();
    });
  });

  // --------------------
  // onCourseClick
  // --------------------
  describe('onCourseClick', () => {
    it('should emit courseEditSelected when mode is edit', () => {
      spyOn(component.courseEditSelected, 'emit');
      component.mode = 'edit';

      component.onCourseClick(mockCourse);

      expect(component.courseEditSelected.emit).toHaveBeenCalledWith(mockCourse);
    });

    it('should emit courseSelected when mode is select', () => {
      spyOn(component.courseSelected, 'emit');
      component.mode = 'select';

      component.onCourseClick(mockCourse);

      expect(component.courseSelected.emit).toHaveBeenCalledWith(mockCourse);
    });

    it('should emit courseSelected when mode is delete', () => {
      spyOn(component.courseSelected, 'emit');
      component.mode = 'delete';

      component.onCourseClick(mockCourse);

      expect(component.courseSelected.emit).toHaveBeenCalledWith(mockCourse);
    });
  });

  // --------------------
  // deleteCourse
  // --------------------
  describe('deleteCourse', () => {
    let mockEvent: Event;

    beforeEach(() => {
      mockEvent = {
        stopPropagation: jasmine.createSpy('stopPropagation'),
      } as unknown as Event;
      component.courses = [mockCourse, { ...mockCourse, id: 2, name: 'Course 2' }];
    });

    it('should stop event propagation', () => {
      spyOn(window, 'confirm').and.returnValue(false);

      component.deleteCourse(mockCourse, mockEvent);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
    });

    it('should not delete if user cancels confirmation', () => {
      spyOn(window, 'confirm').and.returnValue(false);

      component.deleteCourse(mockCourse, mockEvent);

      expect(courseServiceMock.deleteCourse).not.toHaveBeenCalled();
    });

    it('should call deleteCourse API if user confirms', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(toast, 'success');

      component.deleteCourse(mockCourse, mockEvent);

      expect(courseServiceMock.deleteCourse).toHaveBeenCalledWith(1);
    });

    it('should remove course from list on success', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(toast, 'success');

      component.deleteCourse(mockCourse, mockEvent);

      expect(component.courses.length).toBe(1);
      expect(component.courses[0].id).toBe(2);
    });

    it('should emit courseDeleted on success', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(toast, 'success');
      spyOn(component.courseDeleted, 'emit');

      component.deleteCourse(mockCourse, mockEvent);

      expect(component.courseDeleted.emit).toHaveBeenCalledWith(1);
    });

    it('should show success toast on delete', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(toast, 'success');

      component.deleteCourse(mockCourse, mockEvent);

      expect(toast.success).toHaveBeenCalledWith('Parcours "Course Test" supprimé avec succès');
    });

    it('should show error toast when API returns error', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(toast, 'error');
      courseServiceMock.deleteCourse.and.returnValue(
        of({
          success: false,
          status: 500,
          data: null,
          error: { message: 'Erreur serveur', statusCode: 500 },
        }),
      );

      component.deleteCourse(mockCourse, mockEvent);

      expect(toast.error).toHaveBeenCalledWith(
        'Erreur lors de la suppression du parcours: Erreur serveur',
      );
    });

    it('should show generic error toast when API throws', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(toast, 'error');
      courseServiceMock.deleteCourse.and.returnValue(throwError(() => new Error('Network error')));

      component.deleteCourse(mockCourse, mockEvent);

      expect(toast.error).toHaveBeenCalledWith('Erreur lors de la suppression du parcours');
    });

    it('should not remove course from list on API error', () => {
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(toast, 'error');
      courseServiceMock.deleteCourse.and.returnValue(
        of({ success: false, status: 500, data: null }),
      );

      const initialLength = component.courses.length;
      component.deleteCourse(mockCourse, mockEvent);

      expect(component.courses.length).toBe(initialLength);
    });

    it('should include course name in confirmation message', () => {
      const confirmSpy = spyOn(window, 'confirm').and.returnValue(false);

      component.deleteCourse(mockCourse, mockEvent);

      expect(confirmSpy).toHaveBeenCalledWith(
        'Êtes-vous sûr de vouloir supprimer le parcours "Course Test" ?',
      );
    });
  });

  // --------------------
  // Cas limite: liste vide
  // --------------------
  describe('Liste vide', () => {
    it('should handle empty courses array', () => {
      component.courses = [];

      expect(component.courses.length).toBe(0);
      expect(component.modalTitle).toBeDefined();
    });
  });
});
