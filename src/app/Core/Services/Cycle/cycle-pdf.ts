import {
  Barn, FEEDS, Totals, ageDays, calculate, fillBarn, format, indicators, isFinal, resultRows, sensitivity, sum,
} from './cycle-math';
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

const localDay = (value: string) => new Date(value).toLocaleDateString('en-CA'); // yyyy-mm-dd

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

const grid = (head: string[], rows: string[][]) => {
  const cell = (tag: string, text: string, style: string) => `<${tag} style="border:1px solid #e5e7eb;padding:5px 10px;text-align:right;${style}">${text}</${tag}>`;
  return '<table style="width:100%;border-collapse:collapse;font-size:13px"><tr>'
    + head.map((h) => cell('th', h, 'background:#f3f4f6;color:#374151')).join('') + '</tr>'
    + rows.map((row) => '<tr>' + row.map((v, i) => cell('td', v, i ? 'font-weight:700;color:#111827' : 'color:#4b5563')).join('') + '</tr>').join('')
    + '</table>';
};

const profit = (t: Totals, final: boolean, estimate: boolean) => {
  const ok = t.netProfit >= 0;
  const color = !final ? '#374151' : ok ? '#15803d' : RED;
  const text = !final
    ? `المصروفات المسجلة حتى الآن: ${format(t.totalCosts)} ج.م (النتيجة تظهر بعد إغلاق الدورة)`
    : `${ok ? 'صافي الربح' : 'صافي الخسارة'}${estimate ? ' المتوقع' : ''}: ${format(Math.abs(t.netProfit))} ج.م`;
  return `<div style="margin-top:6px;border:2px solid ${color};background:${!final ? '#f9fafb' : ok ? '#f0fdf4' : '#fef2f2'};`
    + `border-radius:6px;padding:8px 12px;font-size:17px;font-weight:800;color:${color}">${text}</div>`;
};

const barnInputs = (barn: Barn) =>
  heading(`${esc(barn.name)}${barn.number ? ` — عنبر رقم ${esc(barn.number)}` : ''}`)
  + table([
    ['تاريخ دخول الكتاكيت', day(barn.entryDate)],
    ['السلالة', esc(barn.strain) || '—'],
    ['مصدر الكتاكيت', esc(barn.source) || '—'],
    ['عدد الكتاكيت', format(barn.birdCount)],
    ['سعر الكتكوت (ج.م)', format(barn.chickPrice)],
    ...(barn.actual ? [
      ['عدد النافق', format(barn.deadCount)],
      ['الطيور المباعة', format(barn.soldCount)],
      ['وزن المباع (كجم)', format(barn.soldWeight)],
      ['مبلغ البيع (ج.م)', format(barn.saleAmount)],
    ] : [
      ['نسبة النافق', `${format(barn.mortalityRate)}%`],
      ['متوسط وزن الطائر (كجم)', format(barn.averageWeight)],
      ['سعر بيع الكيلو (ج.م)', format(barn.salePrice)],
      ['دواء لكل كتكوت (ج.م)', format(barn.medicineCostPerBird)],
    ]) as [string, string][],
  ])
  + '<div style="height:6px"></div>'
  + grid(
    ['العلف', 'المقرر (كجم)', 'سعر الكيلو', ...(barn.actual ? ['المستهلك (كجم)', 'الهالك (كجم)', 'المتبقي (كجم)'] : [])],
    FEEDS.map((f) => {
      const planned = Math.floor(barn.birdCount) * barn[f.qty];
      return [f.title, format(planned), format(barn[f.price]),
        ...(barn.actual ? [format(barn[f.used]), format(barn[f.waste]), format(planned - barn[f.used] - barn[f.waste])] : [])];
    }),
  );

// The document as blocks; a block is never split across two pages.
export function pdfBlocks(cycle: Cycle, owner: PdfOwner): string[] {
  const barns = cycle.barns.map((b) => fillBarn({ ...b, entryDate: b.entryDate ?? localDay(cycle.startedAt) }));
  const final = isFinal(barns, cycle.endedAt);
  const estimate = !barns[0].actual;
  const end = localDay(cycle.endedAt ?? new Date().toISOString());
  const ages = barns.map((b) => ageDays(b.entryDate!, end));
  const [min, max] = [Math.min(...ages), Math.max(...ages)];

  const header =
    `<div style="display:flex;align-items:center;gap:14px;border-bottom:3px solid ${RED};padding-bottom:10px;margin-bottom:12px">`
    + '<img src="/images/elzainhom-logo-transparent.webp" style="height:70px">'
    + `<div style="flex:1"><div style="font-size:22px;font-weight:800;color:${RED}">شركة الزينهم للتجارة والتوزيع والإنتاج الداجني</div>`
    + `<div style="font-size:14px;color:#4b5563">تقرير دورة تربية الدواجن${estimate ? ' (تقديري)' : ''}</div></div>`
    + `<div style="font-size:11px;color:#6b7280">تاريخ الطباعة: ${new Date().toLocaleDateString('en-GB')}</div></div>`
    + table([
      ['الاسم', esc(owner.name)],
      ['الموبايل', esc(owner.phone)],
      ['المزرعة / الشركة', esc(cycle.companyName) || '—'],
      ['اسم الدورة', esc(cycle.name)],
      ['رقم الدورة', esc(cycle.number) || '—'],
      ['عدد العنابر', String(barns.length)],
      ['تاريخ البداية', day(cycle.startedAt)],
      ['تاريخ الإغلاق', day(cycle.endedAt)],
      ['عمر الدورة (يوم)', min === max ? String(max) : `من ${min} إلى ${max}`],
      ['الحالة', cycle.endedAt ? 'منتهية' : 'جارية'],
    ]);

  // Four barns per table keeps the columns readable on A4.
  const blocks = [header, ...barns.map(barnInputs)];
  const groups: Barn[][] = [];
  for (let i = 0; i < barns.length; i += 4) groups.push(barns.slice(i, i + 4));

  const rows = resultRows(barns, final);
  const total = sum(barns);
  const all = indicators(barns, final, end);

  groups.forEach((group, g) => {
    const last = g === groups.length - 1 && barns.length > 1;
    const head = [...group.map((b) => esc(b.name)), ...(last ? ['الإجمالي'] : [])];
    const totals = [...group.map(calculate), ...(last ? [total] : [])];
    const ratios = [...group.map((b) => indicators([b], final, end)), ...(last ? [all] : [])];

    blocks.push(heading(final ? 'نتيجة الدورة' : 'المصروفات المسجلة')
      + grid(['البند', ...head], rows.map(([key, label]) => [label, ...totals.map((t) => format(t[key]))])));
    blocks.push(heading('مؤشرات الأداء')
      + grid(['المؤشر', ...head], all.map((row, i) => [row.label, ...ratios.map((r) => format(r[i].value))])));
  });

  blocks.push(profit(total, final, estimate));

  const prices = final ? sensitivity(total) : [];
  if (prices.length) {
    blocks.push(heading('الربح لو سعر الكيلو اتغير')
      + grid(['سعر الكيلو (ج.م)', 'صافي الربح (ج.م)'], prices.map((p) => [format(p.price), format(p.profit)])));
  }

  return blocks;
}

export async function downloadCyclePdf(cycle: Cycle, owner: PdfOwner): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas-pro'), import('jspdf')]);
  const margin = 10, width = 210 - 2 * margin, height = 297 - 2 * margin;
  const pdf = new jsPDF('p', 'mm', 'a4');
  let y = margin;

  const host = document.createElement('div');
  host.dir = 'rtl';
  host.style.cssText = 'position:fixed;top:0;left:-10000px;width:760px;background:#ffffff;font-family:"Noto Sans Arabic Variable",Tahoma,Arial,sans-serif;line-height:1.6';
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
