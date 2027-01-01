export interface FeedProduct {
  id: number;
  feedTypeId: number;
  feedTypeNameAr: string;
  feedTypeNameEn: string;
  companyId: number;
  companyNameAr: string;
  companyNameEn: string;
  code: string;
  nameAr: string;
  nameEn: string;
  imageUrl: string | null;
  unit: string;
  quantityKg: number;
  concentration: number | null;
  price?: number | null;
  oldPrice?: number | null;
  offer: boolean;
  offerNote: string | null;
}