import { TestBed } from '@angular/core/testing';

import { LayoutAuthGuard } from './layout-auth.guard';

describe('LayoutAuthGuard', () => {
  let guard: LayoutAuthGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(LayoutAuthGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
