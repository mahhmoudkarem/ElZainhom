export interface IRawMaterial {
  id: number;
  nameAr: string;
  type: string;
  pricePerTon: number;
  unit: string;
  imageUrl?: string | null;
  offer: boolean;
  offerNote?: string | null;
  notes?: string | null;
}