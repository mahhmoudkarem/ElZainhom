export interface IMedicineProduct {
  id: number;
  name: string;
  companyName: string;
  therapeuticUse: string;
  notes?: string | null;
  section?: string | null;
  imageUrl?: string | null;
  medicineCategoryId: number;
  medicineCategoryName: string;
  offer: boolean;
  offerNote?: string | null;
}