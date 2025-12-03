import { ComponentFixture, TestBed } from '@angular/core/testing'

import { TeamManagement } from './team-management'
import { provideHttpClientTesting } from '@angular/common/http/testing'

describe('TeamManagement', () => {
  let component: TeamManagement
  let fixture: ComponentFixture<TeamManagement>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamManagement, provideHttpClientTesting()],
    }).compileComponents()

    fixture = TestBed.createComponent(TeamManagement)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
