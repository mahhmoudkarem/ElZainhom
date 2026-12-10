import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeedType } from './feed-type';

describe('FeedType', () => {
  let component: FeedType;
  let fixture: ComponentFixture<FeedType>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FeedType],
    }).compileComponents();

    fixture = TestBed.createComponent(FeedType);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
