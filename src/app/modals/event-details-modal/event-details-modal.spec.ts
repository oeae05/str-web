import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { EventDetailsModal } from './event-details-modal';
import { provideRouter } from '@angular/router';

describe('EventDetailsModal', () => {
  let component: EventDetailsModal;
  let fixture: ComponentFixture<EventDetailsModal>;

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
});
