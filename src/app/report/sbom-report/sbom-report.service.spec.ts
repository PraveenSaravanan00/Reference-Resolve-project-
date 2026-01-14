import { TestBed } from '@angular/core/testing';

import { SbomReportService } from './sbom-report.service';

describe('SbomReportService', () => {
  let service: SbomReportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SbomReportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
