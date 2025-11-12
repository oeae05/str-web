import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserTab } from './user-tab';

describe('UserTab', () => {
  let component: UserTab;
  let fixture: ComponentFixture<UserTab>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserTab]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserTab);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
