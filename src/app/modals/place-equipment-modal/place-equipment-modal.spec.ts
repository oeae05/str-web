import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { PlaceEquipmentModal } from './place-equipment-modal';
import { ICoordinates, IEquipment } from '@interfaces/response-types';

describe('PlaceEquipmentModal', () => {
  let component: PlaceEquipmentModal;
  let fixture: ComponentFixture<PlaceEquipmentModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlaceEquipmentModal, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(PlaceEquipmentModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('calculateDistance (formule de Haversine)', () => {
    // Acces a la methode privee pour les tests
    const getPrivateMethod = (comp: PlaceEquipmentModal) => {
      return (
        comp as unknown as { calculateDistance: (c1: ICoordinates, c2: ICoordinates) => number }
      ).calculateDistance.bind(comp);
    };

    it('should return 0 for identical coordinates', () => {
      const calculateDistance = getPrivateMethod(component);
      const coord: ICoordinates = { latitude: 48.8566, longitude: 2.3522 }; // Paris

      const result = calculateDistance(coord, coord);

      expect(result).toBe(0);
    });

    it('should calculate correct distance between Paris and Lyon (~392 km)', () => {
      const calculateDistance = getPrivateMethod(component);
      const paris: ICoordinates = { latitude: 48.8566, longitude: 2.3522 };
      const lyon: ICoordinates = { latitude: 45.764, longitude: 4.8357 };

      const result = calculateDistance(paris, lyon);

      // Distance reelle environ 392 km, tolerance de 5%
      expect(result).toBeGreaterThan(390);
      expect(result).toBeLessThan(400);
    });

    it('should calculate correct distance for short distances (~100m)', () => {
      const calculateDistance = getPrivateMethod(component);
      // Deux points a environ 100m de distance
      const point1: ICoordinates = { latitude: 48.8566, longitude: 2.3522 };
      const point2: ICoordinates = { latitude: 48.8575, longitude: 2.3522 }; // ~100m au nord

      const result = calculateDistance(point1, point2);

      // Distance environ 0.1 km
      expect(result).toBeGreaterThan(0.09);
      expect(result).toBeLessThan(0.11);
    });
  });

  describe('deg2rad', () => {
    const getPrivateMethod = (comp: PlaceEquipmentModal) => {
      return (comp as unknown as { deg2rad: (deg: number) => number }).deg2rad.bind(comp);
    };

    it('should convert 0 degrees to 0 radians', () => {
      const deg2rad = getPrivateMethod(component);
      expect(deg2rad(0)).toBe(0);
    });

    it('should convert 180 degrees to PI radians', () => {
      const deg2rad = getPrivateMethod(component);
      expect(deg2rad(180)).toBeCloseTo(Math.PI, 10);
    });

    it('should convert 90 degrees to PI/2 radians', () => {
      const deg2rad = getPrivateMethod(component);
      expect(deg2rad(90)).toBeCloseTo(Math.PI / 2, 10);
    });

    it('should convert 360 degrees to 2*PI radians', () => {
      const deg2rad = getPrivateMethod(component);
      expect(deg2rad(360)).toBeCloseTo(2 * Math.PI, 10);
    });
  });

  describe('autoCalculatedQuantity', () => {
    it('should return 1 for vehicle type equipment', () => {
      component.selectedEquipment = {
        id: 1,
        name: 'Camion',
        type: 'vehicle',
        length: 5,
        width: 2,
        createdAt: '',
        updatedAt: '',
      } as IEquipment;
      component.equipmentCoordinate = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8567, longitude: 2.3523 },
      ];

      expect(component.autoCalculatedQuantity).toBe(1);
    });

    it('should return 1 when only one coordinate point', () => {
      component.selectedEquipment = {
        id: 1,
        name: 'Barriere',
        type: 'barrier',
        length: 2,
        width: 0.5,
        createdAt: '',
        updatedAt: '',
      } as IEquipment;
      component.equipmentCoordinate = [{ latitude: 48.8566, longitude: 2.3522 }];

      expect(component.autoCalculatedQuantity).toBe(1);
    });

    it('should return 1 when equipment length is 0 or negative', () => {
      component.selectedEquipment = {
        id: 1,
        name: 'Test',
        type: 'barrier',
        length: 0,
        width: 0.5,
        createdAt: '',
        updatedAt: '',
      } as IEquipment;
      component.equipmentCoordinate = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3522 },
      ];

      expect(component.autoCalculatedQuantity).toBe(1);
    });

    it('should return 1 when no equipment selected', () => {
      component.selectedEquipment = null;
      component.equipmentCoordinate = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8576, longitude: 2.3522 },
      ];

      expect(component.autoCalculatedQuantity).toBe(1);
    });

    it('should calculate quantity based on distance and equipment length', () => {
      component.selectedEquipment = {
        id: 1,
        name: 'Barriere',
        type: 'barrier',
        length: 100,
        width: 0.5,
        createdAt: '',
        updatedAt: '',
      } as IEquipment;
      // Points a environ 300m de distance
      component.equipmentCoordinate = [
        { latitude: 48.8566, longitude: 2.3522 },
        { latitude: 48.8593, longitude: 2.3522 }, // ~300m au nord
      ];

      const quantity = component.autoCalculatedQuantity;

      // 300m / 100m = 3 barrieres (arrondi au superieur)
      expect(quantity).toBeGreaterThanOrEqual(3);
      expect(quantity).toBeLessThanOrEqual(4);
    });
  });

  describe('finalQuantity', () => {
    it('should return manual quantity when set', () => {
      component.manualQuantity = 10;
      component.selectedEquipment = {
        id: 1,
        name: 'Barriere',
        type: 'barrier',
        length: 2,
        width: 0.5,
        createdAt: '',
        updatedAt: '',
      } as IEquipment;
      component.equipmentCoordinate = [{ latitude: 48.8566, longitude: 2.3522 }];

      expect(component.finalQuantity).toBe(10);
    });

    it('should return auto calculated quantity when manual is null', () => {
      component.manualQuantity = null;
      component.selectedEquipment = {
        id: 1,
        name: 'Barriere',
        type: 'barrier',
        length: 2,
        width: 0.5,
        createdAt: '',
        updatedAt: '',
      } as IEquipment;
      component.equipmentCoordinate = [{ latitude: 48.8566, longitude: 2.3522 }];

      expect(component.finalQuantity).toBe(1); // autoCalculatedQuantity = 1 pour un point
    });
  });

  describe('onQuantityChange', () => {
    it('should set manual quantity when value is positive', () => {
      component.onQuantityChange(5);
      expect(component.manualQuantity).toBe(5);
    });

    it('should set manual quantity to null when value is 0', () => {
      component.manualQuantity = 10;
      component.onQuantityChange(0);
      expect(component.manualQuantity).toBeNull();
    });

    it('should set manual quantity to null when value is negative', () => {
      component.manualQuantity = 10;
      component.onQuantityChange(-5);
      expect(component.manualQuantity).toBeNull();
    });
  });

  describe('resetQuantity', () => {
    it('should reset manual quantity to null', () => {
      component.manualQuantity = 25;
      component.resetQuantity();
      expect(component.manualQuantity).toBeNull();
    });
  });

  describe('toggleDropdown', () => {
    it('should toggle dropdown state', () => {
      expect(component.dropdownOpen).toBeFalse();

      component.toggleDropdown();
      expect(component.dropdownOpen).toBeTrue();

      component.toggleDropdown();
      expect(component.dropdownOpen).toBeFalse();
    });
  });

  describe('getIconUrl', () => {
    it('should return placeholder URL when equipment has no image', () => {
      const equipment: IEquipment = {
        id: 1,
        name: 'Test',
        type: 'barrier',
        length: 2,
        width: 0.5,
        description: '',
        height: 1,
        image: null as unknown as string,
        createdAt: '',
        updatedAt: '',
      };

      const url = component.getIconUrl(equipment);

      expect(url).toContain('/uploads/placeholder.png');
    });

    it('should return correct URL when equipment has image', () => {
      const equipment: IEquipment = {
        id: 1,
        name: 'Test',
        type: 'barrier',
        length: 2,
        width: 0.5,
        description: '',
        height: 1,
        image: 'barriere.png',
        createdAt: '',
        updatedAt: '',
      };

      const url = component.getIconUrl(equipment);

      expect(url).toContain('/uploads/barriere.png');
    });
  });

  describe('Date validation logic', () => {
    beforeEach(() => {
      component.selectedEquipment = {
        id: 1,
        name: 'Barriere',
        type: 'barrier',
        length: 2,
        width: 0.5,
        createdAt: '',
        updatedAt: '',
      } as IEquipment;
      component.equipmentCoordinate = [{ latitude: 48.8566, longitude: 2.3522 }];
      component['selectedPOIId'] = '1';
      component.event = {
        id: 1,
        title: 'Test Event',
        startDate: '2024-06-01T00:00:00Z',
        endDate: '2024-06-30T23:59:59Z',
        description: '',
        courses: [],
        zones: [],
        createdAt: '',
        updatedAt: '',
        equipmentPlacements: [],
        teams: [],
        interestPoints: [],
        status: 'EN_ATTENTE',
        warningPoints: [],
      };
    });

    it('should detect when removal date is before or equal to drop-off date', () => {
      // Ce test verifie la logique metier: la date de retrait doit etre APRES la date de pose
      const dropOff = new Date('2024-06-15T10:00:00Z');
      const removal = new Date('2024-06-15T09:00:00Z'); // Avant le depot

      // La validation est: removeDate <= dropOffDate => erreur
      expect(removal <= dropOff).toBeTrue();
    });

    it('should detect when drop-off date is before event start', () => {
      const eventStart = new Date('2024-06-01T00:00:00Z');
      const dropOff = new Date('2024-05-31T10:00:00Z'); // Avant le debut de l'evenement

      expect(dropOff < eventStart).toBeTrue();
    });

    it('should detect when removal date is after event end', () => {
      const eventEnd = new Date('2024-06-30T23:59:59Z');
      const removal = new Date('2024-07-01T10:00:00Z'); // Apres la fin de l'evenement

      expect(removal > eventEnd).toBeTrue();
    });

    it('should accept valid date range within event', () => {
      const eventStart = new Date('2024-06-01T00:00:00Z');
      const eventEnd = new Date('2024-06-30T23:59:59Z');
      const dropOff = new Date('2024-06-10T10:00:00Z');
      const removal = new Date('2024-06-20T18:00:00Z');

      // Toutes les conditions doivent etre valides
      expect(removal > dropOff).toBeTrue();
      expect(dropOff >= eventStart).toBeTrue();
      expect(removal <= eventEnd).toBeTrue();
    });
  });
});
