import { ComponentFixture, TestBed } from '@angular/core/testing'

import { TeamsTab } from './teams-tab'
import { provideHttpClientTesting } from '@angular/common/http/testing'

describe('TeamsTab', () => {
  let component: TeamsTab
  let fixture: ComponentFixture<TeamsTab>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamsTab, provideHttpClientTesting()],
    }).compileComponents()

    fixture = TestBed.createComponent(TeamsTab)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
