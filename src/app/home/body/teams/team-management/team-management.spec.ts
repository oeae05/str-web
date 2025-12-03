import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { TeamManagement } from './team-management'

describe('TeamManagement', () => {
  let component: TeamManagement
  let fixture: ComponentFixture<TeamManagement>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamManagement],

      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(TeamManagement)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
