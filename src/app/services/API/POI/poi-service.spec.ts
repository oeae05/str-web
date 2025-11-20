import { TestBed } from '@angular/core/testing'
import { HttpClientTestingModule } from '@angular/common/http/testing'

import { PoiService } from './poi-service'

describe('PoiService', () => {
  let service: PoiService

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    })
    service = TestBed.inject(PoiService)
  })

  it('should be created', () => {
    expect(service).toBeTruthy()
  })
})
