import { TestBed } from '@angular/core/testing';
import { Chicken } from './chicken';

describe('Chicken', () => {
  let service: Chicken;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Chicken);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
