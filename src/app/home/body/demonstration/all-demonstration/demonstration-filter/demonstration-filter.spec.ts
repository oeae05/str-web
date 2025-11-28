import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DemonstrationFilter } from './demonstration-filter';

describe('DemonstrationFilter', () => {
  let component: DemonstrationFilter;
  let fixture: ComponentFixture<DemonstrationFilter>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemonstrationFilter]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DemonstrationFilter);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
