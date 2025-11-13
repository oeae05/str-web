import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocalMap } from './local-map';

describe('LocalMap', () => {
  let component: LocalMap;
  let fixture: ComponentFixture<LocalMap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocalMap]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LocalMap);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
