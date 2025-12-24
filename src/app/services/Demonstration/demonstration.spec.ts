import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { DemonstrationService } from './demonstration';

describe('DemonstrationService', () => {
  let service: DemonstrationService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [DemonstrationService],
    });
    service = TestBed.inject(DemonstrationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
