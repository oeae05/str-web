import { ComponentFixture, TestBed } from '@angular/core/testing'
import { LocalMapComponent } from './local-map'

describe('LocalMapComponent', () => {
  let component: LocalMapComponent
  let fixture: ComponentFixture<LocalMapComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LocalMapComponent,
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(LocalMapComponent)
    component = fixture.componentInstance
    spyOn(component as unknown as { initMap: () => void }, 'initMap').and.callFake(() => undefined)
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})