import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AllDemonstration } from './all-demonstration';

describe('AllDemonstration', () => {
  let component: AllDemonstration;
  let fixture: ComponentFixture<AllDemonstration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AllDemonstration]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AllDemonstration);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
