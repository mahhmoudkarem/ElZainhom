import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  inject,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  ViewChild
} from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import { RouterModule } from '@angular/router';

import { FeedCompany } from '../../Shared/Interfaces/Feed/feed-company';
import { FeedNews } from '../../Shared/Interfaces/Feed/feed-news';
import { FeedService } from '../../Core/Services/Feed/feed-service';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './feed.html',
  styleUrl: './feed.css'
})
export class Feed implements OnInit, OnDestroy {

  private readonly feedService = inject(FeedService);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(
    @Inject(PLATFORM_ID)
    private platformId: object
  ) {}

  // ==================== Companies ====================

  companies: FeedCompany[] = [];

  isLoading = false;
  errorMessage = '';

  // ==================== News Carousel ====================

  @ViewChild('newsTrack') newsTrack?: ElementRef<HTMLElement>;

  news: FeedNews[] = [];
  isLoadingNews = false;
  activeNewsIndex = 0;
  selectedNews: FeedNews | null = null;

  // مدة الانتقال التلقائي بين الأخبار (بالمللي ثانية)
  private readonly autoplayDelay = 5000;

  private autoplayId: ReturnType<typeof setInterval> | null = null;
  private isPaused = false;
  private ignoreScrollUntil = 0;

  // سحب الكاروسيل بالماوس
  private isDragging = false;
  private dragStartX = 0;
  private dragStartScroll = 0;
  private dragMoved = 0;

  ngOnInit(): void {
    this.loadCompanies();
    this.loadNews();
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
  }

  // ==================== Load Companies ====================

  // تحميل شركات الأعلاف
  loadCompanies(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.feedService.getAllFeedCompanies().subscribe({
      next: (response) => {
        console.log('FEED COMPANIES:', response);

        this.companies = response;
        this.isLoading = false;
        this.cdr.detectChanges();

        setTimeout(() => this.initializeRevealAnimation());
      },

      error: (error) => {
        console.error('FEED COMPANIES ERROR:', error);

        this.errorMessage =
          'حصل خطأ أثناء تحميل شركات الأعلاف. حاول مرة أخرى.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // ==================== Load News ====================

  // تحميل أخبار الأعلاف (فشلها لا يؤثر على باقي الصفحة)
  loadNews(): void {
    this.isLoadingNews = true;

    this.feedService.getPublishedFeedNews().subscribe({
      next: (response) => {
        const list = Array.isArray(response) ? response : [];

        this.news = list
          .filter((item) => item.isPublished !== false)
          .sort(
            (a, b) =>
              this.getNewsTime(b) - this.getNewsTime(a)
          );

        this.activeNewsIndex = 0;
        this.isLoadingNews = false;
        this.cdr.detectChanges();

        this.startAutoplay();
      },

      error: (error) => {
        console.error('FEED NEWS ERROR:', error);

        this.news = [];
        this.isLoadingNews = false;
        this.cdr.detectChanges();
      }
    });
  }

  private getNewsTime(item: FeedNews): number {
    const time = new Date(item.publishedAt ?? item.createdAt).getTime();
    return Number.isNaN(time) ? 0 : time;
  }

  getNewsDate(item: FeedNews): string {
    const date = new Date(item.publishedAt ?? item.createdAt);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    return date.toLocaleDateString('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  // ==================== Carousel Navigation ====================

  goToNews(index: number, smooth = true): void {
    const track = this.newsTrack?.nativeElement;
    const count = this.news.length;

    if (!track || count === 0) {
      return;
    }

    const target = ((index % count) + count) % count;
    const slide = track.children[target] as HTMLElement | undefined;

    if (!slide) {
      return;
    }

    const trackRect = track.getBoundingClientRect();
    const slideRect = slide.getBoundingClientRect();

    // الفرق بين منتصف الكارت ومنتصف الكاروسيل (يعمل مع RTL و LTR)
    const delta =
      slideRect.left + slideRect.width / 2 -
      (trackRect.left + trackRect.width / 2);

    this.activeNewsIndex = target;
    this.ignoreScrollUntil = Date.now() + 700;

    track.scrollBy({
      left: delta,
      behavior: smooth ? 'smooth' : 'auto'
    });
  }

  nextNews(): void {
    this.goToNews(this.activeNewsIndex + 1);
    this.startAutoplay();
  }

  previousNews(): void {
    this.goToNews(this.activeNewsIndex - 1);
    this.startAutoplay();
  }

  // تحديث النقطة النشطة أثناء السحب / السكرول
  onNewsScroll(): void {
    if (Date.now() < this.ignoreScrollUntil) {
      return;
    }

    const nearest = this.getNearestSlideIndex();

    if (nearest !== this.activeNewsIndex) {
      this.activeNewsIndex = nearest;
    }
  }

  private getNearestSlideIndex(): number {
    const track = this.newsTrack?.nativeElement;

    if (!track) {
      return 0;
    }

    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width / 2;

    let nearest = 0;
    let minDistance = Number.POSITIVE_INFINITY;

    Array.from(track.children).forEach((child, index) => {
      const rect = (child as HTMLElement).getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - trackCenter);

      if (distance < minDistance) {
        minDistance = distance;
        nearest = index;
      }
    });

    return nearest;
  }

  // ==================== Autoplay ====================

  startAutoplay(): void {
    this.stopAutoplay();

    if (!isPlatformBrowser(this.platformId) || this.news.length < 2) {
      return;
    }

    // احترام إعداد تقليل الحركة في الجهاز
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    this.autoplayId = setInterval(() => {
      if (
        this.isPaused ||
        this.isDragging ||
        this.selectedNews ||
        document.hidden
      ) {
        return;
      }

      this.goToNews(this.activeNewsIndex + 1);
    }, this.autoplayDelay);
  }

  stopAutoplay(): void {
    if (this.autoplayId !== null) {
      clearInterval(this.autoplayId);
      this.autoplayId = null;
    }
  }

  pauseAutoplay(): void {
    this.isPaused = true;
  }

  resumeAutoplay(): void {
    this.isPaused = false;
    this.startAutoplay();
  }

  // ==================== Mouse Drag ====================

  onNewsPointerDown(event: PointerEvent): void {
    const track = this.newsTrack?.nativeElement;

    // السحب بالماوس فقط (اللمس يعتمد على السكرول الطبيعي)
    if (!track || event.pointerType !== 'mouse' || event.button !== 0) {
      return;
    }

    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartScroll = track.scrollLeft;
    this.dragMoved = 0;

    track.style.scrollSnapType = 'none';
    track.style.scrollBehavior = 'auto';
    track.style.cursor = 'grabbing';
  }

  onNewsPointerMove(event: PointerEvent): void {
    const track = this.newsTrack?.nativeElement;

    if (!this.isDragging || !track) {
      return;
    }

    const distance = event.clientX - this.dragStartX;

    this.dragMoved = Math.max(this.dragMoved, Math.abs(distance));
    track.scrollLeft = this.dragStartScroll - distance;
  }

  onNewsPointerEnd(): void {
    const track = this.newsTrack?.nativeElement;

    if (!this.isDragging || !track) {
      return;
    }

    this.isDragging = false;

    track.style.scrollSnapType = '';
    track.style.scrollBehavior = '';
    track.style.cursor = '';

    this.goToNews(this.getNearestSlideIndex());
  }

  // ==================== News Details Modal ====================

  openNews(item: FeedNews): void {
    // لو المستخدم كان بيسحب، منفتحش الخبر
    if (this.dragMoved > 5) {
      this.dragMoved = 0;
      return;
    }

    this.selectedNews = item;
  }

  closeNews(): void {
    this.selectedNews = null;
  }

  // ==================== Reveal Animation ====================

  // أنيميشن ظهور الكروت
  private initializeRevealAnimation(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const elements = document.querySelectorAll('.reveal');

    if (!elements.length) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));
  }

  // مسار صورة الشركة
  getImageUrl(imageUrl: string | null): string {
    if (!imageUrl) {
      return '';
    }

    return imageUrl;
  }
}