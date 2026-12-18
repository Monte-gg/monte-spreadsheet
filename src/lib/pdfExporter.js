import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getTaskGuide } from './taskGenerator.js';

const SLATE_900 = [15, 23, 42];
const SLATE_700 = [51, 65, 85];
const SLATE_500 = [100, 116, 139];
const SLATE_100 = [241, 245, 249];
const EMERALD_600 = [5, 150, 105];
const EMERALD_50 = [236, 253, 245];
const WHITE = [255, 255, 255];

/**
 * Builds a clean, printable 2-page PDF guide synced 100% with the task's
 * randomized dataset, step-by-step instructions, and Quick Check totals.
 * Page 1: Numbered step cards + WPS/Excel shortcuts.
 * Page 2: Pre-loaded data/assumptions table + Quick Check totals.
 */
export function buildTaskGuidePdf(task) {
  const guide = getTaskGuide(task);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // =========================================================================
  // PAGE 1: Header + Numbered Step Cards + WPS/Excel Shortcuts
  // =========================================================================
  doc.setFillColor(...SLATE_900);
  doc.rect(0, 0, pageWidth, 34, 'F');

  // Emerald accent bar
  doc.setFillColor(...EMERALD_600);
  doc.rect(0, 34, pageWidth, 2, 'F');

  doc.setTextColor(...EMERALD_50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text(`SHEETTRACK PRACTICE GUIDE  •  ${task.tier.toUpperCase()} TIER`, margin, 11);

  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const titleLines = doc.splitTextToSize(task.title, contentWidth);
  doc.text(titleLines[0], margin, 20);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const fnLine = `Required Functions: ${(task.required_functions || []).map((f) => `${f}()`).join(', ')}`;
  doc.text(doc.splitTextToSize(fnLine, contentWidth)[0], margin, 28);

  let y = 43;

  // Overview box
  doc.setFillColor(...SLATE_100);
  doc.roundedRect(margin, y, contentWidth, 16, 2, 2, 'F');
  doc.setTextColor(...SLATE_700);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const overviewLines = doc.splitTextToSize(guide.overview, contentWidth - 8);
  doc.text(overviewLines.slice(0, 3), margin + 4, y + 5.5);
  y += 21;

  // Section heading
  doc.setTextColor(...SLATE_900);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Step-by-Step Instructions (Excel & WPS Spreadsheets)', margin, y);
  y += 5;

  // Numbered Step Cards
  const steps = guide.steps || [];
  const availableForSteps = pageHeight - y - 44; // leave space for shortcuts + footer
  const cardGap = 3.5;
  const maxCardHeight = Math.min(36, Math.floor((availableForSteps - cardGap * (steps.length - 1)) / Math.max(steps.length, 1)));

  for (const s of steps) {
    const instLines = doc.splitTextToSize(s.instruction, contentWidth - 18);
    const formulaText = `Formula Pattern: ${s.formulaHint}`;
    const formulaLines = doc.splitTextToSize(formulaText, contentWidth - 18);
    const cardH = Math.min(
      Math.max(24, 13 + instLines.length * 3.8 + formulaLines.length * 3.6),
      Math.max(24, maxCardHeight)
    );

    // Card container
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(...WHITE);
    doc.roundedRect(margin, y, contentWidth, cardH, 2.5, 2.5, 'FD');

    // Step number badge
    doc.setFillColor(...EMERALD_600);
    doc.roundedRect(margin + 3.5, y + 3.5, 8.5, 8.5, 1.5, 1.5, 'F');
    doc.setTextColor(...WHITE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(String(s.step), margin + 7.75, y + 9, { align: 'center' });

    // Step title & target tab/range
    doc.setTextColor(...SLATE_900);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(s.title, margin + 15, y + 7.2);

    doc.setTextColor(...EMERALD_600);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(`[${s.tab} • ${s.targetRange}]`, pageWidth - margin - 3.5, y + 7.2, { align: 'right' });

    // Instruction body
    doc.setTextColor(...SLATE_700);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.text(instLines.slice(0, 3), margin + 15, y + 12.2);

    // Formula pattern line
    const formulaY = y + 12.2 + Math.min(instLines.length, 3) * 3.7 + 1;
    doc.setTextColor(...SLATE_900);
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.6);
    doc.text(formulaLines.slice(0, 2), margin + 15, Math.min(formulaY, y + cardH - 3));

    y += cardH + cardGap;
  }

  // Bottom WPS / Excel Shortcuts Box on Page 1
  const shortcutsY = Math.max(y + 1, pageHeight - 39);
  doc.setFillColor(...EMERALD_50);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, shortcutsY, contentWidth, 26, 2, 2, 'FD');

  doc.setTextColor(...EMERALD_600);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('WPS Spreadsheets & Excel Quick Shortcuts', margin + 4, shortcutsY + 5.5);

  doc.setTextColor(...SLATE_700);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  const shortcuts = guide.wpsShortcuts || [];
  shortcuts.slice(0, 4).forEach((sc, idx) => {
    const colX = idx % 2 === 0 ? margin + 4 : margin + contentWidth / 2 + 2;
    const rowY = shortcutsY + 11.5 + Math.floor(idx / 2) * 6;
    doc.setFont('helvetica', 'bold');
    doc.text(`${sc.keys}:`, colX, rowY);
    doc.setFont('helvetica', 'normal');
    const descTrim = doc.splitTextToSize(sc.desc, contentWidth / 2 - 22)[0];
    doc.text(descTrim, colX + 16, rowY);
  });

  // Page 1 footer
  doc.setTextColor(...SLATE_500);
  doc.setFontSize(7.5);
  doc.text('SheetTrack — Printable 2-Page Practice Guide  |  Page 1 of 2', pageWidth / 2, pageHeight - 7, { align: 'center' });

  // =========================================================================
  // PAGE 2: Pre-Loaded Data / Assumptions Table + Exact Quick Check Totals
  // =========================================================================
  doc.addPage();

  doc.setFillColor(...SLATE_900);
  doc.rect(0, 0, pageWidth, 24, 'F');
  doc.setFillColor(...EMERALD_600);
  doc.rect(0, 24, pageWidth, 1.5, 'F');

  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`${task.title} — Data & Quick Check`, margin, 11);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const tabSummary = (guide.tabs || []).map((t) => t.name).join('  •  ');
  doc.text(`Workbook Tabs: ${tabSummary}`, margin, 18.5);

  let y2 = 34;

  // Data / Assumptions Table
  doc.setTextColor(...SLATE_900);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(guide.dataSummary?.title || 'Pre-Loaded Dataset & Assumptions', margin, y2);

  autoTable(doc, {
    startY: y2 + 3,
    margin: { left: margin, right: margin },
    head: [guide.dataSummary?.headers || ['Parameter', 'Value']],
    body: (guide.dataSummary?.rows || []).map((r) => r.map((v) => String(v))),
    theme: 'grid',
    headStyles: {
      fillColor: SLATE_900,
      textColor: WHITE,
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      textColor: SLATE_700,
      fontSize: 8.5,
    },
    alternateRowStyles: {
      fillColor: SLATE_100,
    },
  });

  const afterDataY = (doc.lastAutoTable?.finalY || y2 + 50) + 12;

  // Exact Quick Check Totals Table
  doc.setTextColor(...SLATE_900);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Quick Check Totals (Verify Your Formulas Against These Exact Answers)', margin, afterDataY);

  autoTable(doc, {
    startY: afterDataY + 3,
    margin: { left: margin, right: margin },
    head: [['Metric', 'Sheet & Cell', 'Expected Quick Check Value']],
    body: (guide.quickCheck || []).map((q) => [
      q.label,
      `${q.sheet}!${q.cell}`,
      String(q.formatted),
    ]),
    theme: 'grid',
    headStyles: {
      fillColor: EMERALD_600,
      textColor: WHITE,
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      textColor: SLATE_900,
      fontSize: 9,
    },
    columnStyles: {
      1: { font: 'courier', fontStyle: 'bold' },
      2: { font: 'courier', fontStyle: 'bold', halign: 'right' },
    },
    alternateRowStyles: {
      fillColor: EMERALD_50,
    },
  });

  const afterQuickY = (doc.lastAutoTable?.finalY || afterDataY + 45) + 10;

  // Submission Reminder Box
  if (afterQuickY < pageHeight - 28) {
    doc.setFillColor(...SLATE_100);
    doc.roundedRect(margin, afterQuickY, contentWidth, 18, 2, 2, 'F');
    doc.setTextColor(...SLATE_900);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('Before Uploading to SheetTrack Auto-Grader:', margin + 4, afterQuickY + 6);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...SLATE_700);
    doc.setFontSize(8);
    doc.text(
      '1) Ensure every target cell contains a live formula (hardcoded numbers fail).  2) Confirm 0 Excel errors across all tabs.  3) Press Ctrl+S to save cached values, then upload to score 80%+ and auto-tick Done.',
      margin + 4,
      afterQuickY + 11.5,
      { maxWidth: contentWidth - 8 }
    );
  }

  doc.setTextColor(...SLATE_500);
  doc.setFontSize(7.5);
  doc.text('SheetTrack — Printable 2-Page Practice Guide  |  Page 2 of 2', pageWidth / 2, pageHeight - 7, { align: 'center' });

  return doc;
}

export function downloadTaskGuidePdf(task) {
  const doc = buildTaskGuidePdf(task);
  const safeSlug = task.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`SheetTrack_Guide_${safeSlug}.pdf`);
}
