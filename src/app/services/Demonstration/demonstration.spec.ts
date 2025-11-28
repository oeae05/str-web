import { TestBed } from '@angular/core/testing';

import { Demonstration } from './demonstration';

describe('Demonstration', () => {
  let service: Demonstration;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Demonstration);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
