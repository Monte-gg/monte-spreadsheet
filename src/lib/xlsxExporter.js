import * as XLSX from 'xlsx';
import { getTaskGuide } from './taskGenerator.js';

function setCell(ws, ref, cellObj) {
  ws[ref] = cellObj;
}

// Blank cell explicitly formatted as General (never Text/@) so WPS Spreadsheets
// evaluates typed IF / Status formulas immediately.
function setBlankGeneralCell(ws, ref) {
  ws[ref] = { t: 'z', z: 'General' };
}

function finalizeSheetRange(ws, maxColIdx, maxRowNum) {
  ws['!ref'] = XLSX.utils.encode_range({
    s: { c: 0, r: 0 },
    e: { c: maxColIdx, r: maxRowNum - 1 },
  });
}

// ---------------------------------------------------------------------------
// 1. Mini-Shop Daily Profit & Restock
// ---------------------------------------------------------------------------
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
    setCell(ws, XLSX.utils.encode_cell({ c: idx, r: 0 }), { t: 's', v: h });
  });

  rows.forEach((row, idx) => {
    const r = idx + 2;
    setCell(ws, `A${r}`, { t: 's', v: row.name });
    setCell(ws, `B${r}`, { t: 's', v: row.category });
    setCell(ws, `C${r}`, { t: 'n', v: row.unitCost });
    setCell(ws, `D${r}`, { t: 'n', v: row.unitPrice });
    setCell(ws, `E${r}`, { t: 'n', v: row.unitsSold });
    setCell(ws, `F${r}`, { t: 'n', v: row.stockLeft });

    if (idx === 0) {
      setCell(ws, `G${r}`, { t: 'n', f: '(D2-C2)*E2', v: row.profit, z: 'General' });
      setCell(ws, `H${r}`, {
        t: 's',
        f: `IF(F2<${restockThreshold},"RESTOCK","OK")`,
        v: row.alert,
        z: 'General',
      });
    } else {
      setBlankGeneralCell(ws, `G${r}`);
      setBlankGeneralCell(ws, `H${r}`);
    }
  });

  setCell(ws, 'A9', { t: 's', v: 'Total Daily Profit' });
  setCell(ws, 'A10', { t: 's', v: 'Beverage Category Profit' });
  setCell(ws, 'A11', { t: 's', v: 'Items Needing Restock' });
  setCell(ws, 'A12', { t: 's', v: 'Total Units Sold' });

  ['B9', 'B10', 'B11', 'B12'].forEach((ref) => setBlankGeneralCell(ws, ref));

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
  return [{ name: 'ShopTracker', ws }];
}

// ---------------------------------------------------------------------------
// 2. Delivery Rider Weekly KPI Tracker
// ---------------------------------------------------------------------------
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
      setCell(ws, `H${r}`, { t: 'n', f: 'SUM(C2:G2)', v: row.total, z: 'General' });
      setCell(ws, `I${r}`, { t: 'n', f: 'AVERAGE(C2:G2)', v: row.avg, z: 'General' });
      setCell(ws, `J${r}`, {
        t: 's',
        f: `IF(H2>=${weeklyTarget},"TARGET MET","BELOW TARGET")`,
        v: row.status,
        z: 'General',
      });
    } else {
      setBlankGeneralCell(ws, `H${r}`);
      setBlankGeneralCell(ws, `I${r}`);
      setBlankGeneralCell(ws, `J${r}`);
    }
  });

  setCell(ws, 'A9', { t: 's', v: 'Fleet Total Trips' });
  setCell(ws, 'A10', { t: 's', v: 'Highest Weekly Trips' });
  setCell(ws, 'A11', { t: 's', v: 'Fleet Daily Average' });
  setCell(ws, 'A12', { t: 's', v: 'North Zone Total Trips' });
  ['B9', 'B10', 'B11', 'B12'].forEach((ref) => setBlankGeneralCell(ws, ref));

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
  return [{ name: 'RiderKPI', ws }];
}

// ---------------------------------------------------------------------------
// 3. Cohort Exam Analytics & Pass Tracker
// ---------------------------------------------------------------------------
function buildStudentGradebookSheet(task) {
  const { rows, passAvg } = task.seed_data;
  const ws = {};

  const headers = ['Student Name', 'Excel', 'SQL', 'Stats', 'Total Score', 'Average Score', 'Result'];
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
      setCell(ws, `E${r}`, { t: 'n', f: 'SUM(B2:D2)', v: row.total, z: 'General' });
      setCell(ws, `F${r}`, { t: 'n', f: 'AVERAGE(B2:D2)', v: row.avg, z: 'General' });
      setCell(ws, `G${r}`, {
        t: 's',
        f: `IF(F2>=${passAvg},"PASS","RETAKE")`,
        v: row.result,
        z: 'General',
      });
    } else {
      setBlankGeneralCell(ws, `E${r}`);
      setBlankGeneralCell(ws, `F${r}`);
      setBlankGeneralCell(ws, `G${r}`);
    }
  });

  setCell(ws, 'A9', { t: 's', v: 'Cohort Total Points' });
  setCell(ws, 'A10', { t: 's', v: 'Cohort Mean Score' });
  setCell(ws, 'A11', { t: 's', v: 'Highest Total Score' });
  setCell(ws, 'A12', { t: 's', v: 'Students Passed' });
  ['B9', 'B10', 'B11', 'B12'].forEach((ref) => setBlankGeneralCell(ws, ref));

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
  return [{ name: 'ExamScores', ws }];
}

// ---------------------------------------------------------------------------
// 4. Linked 3-Month P&L Forecast
// ---------------------------------------------------------------------------
function buildPnLForecastSheet(task) {
  const { assumptions, month1Preview } = task.seed_data;
  const ws = {};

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

  setCell(ws, 'A7', { t: 's', v: 'P&L Line Item' });
  setCell(ws, 'B7', { t: 's', v: 'Month 1 (Example)' });
  setCell(ws, 'C7', { t: 's', v: 'Month 2' });
  setCell(ws, 'D7', { t: 's', v: 'Month 3' });
  setCell(ws, 'E7', { t: 's', v: 'Q1 Total' });

  const labels = ['Revenue', 'COGS', 'Gross Profit', 'Fixed OpEx', 'Net Operating Income', 'Net Margin %'];
  labels.forEach((lbl, idx) => setCell(ws, `A${8 + idx}`, { t: 's', v: lbl }));

  setCell(ws, 'B8', { t: 'n', f: 'B2', v: month1Preview.rev1 });
  setCell(ws, 'B9', { t: 'n', f: 'B8*$B$4', v: month1Preview.cogs1 });
  setCell(ws, 'B10', { t: 'n', f: 'B8-B9', v: month1Preview.gp1 });
  setCell(ws, 'B11', { t: 'n', f: '$B$5', v: month1Preview.opex1 });
  setCell(ws, 'B12', { t: 'n', f: 'B10-B11', v: month1Preview.net1 });
  setCell(ws, 'B13', { t: 'n', f: 'IFERROR(B12/B8,0)', v: month1Preview.margin1, z: '0.0%' });

  for (let r = 8; r <= 13; r++) {
    ['C', 'D', 'E'].forEach((c) => setBlankGeneralCell(ws, `${c}${r}`));
  }

  setCell(ws, 'A15', {
    t: 's',
    v: 'Fill C8:E13 using live formulas referencing B2:B5. Use SUM for Q1 Totals (E8:E12) and IFERROR for Net Margin % (C13:E13).',
  });

  finalizeSheetRange(ws, 4, 15);
  ws['!cols'] = [{ wch: 24 }, { wch: 18 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
  return [{ name: 'PnLForecast', ws }];
}

// ---------------------------------------------------------------------------
// 5. Multi-Branch Sales Matrix
// ---------------------------------------------------------------------------
function buildMultiBranchMatrixSheet(task) {
  const { branches, products, transactions } = task.seed_data;
  const ws = {};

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
      setCell(ws, `D${r}`, { t: 'n', f: 'C2*VLOOKUP(B2,$F$2:$G$4,2,FALSE)', v: tx.lineTotal });
    } else {
      setBlankGeneralCell(ws, `D${r}`);
    }
  });

  setCell(ws, 'F1', { t: 's', v: 'Product' });
  setCell(ws, 'G1', { t: 's', v: 'Unit Rate' });
  products.forEach((p, idx) => {
    const r = idx + 2;
    setCell(ws, `F${r}`, { t: 's', v: p.name });
    setCell(ws, `G${r}`, { t: 'n', v: p.rate });
  });

  setCell(ws, 'F7', { t: 's', v: 'Branch \\ Product' });
  setCell(ws, 'G7', { t: 's', v: products[0].name });
  setCell(ws, 'H7', { t: 's', v: products[1].name });
  setCell(ws, 'I7', { t: 's', v: products[2].name });
  setCell(ws, 'J7', { t: 's', v: 'Branch Total' });

  branches.forEach((b, idx) => setCell(ws, `F${8 + idx}`, { t: 's', v: b }));
  setCell(ws, 'F11', { t: 's', v: 'Product Total' });

  const g8Val = transactions
    .filter((t) => t.branch === branches[0] && t.product === products[0].name)
    .reduce((s, t) => s + t.lineTotal, 0);
  const j8Val = transactions
    .filter((t) => t.branch === branches[0])
    .reduce((s, t) => s + t.lineTotal, 0);

  setCell(ws, 'G8', { t: 'n', f: 'SUMIFS($D$2:$D$13,$A$2:$A$13,$F8,$B$2:$B$13,G$7)', v: g8Val });
  setCell(ws, 'J8', { t: 'n', f: 'SUM(G8:I8)', v: j8Val });

  for (let r = 8; r <= 11; r++) {
    ['G', 'H', 'I', 'J'].forEach((c) => {
      if (!ws[`${c}${r}`]) setBlankGeneralCell(ws, `${c}${r}`);
    });
  }

  finalizeSheetRange(ws, 9, 13);
  ws['!cols'] = [
    { wch: 12 }, { wch: 13 }, { wch: 10 }, { wch: 14 }, { wch: 4 },
    { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 15 },
  ];
  return [{ name: 'BranchMatrix', ws }];
}

// ---------------------------------------------------------------------------
// 6. PRO MULTI-TAB: Wholesale Commission & 3-Month Cash Flow
// ---------------------------------------------------------------------------
function buildWholesaleCommissionCashFlowSheets(task) {
  const { reps, months, products, orders, assumptions, cfMonths } = task.seed_data;

  // Tab 1: Commission
  const wsComm = {};
  const headers = ['Order ID', 'Rep', 'Month', 'Product', 'Units', 'Order Revenue', 'Commission Rate', 'Commission Earned'];
  headers.forEach((h, idx) => setCell(wsComm, XLSX.utils.encode_cell({ c: idx, r: 0 }), { t: 's', v: h }));

  orders.forEach((o, idx) => {
    const r = idx + 2;
    setCell(wsComm, `A${r}`, { t: 's', v: o.orderId });
    setCell(wsComm, `B${r}`, { t: 's', v: o.rep });
    setCell(wsComm, `C${r}`, { t: 's', v: o.month });
    setCell(wsComm, `D${r}`, { t: 's', v: o.product });
    setCell(wsComm, `E${r}`, { t: 'n', v: o.units });

    if (idx === 0) {
      setCell(wsComm, `F${r}`, { t: 'n', f: 'E2*VLOOKUP(D2,$I$2:$J$4,2,FALSE)', v: o.revenue, z: 'General' });
      setCell(wsComm, `G${r}`, { t: 'n', f: 'IF(F2>=12000,0.12,IF(F2>=6000,0.08,0.05))', v: o.commRate, z: 'General' });
      setCell(wsComm, `H${r}`, { t: 'n', f: 'F2*G2', v: o.commEarned, z: 'General' });
    } else {
      setBlankGeneralCell(wsComm, `F${r}`);
      setBlankGeneralCell(wsComm, `G${r}`);
      setBlankGeneralCell(wsComm, `H${r}`);
    }
  });

  // Lookup Table (I1:J4)
  setCell(wsComm, 'I1', { t: 's', v: 'Product' });
  setCell(wsComm, 'J1', { t: 's', v: 'Unit Price' });
  products.forEach((p, idx) => {
    setCell(wsComm, `I${idx + 2}`, { t: 's', v: p.name });
    setCell(wsComm, `J${idx + 2}`, { t: 'n', v: p.price });
  });

  // Rep x Month Summary Matrix (A11:E15)
  setCell(wsComm, 'A11', { t: 's', v: 'Rep \\ Month' });
  setCell(wsComm, 'B11', { t: 's', v: months[0] });
  setCell(wsComm, 'C11', { t: 's', v: months[1] });
  setCell(wsComm, 'D11', { t: 's', v: months[2] });
  setCell(wsComm, 'E11', { t: 's', v: 'Rep Total' });

  reps.forEach((rep, rIdx) => {
    const r = 12 + rIdx;
    setCell(wsComm, `A${r}`, { t: 's', v: rep });
    if (rIdx === 0) {
      const b12Val = orders
        .filter((o) => o.rep === rep && o.month === months[0])
        .reduce((s, o) => s + o.revenue, 0);
      const e12Val = orders
        .filter((o) => o.rep === rep)
        .reduce((s, o) => s + o.revenue, 0);
      setCell(wsComm, 'B12', {
        t: 'n',
        f: 'SUMIFS($F$2:$F$9,$B$2:$B$9,$A12,$C$2:$C$9,B$11)',
        v: b12Val,
        z: 'General',
      });
      setCell(wsComm, 'E12', { t: 'n', f: 'SUM(B12:D12)', v: e12Val, z: 'General' });
      setBlankGeneralCell(wsComm, 'C12');
      setBlankGeneralCell(wsComm, 'D12');
    } else {
      ['B', 'C', 'D', 'E'].forEach((col) => setBlankGeneralCell(wsComm, `${col}${r}`));
    }
  });

  finalizeSheetRange(wsComm, 9, 15);
  wsComm['!cols'] = [
    { wch: 13 }, { wch: 11 }, { wch: 11 }, { wch: 13 }, { wch: 10 },
    { wch: 15 }, { wch: 16 }, { wch: 18 }, { wch: 13 }, { wch: 12 },
  ];

  // Tab 2: CashFlow
  const wsCf = {};
  setCell(wsCf, 'A1', { t: 's', v: 'Cash Flow Assumptions' });
  setCell(wsCf, 'B1', { t: 's', v: 'Input Value' });
  setCell(wsCf, 'A2', { t: 's', v: 'Opening Cash (Month 1)' });
  setCell(wsCf, 'B2', { t: 'n', v: assumptions.openingCash });
  setCell(wsCf, 'A3', { t: 's', v: 'Fixed Monthly Operating Outflow' });
  setCell(wsCf, 'B3', { t: 'n', v: assumptions.fixedOutflow });
  setCell(wsCf, 'A4', { t: 's', v: 'Inventory Purchase % of Revenue' });
  setCell(wsCf, 'B4', { t: 'n', v: assumptions.inventoryPct, z: '0.0%' });

  setCell(wsCf, 'A6', { t: 's', v: 'Cash Flow Line' });
  setCell(wsCf, 'B6', { t: 's', v: 'Month 1' });
  setCell(wsCf, 'C6', { t: 's', v: 'Month 2' });
  setCell(wsCf, 'D6', { t: 's', v: 'Month 3' });
  setCell(wsCf, 'E6', { t: 's', v: 'Q1 Total' });

  const cfLabels = [
    'Opening Balance',
    'Cash In (Sales Revenue)',
    'Cash Out — Inventory',
    'Cash Out — Commissions & Fixed',
    'Net Cash Flow',
    'Closing Balance',
  ];
  cfLabels.forEach((lbl, idx) => setCell(wsCf, `A${7 + idx}`, { t: 's', v: lbl }));

  // Worked example Column B (Month 1) + E7
  const m1 = cfMonths[0];
  setCell(wsCf, 'B7', { t: 'n', f: 'B2', v: m1.opening });
  setCell(wsCf, 'B8', { t: 'n', f: 'SUMIFS(Commission!$F$2:$F$9,Commission!$C$2:$C$9,B$6)', v: m1.cashIn });
  setCell(wsCf, 'B9', { t: 'n', f: 'B8*$B$4', v: m1.invOut });
  setCell(wsCf, 'B10', { t: 'n', f: 'SUMIFS(Commission!$H$2:$H$9,Commission!$C$2:$C$9,B$6)+$B$3', v: m1.commAndFixed });
  setCell(wsCf, 'B11', { t: 'n', f: 'B8-B9-B10', v: m1.netCf });
  setCell(wsCf, 'B12', { t: 'n', f: 'B7+B11', v: m1.closing });
  setCell(wsCf, 'E7', { t: 'n', f: 'B7', v: m1.opening });

  for (let r = 7; r <= 12; r++) {
    ['C', 'D', 'E'].forEach((c) => {
      if (!wsCf[`${c}${r}`]) setBlankGeneralCell(wsCf, `${c}${r}`);
    });
  }

  finalizeSheetRange(wsCf, 4, 12);
  wsCf['!cols'] = [{ wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];

  return [
    { name: 'Commission', ws: wsComm },
    { name: 'CashFlow', ws: wsCf },
  ];
}

// ---------------------------------------------------------------------------
// 7. PRO MULTI-TAB: Solar Inventory & Budget vs. Actual Variance
// ---------------------------------------------------------------------------
function buildSolarInventoryVarianceSheets(task) {
  const { catalog, movements, categories, totals } = task.seed_data;

  // Tab 1: Inventory
  const wsInv = {};
  const invHeaders = ['SKU', 'Warehouse', 'Category', 'Qty Used', 'Unit Cost', 'Actual Cost', 'Stock Flag'];
  invHeaders.forEach((h, idx) => setCell(wsInv, XLSX.utils.encode_cell({ c: idx, r: 0 }), { t: 's', v: h }));

  movements.forEach((m, idx) => {
    const r = idx + 2;
    setCell(wsInv, `A${r}`, { t: 's', v: m.sku });
    setCell(wsInv, `B${r}`, { t: 's', v: m.warehouse });
    setCell(wsInv, `C${r}`, { t: 's', v: m.category });
    setCell(wsInv, `D${r}`, { t: 'n', v: m.qty });

    if (idx === 0) {
      setCell(wsInv, `E${r}`, { t: 'n', f: 'INDEX($J$2:$J$5,MATCH(A2,$I$2:$I$5,0))', v: m.unitCost, z: 'General' });
      setCell(wsInv, `F${r}`, { t: 'n', f: 'D2*E2', v: m.actualCost, z: 'General' });
      setCell(wsInv, `G${r}`, { t: 's', f: 'IF(D2>=25,"HIGH USAGE","NORMAL")', v: m.stockFlag, z: 'General' });
    } else {
      setBlankGeneralCell(wsInv, `E${r}`);
      setBlankGeneralCell(wsInv, `F${r}`);
      setBlankGeneralCell(wsInv, `G${r}`);
    }
  });

  // SKU Catalog (I1:J5)
  setCell(wsInv, 'I1', { t: 's', v: 'SKU' });
  setCell(wsInv, 'J1', { t: 's', v: 'Unit Cost' });
  catalog.forEach((c, idx) => {
    setCell(wsInv, `I${idx + 2}`, { t: 's', v: c.sku });
    setCell(wsInv, `J${idx + 2}`, { t: 'n', v: c.unitCost });
  });

  finalizeSheetRange(wsInv, 9, 9);
  wsInv['!cols'] = [
    { wch: 11 }, { wch: 13 }, { wch: 13 }, { wch: 11 }, { wch: 12 },
    { wch: 14 }, { wch: 15 }, { wch: 4 }, { wch: 11 }, { wch: 12 },
  ];

  // Tab 2: BudgetVariance
  const wsBv = {};
  const bvHeaders = ['Category', 'Budget Amount', 'Actual Spend', 'Variance', 'Variance %', 'Budget Status'];
  bvHeaders.forEach((h, idx) => setCell(wsBv, XLSX.utils.encode_cell({ c: idx, r: 0 }), { t: 's', v: h }));

  categories.forEach((cat, idx) => {
    const r = idx + 2;
    setCell(wsBv, `A${r}`, { t: 's', v: cat.category });
    setCell(wsBv, `B${r}`, { t: 'n', v: cat.budget });
    if (idx === 0) {
      setCell(wsBv, `C${r}`, { t: 'n', f: 'SUMIFS(Inventory!$F$2:$F$9,Inventory!$C$2:$C$9,A2)', v: cat.actualSpend, z: 'General' });
      setCell(wsBv, `D${r}`, { t: 'n', f: 'B2-C2', v: cat.variance, z: 'General' });
      setCell(wsBv, `E${r}`, { t: 'n', f: 'IFERROR(D2/B2,0)', v: cat.variancePct, z: '0.0%' });
      setCell(wsBv, `F${r}`, { t: 's', f: 'IF(D2>=0,"FAVORABLE","OVER BUDGET")', v: cat.status, z: 'General' });
    } else {
      setBlankGeneralCell(wsBv, `C${r}`);
      setBlankGeneralCell(wsBv, `D${r}`);
      setBlankGeneralCell(wsBv, `E${r}`);
      setBlankGeneralCell(wsBv, `F${r}`);
    }
  });

  setCell(wsBv, 'A6', { t: 's', v: 'Total' });
  setCell(wsBv, 'B6', { t: 'n', f: 'SUM(B2:B5)', v: totals.totalBudget });
  ['C6', 'D6', 'E6', 'F6'].forEach((ref) => setBlankGeneralCell(wsBv, ref));

  finalizeSheetRange(wsBv, 5, 6);
  wsBv['!cols'] = [{ wch: 15 }, { wch: 16 }, { wch: 15 }, { wch: 14 }, { wch: 13 }, { wch: 16 }];

  return [
    { name: 'Inventory', ws: wsInv },
    { name: 'BudgetVariance', ws: wsBv },
  ];
}

// ---------------------------------------------------------------------------
// 8. PRO MULTI-TAB: Fleet Analytics & Bank Loan Model
// ---------------------------------------------------------------------------
function buildFleetAnalyticsLoanSheets(task) {
  const { regionRates, vehicles, loanAssumptions, schedule } = task.seed_data;

  // Tab 1: FleetKPI
  const wsFleet = {};
  const fleetHeaders = ['Vehicle ID', 'Region', 'Trips', 'On-Time %', 'Region Rate', 'Fleet Output', 'Bonus Eligible', 'Output Rank'];
  fleetHeaders.forEach((h, idx) => setCell(wsFleet, XLSX.utils.encode_cell({ c: idx, r: 0 }), { t: 's', v: h }));

  vehicles.forEach((v, idx) => {
    const r = idx + 2;
    setCell(wsFleet, `A${r}`, { t: 's', v: v.id });
    setCell(wsFleet, `B${r}`, { t: 's', v: v.region });
    setCell(wsFleet, `C${r}`, { t: 'n', v: v.trips });
    setCell(wsFleet, `D${r}`, { t: 'n', v: v.onTime, z: '0.0%' });

    if (idx === 0) {
      setCell(wsFleet, `E${r}`, { t: 'n', f: 'INDEX($K$2:$K$3,MATCH(B2,$J$2:$J$3,0))', v: v.rate, z: 'General' });
      setCell(wsFleet, `F${r}`, { t: 'n', f: 'C2*E2', v: v.output, z: 'General' });
      setCell(wsFleet, `G${r}`, { t: 's', f: 'IF(AND(C2>=90,D2>=0.92),"ELIGIBLE","STANDARD")', v: v.eligible, z: 'General' });
      setCell(wsFleet, `H${r}`, { t: 'n', f: 'RANK(F2,$F$2:$F$7)', v: v.rank, z: 'General' });
    } else {
      setBlankGeneralCell(wsFleet, `E${r}`);
      setBlankGeneralCell(wsFleet, `F${r}`);
      setBlankGeneralCell(wsFleet, `G${r}`);
      setBlankGeneralCell(wsFleet, `H${r}`);
    }
  });

  // Region Rate Lookup (J1:K3)
  setCell(wsFleet, 'J1', { t: 's', v: 'Region' });
  setCell(wsFleet, 'K1', { t: 's', v: 'Rate / Trip' });
  regionRates.forEach((rr, idx) => {
    setCell(wsFleet, `J${idx + 2}`, { t: 's', v: rr.region });
    setCell(wsFleet, `K${idx + 2}`, { t: 'n', v: rr.rate });
  });

  setCell(wsFleet, 'A9', { t: 's', v: 'North Eligible Vehicles' });
  setCell(wsFleet, 'A10', { t: 's', v: 'North Average Output' });
  setCell(wsFleet, 'A11', { t: 's', v: 'Total Fleet Output' });
  ['B9', 'B10', 'B11'].forEach((ref) => setBlankGeneralCell(wsFleet, ref));

  setCell(wsFleet, 'C9', { t: 's', v: '<- Use COUNTIFS' });
  setCell(wsFleet, 'C10', { t: 's', v: '<- Use AVERAGEIF' });
  setCell(wsFleet, 'C11', { t: 's', v: '<- Use SUM(F2:F7)' });

  finalizeSheetRange(wsFleet, 10, 11);
  wsFleet['!cols'] = [
    { wch: 22 }, { wch: 12 }, { wch: 18 }, { wch: 11 }, { wch: 13 },
    { wch: 14 }, { wch: 16 }, { wch: 13 }, { wch: 4 }, { wch: 11 }, { wch: 12 },
  ];

  // Tab 2: LoanModel
  const wsLoan = {};
  setCell(wsLoan, 'A1', { t: 's', v: 'Bank Loan Assumptions' });
  setCell(wsLoan, 'B1', { t: 's', v: 'Input Value' });
  setCell(wsLoan, 'A2', { t: 's', v: 'Loan Principal' });
  setCell(wsLoan, 'B2', { t: 'n', v: loanAssumptions.principal });
  setCell(wsLoan, 'A3', { t: 's', v: 'Annual Interest Rate' });
  setCell(wsLoan, 'B3', { t: 'n', v: loanAssumptions.annualRate, z: '0.0%' });
  setCell(wsLoan, 'A4', { t: 's', v: 'Term (Months)' });
  setCell(wsLoan, 'B4', { t: 'n', v: loanAssumptions.termMonths });

  const loanHeaders = ['Month', 'Opening Balance', 'Monthly Payment', 'Interest Paid', 'Principal Paid', 'Closing Balance'];
  loanHeaders.forEach((h, idx) => setCell(wsLoan, XLSX.utils.encode_cell({ c: idx, r: 5 }), { t: 's', v: h }));

  schedule.forEach((row, idx) => {
    const r = idx + 7;
    setCell(wsLoan, `A${r}`, { t: 'n', v: row.month });
    if (idx === 0) {
      setCell(wsLoan, `B${r}`, { t: 'n', f: 'B2', v: row.opening });
      setCell(wsLoan, `C${r}`, { t: 'n', f: '-PMT($B$3/12,$B$4,$B$2)', v: row.payment });
      setCell(wsLoan, `D${r}`, { t: 'n', f: '-IPMT($B$3/12,A7,$B$4,$B$2)', v: row.interest });
      setCell(wsLoan, `E${r}`, { t: 'n', f: '-PPMT($B$3/12,A7,$B$4,$B$2)', v: row.principalPaid });
      setCell(wsLoan, `F${r}`, { t: 'n', f: 'B7-E7', v: row.closing });
    } else {
      ['B', 'C', 'D', 'E', 'F'].forEach((c) => setBlankGeneralCell(wsLoan, `${c}${r}`));
    }
  });

  finalizeSheetRange(wsLoan, 5, 12);
  wsLoan['!cols'] = [{ wch: 22 }, { wch: 17 }, { wch: 17 }, { wch: 16 }, { wch: 16 }, { wch: 17 }];

  return [
    { name: 'FleetKPI', ws: wsFleet },
    { name: 'LoanModel', ws: wsLoan },
  ];
}

// ---------------------------------------------------------------------------
// Synced Instructions Sheet
// ---------------------------------------------------------------------------
function buildInstructionsSheet(task) {
  const guide = getTaskGuide(task);
  const sheetList = task.grading_spec.sheetNames || [task.grading_spec.sheetName];

  const rows = [
    ['SheetTrack — Starter Workbook Instructions (Excel & WPS Compatible)', ''],
    ['Task Title', task.title],
    ['Difficulty Tier', task.tier],
    ['Working Tabs', sheetList.join(', ')],
    ['Required Functions', task.required_functions.join(', ')],
    ['', ''],
    ['Step-by-Step Guide:', ''],
    ...guide.steps.map((s) => [
      `Step ${s.step} [${s.tab} ${s.targetRange}]`,
      `${s.title}: ${s.instruction}`,
    ]),
    ['', ''],
    ['Grading Rules (80%+ Required):', ''],
    ['1.', 'Every target cell must contain a LIVE Excel formula — hardcoded values fail.'],
    ['2.', 'Zero Excel formula errors (#REF!, #NAME?, #VALUE!, #DIV/0!, #N/A) anywhere on any tab.'],
    ['3.', 'Press Ctrl+S in Excel or WPS Spreadsheets before uploading so cached values recalculate.'],
    ['', ''],
    ['Target Sheet & Cell', 'Metric Description'],
  ];

  for (const spec of task.grading_spec.expectedCells) {
    const ref = spec.sheet ? `${spec.sheet}!${spec.cell}` : spec.cell;
    rows.push([ref, spec.label]);
  }

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 30 }, { wch: 76 }];
  return ws;
}

export function buildStarterWorkbook(task) {
  const wb = XLSX.utils.book_new();
  let sheets;

  switch (task.template_id) {
    case 'mini-shop-profit':
      sheets = buildMiniShopSheet(task);
      break;
    case 'delivery-rider-kpi':
      sheets = buildDeliveryRiderSheet(task);
      break;
    case 'student-gradebook':
      sheets = buildStudentGradebookSheet(task);
      break;
    case 'pnl-3month-forecast':
      sheets = buildPnLForecastSheet(task);
      break;
    case 'multi-branch-matrix':
      sheets = buildMultiBranchMatrixSheet(task);
      break;
    case 'wholesale-commission-cashflow':
      sheets = buildWholesaleCommissionCashFlowSheets(task);
      break;
    case 'solar-inventory-variance':
      sheets = buildSolarInventoryVarianceSheets(task);
      break;
    case 'fleet-analytics-loan':
      sheets = buildFleetAnalyticsLoanSheets(task);
      break;
    default:
      sheets = buildMiniShopSheet(task);
  }

  for (const s of sheets) {
    XLSX.utils.book_append_sheet(wb, s.ws, s.name);
  }

  const instructionsSheet = buildInstructionsSheet(task);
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
