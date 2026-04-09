import { TestBed } from '@angular/core/testing';

import { SchoolsVerifyService } from './schools-verify.service';

describe('SchoolsVerifyService', () => {
  let service: SchoolsVerifyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SchoolsVerifyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
