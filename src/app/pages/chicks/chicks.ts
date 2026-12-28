import { AddToCart } from '../../Shared/add-to-cart';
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
  DecimalPipe,
  isPlatformBrowser
} from '@angular/common';

import { RouterModule } from '@angular/router';

import {
  Chicks as ChicksModel
} from '../../Shared/Interfaces/Chicks/chicks';

import {
  ChicksService
} from '../../Core/Services/Chicks/chicks-service';


@Component({
  selector: 'app-chicks',
  standalone: true,
  imports: [AddToCart, 
    CommonModule,
    DecimalPipe,
    RouterModule
  ],
  templateUrl: './chicks.html',
  styleUrl: './chicks.css'
})
export class Chicks implements OnInit {

  whatsappNumber = '201099111174';

  whatsappChannel =
    'https://whatsapp.com/channel/0029VbDIN4FLtOj6IGtdJo3Q';

  telegramChannel =
    'https://t.me/Elzeinhom';

  constructor(
    @Inject(PLATFORM_ID)
    private platformId: Object
  ) {}

  private readonly chicksService =
    inject(ChicksService);

  private readonly changeDetectorRef =
    inject(ChangeDetectorRef);

  chicks: ChicksModel[] = [];

  selectedChick: ChicksModel | null = null;

  isLoading = false;

  errorMessage = '';

  ngOnInit(): void {
    this.loadChicks();
  }

  loadChicks(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.chicksService.getAllChicks().subscribe({
      next: (response) => {
        console.log('API RESPONSE:', response);
        console.log('IS ARRAY:', Array.isArray(response));

        this.chicks = response;
        this.isLoading = false;
        this.changeDetectorRef.detectChanges();

        setTimeout(() => {
          this.initializeRevealAnimation();
        });
      },

      error: (error) => {
        console.error('FULL API ERROR:', error);
        console.error('STATUS:', error.status);
        console.error('MESSAGE:', error.message);

        this.errorMessage = 'حصل خطأ أثناء تحميل المنتجات';
        this.isLoading = false;
        this.changeDetectorRef.detectChanges();

        setTimeout(() => {
          this.initializeRevealAnimation();
        });
      }
    });
  }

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
      {
        threshold: 0.12
      }
    );

    elements.forEach((element) => {
      observer.observe(element);
    });
  }

  openChickDetails(chick: ChicksModel): void {
    this.selectedChick = chick;
  }

  closeChickDetails(): void {
    this.selectedChick = null;
  }

  getWhatsAppLink(): string {
    if (!this.selectedChick) {
      return `https://wa.me/${this.whatsappNumber}`;
    }

    const message =
      `مرحبًا، أريد الاستفسار عن منتج ${this.selectedChick.type} وسعره ${this.selectedChick.currentPrice} جنيه` +
      (this.selectedChick.offer && this.selectedChick.offerNote
        ? `، تفاصيل العرض: ${this.selectedChick.offerNote}`
        : '');

    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }
}
