import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { SyncModal } from './sync-modal';

describe('SyncModal', () => {
  let component: SyncModal;
  let fixture: ComponentFixture<SyncModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SyncModal, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(SyncModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
