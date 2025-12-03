import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { EditMemberModal } from './edit-member-modal'

describe('EditMemberModal', () => {
  let component: EditMemberModal
  let fixture: ComponentFixture<EditMemberModal>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditMemberModal],

      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ]
    }).compileComponents()

    fixture = TestBed.createComponent(EditMemberModal)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
