// Dynamic Randomized Excel Task Generator (5 reusable templates across 3 tiers)
// Computes exact expected values and grading specifications for each generated task.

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

export const TEMPLATES = [
  {
    id: 'mini-shop-profit',
    tier: 'Beginner',
    name: 'Mini-Shop Daily Profit & Restock',
    shortDesc: 'Compute daily item profits, restock alerts, and category summaries.',
    requiredFunctions: ['SUM', 'IF', 'SUMIF', 'COUNTIF'],
  },
  {
    id: 'delivery-rider-kpi',
    tier: 'Intermediate',
    name: 'Delivery Rider Weekly KPI Tracker',
    shortDesc: 'Track weekly trips, daily averages, target flags, and fleet KPIs.',
    requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'SUMIF', 'IF'],
  },
  {
    id: 'student-gradebook',
    tier: 'Intermediate',
    name: 'Cohort Exam Analytics & Pass Tracker',
    shortDesc: 'Calculate student totals, averages, pass/retake labels, and top score.',
    requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'IF', 'COUNTIF'],
  },
  {
    id: 'pnl-3month-forecast',
    tier: 'Pro',
    name: 'Linked 3-Month P&L Forecast',
    shortDesc: 'Model compound revenue growth, COGS %, operating income, and net margins.',
    requiredFunctions: ['SUM', 'IFERROR'],
  },
  {
    id: 'multi-branch-matrix',
    tier: 'Pro',
    name: 'Multi-Branch Sales Matrix',
    shortDesc: 'Use VLOOKUP for unit rates and SUMIFS with mixed $ locks across branches.',
    requiredFunctions: ['SUMIFS', 'VLOOKUP', 'SUM'],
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
    // Ensure a realistic mix of below and above threshold
    const stockLeft = idx % 2 === 0 ? randInt(4, 14) : randInt(15, 35);
    const profit = (unitPrice - unitCost) * unitsSold;
    const alert = stockLeft < restockThreshold ? 'RESTOCK' : 'OK';
    return {
      ...item,
      unitCost,
      unitPrice,
      unitsSold,
      stockLeft,
      profit,
      alert,
    };
  });

  const totalProfit = rows.reduce((s, r) => s + r.profit, 0);
  const beverageProfit = rows
    .filter((r) => r.category === 'Beverage')
    .reduce((s, r) => s + r.profit, 0);
  const restockCount = rows.filter((r) => r.alert === 'RESTOCK').length;
  const totalUnitsSold = rows.reduce((s, r) => s + r.unitsSold, 0);

  const expectedCells = [];
  // Row 2 is pre-filled as the worked example; Rows 3..7 are graded
  for (let i = 1; i < rows.length; i++) {
    const rowNum = i + 2;
    expectedCells.push({
      cell: `G${rowNum}`,
      label: `${rows[i].name} Daily Profit`,
      expected: rows[i].profit,
      type: 'number',
      tolerance: 0.01,
      exampleFormula: `=(D${rowNum}-C${rowNum})*E${rowNum}`,
    });
    expectedCells.push({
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
      cell: 'B9',
      label: 'Total Daily Profit',
      expected: totalProfit,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUM',
      exampleFormula: '=SUM(G2:G7)',
    },
    {
      cell: 'B10',
      label: 'Beverage Category Profit',
      expected: beverageProfit,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUMIF',
      exampleFormula: '=SUMIF(B2:B7,"Beverage",G2:G7)',
    },
    {
      cell: 'B11',
      label: 'Items Needing Restock',
      expected: restockCount,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'COUNTIF',
      exampleFormula: '=COUNTIF(H2:H7,"RESTOCK")',
    },
    {
      cell: 'B12',
      label: 'Total Units Sold',
      expected: totalUnitsSold,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUM',
      exampleFormula: '=SUM(E2:E7)',
    }
  );

  const batchTag = randInt(100, 999);

  return {
    id: makeUuid(),
    template_id: 'mini-shop-profit',
    tier: 'Beginner',
    title: `Mini-Shop Daily Profit & Restock #${batchTag}`,
    description:
      'Complete the daily profit and restock alert formulas for Rows 3–7 (Row 2 is pre-filled as an example), then build the 4 summary KPI formulas in B9:B12 using SUM, IF, SUMIF, and COUNTIF.',
    required_functions: ['SUM', 'IF', 'SUMIF', 'COUNTIF'],
    seed_data: {
      sheetName: 'ShopTracker',
      restockThreshold,
      rows,
    },
    grading_spec: {
      sheetName: 'ShopTracker',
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
    return {
      ...rider,
      mon,
      tue,
      wed,
      thu,
      fri,
      total,
      avg,
      status,
    };
  });

  const fleetTotal = rows.reduce((s, r) => s + r.total, 0);
  const maxWeekly = Math.max(...rows.map((r) => r.total));
  const fleetDailyAvg = roundTo(
    rows.reduce((s, r) => s + r.avg, 0) / rows.length,
    4
  );
  const northZoneTotal = rows
    .filter((r) => r.zone === 'North')
    .reduce((s, r) => s + r.total, 0);

  const expectedCells = [];
  for (let i = 1; i < rows.length; i++) {
    const r = i + 2;
    expectedCells.push(
      {
        cell: `H${r}`,
        label: `${rows[i].name} Weekly Total`,
        expected: rows[i].total,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'SUM',
        exampleFormula: `=SUM(C${r}:G${r})`,
      },
      {
        cell: `I${r}`,
        label: `${rows[i].name} Daily Average`,
        expected: rows[i].avg,
        type: 'number',
        tolerance: 0.02,
        requiredFn: 'AVERAGE',
        exampleFormula: `=AVERAGE(C${r}:G${r})`,
      },
      {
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
    {
      cell: 'B9',
      label: 'Fleet Total Trips',
      expected: fleetTotal,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUM',
      exampleFormula: '=SUM(H2:H7)',
    },
    {
      cell: 'B10',
      label: 'Highest Weekly Trips',
      expected: maxWeekly,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'MAX',
      exampleFormula: '=MAX(H2:H7)',
    },
    {
      cell: 'B11',
      label: 'Fleet Daily Average',
      expected: fleetDailyAvg,
      type: 'number',
      tolerance: 0.05,
      requiredFn: 'AVERAGE',
      exampleFormula: '=AVERAGE(I2:I7)',
    },
    {
      cell: 'B12',
      label: 'North Zone Total Trips',
      expected: northZoneTotal,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUMIF',
      exampleFormula: '=SUMIF(B2:B7,"North",H2:H7)',
    }
  );

  const batchTag = randInt(100, 999);

  return {
    id: makeUuid(),
    template_id: 'delivery-rider-kpi',
    tier: 'Intermediate',
    title: `Delivery Rider Weekly KPI Tracker #${batchTag}`,
    description:
      'Calculate weekly totals, daily averages, and target status for Rows 3–7 (Row 2 is pre-filled as an example), then complete the fleet KPI summary in B9:B12.',
    required_functions: ['SUM', 'AVERAGE', 'MAX', 'SUMIF', 'IF'],
    seed_data: {
      sheetName: 'RiderKPI',
      weeklyTarget,
      rows,
    },
    grading_spec: {
      sheetName: 'RiderKPI',
      requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'SUMIF', 'IF'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. INTERMEDIATE (Bonus): Cohort Exam Analytics & Pass Tracker
// ---------------------------------------------------------------------------
function generateStudentGradebookTask() {
  const students = [
    'Tessa R.',
    'Samuel N.',
    'Priya D.',
    'Marcus L.',
    'Chloe B.',
    'Daniel K.',
  ];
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

  const cohortAvg = roundTo(
    rows.reduce((s, r) => s + r.avg, 0) / rows.length,
    4
  );
  const topTotal = Math.max(...rows.map((r) => r.total));
  const passCount = rows.filter((r) => r.result === 'PASS').length;
  const totalPoints = rows.reduce((s, r) => s + r.total, 0);

  const expectedCells = [];
  for (let i = 1; i < rows.length; i++) {
    const r = i + 2;
    expectedCells.push(
      {
        cell: `E${r}`,
        label: `${rows[i].student} Total Score`,
        expected: rows[i].total,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'SUM',
        exampleFormula: `=SUM(B${r}:D${r})`,
      },
      {
        cell: `F${r}`,
        label: `${rows[i].student} Average Score`,
        expected: rows[i].avg,
        type: 'number',
        tolerance: 0.05,
        requiredFn: 'AVERAGE',
        exampleFormula: `=AVERAGE(B${r}:D${r})`,
      },
      {
        cell: `G${r}`,
        label: `${rows[i].student} Result`,
        expected: rows[i].result,
        type: 'string',
        requiredFn: 'IF',
        exampleFormula: `=IF(F${r}>=${passAvg},"PASS","RETAKE")`,
      }
    );
  }

  expectedCells.push(
    {
      cell: 'B9',
      label: 'Cohort Total Points',
      expected: totalPoints,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUM',
      exampleFormula: '=SUM(E2:E7)',
    },
    {
      cell: 'B10',
      label: 'Cohort Mean Score',
      expected: cohortAvg,
      type: 'number',
      tolerance: 0.05,
      requiredFn: 'AVERAGE',
      exampleFormula: '=AVERAGE(F2:F7)',
    },
    {
      cell: 'B11',
      label: 'Highest Total Score',
      expected: topTotal,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'MAX',
      exampleFormula: '=MAX(E2:E7)',
    },
    {
      cell: 'B12',
      label: 'Students Passed',
      expected: passCount,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'COUNTIF',
      exampleFormula: '=COUNTIF(G2:G7,"PASS")',
    }
  );

  const batchTag = randInt(100, 999);

  return {
    id: makeUuid(),
    template_id: 'student-gradebook',
    tier: 'Intermediate',
    title: `Cohort Exam Analytics #${batchTag}`,
    description:
      'Compute student totals, averages, and PASS/RETAKE flags for Rows 3–7 (Row 2 is pre-filled as an example), then summarize cohort metrics in B9:B12.',
    required_functions: ['SUM', 'AVERAGE', 'MAX', 'IF', 'COUNTIF'],
    seed_data: {
      sheetName: 'ExamScores',
      passAvg,
      rows,
    },
    grading_spec: {
      sheetName: 'ExamScores',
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
  const growthRate = roundTo(randInt(8, 16) / 100, 2); // 0.08 .. 0.16
  const cogsPct = roundTo(randInt(34, 48) / 100, 2); // 0.34 .. 0.48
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

  // Column B (Month 1) is pre-filled as the worked example.
  // Columns C (Month 2), D (Month 3), and E (Q1 Total) are graded.
  const expectedCells = [
    { cell: 'C8', label: 'Month 2 Revenue (Compound Growth)', expected: rev2, type: 'number', tolerance: 0.5, exampleFormula: '=B8*(1+$B$3)' },
    { cell: 'D8', label: 'Month 3 Revenue (Compound Growth)', expected: rev3, type: 'number', tolerance: 0.5, exampleFormula: '=C8*(1+$B$3)' },
    { cell: 'E8', label: 'Q1 Total Revenue', expected: revQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B8:D8)' },

    { cell: 'C9', label: 'Month 2 COGS', expected: cogs2, type: 'number', tolerance: 0.5, exampleFormula: '=C8*$B$4' },
    { cell: 'D9', label: 'Month 3 COGS', expected: cogs3, type: 'number', tolerance: 0.5, exampleFormula: '=D8*$B$4' },
    { cell: 'E9', label: 'Q1 Total COGS', expected: cogsQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B9:D9)' },

    { cell: 'C10', label: 'Month 2 Gross Profit', expected: gp2, type: 'number', tolerance: 0.5, exampleFormula: '=C8-C9' },
    { cell: 'D10', label: 'Month 3 Gross Profit', expected: gp3, type: 'number', tolerance: 0.5, exampleFormula: '=D8-D9' },
    { cell: 'E10', label: 'Q1 Total Gross Profit', expected: gpQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B10:D10)' },

    { cell: 'C11', label: 'Month 2 Fixed OpEx', expected: opex2, type: 'number', tolerance: 0.5, exampleFormula: '=$B$5' },
    { cell: 'D11', label: 'Month 3 Fixed OpEx', expected: opex3, type: 'number', tolerance: 0.5, exampleFormula: '=$B$5' },
    { cell: 'E11', label: 'Q1 Total OpEx', expected: opexQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B11:D11)' },

    { cell: 'C12', label: 'Month 2 Net Income', expected: net2, type: 'number', tolerance: 0.5, exampleFormula: '=C10-C11' },
    { cell: 'D12', label: 'Month 3 Net Income', expected: net3, type: 'number', tolerance: 0.5, exampleFormula: '=D10-D11' },
    { cell: 'E12', label: 'Q1 Net Income', expected: netQ1, type: 'number', tolerance: 0.5, requiredFn: 'SUM', exampleFormula: '=SUM(B12:D12)' },

    { cell: 'C13', label: 'Month 2 Net Margin %', expected: margin2, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(C12/C8,0)' },
    { cell: 'D13', label: 'Month 3 Net Margin %', expected: margin3, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(D12/D8,0)' },
    { cell: 'E13', label: 'Q1 Net Margin %', expected: marginQ1, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(E12/E8,0)' },
  ];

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
      assumptions: {
        baseRevenue,
        growthRate,
        cogsPct,
        fixedOpEx,
      },
      month1Preview: { rev1, cogs1, gp1, opex1, net1, margin1 },
    },
    grading_spec: {
      sheetName: 'PnLForecast',
      requiredFunctions: ['SUM', 'IFERROR'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 5. PRO: Multi-Branch Sales Matrix (SUMIFS with mixed $ locks + VLOOKUP)
// ---------------------------------------------------------------------------
function generateMultiBranchMatrixTask() {
  const branches = ['East', 'West', 'North'];
  const products = [
    { name: 'Laptop', rate: randInt(70, 110) * 10 },
    { name: 'Monitor', rate: randInt(22, 38) * 10 },
    { name: 'Keyboard', rate: randInt(6, 14) * 10 },
  ];
  const rateMap = Object.fromEntries(products.map((p) => [p.name, p.rate]));

  // 12 transactions covering every branch x product combo + 3 extra random rows
  const transactions = [];
  for (const branch of branches) {
    for (const prod of products) {
      const units = randInt(2, 12);
      transactions.push({
        branch,
        product: prod.name,
        units,
        lineTotal: units * prod.rate,
      });
    }
  }
  for (let i = 0; i < 3; i++) {
    const branch = branches[i];
    const prod = products[(i + 1) % products.length];
    const units = randInt(2, 10);
    transactions.push({
      branch,
      product: prod.name,
      units,
      lineTotal: units * prod.rate,
    });
  }

  const expectedCells = [];

  // Transaction Line Total in D2:D13 -> D2 is pre-filled example, D3:D13 graded with VLOOKUP
  for (let i = 1; i < transactions.length; i++) {
    const r = i + 2;
    expectedCells.push({
      cell: `D${r}`,
      label: `Tx #${i + 1} Line Total (${transactions[i].branch} - ${transactions[i].product})`,
      expected: transactions[i].lineTotal,
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'VLOOKUP',
      exampleFormula: `=C${r}*VLOOKUP(B${r},$F$2:$G$4,2,FALSE)`,
    });
  }

  // Matrix cells G8:I10 (Branch rows 8,9,10; Product cols G,H,I)
  // G8 is pre-filled as the worked SUMIFS mixed-$ example, and J8 is pre-filled Branch Total example.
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

      // Skip G8 (pre-filled worked example)
      if (!(bIdx === 0 && pIdx === 0)) {
        expectedCells.push({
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
    // Skip J8 (pre-filled example)
    if (bIdx > 0) {
      expectedCells.push({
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

  // Row 11: Product Totals G11:I11 and Grand Total J11
  products.forEach((prod, pIdx) => {
    const col = prodCols[pIdx];
    expectedCells.push({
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
    cell: 'J11',
    label: 'Grand Total Sales',
    expected: matrixTotals.grand,
    type: 'number',
    tolerance: 0.01,
    requiredFn: 'SUM',
    exampleFormula: '=SUM(J8:J10)',
  });

  const batchTag = randInt(100, 999);

  return {
    id: makeUuid(),
    template_id: 'multi-branch-matrix',
    tier: 'Pro',
    title: `Multi-Branch Sales Matrix #${batchTag}`,
    description:
      'Use VLOOKUP in D3:D13 to calculate transaction line totals (D2 is pre-filled), then build the Branch × Product matrix in G8:J11 using SUMIFS with mixed $ locks ($F8, G$7) and SUM.',
    required_functions: ['SUMIFS', 'VLOOKUP', 'SUM'],
    seed_data: {
      sheetName: 'BranchMatrix',
      branches,
      products,
      rateMap,
      transactions,
    },
    grading_spec: {
      sheetName: 'BranchMatrix',
      requiredFunctions: ['SUMIFS', 'VLOOKUP', 'SUM'],
      expectedCells,
    },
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
