import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DemonstrationTab } from './demonstration-tab';
import { ActivatedRoute } from '@angular/router';

describe('DemonstrationTab', () => {
  let component: DemonstrationTab;
  let fixture: ComponentFixture<DemonstrationTab>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemonstrationTab, HttpClientTestingModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => '123', // or any other mock value
              },
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DemonstrationTab);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
