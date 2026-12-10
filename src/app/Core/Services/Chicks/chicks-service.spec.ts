import { TestBed } from '@angular/core/testing';
import { ChicksService } from './chicks-service';

describe('ChicksService', () => {
  let service: ChicksService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChicksService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
