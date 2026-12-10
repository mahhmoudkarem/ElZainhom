import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeedProducts } from './feed-products';

describe('FeedProducts', () => {
  let component: FeedProducts;
  let fixture: ComponentFixture<FeedProducts>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeedProducts],
    }).compileComponents();

    fixture = TestBed.createComponent(FeedProducts);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
