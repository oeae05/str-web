import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlaceEquipmentModal } from './place-equipment-modal';

describe('PlaceEquipmentModal', () => {
  let component: PlaceEquipmentModal;
  let fixture: ComponentFixture<PlaceEquipmentModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlaceEquipmentModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlaceEquipmentModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
