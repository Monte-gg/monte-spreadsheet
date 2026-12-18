// Dynamic Randomized Excel Task Generator (8 reusable templates across 3 tiers)
// Generates randomized datasets, exact expected grading specs, and 100% synced
// step-by-step guides (WPS Spreadsheets + Excel compatible) + Quick Check totals.

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function roundTo(val, decimals = 4) {
  const factor = Math.pow(10, decimals);
  return Math.round((val + Number.EPSILON) * factor) / factor;
}

function makeUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function formatQuickValue(val, type = 'number', isPercent = false) {
  if (val === undefined || val === null) return '—';
  if (type === 'string') return String(val);
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  if (isPercent) return `${(num * 100).toFixed(1)}%`;
  if (Number.isInteger(num)) return num.toLocaleString('en-US');
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const STANDARD_WPS_SHORTCUTS = [
  { keys: 'F4', desc: 'Toggle absolute/mixed $ locks (e.g., $B$2, $F8, G$7)' },
  { keys: 'Ctrl + D', desc: 'Fill formula down across selected rows' },
  { keys: 'Ctrl + R', desc: 'Fill formula right across selected columns' },
  { keys: 'Ctrl + `', desc: 'Toggle Formula View to audit all live formulas' },
  { keys: 'Ctrl + S', desc: 'Save workbook so cached values recalculate before upload' },
];

export const TEMPLATES = [
  {
    id: 'mini-shop-profit',
    tier: 'Beginner',
    name: 'Mini-Shop Daily Profit & Restock',
    shortDesc: 'Compute daily item profits, restock alerts, and category summaries.',
    requiredFunctions: ['SUM', 'IF', 'SUMIF', 'COUNTIF'],
    multiTab: false,
  },
  {
    id: 'delivery-rider-kpi',
    tier: 'Intermediate',
    name: 'Delivery Rider Weekly KPI Tracker',
    shortDesc: 'Track weekly trips, daily averages, target flags, and fleet KPIs.',
    requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'SUMIF', 'IF'],
    multiTab: false,
  },
  {
    id: 'student-gradebook',
    tier: 'Intermediate',
    name: 'Cohort Exam Analytics & Pass Tracker',
    shortDesc: 'Calculate student totals, averages, pass/retake labels, and top score.',
    requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'IF', 'COUNTIF'],
    multiTab: false,
  },
  {
    id: 'pnl-3month-forecast',
    tier: 'Pro',
    name: 'Linked 3-Month P&L Forecast',
    shortDesc: 'Model compound revenue growth, COGS %, operating income, and net margins.',
    requiredFunctions: ['SUM', 'IFERROR'],
    multiTab: false,
  },
  {
    id: 'multi-branch-matrix',
    tier: 'Pro',
    name: 'Multi-Branch Sales Matrix',
    shortDesc: 'Use VLOOKUP for unit rates and SUMIFS with mixed $ locks across branches.',
    requiredFunctions: ['SUMIFS', 'VLOOKUP', 'SUM'],
    multiTab: false,
  },
  {
    id: 'wholesale-commission-cashflow',
    tier: 'Pro',
    name: 'Wholesale Commission & 3-Month Cash Flow',
    shortDesc: 'Multi-tab model: VLOOKUP pricing, nested IF tiers, SUMIFS matrix, and cash roll-forward.',
    requiredFunctions: ['VLOOKUP', 'IF', 'SUMIFS', 'SUM'],
    multiTab: true,
  },
  {
    id: 'solar-inventory-variance',
    tier: 'Pro',
    name: 'Solar Inventory & Budget vs. Actual Variance',
    shortDesc: 'Multi-tab model: INDEX/MATCH SKU lookup, SUMIFS actuals, IFERROR %, and variance status.',
    requiredFunctions: ['INDEX', 'MATCH', 'SUMIFS', 'IFERROR', 'IF', 'SUM'],
    multiTab: true,
  },
  {
    id: 'fleet-analytics-loan',
    tier: 'Pro',
    name: 'Fleet Analytics & Bank Loan Model',
    shortDesc: 'Multi-tab model: INDEX/MATCH, AND, RANK, COUNTIFS, AVERAGEIF + PMT/IPMT/PPMT schedule.',
    requiredFunctions: ['INDEX', 'MATCH', 'AND', 'RANK', 'COUNTIFS', 'AVERAGEIF', 'PMT', 'IPMT', 'PPMT'],
    multiTab: true,
  },
];

// ---------------------------------------------------------------------------
// 1. BEGINNER: Mini-Shop Daily Profit & Restock
// ---------------------------------------------------------------------------
function generateMiniShopTask() {
  const catalog = [
    { name: 'Iced Coffee', category: 'Beverage' },
    { name: 'Sparkling Water', category: 'Beverage' },
    { name: 'Green Tea Bottle', category: 'Beverage' },
    { name: 'Salted Pretzels', category: 'Snack' },
    { name: 'Roasted Almonds', category: 'Snack' },
    { name: 'Butter Croissant', category: 'Bakery' },
  ];

  const restockThreshold = 15;
  const rows = catalog.map((item, idx) => {
    const unitCost = randInt(2, 6);
    const unitPrice = unitCost + randInt(2, 7);
    const unitsSold = randInt(10, 45);
    const stockLeft = idx % 2 === 0 ? randInt(4, 14) : randInt(15, 35);
    const profit = (unitPrice - unitCost) * unitsSold;
    const alert = stockLeft < restockThreshold ? 'RESTOCK' : 'OK';
    return { ...item, unitCost, unitPrice, unitsSold, stockLeft, profit, alert };
  });

  const totalProfit = rows.reduce((s, r) => s + r.profit, 0);
  const beverageProfit = rows
    .filter((r) => r.category === 'Beverage')
    .reduce((s, r) => s + r.profit, 0);
  const restockCount = rows.filter((r) => r.alert === 'RESTOCK').length;
  const totalUnitsSold = rows.reduce((s, r) => s + r.unitsSold, 0);

  const expectedCells = [];
  for (let i = 1; i < rows.length; i++) {
    const rowNum = i + 2;
    expectedCells.push({
      sheet: 'ShopTracker',
      cell: `G${rowNum}`,
      label: `${rows[i].name} Daily Profit`,
      expected: rows[i].profit,
      type: 'number',
      tolerance: 0.01,
      exampleFormula: `=(D${rowNum}-C${rowNum})*E${rowNum}`,
    });
    expectedCells.push({
      sheet: 'ShopTracker',
      cell: `H${rowNum}`,
      label: `${rows[i].name} Restock Alert`,
      expected: rows[i].alert,
      type: 'string',
      requiredFn: 'IF',
      exampleFormula: `=IF(F${rowNum}<${restockThreshold},"RESTOCK","OK")`,
    });
  }

  expectedCells.push(
    {
      sheet: 'ShopTracker',
      cell: 'B9',
      label: 'Total Daily Profit',
      expected: totalProfit,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUM',
      exampleFormula: '=SUM(G2:G7)',
    },
    {
      sheet: 'ShopTracker',
      cell: 'B10',
      label: 'Beverage Category Profit',
      expected: beverageProfit,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUMIF',
      exampleFormula: '=SUMIF(B2:B7,"Beverage",G2:G7)',
    },
    {
      sheet: 'ShopTracker',
      cell: 'B11',
      label: 'Items Needing Restock',
      expected: restockCount,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'COUNTIF',
      exampleFormula: '=COUNTIF(H2:H7,"RESTOCK")',
    },
    {
      sheet: 'ShopTracker',
      cell: 'B12',
      label: 'Total Units Sold',
      expected: totalUnitsSold,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUM',
      exampleFormula: '=SUM(E2:E7)',
    }
  );

  const guide = {
    overview:
      'Calculate daily item profit and restock alerts for Rows 3–7 (Row 2 is pre-filled as a worked example), then complete the 4 KPI summary formulas in B9:B12.',
    tabs: [
      { name: 'ShopTracker', purpose: 'Pre-loaded daily sales & inventory table + summary KPIs' },
      { name: 'Instructions', purpose: 'Target cells checklist and grading rules' },
    ],
    steps: [
      {
        step: 1,
        tab: 'ShopTracker',
        title: 'Inspect Row 2 Example Formulas',
        targetRange: 'G2:H2',
        formulaHint: '=(D2-C2)*E2  |  =IF(F2<15,"RESTOCK","OK")',
        instruction:
          'Click G2 and H2 in Excel or WPS Spreadsheets to inspect how Daily Profit and Restock Alert are calculated.',
      },
      {
        step: 2,
        tab: 'ShopTracker',
        title: 'Fill Daily Profit for Rows 3–7',
        targetRange: 'G3:G7',
        formulaHint: '=(D3-C3)*E3',
        instruction:
          'Enter =(D3-C3)*E3 in G3, press Enter, then drag the fill handle down to G7 (or select G3:G7 and press Ctrl+D).',
      },
      {
        step: 3,
        tab: 'ShopTracker',
        title: 'Build Restock Alert IF Formula',
        targetRange: 'H3:H7',
        formulaHint: '=IF(F3<15,"RESTOCK","OK")',
        instruction:
          'In H3, type =IF(F3<15,"RESTOCK","OK") and copy down to H7. Cells are pre-set to General format so formulas evaluate immediately.',
      },
      {
        step: 4,
        tab: 'ShopTracker',
        title: 'Complete Summary KPIs',
        targetRange: 'B9:B12',
        formulaHint: '=SUM(G2:G7) | =SUMIF(B2:B7,"Beverage",G2:G7) | =COUNTIF(H2:H7,"RESTOCK") | =SUM(E2:E7)',
        instruction:
          'Fill B9 (Total Daily Profit), B10 (Beverage Profit), B11 (Restock Count), and B12 (Total Units Sold), then press Ctrl+S before uploading.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Shop Inventory Dataset',
      headers: ['Item Name', 'Category', 'Unit Cost', 'Unit Price', 'Units Sold', 'Stock Left'],
      rows: rows.map((r) => [r.name, r.category, r.unitCost, r.unitPrice, r.unitsSold, r.stockLeft]),
    },
    quickCheck: [
      { label: 'Total Daily Profit', sheet: 'ShopTracker', cell: 'B9', formatted: formatQuickValue(totalProfit) },
      { label: 'Beverage Category Profit', sheet: 'ShopTracker', cell: 'B10', formatted: formatQuickValue(beverageProfit) },
      { label: 'Items Needing Restock', sheet: 'ShopTracker', cell: 'B11', formatted: formatQuickValue(restockCount) },
      { label: 'Total Units Sold', sheet: 'ShopTracker', cell: 'B12', formatted: formatQuickValue(totalUnitsSold) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'mini-shop-profit',
    tier: 'Beginner',
    title: `Mini-Shop Daily Profit & Restock #${batchTag}`,
    description:
      'Complete the daily profit and restock alert formulas for Rows 3–7 (Row 2 is pre-filled as an example), then build the 4 summary KPI formulas in B9:B12 using SUM, IF, SUMIF, and COUNTIF.',
    required_functions: ['SUM', 'IF', 'SUMIF', 'COUNTIF'],
    seed_data: { sheetName: 'ShopTracker', restockThreshold, rows, guide },
    grading_spec: {
      sheetName: 'ShopTracker',
      sheetNames: ['ShopTracker'],
      requiredFunctions: ['SUM', 'IF', 'SUMIF', 'COUNTIF'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 2. INTERMEDIATE: Delivery Rider Weekly KPI Tracker
// ---------------------------------------------------------------------------
function generateDeliveryRiderTask() {
  const riderRoster = [
    { name: 'Amina K.', zone: 'North' },
    { name: 'David M.', zone: 'Central' },
    { name: 'Grace W.', zone: 'North' },
    { name: 'Kevin O.', zone: 'South' },
    { name: 'Liam T.', zone: 'Central' },
    { name: 'Nadia P.', zone: 'South' },
  ];

  const weeklyTarget = 85;
  const rows = riderRoster.map((rider, idx) => {
    const base = idx % 2 === 0 ? 18 : 13;
    const mon = randInt(base, base + 8);
    const tue = randInt(base, base + 8);
    const wed = randInt(base, base + 8);
    const thu = randInt(base, base + 8);
    const fri = randInt(base, base + 8);
    const total = mon + tue + wed + thu + fri;
    const avg = roundTo(total / 5, 4);
    const status = total >= weeklyTarget ? 'TARGET MET' : 'BELOW TARGET';
    return { ...rider, mon, tue, wed, thu, fri, total, avg, status };
  });

  const fleetTotal = rows.reduce((s, r) => s + r.total, 0);
  const maxWeekly = Math.max(...rows.map((r) => r.total));
  const fleetDailyAvg = roundTo(rows.reduce((s, r) => s + r.avg, 0) / rows.length, 4);
  const northZoneTotal = rows.filter((r) => r.zone === 'North').reduce((s, r) => s + r.total, 0);

  const expectedCells = [];
  for (let i = 1; i < rows.length; i++) {
    const r = i + 2;
    expectedCells.push(
      {
        sheet: 'RiderKPI',
        cell: `H${r}`,
        label: `${rows[i].name} Weekly Total`,
        expected: rows[i].total,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'SUM',
        exampleFormula: `=SUM(C${r}:G${r})`,
      },
      {
        sheet: 'RiderKPI',
        cell: `I${r}`,
        label: `${rows[i].name} Daily Average`,
        expected: rows[i].avg,
        type: 'number',
        tolerance: 0.02,
        requiredFn: 'AVERAGE',
        exampleFormula: `=AVERAGE(C${r}:G${r})`,
      },
      {
        sheet: 'RiderKPI',
        cell: `J${r}`,
        label: `${rows[i].name} Target Status`,
        expected: rows[i].status,
        type: 'string',
        requiredFn: 'IF',
        exampleFormula: `=IF(H${r}>=${weeklyTarget},"TARGET MET","BELOW TARGET")`,
      }
    );
  }

  expectedCells.push(
    { sheet: 'RiderKPI', cell: 'B9', label: 'Fleet Total Trips', expected: fleetTotal, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(H2:H7)' },
    { sheet: 'RiderKPI', cell: 'B10', label: 'Highest Weekly Trips', expected: maxWeekly, type: 'number', tolerance: 0.01, requiredFn: 'MAX', exampleFormula: '=MAX(H2:H7)' },
    { sheet: 'RiderKPI', cell: 'B11', label: 'Fleet Daily Average', expected: fleetDailyAvg, type: 'number', tolerance: 0.05, requiredFn: 'AVERAGE', exampleFormula: '=AVERAGE(I2:I7)' },
    { sheet: 'RiderKPI', cell: 'B12', label: 'North Zone Total Trips', expected: northZoneTotal, type: 'number', tolerance: 0.01, requiredFn: 'SUMIF', exampleFormula: '=SUMIF(B2:B7,"North",H2:H7)' }
  );

  const guide = {
    overview:
      'Compute weekly trip totals, daily averages, and target status flags for Rows 3–7 (Row 2 is pre-filled), then summarize fleet KPIs in B9:B12.',
    tabs: [
      { name: 'RiderKPI', purpose: 'Daily trip logs by rider & zone + fleet KPI block' },
      { name: 'Instructions', purpose: 'Target cells checklist and grading rules' },
    ],
    steps: [
      {
        step: 1,
        tab: 'RiderKPI',
        title: 'Review Row 2 Worked Formulas',
        targetRange: 'H2:J2',
        formulaHint: '=SUM(C2:G2)  |  =AVERAGE(C2:G2)  |  =IF(H2>=85,"TARGET MET","BELOW TARGET")',
        instruction: 'Click H2, I2, and J2 to see how Weekly Total, Daily Avg, and Target Status are structured.',
      },
      {
        step: 2,
        tab: 'RiderKPI',
        title: 'Fill Weekly Totals & Daily Averages',
        targetRange: 'H3:I7',
        formulaHint: '=SUM(C3:G3)  |  =AVERAGE(C3:G3)',
        instruction: 'Enter the SUM and AVERAGE formulas in H3 and I3, then fill down through Row 7 (Ctrl+D).',
      },
      {
        step: 3,
        tab: 'RiderKPI',
        title: 'Flag Weekly Target Attainment',
        targetRange: 'J3:J7',
        formulaHint: '=IF(H3>=85,"TARGET MET","BELOW TARGET")',
        instruction: 'In J3, enter the IF formula comparing H3 against 85 trips and fill down to J7.',
      },
      {
        step: 4,
        tab: 'RiderKPI',
        title: 'Compute Fleet Summary KPIs',
        targetRange: 'B9:B12',
        formulaHint: '=SUM(H2:H7) | =MAX(H2:H7) | =AVERAGE(I2:I7) | =SUMIF(B2:B7,"North",H2:H7)',
        instruction: 'Populate B9:B12 using SUM, MAX, AVERAGE, and SUMIF for the North zone. Save with Ctrl+S.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Weekly Rider Trips (Mon–Fri)',
      headers: ['Rider', 'Zone', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      rows: rows.map((r) => [r.name, r.zone, r.mon, r.tue, r.wed, r.thu, r.fri]),
    },
    quickCheck: [
      { label: 'Fleet Total Trips', sheet: 'RiderKPI', cell: 'B9', formatted: formatQuickValue(fleetTotal) },
      { label: 'Highest Weekly Trips', sheet: 'RiderKPI', cell: 'B10', formatted: formatQuickValue(maxWeekly) },
      { label: 'Fleet Daily Average', sheet: 'RiderKPI', cell: 'B11', formatted: formatQuickValue(fleetDailyAvg) },
      { label: 'North Zone Total Trips', sheet: 'RiderKPI', cell: 'B12', formatted: formatQuickValue(northZoneTotal) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'delivery-rider-kpi',
    tier: 'Intermediate',
    title: `Delivery Rider Weekly KPI Tracker #${batchTag}`,
    description:
      'Calculate weekly totals, daily averages, and target status for Rows 3–7 (Row 2 is pre-filled as an example), then complete the fleet KPI summary in B9:B12.',
    required_functions: ['SUM', 'AVERAGE', 'MAX', 'SUMIF', 'IF'],
    seed_data: { sheetName: 'RiderKPI', weeklyTarget, rows, guide },
    grading_spec: {
      sheetName: 'RiderKPI',
      sheetNames: ['RiderKPI'],
      requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'SUMIF', 'IF'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. INTERMEDIATE: Cohort Exam Analytics & Pass Tracker
// ---------------------------------------------------------------------------
function generateStudentGradebookTask() {
  const students = ['Tessa R.', 'Samuel N.', 'Priya D.', 'Marcus L.', 'Chloe B.', 'Daniel K.'];
  const passAvg = 70;

  const rows = students.map((student, idx) => {
    const base = idx % 3 === 1 ? 52 : 68;
    const excel = randInt(base, Math.min(98, base + 26));
    const sql = randInt(base, Math.min(98, base + 26));
    const stats = randInt(base, Math.min(98, base + 26));
    const total = excel + sql + stats;
    const avg = roundTo(total / 3, 4);
    const result = avg >= passAvg ? 'PASS' : 'RETAKE';
    return { student, excel, sql, stats, total, avg, result };
  });

  const cohortAvg = roundTo(rows.reduce((s, r) => s + r.avg, 0) / rows.length, 4);
  const topTotal = Math.max(...rows.map((r) => r.total));
  const passCount = rows.filter((r) => r.result === 'PASS').length;
  const totalPoints = rows.reduce((s, r) => s + r.total, 0);

  const expectedCells = [];
  for (let i = 1; i < rows.length; i++) {
    const r = i + 2;
    expectedCells.push(
      { sheet: 'ExamScores', cell: `E${r}`, label: `${rows[i].student} Total Score`, expected: rows[i].total, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: `=SUM(B${r}:D${r})` },
      { sheet: 'ExamScores', cell: `F${r}`, label: `${rows[i].student} Average Score`, expected: rows[i].avg, type: 'number', tolerance: 0.05, requiredFn: 'AVERAGE', exampleFormula: `=AVERAGE(B${r}:D${r})` },
      { sheet: 'ExamScores', cell: `G${r}`, label: `${rows[i].student} Result`, expected: rows[i].result, type: 'string', requiredFn: 'IF', exampleFormula: `=IF(F${r}>=${passAvg},"PASS","RETAKE")` }
    );
  }

  expectedCells.push(
    { sheet: 'ExamScores', cell: 'B9', label: 'Cohort Total Points', expected: totalPoints, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(E2:E7)' },
    { sheet: 'ExamScores', cell: 'B10', label: 'Cohort Mean Score', expected: cohortAvg, type: 'number', tolerance: 0.05, requiredFn: 'AVERAGE', exampleFormula: '=AVERAGE(F2:F7)' },
    { sheet: 'ExamScores', cell: 'B11', label: 'Highest Total Score', expected: topTotal, type: 'number', tolerance: 0.01, requiredFn: 'MAX', exampleFormula: '=MAX(E2:E7)' },
    { sheet: 'ExamScores', cell: 'B12', label: 'Students Passed', expected: passCount, type: 'number', tolerance: 0.01, requiredFn: 'COUNTIF', exampleFormula: '=COUNTIF(G2:G7,"PASS")' }
  );

  const guide = {
    overview:
      'Compute each student’s total score, average score, and PASS/RETAKE status (threshold 70), then build the cohort analytics summary in B9:B12.',
    tabs: [
      { name: 'ExamScores', purpose: 'Student subject scores + cohort analytics summary' },
      { name: 'Instructions', purpose: 'Target cells checklist and grading rules' },
    ],
    steps: [
      {
        step: 1,
        tab: 'ExamScores',
        title: 'Inspect Worked Row 2',
        targetRange: 'E2:G2',
        formulaHint: '=SUM(B2:D2) | =AVERAGE(B2:D2) | =IF(F2>=70,"PASS","RETAKE")',
        instruction: 'Review E2:G2 to confirm the row formula structure before filling Rows 3–7.',
      },
      {
        step: 2,
        tab: 'ExamScores',
        title: 'Fill Totals, Averages & Pass Flags',
        targetRange: 'E3:G7',
        formulaHint: '=SUM(B3:D3) | =AVERAGE(B3:D3) | =IF(F3>=70,"PASS","RETAKE")',
        instruction: 'Enter formulas in E3:G3 and copy down to Row 7 using Ctrl+D.',
      },
      {
        step: 3,
        tab: 'ExamScores',
        title: 'Summarize Cohort Metrics',
        targetRange: 'B9:B12',
        formulaHint: '=SUM(E2:E7) | =AVERAGE(F2:F7) | =MAX(E2:E7) | =COUNTIF(G2:G7,"PASS")',
        instruction: 'Complete the 4 summary cells in B9:B12 and press Ctrl+S to recalculate cached values.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Cohort Exam Scores',
      headers: ['Student', 'Excel', 'SQL', 'Stats'],
      rows: rows.map((r) => [r.student, r.excel, r.sql, r.stats]),
    },
    quickCheck: [
      { label: 'Cohort Total Points', sheet: 'ExamScores', cell: 'B9', formatted: formatQuickValue(totalPoints) },
      { label: 'Cohort Mean Score', sheet: 'ExamScores', cell: 'B10', formatted: formatQuickValue(cohortAvg) },
      { label: 'Highest Total Score', sheet: 'ExamScores', cell: 'B11', formatted: formatQuickValue(topTotal) },
      { label: 'Students Passed', sheet: 'ExamScores', cell: 'B12', formatted: formatQuickValue(passCount) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'student-gradebook',
    tier: 'Intermediate',
    title: `Cohort Exam Analytics #${batchTag}`,
    description:
      'Compute student totals, averages, and PASS/RETAKE flags for Rows 3–7 (Row 2 is pre-filled as an example), then summarize cohort metrics in B9:B12.',
    required_functions: ['SUM', 'AVERAGE', 'MAX', 'IF', 'COUNTIF'],
    seed_data: { sheetName: 'ExamScores', passAvg, rows, guide },
    grading_spec: {
      sheetName: 'ExamScores',
      sheetNames: ['ExamScores'],
      requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'IF', 'COUNTIF'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 4. PRO: Linked 3-Month P&L Forecast
// ---------------------------------------------------------------------------
function generatePnLForecastTask() {
  const baseRevenue = randInt(12, 28) * 1000;
  const growthRate = roundTo(randInt(8, 16) / 100, 2);
  const cogsPct = roundTo(randInt(34, 48) / 100, 2);
  const fixedOpEx = randInt(35, 65) * 100;

  const rev1 = baseRevenue;
  const rev2 = roundTo(rev1 * (1 + growthRate), 4);
  const rev3 = roundTo(rev2 * (1 + growthRate), 4);
  const revQ1 = roundTo(rev1 + rev2 + rev3, 4);

  const cogs1 = roundTo(rev1 * cogsPct, 4);
  const cogs2 = roundTo(rev2 * cogsPct, 4);
  const cogs3 = roundTo(rev3 * cogsPct, 4);
  const cogsQ1 = roundTo(cogs1 + cogs2 + cogs3, 4);

  const gp1 = roundTo(rev1 - cogs1, 4);
  const gp2 = roundTo(rev2 - cogs2, 4);
  const gp3 = roundTo(rev3 - cogs3, 4);
  const gpQ1 = roundTo(gp1 + gp2 + gp3, 4);

  const opex1 = fixedOpEx;
  const opex2 = fixedOpEx;
  const opex3 = fixedOpEx;
  const opexQ1 = fixedOpEx * 3;

  const net1 = roundTo(gp1 - opex1, 4);
  const net2 = roundTo(gp2 - opex2, 4);
  const net3 = roundTo(gp3 - opex3, 4);
  const netQ1 = roundTo(net1 + net2 + net3, 4);

  const margin1 = roundTo(net1 / rev1, 6);
  const margin2 = roundTo(net2 / rev2, 6);
  const margin3 = roundTo(net3 / rev3, 6);
  const marginQ1 = roundTo(netQ1 / revQ1, 6);

  const expectedCells = [
    { sheet: 'PnLForecast', cell: 'C8', label: 'Month 2 Revenue (Compound Growth)', expected: rev2, type: 'number', tolerance: 0.5, exampleFormula: '=B8*(1+$B$3)' },
    { sheet: 'PnLForecast', cell: 'D8', label: 'Month 3 Revenue (Compound Growth)', expected: rev3, type: 'number', tolerance: 0.5, exampleFormula: '=C8*(1+$B$3)' },
    { sheet: 'PnLForecast', cell: 'E8', label: 'Q1 Total Revenue', expected: revQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B8:D8)' },

    { sheet: 'PnLForecast', cell: 'C9', label: 'Month 2 COGS', expected: cogs2, type: 'number', tolerance: 0.5, exampleFormula: '=C8*$B$4' },
    { sheet: 'PnLForecast', cell: 'D9', label: 'Month 3 COGS', expected: cogs3, type: 'number', tolerance: 0.5, exampleFormula: '=D8*$B$4' },
    { sheet: 'PnLForecast', cell: 'E9', label: 'Q1 Total COGS', expected: cogsQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B9:D9)' },

    { sheet: 'PnLForecast', cell: 'C10', label: 'Month 2 Gross Profit', expected: gp2, type: 'number', tolerance: 0.5, exampleFormula: '=C8-C9' },
    { sheet: 'PnLForecast', cell: 'D10', label: 'Month 3 Gross Profit', expected: gp3, type: 'number', tolerance: 0.5, exampleFormula: '=D8-D9' },
    { sheet: 'PnLForecast', cell: 'E10', label: 'Q1 Total Gross Profit', expected: gpQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B10:D10)' },

    { sheet: 'PnLForecast', cell: 'C11', label: 'Month 2 Fixed OpEx', expected: opex2, type: 'number', tolerance: 0.5, exampleFormula: '=$B$5' },
    { sheet: 'PnLForecast', cell: 'D11', label: 'Month 3 Fixed OpEx', expected: opex3, type: 'number', tolerance: 0.5, exampleFormula: '=$B$5' },
    { sheet: 'PnLForecast', cell: 'E11', label: 'Q1 Total OpEx', expected: opexQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B11:D11)' },

    { sheet: 'PnLForecast', cell: 'C12', label: 'Month 2 Net Income', expected: net2, type: 'number', tolerance: 0.5, exampleFormula: '=C10-C11' },
    { sheet: 'PnLForecast', cell: 'D12', label: 'Month 3 Net Income', expected: net3, type: 'number', tolerance: 0.5, exampleFormula: '=D10-D11' },
    { sheet: 'PnLForecast', cell: 'E12', label: 'Q1 Net Income', expected: netQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B12:D12)' },

    { sheet: 'PnLForecast', cell: 'C13', label: 'Month 2 Net Margin %', expected: margin2, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(C12/C8,0)' },
    { sheet: 'PnLForecast', cell: 'D13', label: 'Month 3 Net Margin %', expected: margin3, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(D12/D8,0)' },
    { sheet: 'PnLForecast', cell: 'E13', label: 'Q1 Net Margin %', expected: marginQ1, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(E12/E8,0)' },
  ];

  const guide = {
    overview:
      'Link Month 2, Month 3, and Q1 Totals dynamically to the Assumptions block (B2:B5). Month 1 (B8:B13) is pre-filled as a worked example.',
    tabs: [
      { name: 'PnLForecast', purpose: 'Assumptions block (B2:B5) + 3-month P&L table (A7:E13)' },
      { name: 'Instructions', purpose: 'Target cells checklist and grading rules' },
    ],
    steps: [
      {
        step: 1,
        tab: 'PnLForecast',
        title: 'Model Compound Revenue Growth',
        targetRange: 'C8:D8',
        formulaHint: '=B8*(1+$B$3)',
        instruction: 'In C8, enter =B8*(1+$B$3) using F4 to lock $B$3, then fill right to D8 (Ctrl+R).',
      },
      {
        step: 2,
        tab: 'PnLForecast',
        title: 'Link COGS, Gross Profit, OpEx & Net Income',
        targetRange: 'C9:D12',
        formulaHint: '=C8*$B$4 | =C8-C9 | =$B$5 | =C10-C11',
        instruction: 'Copy Month 1’s pattern across Columns C and D so every cost and profit line links dynamically to B2:B5.',
      },
      {
        step: 3,
        tab: 'PnLForecast',
        title: 'Build Q1 Totals with SUM',
        targetRange: 'E8:E12',
        formulaHint: '=SUM(B8:D8)',
        instruction: 'Enter =SUM(B8:D8) in E8 and fill down to E12.',
      },
      {
        step: 4,
        tab: 'PnLForecast',
        title: 'Calculate Net Margin % with IFERROR',
        targetRange: 'C13:E13',
        formulaHint: '=IFERROR(C12/C8,0)',
        instruction: 'Wrap Net Income / Revenue in IFERROR(...,0) across C13:E13 so Q1 Margin computes from Q1 totals (never sum percentages!).',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Model Assumptions (B2:B5)',
      headers: ['Assumption', 'Cell', 'Input Value'],
      rows: [
        ['Month 1 Base Revenue', 'B2', formatQuickValue(baseRevenue)],
        ['Monthly Growth Rate', 'B3', formatQuickValue(growthRate, 'number', true)],
        ['COGS % of Revenue', 'B4', formatQuickValue(cogsPct, 'number', true)],
        ['Fixed Monthly OpEx', 'B5', formatQuickValue(fixedOpEx)],
      ],
    },
    quickCheck: [
      { label: 'Q1 Total Revenue', sheet: 'PnLForecast', cell: 'E8', formatted: formatQuickValue(revQ1) },
      { label: 'Q1 Total Gross Profit', sheet: 'PnLForecast', cell: 'E10', formatted: formatQuickValue(gpQ1) },
      { label: 'Q1 Net Operating Income', sheet: 'PnLForecast', cell: 'E12', formatted: formatQuickValue(netQ1) },
      { label: 'Q1 Net Margin %', sheet: 'PnLForecast', cell: 'E13', formatted: formatQuickValue(marginQ1, 'number', true) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'pnl-3month-forecast',
    tier: 'Pro',
    title: `Linked 3-Month P&L Forecast #${batchTag}`,
    description:
      'Link Month 2, Month 3, and Q1 Totals dynamically to the Assumptions block (B2:B5). Month 1 (Column B) is pre-filled as a worked example. Use compound growth, COGS %, SUM, and IFERROR for Net Margin %.',
    required_functions: ['SUM', 'IFERROR'],
    seed_data: {
      sheetName: 'PnLForecast',
      assumptions: { baseRevenue, growthRate, cogsPct, fixedOpEx },
      month1Preview: { rev1, cogs1, gp1, opex1, net1, margin1 },
      guide,
    },
    grading_spec: {
      sheetName: 'PnLForecast',
      sheetNames: ['PnLForecast'],
      requiredFunctions: ['SUM', 'IFERROR'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 5. PRO: Multi-Branch Sales Matrix
// ---------------------------------------------------------------------------
function generateMultiBranchMatrixTask() {
  const branches = ['East', 'West', 'North'];
  const products = [
    { name: 'Laptop', rate: randInt(70, 110) * 10 },
    { name: 'Monitor', rate: randInt(22, 38) * 10 },
    { name: 'Keyboard', rate: randInt(6, 14) * 10 },
  ];
  const rateMap = Object.fromEntries(products.map((p) => [p.name, p.rate]));

  const transactions = [];
  for (const branch of branches) {
    for (const prod of products) {
      const units = randInt(2, 12);
      transactions.push({ branch, product: prod.name, units, lineTotal: units * prod.rate });
    }
  }
  for (let i = 0; i < 3; i++) {
    const branch = branches[i];
    const prod = products[(i + 1) % products.length];
    const units = randInt(2, 10);
    transactions.push({ branch, product: prod.name, units, lineTotal: units * prod.rate });
  }

  const expectedCells = [];
  for (let i = 1; i < transactions.length; i++) {
    const r = i + 2;
    expectedCells.push({
      sheet: 'BranchMatrix',
      cell: `D${r}`,
      label: `Tx #${i + 1} Line Total (${transactions[i].branch} - ${transactions[i].product})`,
      expected: transactions[i].lineTotal,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'VLOOKUP',
      exampleFormula: `=C${r}*VLOOKUP(B${r},$F$2:$G$4,2,FALSE)`,
    });
  }

  const prodCols = ['G', 'H', 'I'];
  const matrixTotals = { branch: {}, product: { Laptop: 0, Monitor: 0, Keyboard: 0 }, grand: 0 };

  branches.forEach((branch, bIdx) => {
    const rowNum = 8 + bIdx;
    let branchSum = 0;
    products.forEach((prod, pIdx) => {
      const col = prodCols[pIdx];
      const cellVal = transactions
        .filter((t) => t.branch === branch && t.product === prod.name)
        .reduce((s, t) => s + t.lineTotal, 0);
      branchSum += cellVal;
      matrixTotals.product[prod.name] += cellVal;
      matrixTotals.grand += cellVal;

      if (!(bIdx === 0 && pIdx === 0)) {
        expectedCells.push({
          sheet: 'BranchMatrix',
          cell: `${col}${rowNum}`,
          label: `${branch} × ${prod.name} Sales`,
          expected: cellVal,
          type: 'number',
          tolerance: 0.01,
          requiredFn: 'SUMIFS',
          requireMixedLocks: true,
          exampleFormula: `=SUMIFS($D$2:$D$13,$A$2:$A$13,$F${rowNum},$B$2:$B$13,${col}$7)`,
        });
      }
    });

    matrixTotals.branch[branch] = branchSum;
    if (bIdx > 0) {
      expectedCells.push({
        sheet: 'BranchMatrix',
        cell: `J${rowNum}`,
        label: `${branch} Branch Total`,
        expected: branchSum,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'SUM',
        exampleFormula: `=SUM(G${rowNum}:I${rowNum})`,
      });
    }
  });

  products.forEach((prod, pIdx) => {
    const col = prodCols[pIdx];
    expectedCells.push({
      sheet: 'BranchMatrix',
      cell: `${col}11`,
      label: `${prod.name} Total`,
      expected: matrixTotals.product[prod.name],
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUM',
      exampleFormula: `=SUM(${col}8:${col}10)`,
    });
  });

  expectedCells.push({
    sheet: 'BranchMatrix',
    cell: 'J11',
    label: 'Grand Total Sales',
    expected: matrixTotals.grand,
    type: 'number',
    tolerance: 0.01,
    requiredFn: 'SUM',
    exampleFormula: '=SUM(J8:J10)',
  });

  const guide = {
    overview:
      'Use VLOOKUP to calculate transaction line totals in D3:D13, then populate the Branch × Product matrix using one draggable SUMIFS formula with mixed $ locks.',
    tabs: [
      { name: 'BranchMatrix', purpose: 'Sales log (A1:D13), Rate Lookup (F1:G4), and Matrix (F7:J11)' },
      { name: 'Instructions', purpose: 'Target cells checklist and grading rules' },
    ],
    steps: [
      {
        step: 1,
        tab: 'BranchMatrix',
        title: 'Fill Line Totals with VLOOKUP',
        targetRange: 'D3:D13',
        formulaHint: '=C3*VLOOKUP(B3,$F$2:$G$4,2,FALSE)',
        instruction: 'Inspect D2, then copy the VLOOKUP formula down through D13 so each row multiplies Units by its looked-up Unit Rate.',
      },
      {
        step: 2,
        tab: 'BranchMatrix',
        title: 'Drag SUMIFS with Mixed $ Locks',
        targetRange: 'G8:I10',
        formulaHint: '=SUMIFS($D$2:$D$13,$A$2:$A$13,$F8,$B$2:$B$13,G$7)',
        instruction: 'Click G8 to see the mixed locks ($F8 locks column F; G$7 locks row 7). Drag G8 across to I8 and down to Row 10.',
      },
      {
        step: 3,
        tab: 'BranchMatrix',
        title: 'Add Branch, Product & Grand Totals',
        targetRange: 'J9:J10 & G11:J11',
        formulaHint: '=SUM(G9:I9) | =SUM(G8:G10) | =SUM(J8:J10)',
        instruction: 'Sum each branch row in J9:J10, each product column in G11:I11, and compute Grand Total in J11.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Product Unit Rate Table (F1:G4)',
      headers: ['Product', 'Unit Rate', 'Total Transactions'],
      rows: products.map((p) => [
        p.name,
        formatQuickValue(p.rate),
        transactions.filter((t) => t.product === p.name).length,
      ]),
    },
    quickCheck: [
      { label: 'East Branch Total', sheet: 'BranchMatrix', cell: 'J8', formatted: formatQuickValue(matrixTotals.branch.East) },
      { label: 'West Branch Total', sheet: 'BranchMatrix', cell: 'J9', formatted: formatQuickValue(matrixTotals.branch.West) },
      { label: 'North Branch Total', sheet: 'BranchMatrix', cell: 'J10', formatted: formatQuickValue(matrixTotals.branch.North) },
      { label: 'Grand Total Sales', sheet: 'BranchMatrix', cell: 'J11', formatted: formatQuickValue(matrixTotals.grand) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'multi-branch-matrix',
    tier: 'Pro',
    title: `Multi-Branch Sales Matrix #${batchTag}`,
    description:
      'Use VLOOKUP in D3:D13 to calculate transaction line totals (D2 is pre-filled), then build the Branch × Product matrix in G8:J11 using SUMIFS with mixed $ locks ($F8, G$7) and SUM.',
    required_functions: ['SUMIFS', 'VLOOKUP', 'SUM'],
    seed_data: { sheetName: 'BranchMatrix', branches, products, rateMap, transactions, guide },
    grading_spec: {
      sheetName: 'BranchMatrix',
      sheetNames: ['BranchMatrix'],
      requiredFunctions: ['SUMIFS', 'VLOOKUP', 'SUM'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 6. PRO MULTI-TAB: Wholesale Commission & 3-Month Cash Flow
// ---------------------------------------------------------------------------
function generateWholesaleCommissionCashFlowTask() {
  const reps = ['Amina', 'Brian', 'Chloe', 'David'];
  const months = ['Month 1', 'Month 2', 'Month 3'];
  const products = [
    { name: 'Panel-A', price: randInt(28, 42) * 10 },
    { name: 'Inverter-X', price: randInt(60, 88) * 10 },
    { name: 'Battery-Z', price: randInt(95, 130) * 10 },
  ];

  // 8 pre-loaded wholesale orders spanning all reps and all 3 months
  const orderPlan = [
    { rep: 'Amina', month: 'Month 1', prodIdx: 2, units: randInt(10, 18) },
    { rep: 'Brian', month: 'Month 1', prodIdx: 0, units: randInt(12, 24) },
    { rep: 'Chloe', month: 'Month 1', prodIdx: 1, units: randInt(9, 16) },
    { rep: 'David', month: 'Month 2', prodIdx: 2, units: randInt(11, 17) },
    { rep: 'Amina', month: 'Month 2', prodIdx: 1, units: randInt(8, 15) },
    { rep: 'Brian', month: 'Month 2', prodIdx: 0, units: randInt(15, 28) },
    { rep: 'Chloe', month: 'Month 3', prodIdx: 2, units: randInt(12, 19) },
    { rep: 'David', month: 'Month 3', prodIdx: 1, units: randInt(10, 18) },
  ];

  const orders = orderPlan.map((o, idx) => {
    const prod = products[o.prodIdx];
    const revenue = o.units * prod.price;
    const commRate = revenue >= 12000 ? 0.12 : revenue >= 6000 ? 0.08 : 0.05;
    const commEarned = roundTo(revenue * commRate, 4);
    return {
      orderId: `ORD-${101 + idx}`,
      rep: o.rep,
      month: o.month,
      product: prod.name,
      units: o.units,
      revenue,
      commRate,
      commEarned,
    };
  });

  // Cash flow assumptions
  const openingCash = randInt(20, 35) * 1000;
  const fixedOutflow = randInt(7, 11) * 1000;
  const inventoryPct = 0.55;

  const cfMonths = [];
  let runningOpen = openingCash;
  for (const m of months) {
    const cashIn = orders.filter((o) => o.month === m).reduce((s, o) => s + o.revenue, 0);
    const commOut = roundTo(
      orders.filter((o) => o.month === m).reduce((s, o) => s + o.commEarned, 0),
      4
    );
    const invOut = roundTo(cashIn * inventoryPct, 4);
    const commAndFixed = roundTo(commOut + fixedOutflow, 4);
    const netCf = roundTo(cashIn - invOut - commAndFixed, 4);
    const closing = roundTo(runningOpen + netCf, 4);
    cfMonths.push({ month: m, opening: runningOpen, cashIn, invOut, commAndFixed, netCf, closing });
    runningOpen = closing;
  }

  const q1CashIn = roundTo(cfMonths.reduce((s, m) => s + m.cashIn, 0), 4);
  const q1InvOut = roundTo(cfMonths.reduce((s, m) => s + m.invOut, 0), 4);
  const q1CommFixed = roundTo(cfMonths.reduce((s, m) => s + m.commAndFixed, 0), 4);
  const q1NetCf = roundTo(cfMonths.reduce((s, m) => s + m.netCf, 0), 4);
  const q1Closing = cfMonths[2].closing;

  const expectedCells = [];

  // Commission tab: Rows 3..9 (Row 2 is worked example)
  for (let i = 1; i < orders.length; i++) {
    const r = i + 2;
    expectedCells.push(
      {
        sheet: 'Commission',
        cell: `F${r}`,
        label: `${orders[i].orderId} Order Revenue`,
        expected: orders[i].revenue,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'VLOOKUP',
        exampleFormula: `=E${r}*VLOOKUP(D${r},$I$2:$J$4,2,FALSE)`,
      },
      {
        sheet: 'Commission',
        cell: `G${r}`,
        label: `${orders[i].orderId} Tiered Rate (Nested IF)`,
        expected: orders[i].commRate,
        type: 'number',
        tolerance: 0.001,
        requiredFn: 'IF',
        requireNestedIf: true,
        exampleFormula: `=IF(F${r}>=12000,0.12,IF(F${r}>=6000,0.08,0.05))`,
      },
      {
        sheet: 'Commission',
        cell: `H${r}`,
        label: `${orders[i].orderId} Commission Earned`,
        expected: orders[i].commEarned,
        type: 'number',
        tolerance: 0.05,
        exampleFormula: `=F${r}*G${r}`,
      }
    );
  }

  // Commission Rep x Month Matrix (A11:E15) -> B12 and E12 are worked examples
  const mCols = ['B', 'C', 'D'];
  reps.forEach((rep, rIdx) => {
    const rowNum = 12 + rIdx;
    let repSum = 0;
    months.forEach((m, mIdx) => {
      const col = mCols[mIdx];
      const val = orders
        .filter((o) => o.rep === rep && o.month === m)
        .reduce((s, o) => s + o.revenue, 0);
      repSum += val;
      if (!(rIdx === 0 && mIdx === 0)) {
        expectedCells.push({
          sheet: 'Commission',
          cell: `${col}${rowNum}`,
          label: `${rep} ${m} Revenue`,
          expected: val,
          type: 'number',
          tolerance: 0.01,
          requiredFn: 'SUMIFS',
          exampleFormula: `=SUMIFS($F$2:$F$9,$B$2:$B$9,$A${rowNum},$C$2:$C$9,${col}$11)`,
        });
      }
    });
    if (rIdx > 0) {
      expectedCells.push({
        sheet: 'Commission',
        cell: `E${rowNum}`,
        label: `${rep} Total Revenue`,
        expected: repSum,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'SUM',
        exampleFormula: `=SUM(B${rowNum}:D${rowNum})`,
      });
    }
  });

  // CashFlow tab: Month 1 (Col B) is pre-filled worked example; Cols C, D, E graded
  expectedCells.push(
    { sheet: 'CashFlow', cell: 'C7', label: 'Month 2 Opening Balance (Roll-Forward)', expected: cfMonths[1].opening, type: 'number', tolerance: 0.5, exampleFormula: '=B12' },
    { sheet: 'CashFlow', cell: 'D7', label: 'Month 3 Opening Balance (Roll-Forward)', expected: cfMonths[2].opening, type: 'number', tolerance: 0.5, exampleFormula: '=C12' },

    { sheet: 'CashFlow', cell: 'C8', label: 'Month 2 Cash In', expected: cfMonths[1].cashIn, type: 'number', tolerance: 0.5, requiredFn: 'SUMIFS', exampleFormula: '=SUMIFS(Commission!$F$2:$F$9,Commission!$C$2:$C$9,C$6)' },
    { sheet: 'CashFlow', cell: 'D8', label: 'Month 3 Cash In', expected: cfMonths[2].cashIn, type: 'number', tolerance: 0.5, requiredFn: 'SUMIFS', exampleFormula: '=SUMIFS(Commission!$F$2:$F$9,Commission!$C$2:$C$9,D$6)' },
    { sheet: 'CashFlow', cell: 'E8', label: 'Q1 Total Cash In', expected: q1CashIn, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B8:D8)' },

    { sheet: 'CashFlow', cell: 'C9', label: 'Month 2 Inventory Outflow', expected: cfMonths[1].invOut, type: 'number', tolerance: 0.5, exampleFormula: '=C8*$B$4' },
    { sheet: 'CashFlow', cell: 'D9', label: 'Month 3 Inventory Outflow', expected: cfMonths[2].invOut, type: 'number', tolerance: 0.5, exampleFormula: '=D8*$B$4' },
    { sheet: 'CashFlow', cell: 'E9', label: 'Q1 Inventory Outflow', expected: q1InvOut, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B9:D9)' },

    { sheet: 'CashFlow', cell: 'C10', label: 'Month 2 Commissions & Fixed', expected: cfMonths[1].commAndFixed, type: 'number', tolerance: 0.5, requiredFn: 'SUMIFS', exampleFormula: '=SUMIFS(Commission!$H$2:$H$9,Commission!$C$2:$C$9,C$6)+$B$3' },
    { sheet: 'CashFlow', cell: 'D10', label: 'Month 3 Commissions & Fixed', expected: cfMonths[2].commAndFixed, type: 'number', tolerance: 0.5, requiredFn: 'SUMIFS', exampleFormula: '=SUMIFS(Commission!$H$2:$H$9,Commission!$C$2:$C$9,D$6)+$B$3' },
    { sheet: 'CashFlow', cell: 'E10', label: 'Q1 Commissions & Fixed', expected: q1CommFixed, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B10:D10)' },

    { sheet: 'CashFlow', cell: 'C11', label: 'Month 2 Net Cash Flow', expected: cfMonths[1].netCf, type: 'number', tolerance: 0.5, exampleFormula: '=C8-C9-C10' },
    { sheet: 'CashFlow', cell: 'D11', label: 'Month 3 Net Cash Flow', expected: cfMonths[2].netCf, type: 'number', tolerance: 0.5, exampleFormula: '=D8-D9-D10' },
    { sheet: 'CashFlow', cell: 'E11', label: 'Q1 Net Cash Flow', expected: q1NetCf, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B11:D11)' },

    { sheet: 'CashFlow', cell: 'C12', label: 'Month 2 Closing Balance', expected: cfMonths[1].closing, type: 'number', tolerance: 0.5, exampleFormula: '=C7+C11' },
    { sheet: 'CashFlow', cell: 'D12', label: 'Month 3 Closing Balance', expected: cfMonths[2].closing, type: 'number', tolerance: 0.5, exampleFormula: '=D7+D11' },
    { sheet: 'CashFlow', cell: 'E12', label: 'Q1 Ending Cash Balance', expected: q1Closing, type: 'number', tolerance: 0.5, exampleFormula: '=D12' }
  );

  const guide = {
    overview:
      'Build a linked 2-tab wholesale model: compute tiered sales commissions on the Commission tab using VLOOKUP, nested IF, and SUMIFS, then roll forward a 3-month Cash Flow statement on the CashFlow tab.',
    tabs: [
      { name: 'Commission', purpose: 'Pre-loaded wholesale orders, unit price table, and Rep × Month SUMIFS matrix' },
      { name: 'CashFlow', purpose: 'Assumptions + linked 3-month cash roll-forward pulling from Commission' },
      { name: 'Instructions', purpose: 'Full target cell checklist across both tabs' },
    ],
    steps: [
      {
        step: 1,
        tab: 'Commission',
        title: 'Calculate Order Revenue with VLOOKUP',
        targetRange: 'F3:F9',
        formulaHint: '=E3*VLOOKUP(D3,$I$2:$J$4,2,FALSE)',
        instruction: 'Inspect F2, then enter the VLOOKUP formula in F3 (lock $I$2:$J$4 with F4) and copy down to F9.',
      },
      {
        step: 2,
        tab: 'Commission',
        title: 'Assign Tiered Rates with Nested IF',
        targetRange: 'G3:G9 & H3:H9',
        formulaHint: '=IF(F3>=12000,0.12,IF(F3>=6000,0.08,0.05))  |  =F3*G3',
        instruction: 'In G3, write the nested IF for the 12% / 8% / 5% commission tiers. In H3, multiply F3*G3. Fill both down to Row 9.',
      },
      {
        step: 3,
        tab: 'Commission',
        title: 'Complete Rep × Month Matrix with SUMIFS',
        targetRange: 'B12:E15',
        formulaHint: '=SUMIFS($F$2:$F$9,$B$2:$B$9,$A12,$C$2:$C$9,B$11)',
        instruction: 'Drag B12 across C12:D12 and down through Row 15 using mixed $ locks, then sum each rep in E13:E15.',
      },
      {
        step: 4,
        tab: 'CashFlow',
        title: 'Link Cash Roll-Forward Across Tabs',
        targetRange: 'C7:E12',
        formulaHint: 'C7: =B12  |  C8: =SUMIFS(Commission!$F$2:$F$9,Commission!$C$2:$C$9,C$6)',
        instruction: 'Roll Month 2 Opening (C7 = B12) and Month 3 Opening (D7 = C12). Drag Month 1 formulas from B8:B12 across C8:D12, then fill Q1 totals in E8:E12.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Product Prices & Cash Flow Assumptions',
      headers: ['Parameter / Product', 'Sheet & Cell', 'Value'],
      rows: [
        ...products.map((p, idx) => [`${p.name} Unit Price`, `Commission!J${idx + 2}`, formatQuickValue(p.price)]),
        ['Month 1 Opening Cash', 'CashFlow!B2', formatQuickValue(openingCash)],
        ['Fixed Monthly Outflow', 'CashFlow!B3', formatQuickValue(fixedOutflow)],
        ['Inventory Purchase %', 'CashFlow!B4', formatQuickValue(inventoryPct, 'number', true)],
      ],
    },
    quickCheck: [
      { label: 'Q1 Total Cash In', sheet: 'CashFlow', cell: 'E8', formatted: formatQuickValue(q1CashIn) },
      { label: 'Q1 Inventory Outflow', sheet: 'CashFlow', cell: 'E9', formatted: formatQuickValue(q1InvOut) },
      { label: 'Q1 Net Cash Flow', sheet: 'CashFlow', cell: 'E11', formatted: formatQuickValue(q1NetCf) },
      { label: 'Q1 Ending Cash Balance', sheet: 'CashFlow', cell: 'E12', formatted: formatQuickValue(q1Closing) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'wholesale-commission-cashflow',
    tier: 'Pro',
    title: `Wholesale Commission & 3-Month Cash Flow #${batchTag}`,
    description:
      'Multi-tab Pro workbook: price wholesale orders with VLOOKUP, apply nested IF commission tiers, build a SUMIFS Rep × Month matrix, and link a 3-month cash roll-forward.',
    required_functions: ['VLOOKUP', 'IF', 'SUMIFS', 'SUM'],
    seed_data: {
      sheetName: 'Commission',
      sheetNames: ['Commission', 'CashFlow'],
      reps,
      months,
      products,
      orders,
      assumptions: { openingCash, fixedOutflow, inventoryPct },
      cfMonths,
      guide,
    },
    grading_spec: {
      sheetName: 'Commission',
      sheetNames: ['Commission', 'CashFlow'],
      requiredFunctions: ['VLOOKUP', 'IF', 'SUMIFS', 'SUM'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 7. PRO MULTI-TAB: Solar Inventory & Budget vs. Actual Variance
// ---------------------------------------------------------------------------
function generateSolarInventoryVarianceTask() {
  const catalog = [
    { sku: 'SOL-101', category: 'Panels', unitCost: randInt(14, 22) * 10 },
    { sku: 'SOL-102', category: 'Inverters', unitCost: randInt(48, 70) * 10 },
    { sku: 'SOL-103', category: 'Batteries', unitCost: randInt(75, 105) * 10 },
    { sku: 'SOL-104', category: 'Mounts', unitCost: randInt(6, 12) * 10 },
  ];

  const movementPlan = [
    { catIdx: 0, warehouse: 'Nairobi', qty: randInt(26, 40) },
    { catIdx: 1, warehouse: 'Nairobi', qty: randInt(8, 18) },
    { catIdx: 2, warehouse: 'Mombasa', qty: randInt(10, 20) },
    { catIdx: 3, warehouse: 'Nairobi', qty: randInt(25, 45) },
    { catIdx: 0, warehouse: 'Mombasa', qty: randInt(14, 24) },
    { catIdx: 1, warehouse: 'Mombasa', qty: randInt(10, 22) },
    { catIdx: 2, warehouse: 'Nairobi', qty: randInt(12, 26) },
    { catIdx: 3, warehouse: 'Mombasa', qty: randInt(18, 30) },
  ];

  const movements = movementPlan.map((m) => {
    const item = catalog[m.catIdx];
    const actualCost = m.qty * item.unitCost;
    const stockFlag = m.qty >= 25 ? 'HIGH USAGE' : 'NORMAL';
    return {
      sku: item.sku,
      warehouse: m.warehouse,
      category: item.category,
      qty: m.qty,
      unitCost: item.unitCost,
      actualCost,
      stockFlag,
    };
  });

  const categories = catalog.map((c, idx) => {
    const actualSpend = movements
      .filter((m) => m.category === c.category)
      .reduce((s, m) => s + m.actualCost, 0);
    // Alternate favorable vs over-budget cleanly
    const budget =
      idx % 2 === 0
        ? Math.round((actualSpend * 1.12) / 100) * 100
        : Math.round((actualSpend * 0.88) / 100) * 100;
    const variance = budget - actualSpend;
    const variancePct = roundTo(variance / budget, 6);
    const status = variance >= 0 ? 'FAVORABLE' : 'OVER BUDGET';
    return { category: c.category, budget, actualSpend, variance, variancePct, status };
  });

  const totalBudget = categories.reduce((s, c) => s + c.budget, 0);
  const totalActual = categories.reduce((s, c) => s + c.actualSpend, 0);
  const totalVar = totalBudget - totalActual;
  const totalVarPct = roundTo(totalVar / totalBudget, 6);
  const totalStatus = totalVar >= 0 ? 'FAVORABLE' : 'OVER BUDGET';

  const expectedCells = [];

  // Inventory tab: Rows 3..9 (Row 2 is worked example)
  for (let i = 1; i < movements.length; i++) {
    const r = i + 2;
    expectedCells.push(
      {
        sheet: 'Inventory',
        cell: `E${r}`,
        label: `Row ${r} Unit Cost (INDEX/MATCH)`,
        expected: movements[i].unitCost,
        type: 'number',
        tolerance: 0.01,
        requiredFns: ['INDEX', 'MATCH'],
        exampleFormula: `=INDEX($J$2:$J$5,MATCH(A${r},$I$2:$I$5,0))`,
      },
      {
        sheet: 'Inventory',
        cell: `F${r}`,
        label: `Row ${r} Actual Cost`,
        expected: movements[i].actualCost,
        type: 'number',
        tolerance: 0.01,
        exampleFormula: `=D${r}*E${r}`,
      },
      {
        sheet: 'Inventory',
        cell: `G${r}`,
        label: `Row ${r} Stock Usage Flag`,
        expected: movements[i].stockFlag,
        type: 'string',
        requiredFn: 'IF',
        exampleFormula: `=IF(D${r}>=25,"HIGH USAGE","NORMAL")`,
      }
    );
  }

  // BudgetVariance tab: Rows 3..5 (Row 2 is worked example) + Total Row 6
  for (let i = 1; i < categories.length; i++) {
    const r = i + 2;
    expectedCells.push(
      {
        sheet: 'BudgetVariance',
        cell: `C${r}`,
        label: `${categories[i].category} Actual Spend`,
        expected: categories[i].actualSpend,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'SUMIFS',
        exampleFormula: `=SUMIFS(Inventory!$F$2:$F$9,Inventory!$C$2:$C$9,A${r})`,
      },
      {
        sheet: 'BudgetVariance',
        cell: `D${r}`,
        label: `${categories[i].category} Variance`,
        expected: categories[i].variance,
        type: 'number',
        tolerance: 0.01,
        exampleFormula: `=B${r}-C${r}`,
      },
      {
        sheet: 'BudgetVariance',
        cell: `E${r}`,
        label: `${categories[i].category} Variance %`,
        expected: categories[i].variancePct,
        type: 'number',
        tolerance: 0.005,
        requiredFn: 'IFERROR',
        exampleFormula: `=IFERROR(D${r}/B${r},0)`,
      },
      {
        sheet: 'BudgetVariance',
        cell: `F${r}`,
        label: `${categories[i].category} Status`,
        expected: categories[i].status,
        type: 'string',
        requiredFn: 'IF',
        exampleFormula: `=IF(D${r}>=0,"FAVORABLE","OVER BUDGET")`,
      }
    );
  }

  expectedCells.push(
    { sheet: 'BudgetVariance', cell: 'C6', label: 'Total Actual Spend', expected: totalActual, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(C2:C5)' },
    { sheet: 'BudgetVariance', cell: 'D6', label: 'Total Variance', expected: totalVar, type: 'number', tolerance: 0.01, exampleFormula: '=B6-C6' },
    { sheet: 'BudgetVariance', cell: 'E6', label: 'Total Variance %', expected: totalVarPct, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(D6/B6,0)' },
    { sheet: 'BudgetVariance', cell: 'F6', label: 'Overall Budget Status', expected: totalStatus, type: 'string', requiredFn: 'IF', exampleFormula: '=IF(D6>=0,"FAVORABLE","OVER BUDGET")' }
  );

  const guide = {
    overview:
      'Use INDEX/MATCH on the Inventory tab to look up SKU unit costs and flag high usage, then pull category actuals onto the BudgetVariance tab with SUMIFS, IFERROR %, and FAVORABLE/OVER BUDGET status flags.',
    tabs: [
      { name: 'Inventory', purpose: 'Pre-loaded solar warehouse stock log + SKU cost catalog (I1:J5)' },
      { name: 'BudgetVariance', purpose: 'Category budgets linked to Inventory actuals with variance % & status' },
      { name: 'Instructions', purpose: 'Target cells checklist across both tabs' },
    ],
    steps: [
      {
        step: 1,
        tab: 'Inventory',
        title: 'Look Up SKU Unit Cost with INDEX/MATCH',
        targetRange: 'E3:E9',
        formulaHint: '=INDEX($J$2:$J$5,MATCH(A3,$I$2:$I$5,0))',
        instruction: 'Inspect E2, then enter the INDEX/MATCH lookup in E3 (lock $J$2:$J$5 and $I$2:$I$5 with F4) and copy down to E9.',
      },
      {
        step: 2,
        tab: 'Inventory',
        title: 'Compute Actual Cost & Usage Flag',
        targetRange: 'F3:G9',
        formulaHint: '=D3*E3  |  =IF(D3>=25,"HIGH USAGE","NORMAL")',
        instruction: 'Fill Actual Cost in F3:F9 and Stock Flag in G3:G9. All Status cells use General format for instant WPS calculation.',
      },
      {
        step: 3,
        tab: 'BudgetVariance',
        title: 'Pull Actual Spend Across Tabs with SUMIFS',
        targetRange: 'C3:C5',
        formulaHint: '=SUMIFS(Inventory!$F$2:$F$9,Inventory!$C$2:$C$9,A3)',
        instruction: 'Copy C2 down to C5 to aggregate Inventory Actual Cost by Category.',
      },
      {
        step: 4,
        tab: 'BudgetVariance',
        title: 'Calculate Variance, IFERROR % & Status + Totals',
        targetRange: 'D3:F5 & C6:F6',
        formulaHint: '=B3-C3 | =IFERROR(D3/B3,0) | =IF(D3>=0,"FAVORABLE","OVER BUDGET")',
        instruction: 'Complete Variance, IFERROR Variance %, and Status for Rows 3–5, then fill Total Row 6 (C6:F6). Save with Ctrl+S.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded SKU Catalog & Category Budgets',
      headers: ['SKU', 'Category', 'Unit Cost', 'Category Budget'],
      rows: catalog.map((c, idx) => [
        c.sku,
        c.category,
        formatQuickValue(c.unitCost),
        formatQuickValue(categories[idx].budget),
      ]),
    },
    quickCheck: [
      { label: 'Total Budget', sheet: 'BudgetVariance', cell: 'B6', formatted: formatQuickValue(totalBudget) },
      { label: 'Total Actual Spend', sheet: 'BudgetVariance', cell: 'C6', formatted: formatQuickValue(totalActual) },
      { label: 'Total Variance %', sheet: 'BudgetVariance', cell: 'E6', formatted: formatQuickValue(totalVarPct, 'number', true) },
      { label: 'Overall Budget Status', sheet: 'BudgetVariance', cell: 'F6', formatted: totalStatus },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'solar-inventory-variance',
    tier: 'Pro',
    title: `Solar Inventory & Budget vs. Actual Variance #${batchTag}`,
    description:
      'Multi-tab Pro workbook: look up SKU costs with INDEX/MATCH, aggregate category spend with SUMIFS across tabs, compute IFERROR variance %, and flag FAVORABLE vs. OVER BUDGET.',
    required_functions: ['INDEX', 'MATCH', 'SUMIFS', 'IFERROR', 'IF', 'SUM'],
    seed_data: {
      sheetName: 'Inventory',
      sheetNames: ['Inventory', 'BudgetVariance'],
      catalog,
      movements,
      categories,
      totals: { totalBudget, totalActual, totalVar, totalVarPct, totalStatus },
      guide,
    },
    grading_spec: {
      sheetName: 'Inventory',
      sheetNames: ['Inventory', 'BudgetVariance'],
      requiredFunctions: ['INDEX', 'MATCH', 'SUMIFS', 'IFERROR', 'IF', 'SUM'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 8. PRO MULTI-TAB: Fleet Analytics & Bank Loan Model
// ---------------------------------------------------------------------------
function generateFleetAnalyticsLoanTask() {
  const regionRates = [
    { region: 'North', rate: randInt(42, 58) },
    { region: 'South', rate: randInt(36, 50) },
  ];
  const rateLookup = Object.fromEntries(regionRates.map((r) => [r.region, r.rate]));

  const vehicleSeeds = [
    { id: 'VH-01', region: 'North', trips: randInt(94, 118), onTime: roundTo(randInt(93, 98) / 100, 2) },
    { id: 'VH-02', region: 'North', trips: randInt(92, 114), onTime: roundTo(randInt(92, 97) / 100, 2) },
    { id: 'VH-03', region: 'South', trips: randInt(78, 89), onTime: roundTo(randInt(86, 94) / 100, 2) },
    { id: 'VH-04', region: 'North', trips: randInt(76, 88), onTime: roundTo(randInt(85, 91) / 100, 2) },
    { id: 'VH-05', region: 'South', trips: randInt(95, 120), onTime: roundTo(randInt(93, 98) / 100, 2) },
    { id: 'VH-06', region: 'South', trips: randInt(82, 104), onTime: roundTo(randInt(88, 95) / 100, 2) },
  ];

  // Ensure unique outputs so RANK has no ties
  const seenOutputs = new Set();
  const vehicles = vehicleSeeds.map((v) => {
    const rate = rateLookup[v.region];
    let trips = v.trips;
    while (seenOutputs.has(trips * rate)) trips += 1;
    const output = trips * rate;
    seenOutputs.add(output);
    const eligible = trips >= 90 && v.onTime >= 0.92 ? 'ELIGIBLE' : 'STANDARD';
    return { ...v, trips, rate, output, eligible };
  });

  const sortedOutputs = [...vehicles.map((v) => v.output)].sort((a, b) => b - a);
  vehicles.forEach((v) => {
    v.rank = sortedOutputs.indexOf(v.output) + 1;
  });

  const northEligibleCount = vehicles.filter(
    (v) => v.region === 'North' && v.eligible === 'ELIGIBLE'
  ).length;
  const northVehicles = vehicles.filter((v) => v.region === 'North');
  const northAvgOutput = roundTo(
    northVehicles.reduce((s, v) => s + v.output, 0) / northVehicles.length,
    4
  );
  const totalFleetOutput = vehicles.reduce((s, v) => s + v.output, 0);

  // Loan Model (6-month amortization schedule on a 12-month loan)
  const principal = randInt(12, 24) * 10000;
  const annualRate = pickRandom([0.09, 0.12, 0.15]);
  const termMonths = 12;
  const monthlyRate = annualRate / 12;
  const pmt = (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths));

  const schedule = [];
  let openBal = principal;
  for (let m = 1; m <= 6; m++) {
    const interest = openBal * monthlyRate;
    const principalPaid = pmt - interest;
    const closeBal = openBal - principalPaid;
    schedule.push({
      month: m,
      opening: roundTo(openBal, 4),
      payment: roundTo(pmt, 4),
      interest: roundTo(interest, 4),
      principalPaid: roundTo(principalPaid, 4),
      closing: roundTo(closeBal, 4),
    });
    openBal = closeBal;
  }

  const expectedCells = [];

  // FleetKPI tab: Rows 3..7 (Row 2 is worked example)
  for (let i = 1; i < vehicles.length; i++) {
    const r = i + 2;
    expectedCells.push(
      {
        sheet: 'FleetKPI',
        cell: `E${r}`,
        label: `${vehicles[i].id} Region Rate (INDEX/MATCH)`,
        expected: vehicles[i].rate,
        type: 'number',
        tolerance: 0.01,
        requiredFns: ['INDEX', 'MATCH'],
        exampleFormula: `=INDEX($K$2:$K$3,MATCH(B${r},$J$2:$J$3,0))`,
      },
      {
        sheet: 'FleetKPI',
        cell: `F${r}`,
        label: `${vehicles[i].id} Fleet Output`,
        expected: vehicles[i].output,
        type: 'number',
        tolerance: 0.01,
        exampleFormula: `=C${r}*E${r}`,
      },
      {
        sheet: 'FleetKPI',
        cell: `G${r}`,
        label: `${vehicles[i].id} Bonus Eligibility (IF + AND)`,
        expected: vehicles[i].eligible,
        type: 'string',
        requiredFns: ['IF', 'AND'],
        exampleFormula: `=IF(AND(C${r}>=90,D${r}>=0.92),"ELIGIBLE","STANDARD")`,
      },
      {
        sheet: 'FleetKPI',
        cell: `H${r}`,
        label: `${vehicles[i].id} Output Rank`,
        expected: vehicles[i].rank,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'RANK',
        exampleFormula: `=RANK(F${r},$F$2:$F$7)`,
      }
    );
  }

  expectedCells.push(
    { sheet: 'FleetKPI', cell: 'B9', label: 'North Eligible Vehicles', expected: northEligibleCount, type: 'number', tolerance: 0.01, requiredFn: 'COUNTIFS', exampleFormula: '=COUNTIFS(B2:B7,"North",G2:G7,"ELIGIBLE")' },
    { sheet: 'FleetKPI', cell: 'B10', label: 'North Average Output', expected: northAvgOutput, type: 'number', tolerance: 0.1, requiredFn: 'AVERAGEIF', exampleFormula: '=AVERAGEIF(B2:B7,"North",F2:F7)' },
    { sheet: 'FleetKPI', cell: 'B11', label: 'Total Fleet Output', expected: totalFleetOutput, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(F2:F7)' }
  );

  // LoanModel tab: Month 1 (Row 7) is worked example; Months 2..6 (Rows 8..12) graded
  for (let i = 1; i < schedule.length; i++) {
    const r = i + 7;
    const prevR = r - 1;
    expectedCells.push(
      { sheet: 'LoanModel', cell: `B${r}`, label: `Month ${i + 1} Opening Balance`, expected: schedule[i].opening, type: 'number', tolerance: 0.5, exampleFormula: `=F${prevR}` },
      { sheet: 'LoanModel', cell: `C${r}`, label: `Month ${i + 1} Payment (PMT)`, expected: schedule[i].payment, type: 'number', tolerance: 0.5, requiredFn: 'PMT', exampleFormula: '=-PMT($B$3/12,$B$4,$B$2)' },
      { sheet: 'LoanModel', cell: `D${r}`, label: `Month ${i + 1} Interest (IPMT)`, expected: schedule[i].interest, type: 'number', tolerance: 0.5, requiredFn: 'IPMT', exampleFormula: `=-IPMT($B$3/12,A${r},$B$4,$B$2)` },
      { sheet: 'LoanModel', cell: `E${r}`, label: `Month ${i + 1} Principal (PPMT)`, expected: schedule[i].principalPaid, type: 'number', tolerance: 0.5, requiredFn: 'PPMT', exampleFormula: `=-PPMT($B$3/12,A${r},$B$4,$B$2)` },
      { sheet: 'LoanModel', cell: `F${r}`, label: `Month ${i + 1} Closing Balance`, expected: schedule[i].closing, type: 'number', tolerance: 0.5, exampleFormula: `=B${r}-E${r}` }
    );
  }

  const guide = {
    overview:
      'Analyze fleet performance on FleetKPI (INDEX/MATCH, IF+AND, RANK, COUNTIFS, AVERAGEIF), then build a 6-month bank loan amortization preview on LoanModel using PMT, IPMT, and PPMT.',
    tabs: [
      { name: 'FleetKPI', purpose: 'Vehicle log, Region Rate table (J1:K3), and fleet KPIs (B9:B11)' },
      { name: 'LoanModel', purpose: 'Loan assumptions (B2:B4) + 6-month PMT/IPMT/PPMT amortization table' },
      { name: 'Instructions', purpose: 'Full target cell checklist across both tabs' },
    ],
    steps: [
      {
        step: 1,
        tab: 'FleetKPI',
        title: 'Look Up Region Rate & Compute Output',
        targetRange: 'E3:F7',
        formulaHint: '=INDEX($K$2:$K$3,MATCH(B3,$J$2:$J$3,0))  |  =C3*E3',
        instruction: 'Use INDEX/MATCH in E3:E7 to pull each region’s rate, then multiply Trips × Rate in F3:F7.',
      },
      {
        step: 2,
        tab: 'FleetKPI',
        title: 'Flag Bonus Eligibility (IF + AND) & Rank Vehicles',
        targetRange: 'G3:H7',
        formulaHint: '=IF(AND(C3>=90,D3>=0.92),"ELIGIBLE","STANDARD")  |  =RANK(F3,$F$2:$F$7)',
        instruction: 'Combine IF and AND in G3:G7, then rank Fleet Output in H3:H7 using locked $F$2:$F$7.',
      },
      {
        step: 3,
        tab: 'FleetKPI',
        title: 'Build Summary KPIs (COUNTIFS, AVERAGEIF, SUM)',
        targetRange: 'B9:B11',
        formulaHint: '=COUNTIFS(B2:B7,"North",G2:G7,"ELIGIBLE") | =AVERAGEIF(B2:B7,"North",F2:F7)',
        instruction: 'Complete North Eligible Count (B9), North Avg Output (B10), and Total Fleet Output (B11).',
      },
      {
        step: 4,
        tab: 'LoanModel',
        title: 'Complete Loan Schedule with PMT, IPMT & PPMT',
        targetRange: 'B8:F12',
        formulaHint: '=-PMT($B$3/12,$B$4,$B$2) | =-IPMT($B$3/12,A8,$B$4,$B$2) | =-PPMT($B$3/12,A8,$B$4,$B$2)',
        instruction: 'Inspect Month 1 (Row 7). Link B8 = F7 for Opening Balance, fill PMT/IPMT/PPMT with a leading minus sign for positive amounts, and compute Closing = Opening - Principal through Row 12.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Region Rates & Loan Assumptions',
      headers: ['Parameter', 'Sheet & Cell', 'Input Value'],
      rows: [
        ['North Rate per Trip', 'FleetKPI!K2', formatQuickValue(regionRates[0].rate)],
        ['South Rate per Trip', 'FleetKPI!K3', formatQuickValue(regionRates[1].rate)],
        ['Loan Principal', 'LoanModel!B2', formatQuickValue(principal)],
        ['Annual Interest Rate', 'LoanModel!B3', formatQuickValue(annualRate, 'number', true)],
        ['Loan Term (Months)', 'LoanModel!B4', String(termMonths)],
      ],
    },
    quickCheck: [
      { label: 'North Eligible Vehicles', sheet: 'FleetKPI', cell: 'B9', formatted: formatQuickValue(northEligibleCount) },
      { label: 'Total Fleet Output', sheet: 'FleetKPI', cell: 'B11', formatted: formatQuickValue(totalFleetOutput) },
      { label: 'Monthly Loan Payment', sheet: 'LoanModel', cell: 'C8', formatted: formatQuickValue(schedule[1].payment) },
      { label: 'Month 6 Closing Balance', sheet: 'LoanModel', cell: 'F12', formatted: formatQuickValue(schedule[5].closing) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'fleet-analytics-loan',
    tier: 'Pro',
    title: `Fleet Analytics & Bank Loan Model #${batchTag}`,
    description:
      'Multi-tab Pro workbook: combine INDEX/MATCH, IF+AND, RANK, COUNTIFS, and AVERAGEIF on FleetKPI, then model a 6-month loan amortization schedule using PMT, IPMT, and PPMT.',
    required_functions: ['INDEX', 'MATCH', 'AND', 'RANK', 'COUNTIFS', 'AVERAGEIF', 'PMT', 'IPMT', 'PPMT'],
    seed_data: {
      sheetName: 'FleetKPI',
      sheetNames: ['FleetKPI', 'LoanModel'],
      regionRates,
      vehicles,
      loanAssumptions: { principal, annualRate, termMonths },
      schedule,
      guide,
    },
    grading_spec: {
      sheetName: 'FleetKPI',
      sheetNames: ['FleetKPI', 'LoanModel'],
      requiredFunctions: ['INDEX', 'MATCH', 'AND', 'RANK', 'COUNTIFS', 'AVERAGEIF', 'PMT', 'IPMT', 'PPMT'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// Fallback Guide Builder (for any legacy tasks saved in Supabase pre-upgrade)
// ---------------------------------------------------------------------------
export function getTaskGuide(task) {
  if (task?.seed_data?.guide) {
    return task.seed_data.guide;
  }

  const sheetNames = task?.grading_spec?.sheetNames || [
    task?.grading_spec?.sheetName || 'Sheet1',
  ];
  const expected = task?.grading_spec?.expectedCells || [];

  return {
    overview: task?.description || 'Complete all formula cells using live Excel formulas.',
    tabs: [
      ...sheetNames.map((name) => ({ name, purpose: 'Working spreadsheet tab' })),
      { name: 'Instructions', purpose: 'Target cells checklist and grading rules' },
    ],
    steps: [
      {
        step: 1,
        tab: sheetNames[0],
        title: 'Inspect Worked Example Formulas',
        targetRange: 'Row 2 / Column B',
        formulaHint: expected[0]?.exampleFormula || '=SUM(...)',
        instruction:
          'Open the downloaded .xlsx file in Excel or WPS Spreadsheets and review the pre-filled worked example formulas.',
      },
      {
        step: 2,
        tab: sheetNames[0],
        title: 'Complete All Required Formula Cells',
        targetRange: `${expected[0]?.cell || 'Start'} – ${expected[expected.length - 1]?.cell || 'End'}`,
        formulaHint: (task?.required_functions || []).map((f) => `${f}()`).join(', '),
        instruction:
          'Enter live formulas for every blank target cell. Never hardcode final numbers.',
      },
      {
        step: 3,
        tab: sheetNames[0],
        title: 'Save & Upload to Auto-Grader',
        targetRange: 'Ctrl + S',
        formulaHint: 'Zero #REF!, #NAME?, #VALUE!, #DIV/0!, #N/A errors',
        instruction:
          'Save the workbook so cached values recalculate, then upload it in the Auto-Grader tab to score 80%+.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Task Specification Summary',
      headers: ['Target Cell', 'Metric', 'Example Formula Pattern'],
      rows: expected.slice(0, 8).map((c) => [c.cell, c.label, c.exampleFormula || 'Live formula']),
    },
    quickCheck: expected.slice(-4).map((c) => ({
      label: c.label,
      sheet: c.sheet || sheetNames[0],
      cell: c.cell,
      formatted: formatQuickValue(c.expected, c.type),
    })),
  };
}

export function generateTaskByTemplate(templateId) {
  switch (templateId) {
    case 'mini-shop-profit':
      return generateMiniShopTask();
    case 'delivery-rider-kpi':
      return generateDeliveryRiderTask();
    case 'student-gradebook':
      return generateStudentGradebookTask();
    case 'pnl-3month-forecast':
      return generatePnLForecastTask();
    case 'multi-branch-matrix':
      return generateMultiBranchMatrixTask();
    case 'wholesale-commission-cashflow':
      return generateWholesaleCommissionCashFlowTask();
    case 'solar-inventory-variance':
      return generateSolarInventoryVarianceTask();
    case 'fleet-analytics-loan':
      return generateFleetAnalyticsLoanTask();
    default:
      return generateMiniShopTask();
  }
}

export function generateTaskByTier(tier) {
  const matching = TEMPLATES.filter((t) => t.tier === tier);
  const chosen = matching.length > 0 ? pickRandom(matching) : pickRandom(TEMPLATES);
  return generateTaskByTemplate(chosen.id);
}

export function generateInitialTaskSet() {
  return TEMPLATES.map((t) => generateTaskByTemplate(t.id));
}
