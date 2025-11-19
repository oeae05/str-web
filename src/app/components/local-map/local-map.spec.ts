import { ComponentFixture, TestBed } from '@angular/core/testing'

import { LocalMapComponent } from './local-map'

describe('LocalMapComponent', () => {
  let component: LocalMapComponent
  let fixture: ComponentFixture<LocalMapComponent>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocalMapComponent],
    }).compileComponents()

    fixture = TestBed.createComponent(LocalMapComponent)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
