import { ProductDetails } from '../../Shared/product-details';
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

import {
  ActivatedRoute,
  RouterModule
} from '@angular/router';

import { FeedProduct } from '../../Shared/Interfaces/Feed/feed-product';
import { FeedService } from '../../Core/Services/Feed/feed-service';

@Component({
  selector: 'app-feed-products',
  standalone: true,
  imports: [ProductDetails, AddToCart, CommonModule, DecimalPipe, RouterModule],
  templateUrl: './feed-products.html',
  styleUrl: './feed-products.css'
})
export class FeedProducts implements OnInit {
  whatsappNumber = '201099111174';
  telegramChannel = 'https://t.me/Elzeinhom';

  private readonly feedService = inject(FeedService);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  feedTypeId = 0;
  products: FeedProduct[] = [];
  selectedProduct: FeedProduct | null = null;
  feedTypeName = '';
  companyName = '';
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('feedTypeId'));
      if (!Number.isInteger(id) || id <= 0) {
        this.errorMessage = 'رقم قسم الأعلاف غير صحيح.';
        this.isLoading = false;
        return;
      }
      this.feedTypeId = id;
      this.loadProducts();
    });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.feedService.getAllFeedProducts().subscribe({
      next: response => {
        this.products = response.filter(product => product.feedTypeId === this.feedTypeId);
        if (this.products.length > 0) {
          this.feedTypeName = this.products[0].feedTypeNameAr;
          this.companyName = this.products[0].companyNameAr;
        }
        this.isLoading = false;
        this.cdr.detectChanges();
        setTimeout(() => this.initializeRevealAnimation());
      },
      error: error => {
        this.errorMessage = 'حصل خطأ أثناء تحميل منتجات الأعلاف. حاول مرة أخرى.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getImageUrl(imageUrl: string | null): string {
    return imageUrl || '';
  }

  openProductDetails(product: FeedProduct): void {
    this.selectedProduct = product;
  }

  closeProductDetails(): void {
    this.selectedProduct = null;
  }

  getWhatsAppLink(): string {
    const product = this.selectedProduct;
    if (!product) return `https://wa.me/${this.whatsappNumber}`;

    const offerMessage = product.offer
      ? `\nالعرض: ${product.offerNote || 'يوجد عرض خاص على المنتج'}`
      : '';

    const message =
      `مرحبًا، أريد الاستفسار عن منتج الأعلاف: ${product.nameAr}\n` +
      `الشركة: ${product.companyNameAr}\n` +
      `القسم: ${product.feedTypeNameAr}\n` +
      `كود المنتج: ${product.code}\n` +
      `الوزن: ${product.quantityKg} كجم` + offerMessage;

    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  private initializeRevealAnimation(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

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
