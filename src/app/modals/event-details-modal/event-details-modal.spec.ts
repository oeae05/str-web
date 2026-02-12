import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { EventDetailsModal } from './event-details-modal';
import { provideRouter } from '@angular/router';
import { IDemonstration } from '@interfaces/response-types';

describe('EventDetailsModal', () => {
  let component: EventDetailsModal;
  let fixture: ComponentFixture<EventDetailsModal>;

  const mockDemonstration: IDemonstration = {
    id: 1,
    title: 'Concert Test',
    description: 'Description du concert',
    startDate: '2024-06-15T10:00:00.000Z',
    endDate: '2024-06-15T22:00:00.000Z',
    status: 'EN_ATTENTE',
    courses: [],
    zones: [],
    createdAt: '',
    updatedAt: '',
    equipmentPlacements: [],
    teams: [],
    interestPoints: [],
    warningPoints: [],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventDetailsModal],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EventDetailsModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('startEditing', () => {
    beforeEach(() => {
      component.demonstration = { ...mockDemonstration };
    });

    it('should set editingField to the provided field', () => {
      component.startEditing('title');
      expect(component.editingField).toBe('title');
    });

    it('should populate editValues with title when editing title', () => {
      component.startEditing('title');
      expect(component.editValues['title']).toBe('Concert Test');
    });

    it('should populate editValues with description when editing description', () => {
      component.startEditing('description');
      expect(component.editValues['description']).toBe('Description du concert');
    });

    it('should handle empty description gracefully', () => {
      component.demonstration = { ...mockDemonstration, description: '' };
      component.startEditing('description');
      expect(component.editValues['description']).toBe('');
    });

    it('should handle null description gracefully', () => {
      component.demonstration = { ...mockDemonstration, description: null as unknown as string };
      component.startEditing('description');
      expect(component.editValues['description']).toBe('');
    });

    it('should populate editValues with formatted startDate when editing startDate', () => {
      component.startEditing('startDate');
      // Format attendu: YYYY-MM-DDTHH:mm (pour input datetime-local)
      expect(component.editValues['startDate']).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    });

    it('should populate editValues with formatted endDate when editing endDate', () => {
      component.startEditing('endDate');
      expect(component.editValues['endDate']).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    });

    it('should populate editValues with status when editing status', () => {
      component.startEditing('status');
      expect(component.editValues['status']).toBe('EN_ATTENTE');
    });

    it('should NOT start editing when demonstration is null', () => {
      component.demonstration = null;
      component.startEditing('title');
      expect(component.editingField).toBeNull();
    });
  });

  describe('cancelEditing', () => {
    it('should reset editingField to null', () => {
      component.editingField = 'title';
      component.cancelEditing();
      expect(component.editingField).toBeNull();
    });
  });

  describe('closeModal', () => {
    it('should emit closed event', () => {
      spyOn(component.closed, 'emit');
      component.closeModal();
      expect(component.closed.emit).toHaveBeenCalled();
    });
  });

  describe('formatDateForInput (private method)', () => {
    // Test via startEditing qui utilise formatDateForInput en interne
    beforeEach(() => {
      component.demonstration = { ...mockDemonstration };
    });

    it('should format ISO date to datetime-local format', () => {
      component.demonstration!.startDate = '2024-12-25T14:30:00.000Z';
      component.startEditing('startDate');
      // Le format doit etre YYYY-MM-DDTHH:mm
      const formatted = component.editValues['startDate'];
      expect(formatted.length).toBe(16); // "2024-12-25T14:30" = 16 caracteres
      expect(formatted).toContain('T');
    });

    it('should preserve time precision correctly', () => {
      component.demonstration!.startDate = '2024-06-15T08:45:00.000Z';
      component.startEditing('startDate');
      const formatted = component.editValues['startDate'];
      expect(formatted).toContain('08:45');
    });
  });

  describe('deleteEvent', () => {
    beforeEach(() => {
      component.demonstration = { ...mockDemonstration };
    });

    it('should NOT delete when demonstration is null', () => {
      component.demonstration = null;
      spyOn(window, 'confirm');
      component.deleteEvent();
      expect(window.confirm).not.toHaveBeenCalled();
    });

    it('should ask for confirmation before deleting', () => {
      spyOn(window, 'confirm').and.returnValue(false);
      component.deleteEvent();
      expect(window.confirm).toHaveBeenCalled();
    });

    it('should NOT proceed with deletion if user cancels', () => {
      spyOn(window, 'confirm').and.returnValue(false);
      spyOn(component.closed, 'emit');
      component.deleteEvent();
      // Le modal ne doit pas se fermer si l'utilisateur annule
      expect(component.closed.emit).not.toHaveBeenCalled();
    });
  });
});
