// One house (عنبر). Feed is in kg, money in EGP. Matches the API's BarnDto.
// An estimate barn (actual = false) works from rates; an actual barn from the recorded counts, weights and amounts.
export interface Barn {
  name: string;
  number: string | null;
  actual: boolean;
  entryDate: string | null; // yyyy-mm-dd
  strain: string | null;
  source: string | null;
  birdCount: number;
  chickPrice: number;
  initialWeightG: number;
  // estimate only
  mortalityRate: number;
  averageWeight: number;
  salePrice: number;
  medicineCostPerBird: number;
  unusedFeedKg: number;
  // actual only
  deadCount: number;
  soldCount: number;
  soldWeight: number;
  saleAmount: number;
  medicineCost: number;
  starterUsedKg: number;
  growerUsedKg: number;
  finisherUsedKg: number;
  starterWasteKg: number;
  growerWasteKg: number;
  finisherWasteKg: number;
  // planned feed and prices
  starterFeedPerBird: number;
  growerFeedPerBird: number;
  finisherFeedPerBird: number;
  starterFeedPrice: number;
  growerFeedPrice: number;
  finisherFeedPrice: number;
  // expenses
  laborCost: number;
  heatingCost: number;
  rentCost: number;
  beddingCost: number;
  disinfectionCost: number;
  vaccineCost: number;
  vetCost: number;
  gasCost: number;
  waterCost: number;
  chickTransportCost: number;
  feedTransportCost: number;
  maintenanceCost: number;
  depreciationCost: number;
  commissionCost: number;
  otherCosts: number;
}

export const TEXT_KEYS: (keyof Barn)[] = ['name', 'number', 'actual', 'entryDate', 'strain', 'source'];

export const COSTS = [
  ['laborCost', 'العمالة'],
  ['heatingCost', 'التدفئة والكهرباء'],
  ['rentCost', 'إيجار العنبر (نصيب الدورة)'],
  ['beddingCost', 'الفرشة (نشارة)'],
  ['disinfectionCost', 'الغسيل والتطهير'],
  ['vaccineCost', 'التحصينات'],
  ['vetCost', 'الإشراف البيطري'],
  ['gasCost', 'الغاز والسولار'],
  ['waterCost', 'المياه'],
  ['chickTransportCost', 'نقل الكتاكيت'],
  ['feedTransportCost', 'نقل العلف (لو مش داخل في سعره)'],
  ['maintenanceCost', 'الصيانة وقطع الغيار'],
  ['depreciationCost', 'إهلاك المعدات'],
  ['commissionCost', 'عمولة البيع والسمسرة'],
  ['otherCosts', 'مصاريف أخرى'],
] as const;

export const FEEDS = [
  { title: 'علف بادي', qty: 'starterFeedPerBird', price: 'starterFeedPrice', used: 'starterUsedKg', waste: 'starterWasteKg' },
  { title: 'علف نامي', qty: 'growerFeedPerBird', price: 'growerFeedPrice', used: 'growerUsedKg', waste: 'growerWasteKg' },
  { title: 'علف ناهي', qty: 'finisherFeedPerBird', price: 'finisherFeedPrice', used: 'finisherUsedKg', waste: 'finisherWasteKg' },
] as const;

type CostKey = (typeof COSTS)[number][0];

export type Totals = Record<CostKey, number> & {
  birds: number;
  sold: number;
  dead: number;
  remaining: number;
  weight: number;
  revenue: number;
  chicksCost: number;
  plannedFeedKg: number;
  usedFeedKg: number;
  wasteFeedKg: number;
  remainingFeedKg: number; // negative = used more than planned
  remainingFeedValue: number; // stock, not an expense
  feedCost: number;
  medicineCost: number;
  totalCosts: number;
  netProfit: number;
};

// Every number starts at zero; the defaults below are only what the client asked to prefill.
const blank = (): Barn => ({
  name: '', number: null, actual: false, entryDate: null, strain: null, source: null,
  birdCount: 0, chickPrice: 0, initialWeightG: 0,
  mortalityRate: 0, averageWeight: 0, salePrice: 0, medicineCostPerBird: 0, unusedFeedKg: 0,
  deadCount: 0, soldCount: 0, soldWeight: 0, saleAmount: 0, medicineCost: 0,
  starterUsedKg: 0, growerUsedKg: 0, finisherUsedKg: 0, starterWasteKg: 0, growerWasteKg: 0, finisherWasteKg: 0,
  starterFeedPerBird: 0, growerFeedPerBird: 0, finisherFeedPerBird: 0,
  starterFeedPrice: 0, growerFeedPrice: 0, finisherFeedPrice: 0,
  laborCost: 0, heatingCost: 0, rentCost: 0, beddingCost: 0, disinfectionCost: 0, vaccineCost: 0, vetCost: 0,
  gasCost: 0, waterCost: 0, chickTransportCost: 0, feedTransportCost: 0, maintenanceCost: 0,
  depreciationCost: 0, commissionCost: 0, otherCosts: 0,
});

export const newBarn = (index: number, actual = false): Barn => ({
  ...blank(),
  name: `عنبر ${index}`,
  actual,
  birdCount: 1000,
  chickPrice: 25,
  starterFeedPerBird: 1.5,
  growerFeedPerBird: 1,
  finisherFeedPerBird: 0.5,
  starterFeedPrice: 22,
  growerFeedPrice: 22,
  finisherFeedPrice: 22,
  // A real cycle must not assume results or expenses that nobody entered.
  ...(actual ? {} : {
    mortalityRate: 5, averageWeight: 2, salePrice: 85, medicineCostPerBird: 15,
    laborCost: 2000, heatingCost: 2500, otherCosts: 1500,
  }),
});

// Cycles saved before these fields existed come back without them.
export const fillBarn = (barn: Partial<Barn>): Barn => ({ ...blank(), ...barn });

// Empty, negative or invalid inputs count as zero.
export const clean = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function plannedFeedKg(barn: Barn): number {
  return Math.floor(clean(barn.birdCount))
    * (clean(barn.starterFeedPerBird) + clean(barn.growerFeedPerBird) + clean(barn.finisherFeedPerBird));
}

// Turns an estimate into a real cycle: feed and medicine carry over, sales are left to be recorded.
export function toActual(barn: Barn): Barn {
  const planned = plannedFeedKg(barn);
  const kept = planned ? 1 - Math.min(clean(barn.unusedFeedKg), planned) / planned : 0;
  const birds = Math.floor(clean(barn.birdCount));
  const copy = { ...barn, actual: true, medicineCost: birds * clean(barn.medicineCostPerBird) };
  for (const feed of FEEDS) copy[feed.used] = birds * clean(barn[feed.qty]) * kept;
  return copy;
}

export function calculate(barn: Barn): Totals {
  const birds = Math.floor(clean(barn.birdCount));
  const chicksCost = birds * clean(barn.chickPrice);
  const plannedFeed = plannedFeedKg(barn);
  let usedFeedKg = 0, wasteFeedKg = 0, remainingFeedKg = 0, remainingFeedValue = 0, feedCost = 0;
  let dead: number, sold: number, weight: number, revenue: number, medicineCost: number;

  if (barn.actual) {
    for (const feed of FEEDS) {
      const price = clean(barn[feed.price]);
      const used = clean(barn[feed.used]);
      const waste = clean(barn[feed.waste]);
      const left = birds * clean(barn[feed.qty]) - used - waste;
      usedFeedKg += used;
      wasteFeedKg += waste;
      remainingFeedKg += left;
      remainingFeedValue += Math.max(0, left) * price;
      feedCost += (used + waste) * price;
    }
    dead = Math.floor(clean(barn.deadCount));
    sold = Math.floor(clean(barn.soldCount));
    weight = clean(barn.soldWeight);
    revenue = clean(barn.saleAmount);
    medicineCost = clean(barn.medicineCost);
  } else {
    const plannedCost = birds * FEEDS.reduce((total, f) => total + clean(barn[f.qty]) * clean(barn[f.price]), 0);
    // Leftover feed is credited at the barn's average price per kg.
    const unused = Math.min(clean(barn.unusedFeedKg), plannedFeed);
    feedCost = plannedFeed ? plannedCost * (1 - unused / plannedFeed) : 0;
    usedFeedKg = plannedFeed - unused;
    remainingFeedKg = unused;
    remainingFeedValue = plannedCost - feedCost;
    sold = birds * (1 - Math.min(100, clean(barn.mortalityRate)) / 100);
    dead = birds - sold;
    weight = sold * clean(barn.averageWeight);
    revenue = weight * clean(barn.salePrice);
    medicineCost = birds * clean(barn.medicineCostPerBird);
  }

  const costs = Object.fromEntries(COSTS.map(([key]) => [key, clean(barn[key])])) as Record<CostKey, number>;
  const totalCosts = chicksCost + feedCost + medicineCost + Object.values(costs).reduce((a, b) => a + b, 0);

  return {
    ...costs, birds, sold, dead, remaining: birds - dead - sold, weight, revenue, chicksCost,
    plannedFeedKg: plannedFeed, usedFeedKg, wasteFeedKg, remainingFeedKg, remainingFeedValue,
    feedCost, medicineCost, totalCosts, netProfit: revenue - totalCosts,
  };
}

export function sum(barns: Barn[]): Totals {
  const total = calculate(blank());

  for (const one of barns.map(calculate)) {
    for (const key of Object.keys(total) as (keyof Totals)[]) total[key] += one[key];
  }

  return total;
}

// A real cycle has no final result until it is closed; an estimate always shows one.
export const isFinal = (barns: Barn[], endedAt: string | null): boolean => !!endedAt || !barns[0]?.actual;

export function resultRows(barns: Barn[], final: boolean): [keyof Totals, string][] {
  const actual = !!barns[0]?.actual;
  const total = sum(barns);
  const rows: ([keyof Totals, string] | false)[] = [
    ['birds', 'عدد الكتاكيت'],
    ['dead', 'عدد النافق'],
    ['sold', actual ? 'عدد الطيور المباعة' : 'عدد الطيور المتوقع بيعها'],
    actual && ['remaining', 'الطيور المتبقية'],
    ['weight', 'إجمالي وزن البيع (كجم)'],
    ['plannedFeedKg', 'العلف المقرر (كجم)'],
    ['usedFeedKg', 'العلف المستهلك (كجم)'],
    actual && ['wasteFeedKg', 'هالك العلف (كجم)'],
    ['remainingFeedKg', actual ? 'المتبقي من المقرر (كجم، السالب = زيادة)' : 'العلف غير المستخدم (كجم)'],
    ['remainingFeedValue', 'قيمة العلف المتبقي (ج.م، مش مصروف)'],
    ['chicksCost', 'تكلفة الكتاكيت (ج.م)'],
    ['feedCost', 'تكلفة العلف (ج.م)'],
    ['medicineCost', 'تكلفة الأدوية (ج.م)'],
    ...COSTS.filter(([key]) => total[key] > 0).map(([key, label]): [keyof Totals, string] => [key, `${label} (ج.م)`]),
    ['totalCosts', final ? 'إجمالي التكاليف (ج.م)' : 'المصروفات المسجلة حتى الآن (ج.م)'],
    ['revenue', 'إجمالي المبيعات (ج.م)'],
    final && ['netProfit', 'صافي الربح (ج.م)'],
  ];
  return rows.filter((row) => !!row) as [keyof Totals, string][];
}

// Whole days since the chicks arrived (arrival day = 0). Both dates are yyyy-mm-dd.
export const ageDays = (entry: string, end: string): number =>
  Math.round((Date.parse(end) - Date.parse(entry)) / 86_400_000);

export interface Indicator {
  label: string;
  value: number | null; // null = not computable yet
}

// Ratios are always computed from the totals, never averaged across barns.
export function indicators(barns: Barn[], final: boolean, end: string): Indicator[] {
  const t = sum(barns);
  const div = (a: number, b: number) => (b > 0 ? a / b : null);
  const done = (value: number | null) => (final ? value : null);
  const percent = (value: number | null) => (value === null ? null : value * 100);

  // Age-based figures only make sense when every barn started the same day.
  const dates = new Set(barns.map((b) => b.entryDate));
  const age = dates.size === 1 && barns[0].entryDate ? ageDays(barns[0].entryDate, end) : null;
  const avgWeight = div(t.weight, t.sold);
  const fcr = t.weight > 0 ? div(t.usedFeedKg, t.weight) : null;
  const mortality = percent(div(t.dead, t.birds));
  const viability = mortality === null ? null : 100 - mortality;
  const initial = div(barns.reduce((s, b) => s + clean(b.initialWeightG) * clean(b.birdCount), 0), t.birds);
  const sales = t.weight > 0 ? t.weight : 0;

  return [
    { label: 'نسبة النافق %', value: mortality },
    { label: 'الحيوية %', value: viability },
    { label: 'متوسط وزن الطائر (كجم)', value: avgWeight },
    { label: 'معامل التحويل FCR', value: done(fcr) },
    { label: 'متوسط سعر بيع الكيلو', value: div(t.revenue, sales) },
    { label: 'تكلفة الكيلو / سعر التعادل', value: done(div(t.totalCosts, sales)) },
    { label: 'الربح لكل كيلو', value: done(div(t.netProfit, sales)) },
    { label: 'الربح لكل طائر مباع', value: done(div(t.netProfit, t.sold)) },
    { label: 'الربح لكل كتكوت داخل', value: done(div(t.netProfit, t.birds)) },
    { label: 'تكلفة الطائر المباع', value: done(div(t.totalCosts, t.sold)) },
    { label: 'التكلفة لكل كتكوت داخل', value: done(div(t.totalCosts, t.birds)) },
    { label: 'متوسط بيع الطائر', value: done(div(t.revenue, t.sold)) },
    { label: 'هامش الربح من المبيعات %', value: done(percent(div(t.netProfit, t.revenue))) },
    { label: 'العائد على التكلفة %', value: done(percent(div(t.netProfit, t.totalCosts))) },
    { label: 'علف لكل كتكوت (كجم)', value: done(div(t.usedFeedKg, t.birds)) },
    { label: 'تكلفة علف الكيلو المباع', value: done(div(t.feedCost, sales)) },
    { label: 'نسبة العلف من التكاليف %', value: done(percent(div(t.feedCost, t.totalCosts))) },
    {
      label: 'معدل النمو اليومي (جم)',
      value: done(avgWeight && initial && age ? (avgWeight * 1000 - initial) / age : null),
    },
    {
      label: 'معامل الكفاءة EPEF',
      value: done(viability !== null && avgWeight && fcr && age ? (viability * avgWeight * 100) / (age * fcr) : null),
    },
  ];
}

// Profit at other sale prices around the average one, with the same weight and costs.
export function sensitivity(t: Totals): { price: number; profit: number }[] {
  if (!(t.weight > 0 && t.revenue > 0)) return [];
  const base = Math.round(t.revenue / t.weight / 5) * 5;
  return [-30, -25, -20, -15, -10, -5, 0, 5]
    .map((step) => base + step)
    .filter((price) => price > 0)
    .map((price) => ({ price, profit: price * t.weight - t.totalCosts }));
}

export const format = (value: number | null): string =>
  value === null ? '—' : value.toLocaleString('en-US', { maximumFractionDigits: 2 });
