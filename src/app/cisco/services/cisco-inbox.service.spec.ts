import { TestBed } from '@angular/core/testing';

import { CiscoInboxService } from './cisco-inbox.service';

describe('CiscoInboxService', () => {
  let service: CiscoInboxService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CiscoInboxService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
