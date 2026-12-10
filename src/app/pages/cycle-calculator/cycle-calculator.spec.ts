import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CycleCalculator } from './cycle-calculator';

describe('CycleCalculator', () => {
  let component: CycleCalculator;
  let fixture: ComponentFixture<CycleCalculator>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CycleCalculator],
    }).compileComponents();

    fixture = TestBed.createComponent(CycleCalculator);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
