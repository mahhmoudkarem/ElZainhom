import { ageDays, fillBarn, indicators, isFinal, newBarn, sensitivity, sum, toActual } from './cycle-math';

// The two-barn example from the client's review report.
const barn = (usedScale: number) => ({
  ...newBarn(1, true), entryDate: '2026-11-01', deadCount: 50, soldCount: 950, soldWeight: 1900, saleAmount: 161500,
  starterUsedKg: 1500 * usedScale, growerUsedKg: 1000 * usedScale, finisherUsedKg: 500 * usedScale,
  medicineCost: 15000, laborCost: 2000, heatingCost: 2500, otherCosts: 1500,
});

describe('cycle math', () => {
  const barns = [barn(1), barn(2800 / 3000)];
  const value = (label: string, final = true) =>
    indicators(barns, final, '2026-12-06').find((i) => i.label.startsWith(label))!.value;

  it('matches the report totals', () => {
    const t = sum(barns);
    expect(Math.round(t.totalCosts)).toBe(219600);
    expect(Math.round(t.netProfit)).toBe(103400);
    expect(value('معامل التحويل')!.toFixed(2)).toBe('1.53');
    expect(value('تكلفة الكيلو')!.toFixed(2)).toBe('57.79');
    expect(value('العائد')!.toFixed(2)).toBe('47.09');
    expect(sensitivity(t).map((r) => r.price)).toEqual([55, 60, 65, 70, 75, 80, 85, 90]);
    expect(Math.round(sensitivity(t)[0].profit)).toBe(-10600);
  });

  it('hides results while a real cycle is running and dashes what cannot be computed', () => {
    expect(isFinal(barns, null)).toBe(false);
    expect(value('الربح لكل كيلو', false)).toBeNull();
    expect(indicators([newBarn(1, true)], true, '2026-12-06').find((i) => i.label.startsWith('معامل التحويل'))!.value).toBeNull();
    expect(ageDays('2026-11-01', '2026-11-01')).toBe(0);
  });

  it('keeps old saved estimates unchanged and converts them', () => {
    const old = fillBarn({ name: 'a', birdCount: 1000, mortalityRate: 5, averageWeight: 2, salePrice: 85, medicineCostPerBird: 15, starterFeedPerBird: 3, starterFeedPrice: 22 });
    expect(sum([old]).revenue).toBe(161500);
    expect(sum([toActual(old)]).totalCosts).toBe(sum([old]).totalCosts);
  });
});
