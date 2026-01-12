import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventDetailsModal } from './event-details-modal';

describe('EventDetailsModal', () => {
  let component: EventDetailsModal;
  let fixture: ComponentFixture<EventDetailsModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventDetailsModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventDetailsModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
