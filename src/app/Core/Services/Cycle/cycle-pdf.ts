import { Barn, Totals, calculate, format, sum } from './cycle-math';
import { Cycle } from './cycle-service';

export interface PdfOwner {
  name: string;
  phone: string;
}

const RED = '#c4101a';

const esc = (text: unknown) =>
  String(text ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const day = (value: string | null) =>
  value ? new Date(value).toLocaleDateString('en-GB') : '—';

const table = (rows: [string, string][], columns = 2) => {
  let html = '<table style="width:100%;border-collapse:collapse;font-size:13px">';
  for (let i = 0; i < rows.length; i += columns) {
    html += '<tr>';
    for (let j = 0; j < columns; j++) {
      const [label, value] = rows[i + j] ?? ['', ''];
      html += `<td style="border:1px solid #e5e7eb;padding:6px 10px;background:#f9fafb;color:#4b5563;width:${28 / (columns / 2)}%">${label}</td>`
        + `<td style="border:1px solid #e5e7eb;padding:6px 10px;font-weight:700;color:#111827;width:${22 / (columns / 2)}%">${value}</td>`;
    }
    html += '</tr>';
  }
  return html + '</table>';
};

const heading = (text: string) =>
  `<div style="background:${RED};color:#ffffff;font-weight:800;font-size:15px;padding:7px 12px;border-radius:6px;margin-bottom:6px">${text}</div>`;

const results = (t: Totals): [string, string][] => [
  ['عدد الكتاكيت', format(t.birds)],
  ['عدد الطيور المباعة', format(t.surviving)],
  ['عدد النافق', format(t.dead)],
  ['إجمالي الوزن (كجم)', format(t.weight)],
  ['العلف المقرر (كجم)', format(t.plannedFeedKg)],
  ['العلف غير المستخدم (كجم)', format(t.unusedFeedKg)],
  ['العلف المستهلك (كجم)', format(t.usedFeedKg)],
  ['تكلفة العلف (ج.م)', format(t.feedCost)],
  ['تكلفة الكتاكيت (ج.م)', format(t.chicksCost)],
  ['تكلفة الأدوية (ج.م)', format(t.medicineCost)],
  ['العمالة (ج.م)', format(t.laborCost)],
  ['التدفئة والكهرباء (ج.م)', format(t.heatingCost)],
  ['مصاريف أخرى (ج.م)', format(t.otherCosts)],
  ['إجمالي التكاليف (ج.م)', format(t.totalCosts)],
  ['إجمالي المبيعات (ج.م)', format(t.revenue)],
  ['تكلفة الكيلو / سعر التعادل (ج.م)', format(t.costPerKg)],
];

const profit = (t: Totals) => {
  const ok = t.netProfit >= 0;
  return `<div style="margin-top:6px;border:2px solid ${ok ? '#15803d' : RED};background:${ok ? '#f0fdf4' : '#fef2f2'};`
    + `border-radius:6px;padding:8px 12px;font-size:17px;font-weight:800;color:${ok ? '#15803d' : RED}">`
    + `${ok ? 'صافي الربح' : 'صافي الخسارة'}: ${format(Math.abs(t.netProfit))} ج.م</div>`;
};

const barnBlock = (barn: Barn) =>
  heading(`${esc(barn.name)}${barn.number ? ` — عنبر رقم ${esc(barn.number)}` : ''}`)
  + table([
    ['عدد الكتاكيت', format(barn.birdCount)],
    ['سعر الكتكوت (ج.م)', format(barn.chickPrice)],
    ['نسبة النافق', `${format(barn.mortalityRate)}%`],
    ['متوسط وزن الطائر (كجم)', format(barn.averageWeight)],
    ['سعر بيع الكيلو (ج.م)', format(barn.salePrice)],
    ['دواء لكل كتكوت (ج.م)', format(barn.medicineCostPerBird)],
    ['بادي: كجم/طائر × سعر', `${format(barn.starterFeedPerBird)} × ${format(barn.starterFeedPrice)}`],
    ['نامي: كجم/طائر × سعر', `${format(barn.growerFeedPerBird)} × ${format(barn.growerFeedPrice)}`],
    ['ناهي: كجم/طائر × سعر', `${format(barn.finisherFeedPerBird)} × ${format(barn.finisherFeedPrice)}`],
  ])
  + '<div style="height:6px"></div>'
  + table(results(calculate(barn)))
  + profit(calculate(barn));

// The document as blocks; a block is never split across two pages.
export function pdfBlocks(cycle: Cycle, owner: PdfOwner): string[] {
  const header =
    `<div style="display:flex;align-items:center;gap:14px;border-bottom:3px solid ${RED};padding-bottom:10px;margin-bottom:12px">`
    + '<img src="/images/elzainhom-logo-transparent.png" style="height:70px">'
    + `<div style="flex:1"><div style="font-size:22px;font-weight:800;color:${RED}">الزينهم للدواجن</div>`
    + '<div style="font-size:14px;color:#4b5563">تقرير دورة تربية الدواجن</div></div>'
    + `<div style="font-size:11px;color:#6b7280">تاريخ الطباعة: ${new Date().toLocaleDateString('en-GB')}</div></div>`
    + table([
      ['الاسم', esc(owner.name)],
      ['الموبايل', esc(owner.phone)],
      ['اسم الشركة', esc(cycle.companyName) || '—'],
      ['اسم الدورة', esc(cycle.name)],
      ['رقم الدورة', esc(cycle.number) || '—'],
      ['عدد العنابر', String(cycle.barns.length)],
      ['تاريخ البداية', day(cycle.startedAt)],
      ['تاريخ النهاية', cycle.endedAt ? day(cycle.endedAt) : 'دورة جارية'],
    ]);

  const total = sum(cycle.barns);
  const summary = cycle.barns.length > 1
    ? [heading('إجمالي الدورة (كل العنابر)') + table(results(total)) + profit(total)]
    : [];

  return [header, ...cycle.barns.map(barnBlock), ...summary];
}

export async function downloadCyclePdf(cycle: Cycle, owner: PdfOwner): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
  const margin = 10, width = 210 - 2 * margin, height = 297 - 2 * margin;
  const pdf = new jsPDF('p', 'mm', 'a4');
  let y = margin;

  const host = document.createElement('div');
  host.dir = 'rtl';
  host.style.cssText = 'position:fixed;top:0;left:-10000px;width:760px;background:#ffffff;font-family:Cairo,Tahoma,Arial,sans-serif;line-height:1.6';
  document.body.appendChild(host);

  try {
    await document.fonts.ready;

    for (const html of pdfBlocks(cycle, owner)) {
      host.innerHTML = `<div style="padding:4px;background:#ffffff">${html}</div>`;
      await Promise.all(Array.from(host.querySelectorAll('img'), (img) => img.decode().catch(() => {})));

      const canvas = await html2canvas(host, { scale: 2, backgroundColor: '#ffffff' });
      const fit = Math.min(1, height / ((canvas.height * width) / canvas.width));
      const w = width * fit;
      const h = (canvas.height * w) / canvas.width;

      if (y + h > margin + height) {
        pdf.addPage();
        y = margin;
      }

      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', margin + (width - w) / 2, y, w, h);
      y += h + 4;
    }

    pdf.save(`${cycle.name.replace(/[\\/:*?"<>|]/g, '-')}.pdf`);
  } finally {
    host.remove();
  }
}
