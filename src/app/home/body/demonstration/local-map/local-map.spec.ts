import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LocalMapComponent } from './local-map';
import { MapService } from '@services/map/map.service';
import { SimpleChange } from '@angular/core';

describe('LocalMapComponent', () => {
  let component: LocalMapComponent;
  let fixture: ComponentFixture<LocalMapComponent>;
  let mapServiceMock: jasmine.SpyObj<MapService>;

  beforeEach(async () => {
    mapServiceMock = jasmine.createSpyObj('MapService', ['setMap', 'addPOIMarkers']);

    await TestBed.configureTestingModule({
      imports: [LocalMapComponent],
      providers: [{ provide: MapService, useValue: mapServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(LocalMapComponent);
    component = fixture.componentInstance;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    spyOn<any>(component, 'initMap').and.stub();

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize map on AfterViewInit', () => {
    // initMap is already spied on in beforeEach, retrieve the existing spy
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const initMapSpy = (component as any).initMap as jasmine.Spy;
    initMapSpy.calls.reset();

    component.ngAfterViewInit();

    expect(initMapSpy).toHaveBeenCalled();
  });

  it('should recreate vector layer when searchQuery changes', () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    component['map'] = { remove: jasmine.createSpy(), removeLayer: jasmine.createSpy() } as any;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    component['vectorLayer'] = {} as any;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const removeLayerSpy = (component as any).map.removeLayer;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    spyOn<any>(component, 'createVectorLayer').and.stub();

    component.ngOnChanges({
      searchQuery: new SimpleChange('', 'rue', false),
    });

    expect(removeLayerSpy).toHaveBeenCalled();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect((component as any).createVectorLayer).toHaveBeenCalled();
    expect(mapServiceMock.addPOIMarkers).toHaveBeenCalled();
  });

  it('should clean map on destroy', () => {
    const removeSpy = jasmine.createSpy();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    component['map'] = { remove: removeSpy } as any;

    component.ngOnDestroy();

    expect(removeSpy).toHaveBeenCalled();
    expect(mapServiceMock.setMap).toHaveBeenCalledWith(null);
  });
});
