import { TestBed } from '@angular/core/testing';
import { RowMatrialsService } from './row-matrials-service';

describe('RowMatrialsService', () => {
  let service: RowMatrialsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RowMatrialsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
