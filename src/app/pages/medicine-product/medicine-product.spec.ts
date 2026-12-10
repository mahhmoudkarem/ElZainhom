import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MedicineProduct } from './medicine-product';

describe('MedicineProduct', () => {
  let component: MedicineProduct;
  let fixture: ComponentFixture<MedicineProduct>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedicineProduct],
    }).compileComponents();

    fixture = TestBed.createComponent(MedicineProduct);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
