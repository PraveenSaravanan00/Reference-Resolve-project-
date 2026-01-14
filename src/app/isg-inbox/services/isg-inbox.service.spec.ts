import { TestBed } from '@angular/core/testing';

import { IsgInboxService } from './isg-inbox.service';

describe('IsgInboxService', () => {
  let service: IsgInboxService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IsgInboxService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
