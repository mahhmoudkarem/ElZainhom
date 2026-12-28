// One house (عنبر). Feed is in kg, money in EGP. Matches the API's BarnDto.
export interface Barn {
  name: string;
  number: string | null;
  birdCount: number;
  chickPrice: number;
  mortalityRate: number;
  averageWeight: number;
  salePrice: number;
  starterFeedPerBird: number;
  growerFeedPerBird: number;
  finisherFeedPerBird: number;
  starterFeedPrice: number;
  growerFeedPrice: number;
  finisherFeedPrice: number;
  medicineCostPerBird: number;
  laborCost: number;
  heatingCost: number;
  otherCosts: number;
  unusedFeedKg: number;
}

export interface Totals {
  birds: number;
  surviving: number;
  dead: number;
  weight: number;
  revenue: number;
  chicksCost: number;
  plannedFeedKg: number;
  unusedFeedKg: number;
  usedFeedKg: number;
  feedCost: number;
  medicineCost: number;
  laborCost: number;
  heatingCost: number;
  otherCosts: number;
  totalCosts: number;
  netProfit: number;
  costPerKg: number; // also the break-even sale price
}

// The starting values the client asked for; all editable.
export const newBarn = (index: number): Barn => ({
  name: `عنبر ${index}`,
  number: null,
  birdCount: 1000,
  chickPrice: 25,
  mortalityRate: 5,
  averageWeight: 2,
  salePrice: 85,
  starterFeedPerBird: 1.5,
  growerFeedPerBird: 1,
  finisherFeedPerBird: 0.5,
  starterFeedPrice: 22,
  growerFeedPrice: 22,
  finisherFeedPrice: 22,
  medicineCostPerBird: 15,
  laborCost: 2000,
  heatingCost: 2500,
  otherCosts: 1500,
  unusedFeedKg: 0,
});

// Empty, negative or invalid inputs count as zero.
export const clean = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function plannedFeedKg(barn: Barn): number {
  return Math.floor(clean(barn.birdCount))
    * (clean(barn.starterFeedPerBird) + clean(barn.growerFeedPerBird) + clean(barn.finisherFeedPerBird));
}

export function calculate(barn: Barn): Totals {
  const birds = Math.floor(clean(barn.birdCount));
  const surviving = birds * (1 - Math.min(100, clean(barn.mortalityRate)) / 100);
  const weight = surviving * clean(barn.averageWeight);
  const planned = plannedFeedKg(barn);
  const plannedCost = birds * (
    clean(barn.starterFeedPerBird) * clean(barn.starterFeedPrice)
    + clean(barn.growerFeedPerBird) * clean(barn.growerFeedPrice)
    + clean(barn.finisherFeedPerBird) * clean(barn.finisherFeedPrice));
  // Leftover feed is credited at the barn's average price per kg.
  const unused = Math.min(clean(barn.unusedFeedKg), planned);
  const feedCost = planned ? plannedCost * (1 - unused / planned) : 0;
  const chicksCost = birds * clean(barn.chickPrice);
  const medicineCost = birds * clean(barn.medicineCostPerBird);
  const laborCost = clean(barn.laborCost);
  const heatingCost = clean(barn.heatingCost);
  const otherCosts = clean(barn.otherCosts);
  const revenue = weight * clean(barn.salePrice);
  const totalCosts = chicksCost + feedCost + medicineCost + laborCost + heatingCost + otherCosts;

  return {
    birds, surviving, dead: birds - surviving, weight, revenue, chicksCost,
    plannedFeedKg: planned, unusedFeedKg: unused, usedFeedKg: planned - unused,
    feedCost, medicineCost, laborCost, heatingCost, otherCosts, totalCosts,
    netProfit: revenue - totalCosts,
    costPerKg: weight ? totalCosts / weight : 0,
  };
}

export function sum(barns: Barn[]): Totals {
  const total = calculate({ ...newBarn(0), birdCount: 0, laborCost: 0, heatingCost: 0, otherCosts: 0 });

  for (const one of barns.map(calculate)) {
    for (const key of Object.keys(total) as (keyof Totals)[]) total[key] += one[key];
  }

  total.costPerKg = total.weight ? total.totalCosts / total.weight : 0;
  return total;
}

export const format = (value: number): string =>
  value.toLocaleString('en-US', { maximumFractionDigits: 2 });
