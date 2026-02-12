import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { DemonstrationFilter } from './demonstration-filter';
import { IDemonstrationFilter } from '@interfaces/demonstration-filter';

describe('DemonstrationFilter', () => {
  let component: DemonstrationFilter;
  let fixture: ComponentFixture<DemonstrationFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemonstrationFilter],
    }).compileComponents();

    fixture = TestBed.createComponent(DemonstrationFilter);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('filterForm', () => {
    it('should initialize with empty values', () => {
      expect(component.filterForm.value).toEqual({
        name: '',
        startDate: '',
        endDate: '',
      });
    });

    it('should emit filterChanged after debounce delay (300ms)', fakeAsync(() => {
      const emittedValues: IDemonstrationFilter[] = [];
      component.filterChanged.subscribe((value) => emittedValues.push(value));

      component.filterForm.patchValue({ name: 'test' });

      // Avant le debounce, aucune émission
      tick(200);
      expect(emittedValues.length).toBe(0);

      // Après le debounce, l'émission doit avoir lieu
      tick(150);
      expect(emittedValues.length).toBe(1);
      expect(emittedValues[0].name).toBe('test');
    }));

    it('should NOT emit twice for identical consecutive values (distinctUntilChanged)', fakeAsync(() => {
      const emittedValues: IDemonstrationFilter[] = [];
      component.filterChanged.subscribe((value) => emittedValues.push(value));

      component.filterForm.patchValue({ name: 'test' });
      tick(350);

      // Deuxième patch avec la même valeur
      component.filterForm.patchValue({ name: 'test' });
      tick(350);

      expect(emittedValues.length).toBe(1);
    }));

    it('should emit with null values replaced by empty strings', fakeAsync(() => {
      let emittedValue: IDemonstrationFilter | null = null;
      component.filterChanged.subscribe((value) => (emittedValue = value));

      component.filterForm.patchValue({ name: null, startDate: null, endDate: null });
      tick(350);

      expect(emittedValue).not.toBeNull();
      expect(emittedValue!.name).toBe('');
      expect(emittedValue!.startDate).toBe('');
      expect(emittedValue!.endDate).toBe('');
    }));
  });

  describe('resetFilter', () => {
    it('should reset all fields to empty strings', fakeAsync(() => {
      component.filterForm.patchValue({
        name: 'Test Event',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
      });
      tick(350);

      component.resetFilter();

      expect(component.filterForm.value).toEqual({
        name: '',
        startDate: '',
        endDate: '',
      });
    }));

    it('should trigger filterChanged emission after reset', fakeAsync(() => {
      const emittedValues: IDemonstrationFilter[] = [];
      component.filterChanged.subscribe((value) => emittedValues.push(value));

      component.filterForm.patchValue({ name: 'Test' });
      tick(350);

      component.resetFilter();
      tick(350);

      expect(emittedValues.length).toBe(2);
      expect(emittedValues[1]).toEqual({
        name: '',
        startDate: '',
        endDate: '',
      });
    }));
  });
});
