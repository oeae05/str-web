import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditTeamModal } from './edit-team-modal';

describe('EditTeamModal', () => {
  let component: EditTeamModal;
  let fixture: ComponentFixture<EditTeamModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditTeamModal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditTeamModal);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
