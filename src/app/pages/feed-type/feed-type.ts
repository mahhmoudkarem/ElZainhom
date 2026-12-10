
import {
  ChangeDetectorRef,
  Component,
  inject,
  Inject,
  OnInit,
  PLATFORM_ID
} from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import { ActivatedRoute, RouterModule } from '@angular/router';

import { FeedType as FeedTypeModel } from '../../Shared/Interfaces/Feed/feed-type';
import { FeedService } from '../../Core/Services/Feed/feed-service';

@Component({
  selector: 'app-feed-type',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './feed-type.html',
  styleUrl: './feed-type.css'
})
export class FeedType implements OnInit {

  private readonly feedService = inject(FeedService);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(
    @Inject(PLATFORM_ID)
    private platformId: object
  ) {}

  companyId!: number;
  companyName = '';

  types: FeedTypeModel[] = [];

  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('companyId'));

      if (!Number.isInteger(id) || id <= 0) {
        this.errorMessage = 'رقم الشركة غير صحيح.';
        return;
      }

      this.companyId = id;
      this.loadCompanyTypes();
    });
  }

  // تحميل أقسام الشركة المحددة
  loadCompanyTypes(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.feedService.getAllFeedTypes().subscribe({
      next: (response) => {
        this.types = response.filter(
          type => type.companyId === this.companyId
        );

        if (this.types.length > 0) {
          this.companyName = this.types[0].companyNameAr;
        }

        this.isLoading = false;
        this.cdr.detectChanges();

        setTimeout(() => this.initializeRevealAnimation());
      },

      error: (error) => {
        console.error('FEED TYPES ERROR:', error);

        this.errorMessage = 'حصل خطأ أثناء تحميل أقسام الشركة.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Reveal animation
  private initializeRevealAnimation(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const elements = document.querySelectorAll('.reveal');

    if (!elements.length) {
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach(element => observer.observe(element));
  }
}
