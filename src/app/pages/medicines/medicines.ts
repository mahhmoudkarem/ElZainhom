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

import { RouterModule } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';

import { IMedicineCategory } from '../../Shared/Interfaces/Medicine/imedicine-category';
import { IMedicineProduct } from '../../Shared/Interfaces/Medicine/imedicine-product';
import { MedicineService } from '../../Core/Services/Medicines/medicine-service';

@Component({
  selector: 'app-medicines',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './medicines.html',
  styleUrl: './medicines.css'
})
export class Medicines implements OnInit {

  private readonly medicineService = inject(MedicineService);
  private readonly cdr = inject(ChangeDetectorRef);

  constructor(
    @Inject(PLATFORM_ID)
    private platformId: object
  ) {}

  categories: IMedicineCategory[] = [];

  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  // تحميل أقسام الأدوية + حساب عدد الأدوية في كل قسم من قائمة الأدوية
  loadCategories(): void {
    this.isLoading = true;
    this.errorMessage = '';

    forkJoin({
      categories: this.medicineService.getAllCategories(),
      medicines: this.medicineService.getAllMedicines().pipe(
        catchError((error) => {
          console.error('MEDICINES COUNT ERROR:', error);
          return of(null as IMedicineProduct[] | null);
        })
      )
    }).subscribe({
      next: ({ categories, medicines }) => {
        const counts = new Map<number, number>();

        for (const medicine of medicines ?? []) {
          counts.set(
            medicine.medicineCategoryId,
            (counts.get(medicine.medicineCategoryId) ?? 0) + 1
          );
        }

        this.categories = (Array.isArray(categories) ? categories : []).map(
          (category) => ({
            ...category,
            // لو تحميل الأدوية فشل نستخدم الرقم القادم من الـ API
            medicinesCount: medicines
              ? (counts.get(category.id) ?? 0)
              : (category.medicinesCount ?? 0)
          })
        );

        this.isLoading = false;
        this.cdr.detectChanges();

        setTimeout(() => this.initializeRevealAnimation());
      },

      error: (error) => {
        console.error('MEDICINE CATEGORIES ERROR:', error);

        this.errorMessage = 'حصل خطأ أثناء تحميل أقسام الأدوية.';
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