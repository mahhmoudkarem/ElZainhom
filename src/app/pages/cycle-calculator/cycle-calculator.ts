import { environment } from '../../../environments/environment';
import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, HostListener, OnDestroy, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { switchMap, throwError, catchError } from 'rxjs';
import {
  Barn, COSTS, FEEDS, TEXT_KEYS, ageDays, calculate, fillBarn, format, indicators, isFinal, newBarn,
  plannedFeedKg, resultRows, sensitivity, sum, toActual,
} from '../../Core/Services/Cycle/cycle-math';
import { downloadCyclePdf } from '../../Core/Services/Cycle/cycle-pdf';
import { Cycle, CycleInput, CycleService } from '../../Core/Services/Cycle/cycle-service';
import { UserService } from '../../Core/Services/User/user';

type Draft = CycleInput & { id: number | null; endedAt: string | null };
type NumberKey = Exclude<keyof Barn, 'name' | 'number' | 'actual' | 'entryDate' | 'strain' | 'source'>;

const OLD_DATA_KEY = 'elzainhom-cycle-calculator-data';
const OLD_START_KEY = 'elzainhom-cycle-start-time';

const localDate = (value: string | Date | null) => {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

@Component({
  selector: 'app-cycle-calculator',
  imports: [FormsModule],
  templateUrl: './cycle-calculator.html',
})
export class CycleCalculator implements OnInit, OnDestroy {
  private readonly cycleService = inject(CycleService);
  private readonly userService = inject(UserService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private timer: ReturnType<typeof setInterval> | null = null;

  readonly format = format;
  readonly calculate = calculate;
  readonly plannedFeedKg = plannedFeedKg;

  readonly feeds = FEEDS;
  private readonly estimateBirdFields: [NumberKey, string][] = [
    ['birdCount', 'عدد الكتاكيت'],
    ['chickPrice', 'سعر الكتكوت (ج.م)'],
    ['mortalityRate', 'نسبة النافق (%)'],
    ['averageWeight', 'متوسط وزن الطائر (كجم)'],
    ['salePrice', 'سعر بيع الكيلو (ج.م)'],
  ];
  private readonly actualBirdFields: [NumberKey, string][] = [
    ['birdCount', 'عدد الكتاكيت'],
    ['chickPrice', 'سعر الكتكوت (ج.م)'],
    ['initialWeightG', 'وزن الكتكوت عند الدخول (جم، اختياري)'],
    ['deadCount', 'عدد النافق الفعلي'],
    ['soldCount', 'عدد الطيور المباعة'],
    ['soldWeight', 'إجمالي وزن المباع (كجم)'],
    ['saleAmount', 'إجمالي مبلغ البيع بعد الخصم (ج.م)'],
  ];
  readonly mainCosts: [NumberKey, string][] = COSTS.filter(([key]) => ['laborCost', 'heatingCost', 'otherCosts'].includes(key))
    .map(([key, label]): [NumberKey, string] => [key, `${label} (ج.م)`]);
  readonly extraCosts: [NumberKey, string][] = COSTS.filter(([key]) => !['laborCost', 'heatingCost', 'otherCosts'].includes(key))
    .map(([key, label]): [NumberKey, string] => [key, `${label} (ج.م)`]);

  ready = false;

  get forgotLink(): string {
    const text = `نسيت باسورد حساب الدورة، رقمي: ${this.phone.trim()}`;
    return `https://wa.me/${environment.whatsapp}?text=${encodeURIComponent(text)}`;
  }
  signedIn = false;
  phone = '';
  password = '';
  ownerName = '';

  cycles: Cycle[] = [];
  draft: Draft | null = null;
  barnIndex = 0;
  dirty = false;
  quick = false;
  // The entry screen: quick calculation or my cycles.
  choosing = true;
  // A quick calculation waiting for the password before it can be saved.
  private pending: { draft: Draft; quick: boolean } | null = null;

  busy = false;
  exporting = false;
  error = '';
  message = '';
  now = Date.now();
  closing = false;
  closeDate = '';

  ngOnInit(): void {
    if (!this.isBrowser) return;

    const user = this.storedUser();
    this.phone = user?.phoneNumber ?? '';
    this.ownerName = user?.fullName ?? '';
    this.ready = true;
    this.signedIn = this.cycleService.signedIn;
    if (this.signedIn) this.load();

    this.timer = setInterval(() => {
      this.now = Date.now();
      this.cdr.markForCheck();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  @HostListener('window:beforeunload', ['$event'])
  warnOnClose(event: BeforeUnloadEvent): void {
    if (this.dirty) event.preventDefault();
  }

  // Also used by the route's canDeactivate.
  confirmDiscard(): boolean {
    return !this.dirty || confirm('فيه تعديلات لسه متحفظتش. تخرج من غير حفظ؟');
  }

  // ---------- account ----------

  signIn(): void {
    const phone = this.phone.trim();

    if (!/^01[0125][0-9]{8}$/.test(phone)) return this.fail('من فضلك أدخل رقم موبايل مصري صحيح');
    if (this.password.length < 6) return this.fail('الباسورد 6 حروف أو أرقام على الأقل');

    this.start();
    const attempt = this.cycleService.signIn(phone, this.password);
    const user = this.storedUser();

    attempt.pipe(
      // Registered on this device but unknown to the server: register again, then retry.
      catchError((error: HttpErrorResponse) =>
        error.status === 404 && user?.phoneNumber === phone
          ? this.userService.login({ fullName: user.fullName, phoneNumber: phone, job: user.job }).pipe(switchMap(() => attempt))
          : throwError(() => error)),
    ).subscribe({
      next: (result) => {
        this.signedIn = true;
        this.password = '';
        this.ownerName = result.fullName;
        this.busy = false;
        const pending = this.pending;
        this.pending = null;
        this.load(pending ? () => {
          this.draft = pending.draft;
          this.quick = pending.quick;
          this.save();
        } : undefined);
      },
      error: (error) => this.failFrom(error),
    });
  }

  signOut(): void {
    if (!this.confirmDiscard()) return;
    this.cycleService.signOut();
    this.reset();
  }

  // ---------- cycles ----------

  // One barn, no cycle details and no password until the user saves.
  startQuick(): void {
    if (!this.confirmDiscard()) return;
    this.pending = null;
    this.draft = {
      id: null,
      name: 'حساب سريع',
      number: null,
      companyName: null,
      startedAt: null,
      endedAt: null,
      barns: [newBarn(1)],
    };
    this.quick = true;
    this.choosing = false;
    this.barnIndex = 0;
    this.dirty = false;
    this.error = this.message = '';
  }

  showCycles(): void {
    if (!this.confirmDiscard()) return;
    this.pending = null;
    this.draft = null;
    this.quick = false;
    this.choosing = false;
    this.dirty = false;
    this.error = this.message = '';
  }

  load(then?: () => void): void {
    this.start();
    this.cycleService.list().subscribe({
      next: (cycles) => {
        this.cycles = cycles;
        this.done();
        then?.();
      },
      error: (error) => this.failFrom(error),
    });
  }

  create(): void {
    let barn = { ...newBarn(1, true), entryDate: this.today };

    // Carry over what the old single calculator had saved on this device (it was an estimate).
    if (!this.cycles.length) {
      try {
        const old = JSON.parse(localStorage.getItem(OLD_DATA_KEY) || 'null');
        const start = Number(localStorage.getItem(OLD_START_KEY));
        if (old) barn = { ...newBarn(1), ...old, entryDate: start > 0 ? localDate(new Date(start)) : this.today };
      } catch {
        // Unreadable old data: keep the defaults.
      }
    }

    this.draft = {
      id: null,
      name: `دورة ${this.cycles.length + 1}`,
      number: null, // the server numbers it
      companyName: this.cycles[0]?.companyName ?? '',
      startedAt: null,
      endedAt: null,
      barns: [barn],
    };
    this.quick = false;
    this.closing = false;
    this.barnIndex = 0;
    this.dirty = true;
    this.error = this.message = '';
  }

  open(cycle: Cycle): void {
    this.quick = false;
    this.closing = false;
    const copy = structuredClone(cycle);
    this.draft = {
      ...copy,
      barns: copy.barns.map((barn) => fillBarn({ ...barn, entryDate: barn.entryDate ?? localDate(copy.startedAt) })),
    };
    this.barnIndex = 0;
    this.dirty = false;
    this.error = this.message = '';
  }

  back(): void {
    if (!this.confirmDiscard()) return;
    this.draft = null;
    this.dirty = false;
    this.error = this.message = '';
  }

  // Turns a saved estimate into a real cycle that records actual figures.
  convert(): void {
    if (!confirm('تحويلها لدورة فعلية؟ هتسجل النافق والمباع والوزن ومبلغ البيع الفعليين.')) return;
    this.draft!.barns = this.draft!.barns.map((barn) => ({ ...toActual(barn), entryDate: barn.entryDate ?? this.today }));
    this.changed();
  }

  changed(): void {
    this.dirty = true;
    this.message = '';
  }

  addBarn(copy = false): void {
    const barns = this.draft!.barns;
    if (barns.length >= 30) return this.fail('الحد الأقصى 30 عنبر في الدورة');

    const number = barns.length + 1;
    const fresh = { ...newBarn(number, !this.estimate), entryDate: this.barn.entryDate };
    // A copy takes the plan, prices and expenses, never the recorded results.
    barns.push(copy ? {
      ...this.barn, name: fresh.name, number: null, unusedFeedKg: 0, deadCount: 0, soldCount: 0, soldWeight: 0,
      saleAmount: 0, medicineCost: 0, starterUsedKg: 0, growerUsedKg: 0, finisherUsedKg: 0,
      starterWasteKg: 0, growerWasteKg: 0, finisherWasteKg: 0,
    } : fresh);
    this.barnIndex = barns.length - 1;
    this.changed();
  }

  removeBarn(): void {
    if (!confirm(`حذف ${this.barn.name} من الدورة؟`)) return;
    this.draft!.barns.splice(this.barnIndex, 1);
    this.barnIndex = Math.max(0, this.barnIndex - 1);
    this.changed();
  }

  save(then?: () => void): void {
    const draft = this.draft!;
    const problem = this.validate(draft);
    if (problem) return this.fail(problem);

    if (!this.signedIn) {
      this.pending = { draft, quick: this.quick };
      this.draft = null;
      this.error = '';
      this.message = 'اكتب رقم موبايلك وباسورد، والحساب هيتحفظ في دوراتك.';
      return;
    }

    this.start();
    this.cycleService.save(draft.id, this.toInput(draft)).subscribe({
      next: (saved) => {
        const index = this.cycles.findIndex((c) => c.id === saved.id);
        if (index < 0) this.cycles.unshift(saved);
        else this.cycles[index] = saved;

        // Once stored on the server, the old device-only copy is no longer needed.
        localStorage.removeItem(OLD_DATA_KEY);
        localStorage.removeItem(OLD_START_KEY);

        const barnIndex = this.barnIndex;
        this.open(saved);
        this.barnIndex = barnIndex;
        this.message = 'تم حفظ الدورة';
        this.done();
        then?.();
      },
      error: (error) => this.failFrom(error),
    });
  }

  askEnd(): void {
    this.closeDate = this.today;
    this.closing = true;
  }

  endCycle(): void {
    const draft = this.draft!;
    if (!this.closeDate || this.closeDate > this.today) return this.fail('تاريخ الإغلاق مينفعش يكون فاضي أو في المستقبل');
    if (draft.barns.some((b) => b.entryDate && b.entryDate > this.closeDate)) {
      return this.fail('تاريخ الإغلاق قبل تاريخ دخول الكتاكيت');
    }

    const endedAt = this.closeDate === this.today ? new Date().toISOString() : new Date(`${this.closeDate}T12:00`).toISOString();
    const run = () => {
      this.start();
      this.cycleService.end(this.draft!.id!, endedAt).subscribe({
        next: (ended) => {
          this.cycles = this.cycles.map((c) => (c.id === ended.id ? ended : c));
          this.open(ended);
          this.message = 'تم إنهاء الدورة';
          this.done();
        },
        error: (error) => this.failFrom(error),
      });
    };
    this.dirty ? this.save(run) : run();
  }

  remove(cycle: { id: number | null; name: string }): void {
    if (cycle.id === null || !confirm(`حذف ${cycle.name} نهائياً؟`)) return;

    this.start();
    this.cycleService.remove(cycle.id).subscribe({
      next: () => {
        this.cycles = this.cycles.filter((c) => c.id !== cycle.id);
        this.draft = null;
        this.dirty = false;
        this.message = 'تم حذف الدورة';
        this.done();
      },
      error: (error) => this.failFrom(error),
    });
  }

  async downloadPdf(): Promise<void> {
    const draft = this.draft!;
    const problem = this.validate(draft);
    if (problem) return this.fail(problem);

    this.exporting = true;
    this.error = '';
    try {
      await downloadCyclePdf(
        { ...this.toInput(draft), id: draft.id ?? 0, startedAt: this.toInput(draft).startedAt ?? new Date().toISOString(), endedAt: draft.endedAt, updatedAt: '' },
        { name: this.ownerName, phone: this.phone },
      );
    } catch (error) {
      this.error = 'تعذر إنشاء ملف PDF';
    }
    this.exporting = false;
    this.cdr.markForCheck();
  }

  // ---------- view helpers ----------

  get barn(): Barn {
    return this.draft!.barns[this.barnIndex];
  }

  get totals() {
    return sum(this.draft!.barns);
  }

  get estimate(): boolean {
    return !this.draft!.barns[0].actual;
  }

  get final(): boolean {
    return isFinal(this.draft!.barns, this.draft!.endedAt);
  }

  get today(): string {
    return localDate(new Date(this.now));
  }

  get birdFields() {
    return this.estimate ? this.estimateBirdFields : this.actualBirdFields;
  }

  get rows() {
    return resultRows(this.draft!.barns, this.final);
  }

  get indicatorRows() {
    const end = this.draft!.endedAt ? localDate(this.draft!.endedAt) : this.today;
    const one = indicators([this.barn], this.final, end);
    const all = this.draft!.barns.length > 1 ? indicators(this.draft!.barns, this.final, end) : null;
    return one.map((row, i) => ({ label: row.label, barn: row.value, total: all?.[i].value ?? null }));
  }

  get prices() {
    return this.final ? sensitivity(this.totals) : [];
  }

  cycleTotals(cycle: Cycle) {
    return sum(cycle.barns.map(fillBarn));
  }

  cycleFinal(cycle: Cycle) {
    return isFinal(cycle.barns, cycle.endedAt);
  }

  // Age in days (arrival day = 0), frozen at closing. Barns that arrived on different days give a range.
  age(cycle: { startedAt: string | null; endedAt: string | null; barns: Barn[] }) {
    const end = cycle.endedAt ? localDate(cycle.endedAt) : this.today;
    const dates = cycle.barns.map((b) => b.entryDate || localDate(cycle.startedAt)).filter((d) => !!d && d <= end);
    if (!dates.length) return null;

    const ages = dates.map((d) => ageDays(d, end));
    const min = Math.min(...ages), max = Math.max(...ages);
    const clock = new Date(this.now);
    return {
      days: min === max ? `${max}` : `من ${min} إلى ${max}`,
      hours: clock.getHours(),
      minutes: clock.getMinutes(),
      seconds: clock.getSeconds(),
    };
  }

  date(value: string): string {
    return new Date(value).toLocaleDateString('en-GB');
  }

  private validate(draft: Draft): string {
    if (!draft.name.trim()) return 'اكتب اسم الدورة';

    for (const barn of draft.barns) {
      if (!barn.name.trim()) return 'اكتب اسم لكل عنبر';
      const values = Object.entries(barn).filter(([key]) => !TEXT_KEYS.includes(key as keyof Barn));
      if (values.some(([, value]) => value !== null && Number(value) < 0)) return `${barn.name}: مينفعش قيمة بالسالب`;
      if (barn.entryDate && barn.entryDate > this.today) return `${barn.name}: تاريخ دخول الكتاكيت في المستقبل`;

      if (barn.actual) {
        if (!barn.entryDate) return `${barn.name}: اكتب تاريخ دخول الكتاكيت`;
        if (Number(barn.deadCount) + Number(barn.soldCount) > Number(barn.birdCount)) {
          return `${barn.name}: النافق + المباع أكبر من عدد الكتاكيت`;
        }
      } else {
        if (barn.mortalityRate > 100) return `${barn.name}: نسبة النافق أكبر من 100`;
        if (barn.unusedFeedKg > plannedFeedKg(barn) + 0.001) {
          return `${barn.name}: العلف غير المستخدم أكبر من كمية العلف (${format(plannedFeedKg(barn))} كجم)`;
        }
      }
    }

    return '';
  }

  private toInput(draft: Draft): CycleInput {
    // The cycle starts with its first barn; keep the exact stored time unless that day changed.
    const first = draft.barns.map((b) => b.entryDate).filter((d): d is string => !!d).sort()[0];
    const startedAt = !first || first === localDate(draft.startedAt) ? draft.startedAt : new Date(`${first}T00:00`).toISOString();

    return {
      name: draft.name.trim(),
      number: draft.number?.trim() || null,
      companyName: draft.companyName?.trim() || null,
      startedAt,
      // An emptied number or date input gives null or '', which the API does not accept.
      barns: draft.barns.map((barn) => {
        const copy = {
          ...barn,
          number: barn.number?.trim() || null,
          strain: barn.strain?.trim() || null,
          source: barn.source?.trim() || null,
          entryDate: barn.entryDate || null,
        };
        for (const key of Object.keys(copy) as (keyof Barn)[]) {
          if (!TEXT_KEYS.includes(key)) (copy as Record<string, unknown>)[key] = Number(copy[key]) || 0;
        }
        return copy;
      }),
    };
  }

  private storedUser(): { fullName: string; phoneNumber: string; job: string } | null {
    try {
      return JSON.parse(localStorage.getItem('alzainhom_user') || 'null');
    } catch {
      return null;
    }
  }

  private reset(): void {
    this.signedIn = false;
    this.cycles = [];
    this.draft = null;
    this.dirty = false;
    this.password = '';
    this.quick = false;
    this.choosing = true;
    this.error = this.message = '';
  }

  private start(): void {
    this.busy = true;
    this.error = this.message = '';
  }

  private done(): void {
    this.busy = false;
    this.cdr.markForCheck();
  }

  private fail(message: string): void {
    this.error = message;
    this.message = '';
  }

  private failFrom(error: HttpErrorResponse): void {
    this.busy = false;
    const body = error.error;
    let message: string = body?.detail ?? String(Object.values(body?.errors ?? body?.Errors ?? {}).flat()[0] ?? '');

    if (error.status === 429) message = 'محاولات كتير. استنى دقيقة وحاول تاني.';
    if (error.status === 0) message = 'تعذر الاتصال بالسيرفر. تأكد من الإنترنت.';

    // An expired or reset session: back to the password screen, keeping the unsaved draft.
    if (error.status === 401 && this.signedIn) {
      this.cycleService.signOut();
      this.signedIn = false;
      message = 'انتهت الجلسة، ادخل الباسورد تاني.';
    }

    this.error = message || 'حصل خطأ، حاول تاني';
    this.cdr.markForCheck();
  }
}
