import * as XLSX from 'xlsx';

function setCell(ws, ref, cellObj) {
  ws[ref] = cellObj;
}

function finalizeSheetRange(ws, maxColIdx, maxRowNum) {
  ws['!ref'] = XLSX.utils.encode_range({
    s: { c: 0, r: 0 },
    e: { c: maxColIdx, r: maxRowNum - 1 },
  });
}

function buildMiniShopSheet(task) {
  const { rows, restockThreshold } = task.seed_data;
  const ws = {};

  const headers = [
    'Item Name',
    'Category',
    'Unit Cost',
    'Unit Price',
    'Units Sold',
    'Stock Left',
    'Daily Profit',
    'Restock Alert',
  ];
  headers.forEach((h, idx) => {
    const ref = XLSX.utils.encode_cell({ c: idx, r: 0 });
    setCell(ws, ref, { t: 's', v: h });
  });

  rows.forEach((row, idx) => {
    const r = idx + 2; // Excel 1-indexed row (Row 2 is index 0)
    setCell(ws, `A${r}`, { t: 's', v: row.name });
    setCell(ws, `B${r}`, { t: 's', v: row.category });
    setCell(ws, `C${r}`, { t: 'n', v: row.unitCost });
    setCell(ws, `D${r}`, { t: 'n', v: row.unitPrice });
    setCell(ws, `E${r}`, { t: 'n', v: row.unitsSold });
    setCell(ws, `F${r}`, { t: 'n', v: row.stockLeft });

    // Row 2 is pre-filled as the worked example with live formulas
    if (idx === 0) {
      setCell(ws, `G${r}`, { t: 'n', f: '(D2-C2)*E2', v: row.profit });
      setCell(ws, `H${r}`, {
        t: 's',
        f: `IF(F2<${restockThreshold},"RESTOCK","OK")`,
        v: row.alert,
      });
    }
  });

  // Summary KPI labels in A9:A12; B9:B12 left blank for formulas
  setCell(ws, 'A9', { t: 's', v: 'Total Daily Profit' });
  setCell(ws, 'A10', { t: 's', v: 'Beverage Category Profit' });
  setCell(ws, 'A11', { t: 's', v: 'Items Needing Restock' });
  setCell(ws, 'A12', { t: 's', v: 'Total Units Sold' });

  setCell(ws, 'C9', { t: 's', v: '<- Use SUM(G2:G7)' });
  setCell(ws, 'C10', { t: 's', v: '<- Use SUMIF for "Beverage"' });
  setCell(ws, 'C11', { t: 's', v: '<- Use COUNTIF for "RESTOCK"' });
  setCell(ws, 'C12', { t: 's', v: '<- Use SUM(E2:E7)' });

  finalizeSheetRange(ws, 7, 12);
  ws['!cols'] = [
    { wch: 24 },
    { wch: 14 },
    { wch: 26 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 15 },
    { wch: 16 },
  ];
  return ws;
}

function buildDeliveryRiderSheet(task) {
  const { rows, weeklyTarget } = task.seed_data;
  const ws = {};

  const headers = [
    'Rider Name',
    'Zone',
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Weekly Total',
    'Daily Avg',
    'Target Status',
  ];
  headers.forEach((h, idx) => {
    setCell(ws, XLSX.utils.encode_cell({ c: idx, r: 0 }), { t: 's', v: h });
  });

  rows.forEach((row, idx) => {
    const r = idx + 2;
    setCell(ws, `A${r}`, { t: 's', v: row.name });
    setCell(ws, `B${r}`, { t: 's', v: row.zone });
    setCell(ws, `C${r}`, { t: 'n', v: row.mon });
    setCell(ws, `D${r}`, { t: 'n', v: row.tue });
    setCell(ws, `E${r}`, { t: 'n', v: row.wed });
    setCell(ws, `F${r}`, { t: 'n', v: row.thu });
    setCell(ws, `G${r}`, { t: 'n', v: row.fri });

    if (idx === 0) {
      setCell(ws, `H${r}`, { t: 'n', f: 'SUM(C2:G2)', v: row.total });
      setCell(ws, `I${r}`, { t: 'n', f: 'AVERAGE(C2:G2)', v: row.avg });
      setCell(ws, `J${r}`, {
        t: 's',
        f: `IF(H2>=${weeklyTarget},"TARGET MET","BELOW TARGET")`,
        v: row.status,
      });
    }
  });

  setCell(ws, 'A9', { t: 's', v: 'Fleet Total Trips' });
  setCell(ws, 'A10', { t: 's', v: 'Highest Weekly Trips' });
  setCell(ws, 'A11', { t: 's', v: 'Fleet Daily Average' });
  setCell(ws, 'A12', { t: 's', v: 'North Zone Total Trips' });

  setCell(ws, 'C9', { t: 's', v: '<- Use SUM' });
  setCell(ws, 'C10', { t: 's', v: '<- Use MAX' });
  setCell(ws, 'C11', { t: 's', v: '<- Use AVERAGE' });
  setCell(ws, 'C12', { t: 's', v: '<- Use SUMIF for "North"' });

  finalizeSheetRange(ws, 9, 12);
  ws['!cols'] = [
    { wch: 24 },
    { wch: 12 },
    { wch: 24 },
    { wch: 9 },
    { wch: 9 },
    { wch: 9 },
    { wch: 9 },
    { wch: 14 },
    { wch: 12 },
    { wch: 16 },
  ];
  return ws;
}

function buildStudentGradebookSheet(task) {
  const { rows, passAvg } = task.seed_data;
  const ws = {};

  const headers = [
    'Student Name',
    'Excel',
    'SQL',
    'Stats',
    'Total Score',
    'Average Score',
    'Result',
  ];
  headers.forEach((h, idx) => {
    setCell(ws, XLSX.utils.encode_cell({ c: idx, r: 0 }), { t: 's', v: h });
  });

  rows.forEach((row, idx) => {
    const r = idx + 2;
    setCell(ws, `A${r}`, { t: 's', v: row.student });
    setCell(ws, `B${r}`, { t: 'n', v: row.excel });
    setCell(ws, `C${r}`, { t: 'n', v: row.sql });
    setCell(ws, `D${r}`, { t: 'n', v: row.stats });

    if (idx === 0) {
      setCell(ws, `E${r}`, { t: 'n', f: 'SUM(B2:D2)', v: row.total });
      setCell(ws, `F${r}`, { t: 'n', f: 'AVERAGE(B2:D2)', v: row.avg });
      setCell(ws, `G${r}`, {
        t: 's',
        f: `IF(F2>=${passAvg},"PASS","RETAKE")`,
        v: row.result,
      });
    }
  });

  setCell(ws, 'A9', { t: 's', v: 'Cohort Total Points' });
  setCell(ws, 'A10', { t: 's', v: 'Cohort Mean Score' });
  setCell(ws, 'A11', { t: 's', v: 'Highest Total Score' });
  setCell(ws, 'A12', { t: 's', v: 'Students Passed' });

  setCell(ws, 'C9', { t: 's', v: '<- Use SUM(E2:E7)' });
  setCell(ws, 'C10', { t: 's', v: '<- Use AVERAGE(F2:F7)' });
  setCell(ws, 'C11', { t: 's', v: '<- Use MAX(E2:E7)' });
  setCell(ws, 'C12', { t: 's', v: '<- Use COUNTIF(G2:G7,"PASS")' });

  finalizeSheetRange(ws, 6, 12);
  ws['!cols'] = [
    { wch: 22 },
    { wch: 12 },
    { wch: 26 },
    { wch: 10 },
    { wch: 14 },
    { wch: 15 },
    { wch: 12 },
  ];
  return ws;
}

function buildPnLForecastSheet(task) {
  const { assumptions, month1Preview } = task.seed_data;
  const ws = {};

  // Assumptions block
  setCell(ws, 'A1', { t: 's', v: 'Model Assumptions' });
  setCell(ws, 'B1', { t: 's', v: 'Input Value' });

  setCell(ws, 'A2', { t: 's', v: 'Month 1 Base Revenue' });
  setCell(ws, 'B2', { t: 'n', v: assumptions.baseRevenue });

  setCell(ws, 'A3', { t: 's', v: 'Monthly Growth Rate' });
  setCell(ws, 'B3', { t: 'n', v: assumptions.growthRate, z: '0.0%' });

  setCell(ws, 'A4', { t: 's', v: 'COGS % of Revenue' });
  setCell(ws, 'B4', { t: 'n', v: assumptions.cogsPct, z: '0.0%' });

  setCell(ws, 'A5', { t: 's', v: 'Fixed Monthly OpEx' });
  setCell(ws, 'B5', { t: 'n', v: assumptions.fixedOpEx });

  // Forecast Table headers (Row 7)
  setCell(ws, 'A7', { t: 's', v: 'P&L Line Item' });
  setCell(ws, 'B7', { t: 's', v: 'Month 1 (Example)' });
  setCell(ws, 'C7', { t: 's', v: 'Month 2' });
  setCell(ws, 'D7', { t: 's', v: 'Month 3' });
  setCell(ws, 'E7', { t: 's', v: 'Q1 Total' });

  const labels = [
    'Revenue',
    'COGS',
    'Gross Profit',
    'Fixed OpEx',
    'Net Operating Income',
    'Net Margin %',
  ];
  labels.forEach((lbl, idx) => {
    setCell(ws, `A${8 + idx}`, { t: 's', v: lbl });
  });

  // Worked example column (Month 1 = B8:B13)
  setCell(ws, 'B8', { t: 'n', f: 'B2', v: month1Preview.rev1 });
  setCell(ws, 'B9', { t: 'n', f: 'B8*$B$4', v: month1Preview.cogs1 });
  setCell(ws, 'B10', { t: 'n', f: 'B8-B9', v: month1Preview.gp1 });
  setCell(ws, 'B11', { t: 'n', f: '$B$5', v: month1Preview.opex1 });
  setCell(ws, 'B12', { t: 'n', f: 'B10-B11', v: month1Preview.net1 });
  setCell(ws, 'B13', {
    t: 'n',
    f: 'IFERROR(B12/B8,0)',
    v: month1Preview.margin1,
    z: '0.0%',
  });

  // Note row
  setCell(ws, 'A15', {
    t: 's',
    v: 'Fill C8:E13 using live formulas referencing B2:B5. Use SUM for Q1 Totals (E8:E12) and IFERROR for Net Margin % (C13:E13).',
  });

  finalizeSheetRange(ws, 4, 15);
  ws['!cols'] = [
    { wch: 24 },
    { wch: 18 },
    { wch: 15 },
    { wch: 15 },
    { wch: 15 },
  ];
  return ws;
}

function buildMultiBranchMatrixSheet(task) {
  const { branches, products, transactions } = task.seed_data;
  const ws = {};

  // Left table: Sales Log (A1:D13)
  setCell(ws, 'A1', { t: 's', v: 'Branch' });
  setCell(ws, 'B1', { t: 's', v: 'Product' });
  setCell(ws, 'C1', { t: 's', v: 'Units' });
  setCell(ws, 'D1', { t: 's', v: 'Line Total' });

  transactions.forEach((tx, idx) => {
    const r = idx + 2;
    setCell(ws, `A${r}`, { t: 's', v: tx.branch });
    setCell(ws, `B${r}`, { t: 's', v: tx.product });
    setCell(ws, `C${r}`, { t: 'n', v: tx.units });
    if (idx === 0) {
      // Pre-filled Row 2 example using VLOOKUP
      setCell(ws, `D${r}`, {
        t: 'n',
        f: 'C2*VLOOKUP(B2,$F$2:$G$4,2,FALSE)',
        v: tx.lineTotal,
      });
    }
  });

  // Lookup table (F1:G4)
  setCell(ws, 'F1', { t: 's', v: 'Product' });
  setCell(ws, 'G1', { t: 's', v: 'Unit Rate' });
  products.forEach((p, idx) => {
    const r = idx + 2;
    setCell(ws, `F${r}`, { t: 's', v: p.name });
    setCell(ws, `G${r}`, { t: 'n', v: p.rate });
  });

  // Sales Matrix (F7:J11)
  setCell(ws, 'F7', { t: 's', v: 'Branch \\ Product' });
  setCell(ws, 'G7', { t: 's', v: products[0].name });
  setCell(ws, 'H7', { t: 's', v: products[1].name });
  setCell(ws, 'I7', { t: 's', v: products[2].name });
  setCell(ws, 'J7', { t: 's', v: 'Branch Total' });

  branches.forEach((b, idx) => {
    setCell(ws, `F${8 + idx}`, { t: 's', v: b });
  });
  setCell(ws, 'F11', { t: 's', v: 'Product Total' });

  // Pre-filled worked example cells in G8 (mixed $ SUMIFS) and J8 (SUM)
  const g8Val = transactions
    .filter((t) => t.branch === branches[0] && t.product === products[0].name)
    .reduce((s, t) => s + t.lineTotal, 0);
  const j8Val = transactions
    .filter((t) => t.branch === branches[0])
    .reduce((s, t) => s + t.lineTotal, 0);

  setCell(ws, 'G8', {
    t: 'n',
    f: 'SUMIFS($D$2:$D$13,$A$2:$A$13,$F8,$B$2:$B$13,G$7)',
    v: g8Val,
  });
  setCell(ws, 'J8', {
    t: 'n',
    f: 'SUM(G8:I8)',
    v: j8Val,
  });

  finalizeSheetRange(ws, 9, 13);
  ws['!cols'] = [
    { wch: 12 },
    { wch: 13 },
    { wch: 10 },
    { wch: 14 },
    { wch: 4 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 14 },
    { wch: 15 },
  ];
  return ws;
}

function buildInstructionsSheet(task) {
  const rows = [
    ['SheetTrack — Starter Workbook Instructions', ''],
    ['Task Title', task.title],
    ['Difficulty Tier', task.tier],
    ['Target Sheet', task.grading_spec.sheetName],
    ['Required Functions', task.required_functions.join(', ')],
    ['', ''],
    ['How to Complete & Pass (80%+ Required):', ''],
    ['1.', 'Inspect the pre-filled example formula(s) on the working sheet first.'],
    ['2.', 'Fill every required cell below using LIVE Excel formulas — hardcoded numbers fail.'],
    ['3.', 'Make sure zero Excel errors (#REF!, #NAME?, #VALUE!, #DIV/0!, #N/A) appear anywhere.'],
    ['4.', 'Save the workbook (.xlsx) in Excel / LibreOffice / Google Sheets so cached values recalculate, then upload it in the SheetTrack Auto-Grader tab.'],
    ['', ''],
    ['Cells to Complete', 'Metric Description'],
  ];

  for (const spec of task.grading_spec.expectedCells) {
    rows.push([spec.cell, spec.label]);
  }

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 24 }, { wch: 68 }];
  return ws;
}

export function buildStarterWorkbook(task) {
  const wb = XLSX.utils.book_new();
  let mainSheet;

  switch (task.template_id) {
    case 'mini-shop-profit':
      mainSheet = buildMiniShopSheet(task);
      break;
    case 'delivery-rider-kpi':
      mainSheet = buildDeliveryRiderSheet(task);
      break;
    case 'student-gradebook':
      mainSheet = buildStudentGradebookSheet(task);
      break;
    case 'pnl-3month-forecast':
      mainSheet = buildPnLForecastSheet(task);
      break;
    case 'multi-branch-matrix':
      mainSheet = buildMultiBranchMatrixSheet(task);
      break;
    default:
      mainSheet = buildMiniShopSheet(task);
  }

  const instructionsSheet = buildInstructionsSheet(task);
  XLSX.utils.book_append_sheet(wb, mainSheet, task.grading_spec.sheetName);
  XLSX.utils.book_append_sheet(wb, instructionsSheet, 'Instructions');
  return wb;
}

export function downloadStarterWorkbook(task) {
  const wb = buildStarterWorkbook(task);
  const safeSlug = task.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  XLSX.writeFile(wb, `SheetTrack_${safeSlug}.xlsx`);
}
