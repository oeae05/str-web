import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { HomeNavBar } from './home-nav-bar';

describe('HomeNavBar', () => {
  let component: HomeNavBar;
  let fixture: ComponentFixture<HomeNavBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeNavBar, RouterTestingModule, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeNavBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
