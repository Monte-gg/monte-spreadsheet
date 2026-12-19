import ExcelJS from 'exceljs';
import { getTaskGuide } from './taskGenerator.js';

// Palette (ARGB)
const NAVY_TEAL = 'FF0F2942';
const HEADER_DARK = 'FF134E4A';
const SUBTITLE_BG = 'FFE6F4F1';
const INPUT_BLUE = 'FFEFF6FF';
const TOTAL_GREEN = 'FFDCFCE7';
const EXAMPLE_TINT = 'FFF8FAFC';
const BORDER_GRAY = 'FFCBD5E1';
const TEXT_DARK = 'FF0F172A';
const TEXT_GREEN = 'FF065F46';
const TEXT_MUTED = 'FF334155';
const WHITE = 'FFFFFFFF';

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: BORDER_GRAY } },
  left: { style: 'thin', color: { argb: BORDER_GRAY } },
  bottom: { style: 'thin', color: { argb: BORDER_GRAY } },
  right: { style: 'thin', color: { argb: BORDER_GRAY } },
};

const TOTAL_BORDER = {
  top: { style: 'thin', color: { argb: 'FF059669' } },
  left: { style: 'thin', color: { argb: BORDER_GRAY } },
  bottom: { style: 'double', color: { argb: 'FF059669' } },
  right: { style: 'thin', color: { argb: BORDER_GRAY } },
};

function addTitleBanners(ws, lastColLetter, title, subtitle) {
  ws.mergeCells(`A1:${lastColLetter}1`);
  const titleCell = ws.getCell('A1');
  titleCell.value = title;
  titleCell.font = { name: 'Calibri', size: 14, bold: true, color: { argb: WHITE } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY_TEAL } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(1).height = 30;

  ws.mergeCells(`A2:${lastColLetter}2`);
  const subCell = ws.getCell('A2');
  subCell.value = subtitle;
  subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: TEXT_MUTED } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUBTITLE_BG } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  ws.getRow(2).height = 20;

  ws.getRow(3).height = 8;
}

function styleHeaderRow(ws, rowNum, colCount, startCol = 1) {
  ws.getRow(rowNum).height = 24;
  for (let c = startCol; c < startCol + colCount; c++) {
    const cell = ws.getRow(rowNum).getCell(c);
    cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: WHITE } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_DARK } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = THIN_BORDER;
  }
}

function styleDataCell(cell, { numFmt = null, fillArgb = null, bold = false, align = 'left', isTotal = false } = {}) {
  cell.font = {
    name: 'Calibri',
    size: 10,
    bold: bold || isTotal,
    color: { argb: isTotal ? TEXT_GREEN : TEXT_DARK },
  };
  if (isTotal) {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOTAL_GREEN } };
    cell.border = TOTAL_BORDER;
  } else {
    if (fillArgb) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fillArgb } };
    }
    cell.border = THIN_BORDER;
  }
  cell.alignment = { vertical: 'middle', horizontal: align };
  if (numFmt) {
    cell.numFmt = numFmt;
  }
}

function autoFitColumns(ws, minWidth = 11, maxWidth = 36) {
  ws.columns.forEach((col) => {
    let maxLen = minWidth;
    col.eachCell({ includeEmpty: false }, (cell, rowNum) => {
      // Skip merged title/subtitle rows 1-2
      if (rowNum <= 2) return;
      let text = '';
      if (cell.value && typeof cell.value === 'object' && cell.value.formula) {
        text = cell.value.result !== undefined ? String(cell.value.result) : '123,456';
      } else if (cell.value !== null && cell.value !== undefined) {
        text = String(cell.value);
      }
      maxLen = Math.max(maxLen, text.length + 3);
    });
    col.width = Math.min(maxWidth, Math.max(minWidth, maxLen));
  });
}

// ---------------------------------------------------------------------------
// 1. BEGINNER: Nairobi Mini-Shop Daily Profit & Restock (15 Items)
// ---------------------------------------------------------------------------
function populateNairobiMiniShop(wb, task) {
  const { rows, restockThreshold } = task.seed_data;
  const ws = wb.addWorksheet('ShopTracker', { views: [{ state: 'frozen', ySplit: 4 }] });

  addTitleBanners(
    ws,
    'H',
    task.title,
    'Nairobi Retail Practice (KES)  •  Row 5 is pre-filled as a worked example. Fill blue cells with live formulas.'
  );

  const headers = [
    'Item Name',
    'Category',
    'Unit Cost (KES)',
    'Unit Price (KES)',
    'Units Sold',
    'Stock Left',
    'Daily Profit (KES)',
    'Restock Alert',
  ];
  ws.getRow(4).values = headers;
  styleHeaderRow(ws, 4, headers.length);

  rows.forEach((row, idx) => {
    const r = idx + 5;
    const rowObj = ws.getRow(r);
    rowObj.height = 19;
    rowObj.getCell(1).value = row.name;
    rowObj.getCell(2).value = row.category;
    rowObj.getCell(3).value = row.unitCost;
    rowObj.getCell(4).value = row.unitPrice;
    rowObj.getCell(5).value = row.unitsSold;
    rowObj.getCell(6).value = row.stockLeft;

    styleDataCell(rowObj.getCell(1), { align: 'left' });
    styleDataCell(rowObj.getCell(2), { align: 'center' });
    styleDataCell(rowObj.getCell(3), { numFmt: '#,##0', align: 'right' });
    styleDataCell(rowObj.getCell(4), { numFmt: '#,##0', align: 'right' });
    styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', align: 'right' });
    styleDataCell(rowObj.getCell(6), { numFmt: '#,##0', align: 'right' });

    if (idx === 0) {
      rowObj.getCell(7).value = { formula: '(D5-C5)*E5', result: row.profit };
      rowObj.getCell(8).value = {
        formula: `IF(F5<${restockThreshold},"RESTOCK","OK")`,
        result: row.alert,
      };
      styleDataCell(rowObj.getCell(7), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(8), { numFmt: 'General', fillArgb: EXAMPLE_TINT, align: 'center' });
    } else {
      rowObj.getCell(7).value = null;
      rowObj.getCell(8).value = null;
      styleDataCell(rowObj.getCell(7), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(8), { numFmt: 'General', fillArgb: INPUT_BLUE, align: 'center' });
    }
  });

  // Summary KPI Block (A21:C26)
  ws.getRow(21).values = ['Daily Shop KPI Summary', 'Formula Output', 'Formula Hint'];
  styleHeaderRow(ws, 21, 3);

  const kpis = [
    { r: 22, label: 'Total Daily Profit (KES)', hint: '=SUM(G5:G19)', fmt: '#,##0', isTotal: true },
    { r: 23, label: 'Beverage Category Profit (KES)', hint: '=SUMIF(B5:B19,"Beverage",G5:G19)', fmt: '#,##0', isTotal: false },
    { r: 24, label: 'Pantry Category Profit (KES)', hint: '=SUMIF(B5:B19,"Pantry",G5:G19)', fmt: '#,##0', isTotal: false },
    { r: 25, label: 'Items Needing Restock', hint: '=COUNTIF(H5:H19,"RESTOCK")', fmt: '#,##0', isTotal: false },
    { r: 26, label: 'Total Units Sold', hint: '=SUM(E5:E19)', fmt: '#,##0', isTotal: true },
  ];

  kpis.forEach((k) => {
    const rowObj = ws.getRow(k.r);
    rowObj.height = 20;
    rowObj.getCell(1).value = k.label;
    rowObj.getCell(2).value = null;
    rowObj.getCell(3).value = k.hint;
    styleDataCell(rowObj.getCell(1), { bold: true, isTotal: k.isTotal });
    styleDataCell(rowObj.getCell(2), { numFmt: k.fmt, fillArgb: k.isTotal ? null : INPUT_BLUE, align: 'right', isTotal: k.isTotal });
    styleDataCell(rowObj.getCell(3), { align: 'left' });
  });

  autoFitColumns(ws);
}

// ---------------------------------------------------------------------------
// 2. INTERMEDIATE: Nairobi Delivery Riders Log (15 Trips)
// ---------------------------------------------------------------------------
function populateNairobiDeliveryRiders(wb, task) {
  const { rows, highValueThreshold } = task.seed_data;
  const ws = wb.addWorksheet('RiderLog', { views: [{ state: 'frozen', ySplit: 4 }] });

  addTitleBanners(
    ws,
    'H',
    task.title,
    'Nairobi Last-Mile Dispatch (KES)  •  Row 5 is pre-filled as a worked example. Fill blue cells with live formulas.'
  );

  const headers = [
    'Trip ID',
    'Rider',
    'Zone',
    'Distance (km)',
    'Base Fee (KES)',
    'Rate/Km (KES)',
    'Trip Revenue (KES)',
    'Performance Flag',
  ];
  ws.getRow(4).values = headers;
  styleHeaderRow(ws, 4, headers.length);

  rows.forEach((row, idx) => {
    const r = idx + 5;
    const rowObj = ws.getRow(r);
    rowObj.height = 19;
    rowObj.getCell(1).value = row.tripId;
    rowObj.getCell(2).value = row.rider;
    rowObj.getCell(3).value = row.zone;
    rowObj.getCell(4).value = row.distanceKm;
    rowObj.getCell(5).value = row.baseFee;
    rowObj.getCell(6).value = row.ratePerKm;

    styleDataCell(rowObj.getCell(1), { align: 'center' });
    styleDataCell(rowObj.getCell(2), { align: 'left' });
    styleDataCell(rowObj.getCell(3), { align: 'center' });
    styleDataCell(rowObj.getCell(4), { numFmt: '#,##0', align: 'right' });
    styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', align: 'right' });
    styleDataCell(rowObj.getCell(6), { numFmt: '#,##0', align: 'right' });

    if (idx === 0) {
      rowObj.getCell(7).value = { formula: 'E5+D5*F5', result: row.revenue };
      rowObj.getCell(8).value = {
        formula: `IF(G5>=${highValueThreshold},"HIGH VALUE","STANDARD")`,
        result: row.flag,
      };
      styleDataCell(rowObj.getCell(7), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(8), { numFmt: 'General', fillArgb: EXAMPLE_TINT, align: 'center' });
    } else {
      rowObj.getCell(7).value = null;
      rowObj.getCell(8).value = null;
      styleDataCell(rowObj.getCell(7), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(8), { numFmt: 'General', fillArgb: INPUT_BLUE, align: 'center' });
    }
  });

  ws.getRow(21).values = ['Fleet & Zone KPI Summary', 'Formula Output', 'Formula Hint'];
  styleHeaderRow(ws, 21, 3);

  const kpis = [
    { r: 22, label: 'Total Fleet Revenue (KES)', hint: '=SUM(G5:G19)', fmt: '#,##0', isTotal: true },
    { r: 23, label: 'Average Trip Revenue (KES)', hint: '=AVERAGE(G5:G19)', fmt: '#,##0', isTotal: false },
    { r: 24, label: 'Highest Single Trip (KES)', hint: '=MAX(G5:G19)', fmt: '#,##0', isTotal: false },
    { r: 25, label: 'High Value Trips Count', hint: '=COUNTIF(H5:H19,"HIGH VALUE")', fmt: '#,##0', isTotal: false },
    { r: 26, label: 'Westlands Zone Revenue (KES)', hint: '=SUMIF(C5:C19,"Westlands",G5:G19)', fmt: '#,##0', isTotal: false },
    { r: 27, label: 'Kilimani Zone Revenue (KES)', hint: '=SUMIF(C5:C19,"Kilimani",G5:G19)', fmt: '#,##0', isTotal: false },
  ];

  kpis.forEach((k) => {
    const rowObj = ws.getRow(k.r);
    rowObj.height = 20;
    rowObj.getCell(1).value = k.label;
    rowObj.getCell(2).value = null;
    rowObj.getCell(3).value = k.hint;
    styleDataCell(rowObj.getCell(1), { bold: true, isTotal: k.isTotal });
    styleDataCell(rowObj.getCell(2), { numFmt: k.fmt, fillArgb: k.isTotal ? null : INPUT_BLUE, align: 'right', isTotal: k.isTotal });
    styleDataCell(rowObj.getCell(3), { align: 'left' });
  });

  autoFitColumns(ws);
}

// ---------------------------------------------------------------------------
// 3. PRO 1: Wholesale Commission & 3-Month Cash Flow (18 Orders, Multi-Tab)
// ---------------------------------------------------------------------------
function populateWholesaleCommissionCashFlow(wb, task) {
  const { regions, months, products, orders, assumptions, cfMonths } = task.seed_data;

  // TAB 1: Commission
  const wsComm = wb.addWorksheet('Commission', { views: [{ state: 'frozen', ySplit: 4 }] });
  addTitleBanners(
    wsComm,
    'K',
    `${task.title} — Wholesale Orders & Commission`,
    '18 Kenyan Wholesale Orders (KES)  •  Use VLOOKUP, Nested IF tiers, and mixed-$ SUMIFS Region × Month matrix.'
  );

  const commHeaders = [
    'Order ID',
    'Region',
    'Month',
    'Product',
    'Units',
    'Order Revenue (KES)',
    'Commission Rate',
    'Commission (KES)',
  ];
  commHeaders.forEach((h, i) => {
    wsComm.getRow(4).getCell(i + 1).value = h;
  });
  styleHeaderRow(wsComm, 4, 8, 1);

  // Lookup table J4:K7
  wsComm.getCell('J4').value = 'Product';
  wsComm.getCell('K4').value = 'Unit Price (KES)';
  styleHeaderRow(wsComm, 4, 2, 10);

  products.forEach((p, idx) => {
    const r = idx + 5;
    wsComm.getCell(`J${r}`).value = p.name;
    wsComm.getCell(`K${r}`).value = p.price;
    styleDataCell(wsComm.getCell(`J${r}`), { fillArgb: EXAMPLE_TINT });
    styleDataCell(wsComm.getCell(`K${r}`), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
  });

  orders.forEach((o, idx) => {
    const r = idx + 5;
    const rowObj = wsComm.getRow(r);
    rowObj.height = 19;
    rowObj.getCell(1).value = o.orderId;
    rowObj.getCell(2).value = o.region;
    rowObj.getCell(3).value = o.month;
    rowObj.getCell(4).value = o.product;
    rowObj.getCell(5).value = o.units;

    styleDataCell(rowObj.getCell(1), { align: 'center' });
    styleDataCell(rowObj.getCell(2), { align: 'center' });
    styleDataCell(rowObj.getCell(3), { align: 'center' });
    styleDataCell(rowObj.getCell(4), { align: 'left' });
    styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', align: 'right' });

    if (idx === 0) {
      rowObj.getCell(6).value = { formula: 'E5*VLOOKUP(D5,$J$5:$K$7,2,FALSE)', result: o.revenue };
      rowObj.getCell(7).value = { formula: 'IF(F5>=150000,0.12,IF(F5>=80000,0.08,0.05))', result: o.commRate };
      rowObj.getCell(8).value = { formula: 'F5*G5', result: o.commEarned };
      styleDataCell(rowObj.getCell(6), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(7), { numFmt: '0.0%', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(8), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
    } else {
      rowObj.getCell(6).value = null;
      rowObj.getCell(7).value = null;
      rowObj.getCell(8).value = null;
      styleDataCell(rowObj.getCell(6), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(7), { numFmt: '0.0%', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(8), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
    }
  });

  // Region x Month Matrix (A24:E28)
  wsComm.getRow(24).values = ['Region \\ Month', months[0], months[1], months[2], 'Region Total'];
  styleHeaderRow(wsComm, 24, 5, 1);

  regions.forEach((reg, rIdx) => {
    const r = 25 + rIdx;
    const rowObj = wsComm.getRow(r);
    rowObj.height = 20;
    rowObj.getCell(1).value = reg;
    styleDataCell(rowObj.getCell(1), { bold: true });

    if (rIdx === 0) {
      const b25Val = orders.filter((o) => o.region === reg && o.month === months[0]).reduce((s, o) => s + o.revenue, 0);
      const e25Val = orders.filter((o) => o.region === reg).reduce((s, o) => s + o.revenue, 0);
      rowObj.getCell(2).value = {
        formula: 'SUMIFS($F$5:$F$22,$B$5:$B$22,$A25,$C$5:$C$22,B$24)',
        result: b25Val,
      };
      rowObj.getCell(3).value = null;
      rowObj.getCell(4).value = null;
      rowObj.getCell(5).value = { formula: 'SUM(B25:D25)', result: e25Val };

      styleDataCell(rowObj.getCell(2), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(3), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(4), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, bold: true, align: 'right' });
    } else {
      for (let c = 2; c <= 5; c++) {
        rowObj.getCell(c).value = null;
        styleDataCell(rowObj.getCell(c), { numFmt: '#,##0', fillArgb: INPUT_BLUE, bold: c === 5, align: 'right' });
      }
    }
  });

  // Row 28 Month Totals (Light Green Bold)
  const totRow = wsComm.getRow(28);
  totRow.height = 21;
  totRow.getCell(1).value = 'Month Total';
  styleDataCell(totRow.getCell(1), { isTotal: true });
  for (let c = 2; c <= 5; c++) {
    totRow.getCell(c).value = null;
    styleDataCell(totRow.getCell(c), { numFmt: '#,##0', align: 'right', isTotal: true });
  }

  autoFitColumns(wsComm);
  wsComm.getColumn(9).width = 4;

  // TAB 2: CashFlow
  const wsCf = wb.addWorksheet('CashFlow', { views: [{ state: 'frozen', ySplit: 4 }] });
  addTitleBanners(
    wsCf,
    'E',
    `${task.title} — 3-Month Cash Flow Roll-Forward`,
    'Jan (Col B) is pre-filled as a worked example. Roll Closing Balance to Opening Balance and link cross-tab SUMIFS.'
  );

  wsCf.getRow(4).values = ['Cash Flow Assumptions', 'Input Value'];
  styleHeaderRow(wsCf, 4, 2, 1);

  const cfInputs = [
    { r: 5, label: 'Opening Cash Balance (Jan, KES)', val: assumptions.openingCash, fmt: '#,##0' },
    { r: 6, label: 'Fixed Monthly OpEx (KES)', val: assumptions.fixedOpEx, fmt: '#,##0' },
    { r: 7, label: 'Inventory Purchase % of Revenue', val: assumptions.inventoryPct, fmt: '0.0%' },
  ];
  cfInputs.forEach((inp) => {
    const rowObj = wsCf.getRow(inp.r);
    rowObj.height = 19;
    rowObj.getCell(1).value = inp.label;
    rowObj.getCell(2).value = inp.val;
    styleDataCell(rowObj.getCell(1), { bold: true });
    styleDataCell(rowObj.getCell(2), { numFmt: inp.fmt, fillArgb: INPUT_BLUE, align: 'right' });
  });

  wsCf.getRow(9).values = ['Cash Flow Line (KES)', 'Jan', 'Feb', 'Mar', 'Q1 Total'];
  styleHeaderRow(wsCf, 9, 5, 1);

  const m1 = cfMonths[0];
  const cfLines = [
    { r: 10, label: 'Opening Balance', bFormula: 'B5', bVal: m1.opening, eFormula: 'B10', isTotal: false },
    { r: 11, label: 'Cash In — Wholesale Revenue', bFormula: 'SUMIFS(Commission!$F$5:$F$22,Commission!$C$5:$C$22,B$9)', bVal: m1.cashIn, isTotal: false },
    { r: 12, label: 'Cash Out — Inventory (55%)', bFormula: 'B11*$B$7', bVal: m1.invOut, isTotal: false },
    { r: 13, label: 'Cash Out — Commissions & Fixed OpEx', bFormula: 'SUMIFS(Commission!$H$5:$H$22,Commission!$C$5:$C$22,B$9)+$B$6', bVal: m1.commAndFixed, isTotal: false },
    { r: 14, label: 'Net Cash Flow', bFormula: 'B11-B12-B13', bVal: m1.netCf, isTotal: true },
    { r: 15, label: 'Closing Balance', bFormula: 'B10+B14', bVal: m1.closing, isTotal: true },
  ];

  cfLines.forEach((line) => {
    const rowObj = wsCf.getRow(line.r);
    rowObj.height = 20;
    rowObj.getCell(1).value = line.label;
    rowObj.getCell(2).value = { formula: line.bFormula, result: line.bVal };
    rowObj.getCell(3).value = null;
    rowObj.getCell(4).value = null;
    rowObj.getCell(5).value = line.eFormula ? { formula: line.eFormula, result: line.bVal } : null;

    styleDataCell(rowObj.getCell(1), { bold: line.isTotal, isTotal: line.isTotal });
    styleDataCell(rowObj.getCell(2), { numFmt: '#,##0', fillArgb: line.isTotal ? null : EXAMPLE_TINT, align: 'right', isTotal: line.isTotal });
    styleDataCell(rowObj.getCell(3), { numFmt: '#,##0', fillArgb: line.isTotal ? null : INPUT_BLUE, align: 'right', isTotal: line.isTotal });
    styleDataCell(rowObj.getCell(4), { numFmt: '#,##0', fillArgb: line.isTotal ? null : INPUT_BLUE, align: 'right', isTotal: line.isTotal });
    styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', fillArgb: line.isTotal ? null : (line.eFormula ? EXAMPLE_TINT : INPUT_BLUE), align: 'right', isTotal: line.isTotal });
  });

  autoFitColumns(wsCf);
}

// ---------------------------------------------------------------------------
// 4. PRO 2: Solar Inventory & Budget vs. Actual Variance (18 Sales, Multi-Tab)
// ---------------------------------------------------------------------------
function populateSolarInventoryVariance(wb, task) {
  const { catalog, movements, categories, highUsageThreshold, totals } = task.seed_data;

  // TAB 1: Inventory
  const wsInv = wb.addWorksheet('Inventory', { views: [{ state: 'frozen', ySplit: 4 }] });
  addTitleBanners(
    wsInv,
    'J',
    `${task.title} — Warehouse Dispatches`,
    '18 Kenyan Solar Dispatches (KES)  •  Use INDEX/MATCH to pull SKU Unit Cost from I5:J8 and flag HIGH USAGE.'
  );

  const invHeaders = ['SKU', 'Branch', 'Category', 'Qty Dispatched', 'Unit Cost (KES)', 'Actual Cost (KES)', 'Usage Alert'];
  invHeaders.forEach((h, i) => {
    wsInv.getRow(4).getCell(i + 1).value = h;
  });
  styleHeaderRow(wsInv, 4, 7, 1);

  wsInv.getCell('I4').value = 'SKU';
  wsInv.getCell('J4').value = 'Unit Cost (KES)';
  styleHeaderRow(wsInv, 4, 2, 9);

  catalog.forEach((c, idx) => {
    const r = idx + 5;
    wsInv.getCell(`I${r}`).value = c.sku;
    wsInv.getCell(`J${r}`).value = c.unitCost;
    styleDataCell(wsInv.getCell(`I${r}`), { fillArgb: EXAMPLE_TINT, align: 'center' });
    styleDataCell(wsInv.getCell(`J${r}`), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
  });

  movements.forEach((m, idx) => {
    const r = idx + 5;
    const rowObj = wsInv.getRow(r);
    rowObj.height = 19;
    rowObj.getCell(1).value = m.sku;
    rowObj.getCell(2).value = m.branch;
    rowObj.getCell(3).value = m.category;
    rowObj.getCell(4).value = m.qty;

    styleDataCell(rowObj.getCell(1), { align: 'center' });
    styleDataCell(rowObj.getCell(2), { align: 'center' });
    styleDataCell(rowObj.getCell(3), { align: 'left' });
    styleDataCell(rowObj.getCell(4), { numFmt: '#,##0', align: 'right' });

    if (idx === 0) {
      rowObj.getCell(5).value = { formula: 'INDEX($J$5:$J$8,MATCH(A5,$I$5:$I$8,0))', result: m.unitCost };
      rowObj.getCell(6).value = { formula: 'D5*E5', result: m.actualCost };
      rowObj.getCell(7).value = { formula: `IF(D5>=${highUsageThreshold},"HIGH USAGE","NORMAL")`, result: m.stockFlag };
      styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(6), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(7), { numFmt: 'General', fillArgb: EXAMPLE_TINT, align: 'center' });
    } else {
      rowObj.getCell(5).value = null;
      rowObj.getCell(6).value = null;
      rowObj.getCell(7).value = null;
      styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(6), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(7), { numFmt: 'General', fillArgb: INPUT_BLUE, align: 'center' });
    }
  });

  autoFitColumns(wsInv);
  wsInv.getColumn(8).width = 4;

  // TAB 2: BudgetVariance
  const wsBv = wb.addWorksheet('BudgetVariance', { views: [{ state: 'frozen', ySplit: 4 }] });
  addTitleBanners(
    wsBv,
    'F',
    `${task.title} — Budget vs. Actual Variance`,
    'Row 5 (Panels) is pre-filled as a worked example. Pull Actual Spend from Inventory with SUMIFS and compute IFERROR %.'
  );

  wsBv.getRow(4).values = ['Category', 'Budget (KES)', 'Actual Spend (KES)', 'Variance (KES)', 'Variance %', 'Budget Status'];
  styleHeaderRow(wsBv, 4, 6, 1);

  categories.forEach((cat, idx) => {
    const r = idx + 5;
    const rowObj = wsBv.getRow(r);
    rowObj.height = 20;
    rowObj.getCell(1).value = cat.category;
    rowObj.getCell(2).value = cat.budget;

    styleDataCell(rowObj.getCell(1), { bold: true });
    styleDataCell(rowObj.getCell(2), { numFmt: '#,##0', align: 'right' });

    if (idx === 0) {
      rowObj.getCell(3).value = { formula: 'SUMIFS(Inventory!$F$5:$F$22,Inventory!$C$5:$C$22,A5)', result: cat.actualSpend };
      rowObj.getCell(4).value = { formula: 'B5-C5', result: cat.variance };
      rowObj.getCell(5).value = { formula: 'IFERROR(D5/B5,0)', result: cat.variancePct };
      rowObj.getCell(6).value = { formula: 'IF(D5>=0,"FAVORABLE","OVER BUDGET")', result: cat.status };
      styleDataCell(rowObj.getCell(3), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(4), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(5), { numFmt: '0.0%', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(6), { numFmt: 'General', fillArgb: EXAMPLE_TINT, align: 'center' });
    } else {
      rowObj.getCell(3).value = null;
      rowObj.getCell(4).value = null;
      rowObj.getCell(5).value = null;
      rowObj.getCell(6).value = null;
      styleDataCell(rowObj.getCell(3), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(4), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(5), { numFmt: '0.0%', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(6), { numFmt: 'General', fillArgb: INPUT_BLUE, align: 'center' });
    }
  });

  // Row 9 Total Row (Light Green Bold)
  const totRow = wsBv.getRow(9);
  totRow.height = 22;
  totRow.getCell(1).value = 'Total';
  totRow.getCell(2).value = { formula: 'SUM(B5:B8)', result: totals.totalBudget };
  totRow.getCell(3).value = null;
  totRow.getCell(4).value = null;
  totRow.getCell(5).value = null;
  totRow.getCell(6).value = null;

  styleDataCell(totRow.getCell(1), { isTotal: true });
  styleDataCell(totRow.getCell(2), { numFmt: '#,##0', align: 'right', isTotal: true });
  styleDataCell(totRow.getCell(3), { numFmt: '#,##0', align: 'right', isTotal: true });
  styleDataCell(totRow.getCell(4), { numFmt: '#,##0', align: 'right', isTotal: true });
  styleDataCell(totRow.getCell(5), { numFmt: '0.0%', align: 'right', isTotal: true });
  styleDataCell(totRow.getCell(6), { numFmt: 'General', align: 'center', isTotal: true });

  autoFitColumns(wsBv);
}

// ---------------------------------------------------------------------------
// 5. PRO 3: 40-Trip Fleet Analytics & Bank Loan Model (40 Trips, Multi-Tab)
// ---------------------------------------------------------------------------
function populateFleetAnalyticsLoan(wb, task) {
  const { corridors, trips, loanAssumptions, loanSchedule, pnlMonths } = task.seed_data;

  // TAB 1: FleetTrips (40 trips)
  const wsFleet = wb.addWorksheet('FleetTrips', { views: [{ state: 'frozen', ySplit: 4 }] });
  addTitleBanners(
    wsFleet,
    'K',
    `${task.title} — 40-Trip Highway Analytics`,
    '40 Pre-Loaded Kenyan Highway Trips (KES)  •  Fill E6:H44 via INDEX/MATCH, IF+AND, RANK and build KPIs in K10:K13.'
  );

  const fleetHeaders = ['Trip ID', 'Corridor', 'Distance (km)', 'On-Time %', 'Rate/Km (KES)', 'Trip Revenue (KES)', 'Bonus Status', 'Revenue Rank'];
  fleetHeaders.forEach((h, i) => {
    wsFleet.getRow(4).getCell(i + 1).value = h;
  });
  styleHeaderRow(wsFleet, 4, 8, 1);

  // Corridor Rate Lookup (J4:K7)
  wsFleet.getCell('J4').value = 'Corridor';
  wsFleet.getCell('K4').value = 'Rate/Km (KES)';
  styleHeaderRow(wsFleet, 4, 2, 10);

  corridors.forEach((c, idx) => {
    const r = idx + 5;
    wsFleet.getCell(`J${r}`).value = c.name;
    wsFleet.getCell(`K${r}`).value = c.ratePerKm;
    styleDataCell(wsFleet.getCell(`J${r}`), { fillArgb: EXAMPLE_TINT });
    styleDataCell(wsFleet.getCell(`K${r}`), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
  });

  // KPI Summary Block (J9:K13)
  wsFleet.getCell('J9').value = 'Fleet KPI Summary';
  wsFleet.getCell('K9').value = 'Formula Output';
  styleHeaderRow(wsFleet, 9, 2, 10);

  const fleetKpis = [
    { r: 10, label: 'Mombasa Bonus Trips (COUNTIFS)', isTotal: false },
    { r: 11, label: 'Mombasa Avg Revenue (AVERAGEIF)', isTotal: false },
    { r: 12, label: 'Total 40-Trip Revenue (SUM)', isTotal: true },
    { r: 13, label: 'Total Bonus Trips (COUNTIF)', isTotal: false },
  ];
  fleetKpis.forEach((k) => {
    wsFleet.getCell(`J${k.r}`).value = k.label;
    wsFleet.getCell(`K${k.r}`).value = null;
    styleDataCell(wsFleet.getCell(`J${k.r}`), { bold: true, isTotal: k.isTotal });
    styleDataCell(wsFleet.getCell(`K${k.r}`), { numFmt: '#,##0', fillArgb: k.isTotal ? null : INPUT_BLUE, align: 'right', isTotal: k.isTotal });
  });

  // 40 Trips (Rows 5..44)
  trips.forEach((t, idx) => {
    const r = idx + 5;
    const rowObj = wsFleet.getRow(r);
    rowObj.height = 18;
    rowObj.getCell(1).value = t.tripId;
    rowObj.getCell(2).value = t.corridor;
    rowObj.getCell(3).value = t.distanceKm;
    rowObj.getCell(4).value = t.onTimePct;

    styleDataCell(rowObj.getCell(1), { align: 'center' });
    styleDataCell(rowObj.getCell(2), { align: 'left' });
    styleDataCell(rowObj.getCell(3), { numFmt: '#,##0', align: 'right' });
    styleDataCell(rowObj.getCell(4), { numFmt: '0.0%', align: 'right' });

    if (idx === 0) {
      rowObj.getCell(5).value = { formula: 'INDEX($K$5:$K$7,MATCH(B5,$J$5:$J$7,0))', result: t.ratePerKm };
      rowObj.getCell(6).value = { formula: 'C5*E5', result: t.revenue };
      rowObj.getCell(7).value = { formula: 'IF(AND(C5>=300,D5>=0.92),"BONUS","STANDARD")', result: t.bonusStatus };
      rowObj.getCell(8).value = { formula: 'RANK(F5,$F$5:$F$44)', result: t.rank };
      styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(6), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      styleDataCell(rowObj.getCell(7), { numFmt: 'General', fillArgb: EXAMPLE_TINT, align: 'center' });
      styleDataCell(rowObj.getCell(8), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'center' });
    } else {
      rowObj.getCell(5).value = null;
      rowObj.getCell(6).value = null;
      rowObj.getCell(7).value = null;
      rowObj.getCell(8).value = null;
      styleDataCell(rowObj.getCell(5), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(6), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      styleDataCell(rowObj.getCell(7), { numFmt: 'General', fillArgb: INPUT_BLUE, align: 'center' });
      styleDataCell(rowObj.getCell(8), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'center' });
    }
  });

  autoFitColumns(wsFleet);
  wsFleet.getColumn(9).width = 4;

  // TAB 2: LoanAndPnL
  const wsLoan = wb.addWorksheet('LoanAndPnL', { views: [{ state: 'frozen', ySplit: 4 }] });
  addTitleBanners(
    wsLoan,
    'F',
    `${task.title} — Bank Loan & Linked 4-Month P&L`,
    'Complete the 4-Month Truck Loan Schedule (PMT, IPMT, PPMT) and link Interest & Fleet Revenue into the 4-Month P&L.'
  );

  // Assumptions A4:B8
  wsLoan.getRow(4).values = ['Loan & P&L Assumptions', 'Input Value'];
  styleHeaderRow(wsLoan, 4, 2, 1);

  const loanInputs = [
    { r: 5, label: 'Fleet Truck Loan Principal (KES)', val: loanAssumptions.principal, fmt: '#,##0' },
    { r: 6, label: 'Annual Bank Interest Rate', val: loanAssumptions.annualRate, fmt: '0.0%' },
    { r: 7, label: 'Loan Term (Months)', val: loanAssumptions.termMonths, fmt: '#,##0' },
    { r: 8, label: 'Monthly Revenue Growth %', val: loanAssumptions.monthlyGrowth, fmt: '0.0%' },
  ];
  loanInputs.forEach((inp) => {
    const rowObj = wsLoan.getRow(inp.r);
    rowObj.height = 19;
    rowObj.getCell(1).value = inp.label;
    rowObj.getCell(2).value = inp.val;
    styleDataCell(rowObj.getCell(1), { bold: true });
    styleDataCell(rowObj.getCell(2), { numFmt: inp.fmt, fillArgb: INPUT_BLUE, align: 'right' });
  });

  // 4-Month Bank Loan Schedule (A10:F14)
  wsLoan.getRow(10).values = ['Month', 'Opening Balance', 'Monthly Payment (PMT)', 'Interest (IPMT)', 'Principal (PPMT)', 'Closing Balance'];
  styleHeaderRow(wsLoan, 10, 6, 1);

  loanSchedule.forEach((row, idx) => {
    const r = idx + 11;
    const rowObj = wsLoan.getRow(r);
    rowObj.height = 20;
    rowObj.getCell(1).value = row.month;
    styleDataCell(rowObj.getCell(1), { numFmt: '#,##0', align: 'center', bold: true });

    if (idx === 0) {
      rowObj.getCell(2).value = { formula: 'B5', result: row.opening };
      rowObj.getCell(3).value = { formula: '-PMT($B$6/12,$B$7,$B$5)', result: row.payment };
      rowObj.getCell(4).value = { formula: '-IPMT($B$6/12,A11,$B$7,$B$5)', result: row.interest };
      rowObj.getCell(5).value = { formula: '-PPMT($B$6/12,A11,$B$7,$B$5)', result: row.principalPaid };
      rowObj.getCell(6).value = { formula: 'B11-E11', result: row.closing };
      for (let c = 2; c <= 6; c++) {
        styleDataCell(rowObj.getCell(c), { numFmt: '#,##0', fillArgb: EXAMPLE_TINT, align: 'right' });
      }
    } else {
      for (let c = 2; c <= 6; c++) {
        rowObj.getCell(c).value = null;
        styleDataCell(rowObj.getCell(c), { numFmt: '#,##0', fillArgb: INPUT_BLUE, align: 'right' });
      }
    }
  });

  // Linked 4-Month P&L (A16:F22)
  wsLoan.getRow(16).values = ['Linked 4-Month Fleet P&L (KES)', 'Month 1', 'Month 2', 'Month 3', 'Month 4', '4-Month Total'];
  styleHeaderRow(wsLoan, 16, 6, 1);

  const m1Pnl = pnlMonths[0];
  const pnlLines = [
    { r: 17, label: 'Fleet Revenue', bFormula: 'FleetTrips!$K$12', bVal: m1Pnl.rev, fmt: '#,##0', isTotal: false },
    { r: 18, label: 'Fuel & Direct Costs (45%)', bFormula: 'B17*0.45', bVal: m1Pnl.directCost, fmt: '#,##0', isTotal: false },
    { r: 19, label: 'Gross Profit', bFormula: 'B17-B18', bVal: m1Pnl.grossProfit, fmt: '#,##0', isTotal: true },
    { r: 20, label: 'Loan Interest Expense (from IPMT)', bFormula: 'D11', bVal: m1Pnl.loanInterest, fmt: '#,##0', isTotal: false },
    { r: 21, label: 'Net Operating Profit', bFormula: 'B19-B20', bVal: m1Pnl.netProfit, fmt: '#,##0', isTotal: true },
    { r: 22, label: 'Net Margin %', bFormula: 'IFERROR(B21/B17,0)', bVal: m1Pnl.netMargin, fmt: '0.0%', isTotal: true },
  ];

  pnlLines.forEach((line) => {
    const rowObj = wsLoan.getRow(line.r);
    rowObj.height = 20;
    rowObj.getCell(1).value = line.label;
    rowObj.getCell(2).value = { formula: line.bFormula, result: line.bVal };
    styleDataCell(rowObj.getCell(1), { bold: line.isTotal, isTotal: line.isTotal });
    styleDataCell(rowObj.getCell(2), { numFmt: line.fmt, fillArgb: line.isTotal ? null : EXAMPLE_TINT, align: 'right', isTotal: line.isTotal });
    for (let c = 3; c <= 6; c++) {
      rowObj.getCell(c).value = null;
      styleDataCell(rowObj.getCell(c), { numFmt: line.fmt, fillArgb: line.isTotal ? null : INPUT_BLUE, align: 'right', isTotal: line.isTotal });
    }
  });

  autoFitColumns(wsLoan);
}

// ---------------------------------------------------------------------------
// PLAN & CHECKLIST TAB (Steps 1–6 with Yes/No Dropdown + Live COUNTIF Progress %)
// ---------------------------------------------------------------------------
function populatePlanAndChecklist(wb, task) {
  const guide = getTaskGuide(task);
  const ws = wb.addWorksheet('Plan & Checklist');

  addTitleBanners(
    ws,
    'E',
    `Plan & Checklist — ${task.title}`,
    'Mark each step "Yes" as you finish it. Your live completion % updates automatically via COUNTIF.'
  );

  ws.getRow(4).values = ['Step #', 'Tab', 'Click-by-Click Task Step', 'Target Range', 'Completed?'];
  styleHeaderRow(ws, 4, 5, 1);

  const steps = guide.steps || [];
  steps.forEach((s, idx) => {
    const r = idx + 5;
    const rowObj = ws.getRow(r);
    rowObj.height = 26;
    rowObj.getCell(1).value = s.step;
    rowObj.getCell(2).value = s.tab;
    rowObj.getCell(3).value = `${s.title} — ${s.instruction}`;
    rowObj.getCell(4).value = s.targetRange;
    rowObj.getCell(5).value = 'No';

    styleDataCell(rowObj.getCell(1), { align: 'center', bold: true });
    styleDataCell(rowObj.getCell(2), { align: 'center' });
    styleDataCell(rowObj.getCell(3), { align: 'left' });
    rowObj.getCell(3).alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    styleDataCell(rowObj.getCell(4), { align: 'center' });
    styleDataCell(rowObj.getCell(5), { numFmt: 'General', fillArgb: INPUT_BLUE, align: 'center', bold: true });

    // Yes/No Excel & WPS Dropdown Data Validation
    rowObj.getCell(5).dataValidation = {
      type: 'list',
      allowBlank: false,
      formulae: ['"Yes,No"'],
      showErrorMessage: true,
      errorTitle: 'Invalid Selection',
      error: 'Please choose Yes or No from the dropdown.',
    };
  });

  const lastStepRow = Math.max(5, 4 + steps.length);
  const summaryStart = lastStepRow + 2;

  ws.getRow(summaryStart).values = ['Checklist Progress Tracker', 'Live Value'];
  styleHeaderRow(ws, summaryStart, 2, 1);

  const rDone = summaryStart + 1;
  const rPct = summaryStart + 2;

  ws.getRow(rDone).height = 21;
  ws.getCell(`A${rDone}`).value = 'Steps Completed';
  ws.getCell(`B${rDone}`).value = { formula: `COUNTIF(E5:E${lastStepRow},"Yes")`, result: 0 };
  styleDataCell(ws.getCell(`A${rDone}`), { bold: true });
  styleDataCell(ws.getCell(`B${rDone}`), { numFmt: '#,##0', align: 'right', bold: true });

  ws.getRow(rPct).height = 22;
  ws.getCell(`A${rPct}`).value = 'Completion Progress %';
  ws.getCell(`B${rPct}`).value = {
    formula: `COUNTIF(E5:E${lastStepRow},"Yes")/COUNTA(C5:C${lastStepRow})`,
    result: 0,
  };
  styleDataCell(ws.getCell(`A${rPct}`), { isTotal: true });
  styleDataCell(ws.getCell(`B${rPct}`), { numFmt: '0.0%', align: 'right', isTotal: true });

  ws.getColumn(1).width = 10;
  ws.getColumn(2).width = 18;
  ws.getColumn(3).width = 68;
  ws.getColumn(4).width = 22;
  ws.getColumn(5).width = 14;
}

// ---------------------------------------------------------------------------
// Public Builders & Browser Download
// ---------------------------------------------------------------------------
export function buildStarterWorkbook(task) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Excel Tasks';
  wb.created = new Date();

  switch (task.template_id) {
    case 'nairobi-mini-shop':
      populateNairobiMiniShop(wb, task);
      break;
    case 'nairobi-delivery-riders':
      populateNairobiDeliveryRiders(wb, task);
      break;
    case 'wholesale-commission-cashflow':
      populateWholesaleCommissionCashFlow(wb, task);
      break;
    case 'solar-inventory-variance':
      populateSolarInventoryVariance(wb, task);
      break;
    case 'fleet-analytics-loan':
      populateFleetAnalyticsLoan(wb, task);
      break;
    default:
      populateNairobiMiniShop(wb, task);
  }

  populatePlanAndChecklist(wb, task);
  return wb;
}

export async function buildStarterWorkbookBuffer(task) {
  const wb = buildStarterWorkbook(task);
  const buffer = await wb.xlsx.writeBuffer();
  return buffer;
}

export async function downloadStarterWorkbook(task) {
  const buffer = await buildStarterWorkbookBuffer(task);
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const safeSlug = task.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const a = document.createElement('a');
  a.href = url;
  a.download = `ExcelTasks_${safeSlug}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
