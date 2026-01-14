import { TestBed } from '@angular/core/testing';

import { RplService } from './rpl.service';

describe('RplService', () => {
  let service: RplService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RplService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
