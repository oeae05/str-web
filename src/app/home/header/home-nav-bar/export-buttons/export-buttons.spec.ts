import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { ExportButtons } from './export-buttons';

describe('ExportButtons', () => {
  let component: ExportButtons;
  let fixture: ComponentFixture<ExportButtons>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExportButtons, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ExportButtons);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
