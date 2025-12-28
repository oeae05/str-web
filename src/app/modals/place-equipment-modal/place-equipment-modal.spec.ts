import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { PlaceEquipmentModal } from './place-equipment-modal';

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
});
