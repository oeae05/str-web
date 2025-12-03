import { ComponentFixture, TestBed } from '@angular/core/testing'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import { EmployeeManagement } from './employee-management'

describe('EmployeeManagement', () => {
  let component: EmployeeManagement
  let fixture: ComponentFixture<EmployeeManagement>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeManagement],

      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(EmployeeManagement)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
