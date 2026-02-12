import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DemonstrationTab } from './demonstration-tab';
import { ActivatedRoute } from '@angular/router';

xdescribe('DemonstrationTab', () => {
  let component: DemonstrationTab;
  let fixture: ComponentFixture<DemonstrationTab>;

  beforeEach(async () => {
    // Clean up any existing map containers before starting
    const existingMapContainer = document.getElementById('map');
    if (existingMapContainer) {
      existingMapContainer.remove();
    }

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

  afterEach(() => {
    fixture.destroy();
    // Clean up any Leaflet map containers
    const mapContainer = document.getElementById('map');
    if (mapContainer) {
      mapContainer.remove();
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
