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

import { Chicken as ChickenModel } from '../../Shared/Interfaces/Chicken/chicken';
import { ChickenService } from '../../Core/Services/Chicken/chicken';

@Component({
  selector: 'app-chicken',
  standalone: true,
  imports: [AddToCart, CommonModule, DecimalPipe, RouterModule],
  templateUrl: './chicken.html',
  styleUrl: './chicken.css'
})
export class Chicken implements OnInit {
  whatsappNumber = '201099111174';
  whatsappChannel = 'https://whatsapp.com/channel/0029VbDIN4FLtOj6IGtdJo3Q';
  telegramChannel = 'https://t.me/Elzeinhom';

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  private readonly chickenService = inject(ChickenService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  chickens: ChickenModel[] = [];
  selectedChicken: ChickenModel | null = null;
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadChickens();
  }

  loadChickens(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.chickenService.getAllChickens().subscribe({
      next: (response) => {
        console.log('API RESPONSE:', response);
        console.log('IS ARRAY:', Array.isArray(response));

        this.chickens = (response ?? []).map((item: any) => ({
          ...item,
          offer: Boolean(item.offer ?? item.Offer ?? false),
          offerNote: item.offerNote ?? item.OfferNote ?? null
        })) as ChickenModel[];

        this.isLoading = false;
        this.changeDetectorRef.detectChanges();
        setTimeout(() => this.initializeRevealAnimation());
      },
      error: (error) => {
        console.error('FULL API ERROR:', error);
        console.error('STATUS:', error.status);
        console.error('MESSAGE:', error.message);

        this.errorMessage = 'حصل خطأ أثناء تحميل المنتجات';
        this.isLoading = false;
        this.changeDetectorRef.detectChanges();
        setTimeout(() => this.initializeRevealAnimation());
      }
    });
  }

  private initializeRevealAnimation(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    elements.forEach((element) => observer.observe(element));
  }

  openChickenDetails(chicken: ChickenModel): void {
    this.selectedChicken = chicken;
  }

  closeChickenDetails(): void {
    this.selectedChicken = null;
  }

  getWhatsAppLink(): string {
    if (!this.selectedChicken) {
      return `https://wa.me/${this.whatsappNumber}`;
    }

    const message = `مرحبًا، أريد الاستفسار عن منتج ${this.selectedChicken.type}`;
    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }
}
