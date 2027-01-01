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
  isPlatformBrowser
} from '@angular/common';

import {
  ActivatedRoute,
  RouterModule
} from '@angular/router';

import { catchError, of } from 'rxjs';

import { IMedicineProduct } from '../../Shared/Interfaces/Medicine/imedicine-product';
import { MedicineService } from '../../Core/Services/Medicines/medicine-service';

@Component({
  selector: 'app-medicine-product',
  standalone: true,
  imports: [ProductDetails, AddToCart, CommonModule, RouterModule],
  templateUrl: './medicine-product.html',
  styleUrl: './medicine-product.css'
})
export class MedicineProduct implements OnInit {
  whatsappNumber = '201099111174';
  telegramChannel = 'https://t.me/Elzeinhom';

  private readonly medicineService = inject(MedicineService);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(@Inject(PLATFORM_ID) private platformId: object) {}

  categoryId = 0;
  products: IMedicineProduct[] = [];
  selectedProduct: IMedicineProduct | null = null;
  categoryName = '';
  isLoading = false;
  selectedSection = '';

  // The client's order; sections added later from the dashboard come after.
  private readonly sectionOrder = ['مضاد الكوكسيديا', 'مضاد الكولسترديا', 'رافع مناعة', 'مضاد حيوي',
    'فيتامينات', 'مطهر معوي', 'موسع شعب - سموم - منشط'];

  get sections(): string[] {
    const rank = (name: string) => (this.sectionOrder.indexOf(name) + 1) || 100;
    return [...new Set(this.products.map(item => item.section ?? '').filter(Boolean))]
      .sort((a, b) => rank(a) - rank(b));
  }

  get visibleProducts(): IMedicineProduct[] {
    return this.selectedSection
      ? this.products.filter(item => item.section === this.selectedSection)
      : this.products;
  }

  selectSection(name: string): void {
    this.selectedSection = name;
    // Cards created by the new filter need the reveal animation too.
    setTimeout(() => this.initializeRevealAnimation());
  }
  errorMessage = '';

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('medicineCategoryId'));

      if (!Number.isInteger(id) || id <= 0) {
        this.errorMessage = 'رقم قسم الأدوية غير صحيح.';
        this.isLoading = false;
        return;
      }

      this.categoryId = id;
      this.selectedSection = '';
      this.loadCategoryName();
      this.loadProducts();
    });
  }

  // اسم القسم (يظهر حتى لو القسم فاضي)
  private loadCategoryName(): void {
    this.medicineService
      .getCategoryById(this.categoryId)
      .pipe(catchError(() => of(null)))
      .subscribe(category => {
        if (category?.name) {
          this.categoryName = category.name;
          this.cdr.detectChanges();
        }
      });
  }

  loadProducts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.medicineService.getAllMedicines().subscribe({
      next: response => {
        this.products = (Array.isArray(response) ? response : []).filter(
          product => product.medicineCategoryId === this.categoryId
        );

        if (this.products.length > 0) {
          this.categoryName = this.products[0].medicineCategoryName;
        }

        this.isLoading = false;
        this.cdr.detectChanges();
        setTimeout(() => this.initializeRevealAnimation());
      },
      error: error => {
        this.errorMessage = 'حصل خطأ أثناء تحميل منتجات الأدوية. حاول مرة أخرى.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getImageUrl(imageUrl: string | null | undefined): string {
    return imageUrl || '';
  }

  openProductDetails(product: IMedicineProduct): void {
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

    const useMessage = product.therapeuticUse
      ? `\nالاستخدام العلاجي: ${product.therapeuticUse}`
      : '';

    const message =
      `مرحبًا، أريد الاستفسار عن الدواء: ${product.name}\n` +
      `الشركة: ${product.companyName}\n` +
      `القسم: ${product.medicineCategoryName}` +
      useMessage +
      offerMessage;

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