import { DecimalPipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { AddToCart } from './add-to-cart';

export interface DetailRow {
  label: string;
  value: string | number | null | undefined;
}

// One details popup for every product kind, so they all look the same.
@Component({
  selector: 'app-product-details',
  imports: [AddToCart, DecimalPipe],
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `
    <div class="fixed inset-0 z-[100] flex overflow-y-auto bg-black/70 px-4 py-6 backdrop-blur-sm" dir="rtl"
      role="presentation" (click)="closed.emit()">
      <div class="relative m-auto w-full max-w-lg overflow-hidden rounded-3xl bg-white text-right shadow-2xl"
        role="dialog" aria-modal="true" [attr.aria-label]="name()" (click)="$event.stopPropagation()">
        <button type="button" (click)="closed.emit()" aria-label="إغلاق"
          class="absolute left-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-[#F20D18]">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>

        <div class="relative flex h-56 items-center justify-center border-b border-gray-100 bg-gray-50 p-4 sm:h-64">
          @if (imageUrl()) {
            <img [src]="imageUrl()" [alt]="name()" class="h-full w-full object-contain" />
          } @else {
            <i class="fa-solid text-6xl text-[#F20D18]" [class]="icon()"></i>
          }
          @if (offer()) {
            <span class="absolute right-4 top-4 rounded-full bg-amber-400 px-4 py-2 text-xs font-black text-amber-950">
              <i class="fa-solid ml-1" [class]="kind() === 'feed' ? 'fa-fire' : 'fa-tag'"></i>{{ kind() === 'feed' ? 'HOT خصم حصري' : 'عرض خاص' }}
            </span>
          }
        </div>

        <div class="space-y-4 p-5 sm:p-6">
          <div>
            @if (subtitle()) {
              <p class="mb-1 text-sm font-bold text-[#F20D18]">{{ subtitle() }}</p>
            }
            <h2 class="text-2xl font-black text-[#0D0D0B]">{{ name() }}</h2>
          </div>

          @if (offer() && offerNote()) {
            <div class="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-sm leading-7 text-amber-950">
              <i class="fa-solid fa-bullhorn ml-2 text-amber-600"></i>{{ offerNote() }}
            </div>
          }

          @if (description()) {
            <p class="text-sm leading-7 text-gray-600">{{ description() }}</p>
          }

          @if (price() !== null) {
            <div class="rounded-2xl border border-[#F20D18]/20 bg-[#F20D18]/5 p-4">
              <p class="text-xs text-gray-500">{{ priceLabel() }}</p>
              <p class="text-2xl font-black text-[#F20D18]">
                {{ price() | number: '1.0-2' }} <span class="text-sm font-medium text-gray-600">جنيه</span>
                @if ((oldPrice() ?? 0) > price()!) {
                  <del class="mr-2 text-base font-bold text-gray-400"><span class="sr-only">السعر قبل الخصم </span>{{ oldPrice() | number: '1.0-2' }} جنيه</del>
                }
              </p>
              @if (actualPrice()) {
                <p class="mt-1 text-sm font-bold text-gray-700">السعر الفعلي: {{ actualPrice() | number: '1.0-2' }} جنيه</p>
              }
            </div>
          }

          @if (rows().length) {
            <dl class="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-gray-50 px-4">
              @for (row of rows(); track row.label) {
                @if (row.value !== null && row.value !== undefined && row.value !== '') {
                  <div class="flex items-center justify-between gap-3 py-3">
                    <dt class="text-sm text-gray-500">{{ row.label }}</dt>
                    <dd class="text-sm font-bold text-[#0D0D0B]">{{ row.value }}</dd>
                  </div>
                }
              }
            </dl>
          }

          <app-add-to-cart [kind]="kind()" [productId]="productId()" [name]="name()" [imageUrl]="imageUrl()" />

          <div class="grid grid-cols-2 gap-3">
            <a [href]="whatsappLink()" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 py-3 text-sm font-bold text-white transition hover:bg-[#1ebe5d]">
              <i class="fa-brands fa-whatsapp text-xl"></i> واتساب
            </a>
            <a href="https://t.me/Elzeinhom" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center justify-center gap-2 rounded-xl bg-[#229ED9] px-3 py-3 text-sm font-bold text-white transition hover:bg-[#168ac2]">
              <i class="fa-brands fa-telegram text-xl"></i> تليجرام
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProductDetails {
  readonly kind = input.required<'chicken' | 'chick' | 'feed' | 'medicine' | 'material'>();
  readonly productId = input.required<number>();
  readonly name = input.required<string>();
  readonly whatsappLink = input.required<string>();
  readonly icon = input('fa-box');
  readonly subtitle = input('');
  readonly imageUrl = input<string | null | undefined>('');
  readonly offer = input(false);
  readonly offerNote = input<string | null | undefined>('');
  readonly description = input<string | null | undefined>('');
  readonly price = input<number | null>(null);
  readonly priceLabel = input('السعر الحالي');
  readonly oldPrice = input<number | null | undefined>(null);
  readonly actualPrice = input<number | null | undefined>(null);
  readonly rows = input<DetailRow[]>([]);
  readonly closed = output<void>();
}
