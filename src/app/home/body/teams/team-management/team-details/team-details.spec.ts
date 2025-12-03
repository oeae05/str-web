import { ComponentFixture, TestBed } from '@angular/core/testing'

import { TeamDetails } from './team-details'
import { provideHttpClientTesting } from '@angular/common/http/testing'

describe('TeamDetails', () => {
  let component: TeamDetails
  let fixture: ComponentFixture<TeamDetails>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamDetails, provideHttpClientTesting()],
    }).compileComponents()

    fixture = TestBed.createComponent(TeamDetails)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
