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

import { IRawMaterial } from '../../Shared/Interfaces/RawMaterials/irow-matrials';
import { RawMaterialsService } from '../../Core/Services/RowMatrials/row-matrials-service';

@Component({
  selector: 'app-raw-materials',
  standalone: true,
  imports: [AddToCart, CommonModule, DecimalPipe, RouterModule],
  templateUrl: './raw-materials.html',
  styleUrl: './raw-materials.css'
})
export class RawMaterials implements OnInit {
  whatsappNumber = '201099111174';
  whatsappChannel = 'https://whatsapp.com/channel/0029VbDIN4FLtOj6IGtdJo3Q';
  telegramChannel = 'https://t.me/Elzeinhom';

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  private readonly rawMaterialsService = inject(RawMaterialsService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  rawMaterials: IRawMaterial[] = [];
  selectedMaterial: IRawMaterial | null = null;
  isLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadRawMaterials();
  }

  loadRawMaterials(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.rawMaterialsService.getAllRawMaterials().subscribe({
      next: (response) => {
 
        this.rawMaterials = (response ?? []).map((item: any) => ({
          ...item,
          offer: Boolean(item.offer ?? item.Offer ?? false),
          offerNote: item.offerNote ?? item.OfferNote ?? null
        })) as IRawMaterial[];

        this.isLoading = false;
        this.changeDetectorRef.detectChanges();
        setTimeout(() => this.initializeRevealAnimation());
      },
      error: (error) => {
        console.error('FULL API ERROR:', error);
        console.error('STATUS:', error.status);
        console.error('MESSAGE:', error.message);

        this.errorMessage = 'حصل خطأ أثناء تحميل الخامات';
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

  openMaterialDetails(material: IRawMaterial): void {
    this.selectedMaterial = material;
  }

  closeMaterialDetails(): void {
    this.selectedMaterial = null;
  }

  getWhatsAppLink(): string {
    if (!this.selectedMaterial) {
      return `https://wa.me/${this.whatsappNumber}`;
    }

    const message = `مرحبًا، أريد الاستفسار عن خامة ${this.selectedMaterial.nameAr}`;
    return `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }
}