import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamsTab } from './teams-tab';

describe('TeamsTab', () => {
  let component: TeamsTab;
  let fixture: ComponentFixture<TeamsTab>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamsTab]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeamsTab);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
