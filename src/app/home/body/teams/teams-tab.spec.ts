import { ComponentFixture, TestBed } from '@angular/core/testing'
import { TeamsTab } from './teams-tab'
import { provideHttpClient } from '@angular/common/http'
import { provideHttpClientTesting } from '@angular/common/http/testing'
import {RouterTestingModule} from '@angular/router/testing'
import {RouterModule} from '@angular/router';
import {provideRouter} from '@angular/router';


describe('TeamsTab', () => {
  let component: TeamsTab
  let fixture: ComponentFixture<TeamsTab>

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TeamsTab,
        RouterTestingModule,
        RouterModule
      ],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([])
      ],
    }).compileComponents()

    fixture = TestBed.createComponent(TeamsTab)
    component = fixture.componentInstance
    fixture.detectChanges()
  })

  it('should create', () => {
    expect(component).toBeTruthy()
  })
})
