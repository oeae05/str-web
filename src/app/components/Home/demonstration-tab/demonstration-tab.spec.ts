import { ComponentFixture, TestBed } from '@angular/core/testing'
import { HttpClientTestingModule } from '@angular/common/http/testing'
import { DemonstrationTab } from './demonstration-tab'

describe('DemonstrationTab', () => {
  let component: DemonstrationTab
  let fixture: ComponentFixture<DemonstrationTab>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemonstrationTab, HttpClientTestingModule],
    }).compileComponents()

    fixture = TestBed.createComponent(DemonstrationTab)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
