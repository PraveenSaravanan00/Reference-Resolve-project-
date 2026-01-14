import { TestBed } from '@angular/core/testing';

import { AposValidationService } from './apos-validation.service';

describe('AposValidationService', () => {
  let service: AposValidationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AposValidationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
