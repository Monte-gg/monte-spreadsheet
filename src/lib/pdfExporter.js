import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { getTaskGuide } from './taskGenerator.js';

const NAVY_TEAL = [15, 41, 66];
const SLATE_900 = [15, 23, 42];
const SLATE_700 = [51, 65, 85];
const SLATE_500 = [100, 116, 139];
const SLATE_100 = [241, 245, 249];
const EMERALD_600 = [5, 150, 105];
const EMERALD_50 = [236, 253, 245];
const WHITE = [255, 255, 255];

/**
 * Generates a clean, printable 2-page PDF guide synced 100% with the ExcelJS starter workbook:
 * - Page 1: Title banner + 5–6 clean numbered click-by-click Step Cards + WPS Shortcut Box.
 * - Page 2: Summary of Task Inputs/Rules + Exact Quick Check Answers Box (all KPIs, subtotals & counts).
 */
export function buildTaskGuidePdf(task) {
  const guide = getTaskGuide(task);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  // =========================================================================
  // PAGE 1: Header + Numbered Step Cards (Steps 1–6) + WPS Shortcut Box
  // =========================================================================
  doc.setFillColor(...NAVY_TEAL);
  doc.rect(0, 0, pageWidth, 29, 'F');
  doc.setFillColor(...EMERALD_600);
  doc.rect(0, 29, pageWidth, 1.8, 'F');

  doc.setTextColor(...EMERALD_50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(`EXCEL TASKS PRACTICE GUIDE  •  ${task.tier.toUpperCase()} TIER`, margin, 9.5);

  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.text(doc.splitTextToSize(task.title, contentWidth)[0], margin, 17.5);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const fnLine = `Functions: ${(task.required_functions || []).map((f) => `${f}()`).join(', ')}`;
  doc.text(doc.splitTextToSize(fnLine, contentWidth)[0], margin, 24.5);

  let y = 36;

  // Section heading
  doc.setTextColor(...SLATE_900);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Click-by-Click Instructions (Excel & WPS Spreadsheets)', margin, y);
  y += 4;

  // Compute compact, clean card height so 6 steps + shortcut box fit on Page 1 with zero overflow
  const steps = guide.steps || [];
  const shortcutsBoxHeight = 25;
  const bottomReserve = shortcutsBoxHeight + 13; // shortcut box + footer
  const usableHeight = pageHeight - y - bottomReserve;
  const cardGap = 2.6;
  const cardH = Math.min(
    35,
    Math.floor((usableHeight - cardGap * Math.max(steps.length - 1, 0)) / Math.max(steps.length, 1))
  );

  for (const s of steps) {
    // Card container
    doc.setDrawColor(203, 213, 225);
    doc.setFillColor(...WHITE);
    doc.roundedRect(margin, y, contentWidth, cardH, 2.2, 2.2, 'FD');

    // Step number badge
    doc.setFillColor(...EMERALD_600);
    doc.roundedRect(margin + 3, y + 3, 7.5, 7.5, 1.5, 1.5, 'F');
    doc.setTextColor(...WHITE);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(String(s.step), margin + 6.75, y + 8, { align: 'center' });

    // Step title & target tab/range
    doc.setTextColor(...SLATE_900);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    const titleMaxW = contentWidth - 58;
    doc.text(doc.splitTextToSize(s.title, titleMaxW)[0], margin + 13, y + 6.5);

    doc.setTextColor(...EMERALD_600);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text(`[${s.tab} • ${s.targetRange}]`, pageWidth - margin - 3, y + 6.5, { align: 'right' });

    // Instruction body (up to 3 concise lines)
    doc.setTextColor(...SLATE_700);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    const instLines = doc.splitTextToSize(s.instruction, contentWidth - 16).slice(0, 3);
    doc.text(instLines, margin + 13, y + 11.2);

    // Formula pattern bar at bottom of card
    const formulaText = `Formula / Tip: ${s.formulaHint}`;
    const formulaLines = doc.splitTextToSize(formulaText, contentWidth - 18).slice(0, 2);
    const barY = y + cardH - (formulaLines.length > 1 ? 8.2 : 5.5);
    doc.setFillColor(...SLATE_100);
    doc.roundedRect(margin + 12.5, barY - 2.6, contentWidth - 15.5, formulaLines.length > 1 ? 7.2 : 4.6, 1, 1, 'F');
    doc.setTextColor(...SLATE_900);
    doc.setFont('courier', 'bold');
    doc.setFontSize(7.1);
    doc.text(formulaLines, margin + 14, barY + 0.3);

    y += cardH + cardGap;
  }

  // Bottom WPS / Excel Shortcuts Box on Page 1
  const shortcutsY = pageHeight - shortcutsBoxHeight - 10;
  doc.setFillColor(...EMERALD_50);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(margin, shortcutsY, contentWidth, shortcutsBoxHeight, 2, 2, 'FD');

  doc.setTextColor(...EMERALD_600);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.text('WPS Spreadsheets & Excel Quick Shortcuts', margin + 3.5, shortcutsY + 5);

  doc.setTextColor(...SLATE_700);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  const shortcuts = guide.wpsShortcuts || [];
  shortcuts.slice(0, 4).forEach((sc, idx) => {
    const colX = idx % 2 === 0 ? margin + 3.5 : margin + contentWidth / 2 + 2;
    const rowY = shortcutsY + 11 + Math.floor(idx / 2) * 6;
    doc.setFont('helvetica', 'bold');
    doc.text(`${sc.keys}:`, colX, rowY);
    doc.setFont('helvetica', 'normal');
    const descTrim = doc.splitTextToSize(sc.desc, contentWidth / 2 - 21)[0];
    doc.text(descTrim, colX + 15.5, rowY);
  });

  doc.setTextColor(...SLATE_500);
  doc.setFontSize(7.2);
  doc.text('Excel Tasks — Printable 2-Page Practice Guide  |  Page 1 of 2', pageWidth / 2, pageHeight - 5.5, { align: 'center' });

  // =========================================================================
  // PAGE 2: Summary of Task Inputs/Rules + Exact Quick Check Answers Box
  // =========================================================================
  doc.addPage();

  doc.setFillColor(...NAVY_TEAL);
  doc.rect(0, 0, pageWidth, 23, 'F');
  doc.setFillColor(...EMERALD_600);
  doc.rect(0, 23, pageWidth, 1.5, 'F');

  doc.setTextColor(...WHITE);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`${task.title} — Inputs & Quick Check`, margin, 10.5);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const tabSummary = (guide.tabs || []).map((t) => t.name).join('  •  ');
  doc.text(`Workbook Tabs: ${tabSummary}`, margin, 17.5);

  let y2 = 32;

  // Task Inputs & Rules Table
  doc.setTextColor(...SLATE_900);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(guide.dataSummary?.title || 'Summary of Task Inputs & Rules', margin, y2);

  autoTable(doc, {
    startY: y2 + 3,
    margin: { left: margin, right: margin },
    head: [guide.dataSummary?.headers || ['Parameter', 'Location / Value', 'Notes']],
    body: (guide.dataSummary?.rows || []).map((r) => r.map((v) => String(v))),
    theme: 'grid',
    headStyles: {
      fillColor: NAVY_TEAL,
      textColor: WHITE,
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    bodyStyles: {
      textColor: SLATE_700,
      fontSize: 8.3,
    },
    alternateRowStyles: {
      fillColor: SLATE_100,
    },
  });

  const afterDataY = (doc.lastAutoTable?.finalY || y2 + 52) + 11;

  // Exact Quick Check Answers Box
  doc.setTextColor(...SLATE_900);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('Exact Quick Check Answers (Every KPI Total, Category Subtotal & Alert Count)', margin, afterDataY);

  autoTable(doc, {
    startY: afterDataY + 3,
    margin: { left: margin, right: margin },
    head: [['KPI Metric / Subtotal / Count', 'Sheet & Cell', 'Exact Expected Answer']],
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
      fontSize: 8.8,
    },
    columnStyles: {
      1: { font: 'courier', fontStyle: 'bold' },
      2: { font: 'courier', fontStyle: 'bold', halign: 'right' },
    },
    alternateRowStyles: {
      fillColor: EMERALD_50,
    },
  });

  const afterQuickY = (doc.lastAutoTable?.finalY || afterDataY + 55) + 9;

  if (afterQuickY < pageHeight - 25) {
    doc.setFillColor(...SLATE_100);
    doc.roundedRect(margin, afterQuickY, contentWidth, 17, 2, 2, 'F');
    doc.setTextColor(...SLATE_900);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.text('Auto-Grader Submission Checklist:', margin + 4, afterQuickY + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...SLATE_700);
    doc.setFontSize(7.8);
    doc.text(
      '1) Fill every blue target cell with a live formula (hardcoded values fail).  2) Confirm 0 formula errors across all tabs.  3) Press Ctrl+S to recalculate cached values, then upload to score 80%+ and auto-tick Done.',
      margin + 4,
      afterQuickY + 10.5,
      { maxWidth: contentWidth - 8 }
    );
  }

  doc.setTextColor(...SLATE_500);
  doc.setFontSize(7.2);
  doc.text('Excel Tasks — Printable 2-Page Practice Guide  |  Page 2 of 2', pageWidth / 2, pageHeight - 5.5, { align: 'center' });

  return doc;
}

export function downloadTaskGuidePdf(task) {
  const doc = buildTaskGuidePdf(task);
  const safeSlug = task.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  doc.save(`ExcelTasks_Guide_${safeSlug}.pdf`);
}
