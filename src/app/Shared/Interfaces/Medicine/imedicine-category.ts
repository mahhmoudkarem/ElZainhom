export interface IMedicineCategory {
  id: number;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  medicinesCount: number;
}