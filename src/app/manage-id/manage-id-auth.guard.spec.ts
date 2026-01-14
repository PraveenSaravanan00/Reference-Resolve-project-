import { TestBed } from '@angular/core/testing';

import { ManageIdAuthGuard } from './manage-id-auth.guard';

describe('ManageIdAuthGuard', () => {
  let guard: ManageIdAuthGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(ManageIdAuthGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
