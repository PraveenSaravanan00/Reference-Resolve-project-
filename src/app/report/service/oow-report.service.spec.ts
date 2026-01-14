import { TestBed } from '@angular/core/testing';

import { OowReportService } from './oow-report.service';

describe('OowReportService', () => {
  let service: OowReportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OowReportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
