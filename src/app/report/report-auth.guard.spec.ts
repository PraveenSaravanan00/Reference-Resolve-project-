import { TestBed } from '@angular/core/testing';

import { ReportAuthGuard } from './report-auth.guard';

describe('ReportAuthGuard', () => {
  let guard: ReportAuthGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(ReportAuthGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
