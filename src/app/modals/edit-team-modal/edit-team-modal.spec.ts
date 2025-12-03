import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { EditTeamModal } from './edit-team-modal'
import { provideHttpClientTesting } from '@angular/common/http/testing'

describe('EditTeamModal', () => {
  let component: EditTeamModal
  let fixture: ComponentFixture<EditTeamModal>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditTeamModal],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(EditTeamModal)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
