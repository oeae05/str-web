import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { TeamDetails } from './team-details'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { provideRouter } from '@angular/router'

describe('TeamDetails', () => {
  let component: TeamDetails
  let fixture: ComponentFixture<TeamDetails>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamDetails],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(TeamDetails)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
