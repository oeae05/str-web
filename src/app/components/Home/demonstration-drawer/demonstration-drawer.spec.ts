import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemonstrationDrawer } from './demonstration-drawer';

describe('DemonstrationDrawer', () => {
  let component: DemonstrationDrawer;
  let fixture: ComponentFixture<DemonstrationDrawer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemonstrationDrawer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DemonstrationDrawer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
