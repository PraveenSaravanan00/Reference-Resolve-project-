import { TestBed } from '@angular/core/testing';

import { PosReportService } from './pos-report.service';

describe('PosReportService', () => {
  let service: PosReportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PosReportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
