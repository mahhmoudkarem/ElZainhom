import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface CycleData {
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
}

@Component({
  selector: 'app-cycle-calculator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cycle-calculator.html',
})
export class CycleCalculator implements OnInit, OnDestroy {
  private readonly dataStorageKey = 'elzainhom-cycle-calculator-data';
  private readonly startStorageKey = 'elzainhom-cycle-start-time';
  private timer: ReturnType<typeof setInterval> | null = null;

  // قيم ابتدائية استرشادية من خطة العميل، وجميعها قابلة للتعديل.
  data: CycleData = {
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
  };

  cycleStartTime: number | null = null;
  now = Date.now();

  ngOnInit(): void {
    this.loadData();
    this.loadCycle();
    this.timer = setInterval(() => {
      this.now = Date.now();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  updateData(): void {
    this.saveData();
  }

  private saveData(): void {
    try {
      localStorage.setItem(this.dataStorageKey, JSON.stringify(this.data));
    } catch {
      // The calculator still works if browser storage is unavailable.
    }
  }

  private loadData(): void {
    try {
      const saved = localStorage.getItem(this.dataStorageKey);
      if (saved) this.data = { ...this.data, ...JSON.parse(saved) };
    } catch {
      // Keep default values if stored data is invalid.
    }
  }

  private loadCycle(): void {
    try {
      const saved = localStorage.getItem(this.startStorageKey);
      if (saved) {
        const timestamp = Number(saved);
        this.cycleStartTime = Number.isFinite(timestamp) ? timestamp : null;
      }
    } catch {
      this.cycleStartTime = null;
    }
  }

  startCycle(): void {
    if (this.cycleStartTime !== null) return;
    this.cycleStartTime = Date.now();
    try {
      localStorage.setItem(this.startStorageKey, String(this.cycleStartTime));
    } catch {
      // The timer continues for this session if storage is unavailable.
    }
  }

  resetCycle(): void {
    this.cycleStartTime = null;
    try {
      localStorage.removeItem(this.startStorageKey);
    } catch {
      // No action needed.
    }
  }

  get cycleElapsedSeconds(): number {
    if (this.cycleStartTime === null) return 0;
    return Math.max(0, Math.floor((this.now - this.cycleStartTime) / 1000));
  }

  get cycleAgeDays(): number {
    return this.cycleStartTime === null ? 0 : Math.floor(this.cycleElapsedSeconds / 86400) + 1;
  }

  get cycleHours(): number {
    return Math.floor((this.cycleElapsedSeconds % 86400) / 3600);
  }

  get cycleMinutes(): number {
    return Math.floor((this.cycleElapsedSeconds % 3600) / 60);
  }

  get cycleSeconds(): number {
    return this.cycleElapsedSeconds % 60;
  }

  // Helpers prevent invalid/negative values from distorting the calculation.
  private nonNegative(value: number): number {
    return Number.isFinite(value) ? Math.max(0, value) : 0;
  }

  get birdCount(): number {
    return Math.floor(this.nonNegative(this.data.birdCount));
  }

  get mortalityRate(): number {
    return Math.min(100, this.nonNegative(this.data.mortalityRate));
  }

  get survivingBirds(): number {
    return this.birdCount * (1 - this.mortalityRate / 100);
  }

  get deadBirds(): number {
    return this.birdCount - this.survivingBirds;
  }

  get totalWeight(): number {
    return this.survivingBirds * this.nonNegative(this.data.averageWeight);
  }

  get revenue(): number {
    return this.totalWeight * this.nonNegative(this.data.salePrice);
  }

  get chicksCost(): number {
    return this.birdCount * this.nonNegative(this.data.chickPrice);
  }

  get totalStarterFeed(): number {
    return this.birdCount * this.nonNegative(this.data.starterFeedPerBird);
  }

  get totalGrowerFeed(): number {
    return this.birdCount * this.nonNegative(this.data.growerFeedPerBird);
  }

  get totalFinisherFeed(): number {
    return this.birdCount * this.nonNegative(this.data.finisherFeedPerBird);
  }

  get totalFeed(): number {
    return this.totalStarterFeed + this.totalGrowerFeed + this.totalFinisherFeed;
  }

  get starterFeedCost(): number {
    return this.totalStarterFeed * this.nonNegative(this.data.starterFeedPrice);
  }

  get growerFeedCost(): number {
    return this.totalGrowerFeed * this.nonNegative(this.data.growerFeedPrice);
  }

  get finisherFeedCost(): number {
    return this.totalFinisherFeed * this.nonNegative(this.data.finisherFeedPrice);
  }

  get totalFeedCost(): number {
    return this.starterFeedCost + this.growerFeedCost + this.finisherFeedCost;
  }

  get medicineCost(): number {
    return this.birdCount * this.nonNegative(this.data.medicineCostPerBird);
  }

  get totalCosts(): number {
    return this.chicksCost + this.totalFeedCost + this.medicineCost
      + this.nonNegative(this.data.laborCost)
      + this.nonNegative(this.data.heatingCost)
      + this.nonNegative(this.data.otherCosts);
  }

  get netProfit(): number {
    return this.revenue - this.totalCosts;
  }

  get costPerKg(): number {
    return this.totalWeight > 0 ? this.totalCosts / this.totalWeight : 0;
  }

  get breakEvenPrice(): number {
    return this.costPerKg;
  }
}
