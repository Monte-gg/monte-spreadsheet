// Dynamic Randomized Excel Task Generator (5 Kenyan Business Templates in KES)
// 15 to 40 pre-loaded rows per workbook, exact expected answers, 6 specific
// click-by-click steps (Excel & WPS Spreadsheets), and full Quick Check totals.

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
  { keys: 'F4', desc: 'Toggle $ cell locks ($J$5:$K$7, $A25, B$24)' },
  { keys: 'Ctrl + D', desc: 'Fill selected formula down to last row' },
  { keys: 'Ctrl + R', desc: 'Fill selected formula right across columns' },
  { keys: 'Ctrl + `', desc: 'Audit all live formulas across the sheet' },
  { keys: 'Ctrl + S', desc: 'Save so cached values recalculate before upload' },
];

export const TEMPLATES = [
  {
    id: 'nairobi-mini-shop',
    tier: 'Beginner',
    name: 'Nairobi Mini-Shop Daily Profit & Restock',
    shortDesc: '15 items in KES: SUM, IF, SUMIF, COUNTIF, and Column Chart polish.',
    requiredFunctions: ['SUM', 'IF', 'SUMIF', 'COUNTIF'],
    multiTab: false,
    rowCount: 15,
  },
  {
    id: 'nairobi-delivery-riders',
    tier: 'Intermediate',
    name: 'Nairobi Delivery Riders Log',
    shortDesc: '15 trips in KES: SUM, AVERAGE, MAX, COUNTIF, SUMIF by Zone, and Conditional Formatting.',
    requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'COUNTIF', 'SUMIF', 'IF'],
    multiTab: false,
    rowCount: 15,
  },
  {
    id: 'wholesale-commission-cashflow',
    tier: 'Pro',
    name: 'Wholesale Commission & 3-Month Cash Flow',
    shortDesc: '18 orders in KES: VLOOKUP, Nested IF, SUMIFS Region × Month matrix, and Linked Cash Flow.',
    requiredFunctions: ['VLOOKUP', 'IF', 'SUMIFS', 'SUM'],
    multiTab: true,
    rowCount: 18,
  },
  {
    id: 'solar-inventory-variance',
    tier: 'Pro',
    name: 'Solar Inventory & Budget vs. Actual Variance',
    shortDesc: '18 sales in KES: INDEX/MATCH, SUMIFS, IFERROR %, and Favorable/Over Budget Variance.',
    requiredFunctions: ['INDEX', 'MATCH', 'SUMIFS', 'IFERROR', 'IF', 'SUM'],
    multiTab: true,
    rowCount: 18,
  },
  {
    id: 'fleet-analytics-loan',
    tier: 'Pro',
    name: '40-Trip Fleet Analytics & Bank Loan Model',
    shortDesc: '40 trips in KES: INDEX/MATCH, AND, RANK, COUNTIFS, AVERAGEIF, PMT/IPMT/PPMT, and 4-Month P&L.',
    requiredFunctions: ['INDEX', 'MATCH', 'AND', 'RANK', 'COUNTIFS', 'AVERAGEIF', 'PMT', 'IPMT', 'PPMT', 'IFERROR', 'SUM'],
    multiTab: true,
    rowCount: 40,
  },
];

// ---------------------------------------------------------------------------
// 1. BEGINNER: Nairobi Mini-Shop Daily Profit & Restock (15 Items, KES)
// Layout: Row 1 Title, Row 2 Subtitle, Row 4 Headers, Row 5 Example, Rows 6..19 Blank
// Summary KPIs: Row 21 Header, Rows 22..26 KPIs in Col B
// ---------------------------------------------------------------------------
function generateNairobiMiniShopTask() {
  const catalog = [
    { name: 'Afia Mango Juice 500ml', category: 'Beverage', baseCost: 65 },
    { name: 'Keringet Water 1L', category: 'Beverage', baseCost: 55 },
    { name: 'Brookside Milk 500ml', category: 'Beverage', baseCost: 58 },
    { name: 'Minute Maid Pulpy 400ml', category: 'Beverage', baseCost: 70 },
    { name: 'Ketepa Pride Tea 250g', category: 'Beverage', baseCost: 145 },
    { name: 'Supa Loaf Bread 400g', category: 'Bakery', baseCost: 56 },
    { name: 'Festive Mandazi Pack', category: 'Bakery', baseCost: 75 },
    { name: 'Butter Scones 4-Pack', category: 'Bakery', baseCost: 90 },
    { name: 'Tropical Heat Crisps', category: 'Snack', baseCost: 48 },
    { name: 'Roasted Peanuts 150g', category: 'Snack', baseCost: 60 },
    { name: 'Ajab Maize Flour 2kg', category: 'Pantry', baseCost: 175 },
    { name: 'Elianto Cooking Oil 1L', category: 'Pantry', baseCost: 310 },
    { name: 'Mumias Sugar 1kg', category: 'Pantry', baseCost: 165 },
    { name: 'Blue Band Margarine 250g', category: 'Pantry', baseCost: 135 },
    { name: 'Menengai Bar Soap 1kg', category: 'Household', baseCost: 180 },
  ];

  const restockThreshold = 15;
  const rows = catalog.map((item, idx) => {
    const unitCost = item.baseCost + randInt(-5, 10);
    const unitPrice = unitCost + randInt(15, 55);
    const unitsSold = randInt(12, 48);
    const stockLeft = idx % 3 === 0 ? randInt(4, 14) : randInt(15, 38);
    const profit = (unitPrice - unitCost) * unitsSold;
    const alert = stockLeft < restockThreshold ? 'RESTOCK' : 'OK';
    return {
      name: item.name,
      category: item.category,
      unitCost,
      unitPrice,
      unitsSold,
      stockLeft,
      profit,
      alert,
    };
  });

  const totalProfit = rows.reduce((s, r) => s + r.profit, 0);
  const beverageProfit = rows.filter((r) => r.category === 'Beverage').reduce((s, r) => s + r.profit, 0);
  const pantryProfit = rows.filter((r) => r.category === 'Pantry').reduce((s, r) => s + r.profit, 0);
  const restockCount = rows.filter((r) => r.alert === 'RESTOCK').length;
  const totalUnitsSold = rows.reduce((s, r) => s + r.unitsSold, 0);

  const expectedCells = [];
  // Row 5 is pre-filled example; Rows 6..19 are graded
  for (let i = 1; i < rows.length; i++) {
    const r = i + 5;
    expectedCells.push({
      sheet: 'ShopTracker',
      cell: `G${r}`,
      label: `${rows[i].name} Daily Profit`,
      expected: rows[i].profit,
      type: 'number',
      tolerance: 0.01,
      exampleFormula: `=(D${r}-C${r})*E${r}`,
    });
    expectedCells.push({
      sheet: 'ShopTracker',
      cell: `H${r}`,
      label: `${rows[i].name} Restock Alert`,
      expected: rows[i].alert,
      type: 'string',
      requiredFn: 'IF',
      exampleFormula: `=IF(F${r}<${restockThreshold},"RESTOCK","OK")`,
    });
  }

  expectedCells.push(
    { sheet: 'ShopTracker', cell: 'B22', label: 'Total Daily Profit (KES)', expected: totalProfit, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(G5:G19)' },
    { sheet: 'ShopTracker', cell: 'B23', label: 'Beverage Category Profit (KES)', expected: beverageProfit, type: 'number', tolerance: 0.01, requiredFn: 'SUMIF', exampleFormula: '=SUMIF(B5:B19,"Beverage",G5:G19)' },
    { sheet: 'ShopTracker', cell: 'B24', label: 'Pantry Category Profit (KES)', expected: pantryProfit, type: 'number', tolerance: 0.01, requiredFn: 'SUMIF', exampleFormula: '=SUMIF(B5:B19,"Pantry",G5:G19)' },
    { sheet: 'ShopTracker', cell: 'B25', label: 'Items Needing Restock', expected: restockCount, type: 'number', tolerance: 0.01, requiredFn: 'COUNTIF', exampleFormula: '=COUNTIF(H5:H19,"RESTOCK")' },
    { sheet: 'ShopTracker', cell: 'B26', label: 'Total Units Sold', expected: totalUnitsSold, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(E5:E19)' }
  );

  const guide = {
    overview:
      'Analyze 15 pre-loaded Nairobi mini-shop products (KES). Complete Daily Profit and Restock Alerts for Rows 6–19, build 5 KPI summary formulas in B22:B26, and add a clean Column Chart.',
    tabs: [
      { name: 'ShopTracker', purpose: '15 pre-loaded Nairobi shop items (A5:H19) + Daily KPI summary (A21:B26)' },
      { name: 'Plan & Checklist', purpose: 'Interactive 6-step checklist with Yes/No dropdowns and live progress %' },
    ],
    steps: [
      {
        step: 1,
        tab: 'ShopTracker',
        title: 'Inspect Worked Example Row 5',
        targetRange: 'G5 & H5',
        formulaHint: 'G5: =(D5-C5)*E5   |   H5: =IF(F5<15,"RESTOCK","OK")',
        instruction:
          'Open the ShopTracker tab. Click G5 to confirm Daily Profit = (Unit Price − Unit Cost) × Units Sold, and click H5 to inspect the Restock Alert IF formula (threshold < 15 units).',
      },
      {
        step: 2,
        tab: 'ShopTracker',
        title: 'Fill Daily Profit & Restock Alert Down to Row 19',
        targetRange: 'G6:H19',
        formulaHint: 'Select G5:H5 → drag the bottom-right corner down to Row 19',
        instruction:
          'Select G5:H5 together, then drag the fill handle down to Row 19 (or select G5:H19 and press Ctrl+D). All Status cells in Column H are formatted as General so WPS Spreadsheets calculates immediately.',
      },
      {
        step: 3,
        tab: 'ShopTracker',
        title: 'Build Total Daily Profit & Total Units Sold',
        targetRange: 'B22 & B26',
        formulaHint: 'B22: =SUM(G5:G19)   |   B26: =SUM(E5:E19)',
        instruction:
          'Scroll to the Summary KPI table. Click B22 and type =SUM(G5:G19) for Total Daily Profit (KES). Then click B26 and type =SUM(E5:E19) for Total Units Sold.',
      },
      {
        step: 4,
        tab: 'ShopTracker',
        title: 'Calculate Beverage & Pantry Category Subtotals',
        targetRange: 'B23 & B24',
        formulaHint: 'B23: =SUMIF(B5:B19,"Beverage",G5:G19)   |   B24: =SUMIF(B5:B19,"Pantry",G5:G19)',
        instruction:
          'Click B23 and enter =SUMIF(B5:B19,"Beverage",G5:G19). Next, click B24 and enter =SUMIF(B5:B19,"Pantry",G5:G19) to total Pantry profits.',
      },
      {
        step: 5,
        tab: 'ShopTracker',
        title: 'Count Items Needing Restock',
        targetRange: 'B25',
        formulaHint: 'B25: =COUNTIF(H5:H19,"RESTOCK")',
        instruction:
          'Click B25 and type =COUNTIF(H5:H19,"RESTOCK") to count how many products fell below 15 units in stock.',
      },
      {
        step: 6,
        tab: 'ShopTracker',
        title: 'Polish: Add Column Chart & Update Checklist',
        targetRange: 'Chart + Plan & Checklist',
        formulaHint: 'WPS Tip: Select A5:A19, hold Ctrl, select G5:G19 (skip Row 4 headers!) → Insert Column Chart',
        instruction:
          'Insert a Clustered Column Chart of Item Name vs. Daily Profit (in WPS Spreadsheets, skip Row 4 headers when Ctrl-selecting non-adjacent columns). Mark steps "Yes" on Plan & Checklist, press Ctrl+S, and upload.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Task Rules & Pre-Loaded Nairobi Shop Inputs (15 Items)',
      headers: ['Rule / Parameter', 'Location / Value', 'Notes'],
      rows: [
        ['Pre-Loaded Products', 'ShopTracker!A5:F19', '15 Nairobi retail items across 5 categories (KES)'],
        ['Worked Example Row', 'ShopTracker!G5:H5', 'Pre-filled live formulas for Afia Mango Juice 500ml'],
        ['Restock Alert Threshold', 'Stock Left < 15', 'Returns "RESTOCK" if Stock Left < 15, else "OK"'],
        ['Beverage Items Count', `${rows.filter((r) => r.category === 'Beverage').length} items`, 'Rows 5–9 in Category column B'],
        ['Pantry Items Count', `${rows.filter((r) => r.category === 'Pantry').length} items`, 'Rows 15–18 in Category column B'],
      ],
    },
    quickCheck: [
      { label: 'Total Daily Profit (KES)', sheet: 'ShopTracker', cell: 'B22', formatted: formatQuickValue(totalProfit) },
      { label: 'Beverage Category Profit (KES)', sheet: 'ShopTracker', cell: 'B23', formatted: formatQuickValue(beverageProfit) },
      { label: 'Pantry Category Profit (KES)', sheet: 'ShopTracker', cell: 'B24', formatted: formatQuickValue(pantryProfit) },
      { label: 'Items Needing Restock', sheet: 'ShopTracker', cell: 'B25', formatted: formatQuickValue(restockCount) },
      { label: 'Total Units Sold', sheet: 'ShopTracker', cell: 'B26', formatted: formatQuickValue(totalUnitsSold) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'nairobi-mini-shop',
    tier: 'Beginner',
    title: `Nairobi Mini-Shop Daily Profit & Restock #${batchTag}`,
    description:
      '15 pre-loaded Nairobi retail items (KES). Fill Daily Profit and Restock Alerts down to Row 19, compute 5 KPI totals using SUM, SUMIF, and COUNTIF, and polish with a Column Chart.',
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
// 2. INTERMEDIATE: Nairobi Delivery Riders Log (15 Trips, KES)
// Layout: Row 1 Title, Row 2 Subtitle, Row 4 Headers, Row 5 Example, Rows 6..19 Blank
// Summary KPIs: Row 21 Header, Rows 22..27 KPIs in Col B
// ---------------------------------------------------------------------------
function generateNairobiDeliveryRidersTask() {
  const riders = ['Kamau M.', 'Wanjiku N.', 'Otieno O.', 'Achieng P.', 'Mutua K.'];
  const zones = ['Westlands', 'Kilimani', 'CBD', 'Karen'];
  const highValueThreshold = 850;

  const rows = Array.from({ length: 15 }, (_, idx) => {
    const rider = riders[idx % riders.length];
    const zone = zones[idx % zones.length];
    const distanceKm = idx % 2 === 0 ? randInt(11, 22) : randInt(4, 10);
    const baseFee = randInt(15, 25) * 10; // 150 - 250 KES
    const ratePerKm = randInt(45, 65); // 45 - 65 KES/km
    const revenue = baseFee + distanceKm * ratePerKm;
    const flag = revenue >= highValueThreshold ? 'HIGH VALUE' : 'STANDARD';
    return {
      tripId: `TRP-${101 + idx}`,
      rider,
      zone,
      distanceKm,
      baseFee,
      ratePerKm,
      revenue,
      flag,
    };
  });

  const totalRevenue = rows.reduce((s, r) => s + r.revenue, 0);
  const avgRevenue = roundTo(totalRevenue / rows.length, 4);
  const maxRevenue = Math.max(...rows.map((r) => r.revenue));
  const highValueCount = rows.filter((r) => r.flag === 'HIGH VALUE').length;
  const westlandsRev = rows.filter((r) => r.zone === 'Westlands').reduce((s, r) => s + r.revenue, 0);
  const kilimaniRev = rows.filter((r) => r.zone === 'Kilimani').reduce((s, r) => s + r.revenue, 0);

  const expectedCells = [];
  for (let i = 1; i < rows.length; i++) {
    const r = i + 5;
    expectedCells.push(
      {
        sheet: 'RiderLog',
        cell: `G${r}`,
        label: `${rows[i].tripId} Trip Revenue (KES)`,
        expected: rows[i].revenue,
        type: 'number',
        tolerance: 0.01,
        exampleFormula: `=E${r}+D${r}*F${r}`,
      },
      {
        sheet: 'RiderLog',
        cell: `H${r}`,
        label: `${rows[i].tripId} Performance Flag`,
        expected: rows[i].flag,
        type: 'string',
        requiredFn: 'IF',
        exampleFormula: `=IF(G${r}>=${highValueThreshold},"HIGH VALUE","STANDARD")`,
      }
    );
  }

  expectedCells.push(
    { sheet: 'RiderLog', cell: 'B22', label: 'Total Fleet Revenue (KES)', expected: totalRevenue, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(G5:G19)' },
    { sheet: 'RiderLog', cell: 'B23', label: 'Average Trip Revenue (KES)', expected: avgRevenue, type: 'number', tolerance: 0.05, requiredFn: 'AVERAGE', exampleFormula: '=AVERAGE(G5:G19)' },
    { sheet: 'RiderLog', cell: 'B24', label: 'Highest Single Trip (KES)', expected: maxRevenue, type: 'number', tolerance: 0.01, requiredFn: 'MAX', exampleFormula: '=MAX(G5:G19)' },
    { sheet: 'RiderLog', cell: 'B25', label: 'High Value Trips Count', expected: highValueCount, type: 'number', tolerance: 0.01, requiredFn: 'COUNTIF', exampleFormula: '=COUNTIF(H5:H19,"HIGH VALUE")' },
    { sheet: 'RiderLog', cell: 'B26', label: 'Westlands Zone Revenue (KES)', expected: westlandsRev, type: 'number', tolerance: 0.01, requiredFn: 'SUMIF', exampleFormula: '=SUMIF(C5:C19,"Westlands",G5:G19)' },
    { sheet: 'RiderLog', cell: 'B27', label: 'Kilimani Zone Revenue (KES)', expected: kilimaniRev, type: 'number', tolerance: 0.01, requiredFn: 'SUMIF', exampleFormula: '=SUMIF(C5:C19,"Kilimani",G5:G19)' }
  );

  const guide = {
    overview:
      'Calculate trip revenue and performance flags for 15 pre-loaded Nairobi delivery trips (KES), build 6 fleet & zone KPIs using SUM, AVERAGE, MAX, COUNTIF, and SUMIF, and apply Conditional Formatting.',
    tabs: [
      { name: 'RiderLog', purpose: '15 pre-loaded Nairobi delivery trips (A5:H19) + Fleet & Zone KPIs (A21:B27)' },
      { name: 'Plan & Checklist', purpose: 'Interactive 6-step checklist with Yes/No dropdowns and live progress %' },
    ],
    steps: [
      {
        step: 1,
        tab: 'RiderLog',
        title: 'Inspect Worked Example Row 5',
        targetRange: 'G5 & H5',
        formulaHint: 'G5: =E5+D5*F5   |   H5: =IF(G5>=850,"HIGH VALUE","STANDARD")',
        instruction:
          'Open RiderLog. Click G5 to verify Trip Revenue = Base Fee + (Distance × Rate/Km). Click H5 to see how trips ≥ 850 KES are flagged "HIGH VALUE".',
      },
      {
        step: 2,
        tab: 'RiderLog',
        title: 'Copy Trip Revenue & Performance Flag to Row 19',
        targetRange: 'G6:H19',
        formulaHint: 'Select G5:H5 → drag down to Row 19 (or select G5:H19 and press Ctrl+D)',
        instruction:
          'Select G5:H5 and fill down through Row 19 so all 15 delivery trips calculate live revenue and status flags.',
      },
      {
        step: 3,
        tab: 'RiderLog',
        title: 'Compute Fleet Total, Average & Max Trip',
        targetRange: 'B22:B24',
        formulaHint: 'B22: =SUM(G5:G19)  |  B23: =AVERAGE(G5:G19)  |  B24: =MAX(G5:G19)',
        instruction:
          'In the KPI block below the table, click B22 for Total Fleet Revenue, B23 for Average Trip Revenue, and B24 for Highest Single Trip.',
      },
      {
        step: 4,
        tab: 'RiderLog',
        title: 'Count High Value Trips with COUNTIF',
        targetRange: 'B25',
        formulaHint: 'B25: =COUNTIF(H5:H19,"HIGH VALUE")',
        instruction:
          'Click B25 and type =COUNTIF(H5:H19,"HIGH VALUE") to count all trips that met or exceeded 850 KES.',
      },
      {
        step: 5,
        tab: 'RiderLog',
        title: 'Summarize Westlands & Kilimani Revenue with SUMIF',
        targetRange: 'B26 & B27',
        formulaHint: 'B26: =SUMIF(C5:C19,"Westlands",G5:G19)  |  B27: =SUMIF(C5:C19,"Kilimani",G5:G19)',
        instruction:
          'Click B26 to sum Westlands zone revenue and B27 to sum Kilimani zone revenue using SUMIF against Zone column C5:C19.',
      },
      {
        step: 6,
        tab: 'RiderLog',
        title: 'Polish: Conditional Formatting & Save',
        targetRange: 'H5:H19 + Plan & Checklist',
        formulaHint: 'Home → Conditional Formatting → Highlight Cells Rules → Equal To "HIGH VALUE" (Green Fill)',
        instruction:
          'Select H5:H19 and apply a Green Fill conditional formatting rule when cell text equals "HIGH VALUE". Update Plan & Checklist, press Ctrl+S, and upload.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Task Rules & Pre-Loaded Nairobi Delivery Inputs (15 Trips)',
      headers: ['Rule / Parameter', 'Location / Value', 'Notes'],
      rows: [
        ['Pre-Loaded Delivery Trips', 'RiderLog!A5:F19', '15 trips across Westlands, Kilimani, CBD, and Karen'],
        ['Worked Example Row', 'RiderLog!G5:H5', 'Pre-filled live formulas for TRP-101'],
        ['High Value Threshold', 'Trip Revenue >= 850 KES', 'Returns "HIGH VALUE" if >= 850, else "STANDARD"'],
        ['Westlands Trips', `${rows.filter((r) => r.zone === 'Westlands').length} trips`, 'Filtered by Zone column C5:C19'],
        ['Kilimani Trips', `${rows.filter((r) => r.zone === 'Kilimani').length} trips`, 'Filtered by Zone column C5:C19'],
      ],
    },
    quickCheck: [
      { label: 'Total Fleet Revenue (KES)', sheet: 'RiderLog', cell: 'B22', formatted: formatQuickValue(totalRevenue) },
      { label: 'Average Trip Revenue (KES)', sheet: 'RiderLog', cell: 'B23', formatted: formatQuickValue(avgRevenue) },
      { label: 'Highest Single Trip (KES)', sheet: 'RiderLog', cell: 'B24', formatted: formatQuickValue(maxRevenue) },
      { label: 'High Value Trips Count', sheet: 'RiderLog', cell: 'B25', formatted: formatQuickValue(highValueCount) },
      { label: 'Westlands Zone Revenue (KES)', sheet: 'RiderLog', cell: 'B26', formatted: formatQuickValue(westlandsRev) },
      { label: 'Kilimani Zone Revenue (KES)', sheet: 'RiderLog', cell: 'B27', formatted: formatQuickValue(kilimaniRev) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'nairobi-delivery-riders',
    tier: 'Intermediate',
    title: `Nairobi Delivery Riders Log #${batchTag}`,
    description:
      '15 pre-loaded Nairobi delivery trips (KES). Compute trip revenue, HIGH VALUE flags, fleet SUM/AVERAGE/MAX, COUNTIF, and Zone SUMIF totals with Conditional Formatting.',
    required_functions: ['SUM', 'AVERAGE', 'MAX', 'COUNTIF', 'SUMIF', 'IF'],
    seed_data: { sheetName: 'RiderLog', highValueThreshold, rows, guide },
    grading_spec: {
      sheetName: 'RiderLog',
      sheetNames: ['RiderLog'],
      requiredFunctions: ['SUM', 'AVERAGE', 'MAX', 'COUNTIF', 'SUMIF', 'IF'],
      expectedCells,
    },
  };
}

// ---------------------------------------------------------------------------
// 3. PRO 1: Wholesale Commission & 3-Month Cash Flow (18 Orders, KES, Multi-Tab)
// Commission Tab: Row 4 Headers, Row 5 Example, Rows 6..22 Orders (18 rows)
//   Lookup Table: J4:K7 (Row 4 Header, Rows 5..7 Products)
//   Region x Month Matrix: A24:E28 (Row 24 Headers, Rows 25..27 Regions, Row 28 Month Totals)
// CashFlow Tab: Assumptions A4:B7 (B5 Opening, B6 OpEx, B7 Inv%); Table A9:E15
// ---------------------------------------------------------------------------
function generateWholesaleCommissionCashFlowTask() {
  const regions = ['Nairobi', 'Mombasa', 'Kisumu'];
  const months = ['Jan', 'Feb', 'Mar'];
  const products = [
    { name: 'Solar Panel 450W', price: randInt(16, 22) * 1000 },
    { name: 'Hybrid Inverter 5kW', price: randInt(58, 72) * 1000 },
    { name: 'Lithium Battery 5kWh', price: randInt(95, 118) * 1000 },
  ];

  // 18 orders: 2 orders per Region × Month combination so matrix is rich & complete
  const orders = [];
  let seq = 101;
  for (const month of months) {
    for (const region of regions) {
      for (let k = 0; k < 2; k++) {
        const prod = products[(seq + k) % products.length];
        const units = prod.price >= 90000 ? randInt(1, 3) : prod.price >= 50000 ? randInt(1, 4) : randInt(3, 10);
        const revenue = units * prod.price;
        const commRate = revenue >= 150000 ? 0.12 : revenue >= 80000 ? 0.08 : 0.05;
        const commEarned = roundTo(revenue * commRate, 4);
        orders.push({
          orderId: `WHS-${seq}`,
          region,
          month,
          product: prod.name,
          units,
          revenue,
          commRate,
          commEarned,
        });
        seq += 1;
      }
    }
  }

  const openingCash = randInt(45, 70) * 10000; // 450,000 - 700,000 KES
  const fixedOpEx = randInt(18, 28) * 10000; // 180,000 - 280,000 KES
  const inventoryPct = 0.55;

  const cfMonths = [];
  let runningOpen = openingCash;
  for (const m of months) {
    const cashIn = orders.filter((o) => o.month === m).reduce((s, o) => s + o.revenue, 0);
    const commOut = roundTo(orders.filter((o) => o.month === m).reduce((s, o) => s + o.commEarned, 0), 4);
    const invOut = roundTo(cashIn * inventoryPct, 4);
    const commAndFixed = roundTo(commOut + fixedOpEx, 4);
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

  // Commission orders: Row 5 worked example; Rows 6..22 graded
  for (let i = 1; i < orders.length; i++) {
    const r = i + 5;
    expectedCells.push(
      {
        sheet: 'Commission',
        cell: `F${r}`,
        label: `${orders[i].orderId} Order Revenue (KES)`,
        expected: orders[i].revenue,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'VLOOKUP',
        exampleFormula: `=E${r}*VLOOKUP(D${r},$J$5:$K$7,2,FALSE)`,
      },
      {
        sheet: 'Commission',
        cell: `G${r}`,
        label: `${orders[i].orderId} Commission Rate (Nested IF)`,
        expected: orders[i].commRate,
        type: 'number',
        tolerance: 0.001,
        requiredFn: 'IF',
        requireNestedIf: true,
        exampleFormula: `=IF(F${r}>=150000,0.12,IF(F${r}>=80000,0.08,0.05))`,
      },
      {
        sheet: 'Commission',
        cell: `H${r}`,
        label: `${orders[i].orderId} Commission (KES)`,
        expected: orders[i].commEarned,
        type: 'number',
        tolerance: 0.5,
        exampleFormula: `=F${r}*G${r}`,
      }
    );
  }

  // Region x Month Matrix (A24:E28): B25 and E25 are worked examples
  const mCols = ['B', 'C', 'D'];
  const regionTotals = {};
  const monthTotals = { Jan: 0, Feb: 0, Mar: 0 };

  regions.forEach((reg, rIdx) => {
    const rowNum = 25 + rIdx;
    let regSum = 0;
    months.forEach((m, mIdx) => {
      const col = mCols[mIdx];
      const val = orders.filter((o) => o.region === reg && o.month === m).reduce((s, o) => s + o.revenue, 0);
      regSum += val;
      monthTotals[m] += val;
      if (!(rIdx === 0 && mIdx === 0)) {
        expectedCells.push({
          sheet: 'Commission',
          cell: `${col}${rowNum}`,
          label: `${reg} × ${m} Revenue`,
          expected: val,
          type: 'number',
          tolerance: 0.01,
          requiredFn: 'SUMIFS',
          requireMixedLocks: true,
          exampleFormula: `=SUMIFS($F$5:$F$22,$B$5:$B$22,$A${rowNum},$C$5:$C$22,${col}$24)`,
        });
      }
    });
    regionTotals[reg] = regSum;
    if (rIdx > 0) {
      expectedCells.push({
        sheet: 'Commission',
        cell: `E${rowNum}`,
        label: `${reg} Region Total`,
        expected: regSum,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'SUM',
        exampleFormula: `=SUM(B${rowNum}:D${rowNum})`,
      });
    }
  });

  // Row 28: Month Totals B28:D28 + Grand Total E28
  months.forEach((m, mIdx) => {
    const col = mCols[mIdx];
    expectedCells.push({
      sheet: 'Commission',
      cell: `${col}28`,
      label: `${m} Total Revenue`,
      expected: monthTotals[m],
      type: 'number',
      tolerance: 0.01,
      requiredFn: 'SUM',
      exampleFormula: `=SUM(${col}25:${col}27)`,
    });
  });
  expectedCells.push({
    sheet: 'Commission',
    cell: 'E28',
    label: 'Q1 Grand Total Revenue',
    expected: q1CashIn,
    type: 'number',
    tolerance: 0.01,
    requiredFn: 'SUM',
    exampleFormula: '=SUM(E25:E27)',
  });

  // CashFlow Tab: Col B (Jan) is worked example; Cols C (Feb), D (Mar), E (Q1 Total) graded
  expectedCells.push(
    { sheet: 'CashFlow', cell: 'C10', label: 'Feb Opening Balance (Roll-Forward)', expected: cfMonths[1].opening, type: 'number', tolerance: 1, exampleFormula: '=B15' },
    { sheet: 'CashFlow', cell: 'D10', label: 'Mar Opening Balance (Roll-Forward)', expected: cfMonths[2].opening, type: 'number', tolerance: 1, exampleFormula: '=C15' },

    { sheet: 'CashFlow', cell: 'C11', label: 'Feb Cash In', expected: cfMonths[1].cashIn, type: 'number', tolerance: 1, requiredFn: 'SUMIFS', exampleFormula: '=SUMIFS(Commission!$F$5:$F$22,Commission!$C$5:$C$22,C$9)' },
    { sheet: 'CashFlow', cell: 'D11', label: 'Mar Cash In', expected: cfMonths[2].cashIn, type: 'number', tolerance: 1, requiredFn: 'SUMIFS', exampleFormula: '=SUMIFS(Commission!$F$5:$F$22,Commission!$C$5:$C$22,D$9)' },
    { sheet: 'CashFlow', cell: 'E11', label: 'Q1 Total Cash In', expected: q1CashIn, type: 'number', tolerance: 1, requiredFn: 'SUM', exampleFormula: '=SUM(B11:D11)' },

    { sheet: 'CashFlow', cell: 'C12', label: 'Feb Inventory Outflow', expected: cfMonths[1].invOut, type: 'number', tolerance: 1, exampleFormula: '=C11*$B$7' },
    { sheet: 'CashFlow', cell: 'D12', label: 'Mar Inventory Outflow', expected: cfMonths[2].invOut, type: 'number', tolerance: 1, exampleFormula: '=D11*$B$7' },
    { sheet: 'CashFlow', cell: 'E12', label: 'Q1 Inventory Outflow', expected: q1InvOut, type: 'number', tolerance: 1, requiredFn: 'SUM', exampleFormula: '=SUM(B12:D12)' },

    { sheet: 'CashFlow', cell: 'C13', label: 'Feb Commissions & Fixed OpEx', expected: cfMonths[1].commAndFixed, type: 'number', tolerance: 1, requiredFn: 'SUMIFS', exampleFormula: '=SUMIFS(Commission!$H$5:$H$22,Commission!$C$5:$C$22,C$9)+$B$6' },
    { sheet: 'CashFlow', cell: 'D13', label: 'Mar Commissions & Fixed OpEx', expected: cfMonths[2].commAndFixed, type: 'number', tolerance: 1, requiredFn: 'SUMIFS', exampleFormula: '=SUMIFS(Commission!$H$5:$H$22,Commission!$C$5:$C$22,D$9)+$B$6' },
    { sheet: 'CashFlow', cell: 'E13', label: 'Q1 Commissions & Fixed OpEx', expected: q1CommFixed, type: 'number', tolerance: 1, requiredFn: 'SUM', exampleFormula: '=SUM(B13:D13)' },

    { sheet: 'CashFlow', cell: 'C14', label: 'Feb Net Cash Flow', expected: cfMonths[1].netCf, type: 'number', tolerance: 1, exampleFormula: '=C11-C12-C13' },
    { sheet: 'CashFlow', cell: 'D14', label: 'Mar Net Cash Flow', expected: cfMonths[2].netCf, type: 'number', tolerance: 1, exampleFormula: '=D11-D12-D13' },
    { sheet: 'CashFlow', cell: 'E14', label: 'Q1 Net Cash Flow', expected: q1NetCf, type: 'number', tolerance: 1, requiredFn: 'SUM', exampleFormula: '=SUM(B14:D14)' },

    { sheet: 'CashFlow', cell: 'C15', label: 'Feb Closing Balance', expected: cfMonths[1].closing, type: 'number', tolerance: 1, exampleFormula: '=C10+C14' },
    { sheet: 'CashFlow', cell: 'D15', label: 'Mar Closing Balance', expected: cfMonths[2].closing, type: 'number', tolerance: 1, exampleFormula: '=D10+D14' },
    { sheet: 'CashFlow', cell: 'E15', label: 'Q1 Ending Cash Balance', expected: q1Closing, type: 'number', tolerance: 1, exampleFormula: '=D15' }
  );

  const totalCommission = roundTo(orders.reduce((s, o) => s + o.commEarned, 0), 4);

  const guide = {
    overview:
      'Price 18 pre-loaded Kenyan wholesale orders (KES) with VLOOKUP, assign 12%/8%/5% commission tiers via Nested IF, summarize a Region × Month SUMIFS matrix, and link a 3-Month Cash Flow roll-forward.',
    tabs: [
      { name: 'Commission', purpose: '18 wholesale orders (A5:H22), Product Price table (J4:K7), and Region × Month matrix (A24:E28)' },
      { name: 'CashFlow', purpose: 'Cash assumptions (A4:B7) + Linked Jan–Mar Cash Roll-Forward (A9:E15)' },
      { name: 'Plan & Checklist', purpose: 'Interactive 6-step checklist with Yes/No dropdowns and live progress %' },
    ],
    steps: [
      {
        step: 1,
        tab: 'Commission',
        title: 'Fill Order Revenue with VLOOKUP',
        targetRange: 'F6:F22',
        formulaHint: 'F5 (example): =E5*VLOOKUP(D5,$J$5:$K$7,2,FALSE) → drag down to F22',
        instruction:
          'Click F5 to inspect how VLOOKUP pulls each product’s KES Unit Price from $J$5:$K$7 (locked with F4). Drag F5 down to F22 to price all 18 orders.',
      },
      {
        step: 2,
        tab: 'Commission',
        title: 'Apply Tiered Commission Rates (Nested IF) & Commission Amount',
        targetRange: 'G6:H22',
        formulaHint: 'G5: =IF(F5>=150000,0.12,IF(F5>=80000,0.08,0.05))   |   H5: =F5*G5',
        instruction:
          'Inspect G5 (12% for >=150,000 KES; 8% for >=80,000 KES; else 5%) and H5 (=F5*G5). Select G5:H5 together and fill down through Row 22 (Ctrl+D).',
      },
      {
        step: 3,
        tab: 'Commission',
        title: 'Build Region × Month Matrix with Mixed-$ SUMIFS',
        targetRange: 'B25:E28',
        formulaHint: 'B25: =SUMIFS($F$5:$F$22,$B$5:$B$22,$A25,$C$5:$C$22,B$24)   |   E25: =SUM(B25:D25)',
        instruction:
          'Click B25 to confirm the mixed $ locks ($A25 locks Region col; B$24 locks Month row). Drag B25 across to D25 and down to Row 27. Fill Region totals in E26:E27 and Month totals in B28:E28 using SUM.',
      },
      {
        step: 4,
        tab: 'CashFlow',
        title: 'Link Monthly Opening Balances (Roll-Forward)',
        targetRange: 'C10 & D10',
        formulaHint: 'C10: =B15   |   D10: =C15',
        instruction:
          'Switch to CashFlow. Click C10 (Feb Opening) and type =B15 (Jan Closing). Click D10 (Mar Opening) and type =C15 (Feb Closing) so cash rolls forward dynamically.',
      },
      {
        step: 5,
        tab: 'CashFlow',
        title: 'Drag Cross-Tab Cash In, Outflows & Q1 Totals',
        targetRange: 'C11:E15',
        formulaHint: 'Drag B11:B15 across C11:D15  |  E11:E14 =SUM(B11:D11)  |  E15 =D15',
        instruction:
          'Select Jan’s worked formulas in B11:B15 and drag right across Feb (Col C) and Mar (Col D). In Col E, sum B11:D11 down to E14, and set Q1 Ending Cash E15 = D15.',
      },
      {
        step: 6,
        tab: 'CashFlow',
        title: 'Polish: Closing Cash Trend Chart & Checklist',
        targetRange: 'Chart + Plan & Checklist',
        formulaHint: 'WPS Tip: Select B9:D9, hold Ctrl, select B15:D15 (skip Col A label!) → Insert Line/Column Chart',
        instruction:
          'Create a Jan–Mar Closing Balance chart on CashFlow, mark completed steps "Yes" on Plan & Checklist, press Ctrl+S, and upload to Auto-Grader.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Product Prices, Commission Tiers & Cash Assumptions (KES)',
      headers: ['Parameter / Product', 'Sheet & Cell', 'Value / Rule'],
      rows: [
        ...products.map((p, idx) => [`${p.name} Unit Price`, `Commission!K${idx + 5}`, `${formatQuickValue(p.price)} KES`]),
        ['Commission Tiers (Nested IF)', 'Commission!G5:G22', '>=150k: 12% | >=80k: 8% | <80k: 5%'],
        ['Jan Opening Cash', 'CashFlow!B5', `${formatQuickValue(openingCash)} KES`],
        ['Fixed Monthly OpEx', 'CashFlow!B6', `${formatQuickValue(fixedOpEx)} KES`],
        ['Inventory Purchase %', 'CashFlow!B7', formatQuickValue(inventoryPct, 'number', true)],
      ],
    },
    quickCheck: [
      { label: 'Nairobi Region Total (KES)', sheet: 'Commission', cell: 'E25', formatted: formatQuickValue(regionTotals.Nairobi) },
      { label: 'Mombasa Region Total (KES)', sheet: 'Commission', cell: 'E26', formatted: formatQuickValue(regionTotals.Mombasa) },
      { label: 'Kisumu Region Total (KES)', sheet: 'Commission', cell: 'E27', formatted: formatQuickValue(regionTotals.Kisumu) },
      { label: 'Q1 Grand Total Revenue (KES)', sheet: 'Commission', cell: 'E28', formatted: formatQuickValue(q1CashIn) },
      { label: 'Total Q1 Commissions Earned (KES)', sheet: 'Commission', cell: 'SUM(H5:H22)', formatted: formatQuickValue(totalCommission) },
      { label: 'Q1 Net Cash Flow (KES)', sheet: 'CashFlow', cell: 'E14', formatted: formatQuickValue(q1NetCf) },
      { label: 'Q1 Ending Cash Balance (KES)', sheet: 'CashFlow', cell: 'E15', formatted: formatQuickValue(q1Closing) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'wholesale-commission-cashflow',
    tier: 'Pro',
    title: `Wholesale Commission & 3-Month Cash Flow #${batchTag}`,
    description:
      '18 Kenyan wholesale orders (KES). Use VLOOKUP, Nested IF tiers, a mixed-$ SUMIFS Region × Month matrix, and a linked 3-Month Cash Flow roll-forward.',
    required_functions: ['VLOOKUP', 'IF', 'SUMIFS', 'SUM'],
    seed_data: {
      sheetName: 'Commission',
      sheetNames: ['Commission', 'CashFlow'],
      regions,
      months,
      products,
      orders,
      assumptions: { openingCash, fixedOpEx, inventoryPct },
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
// 4. PRO 2: Solar Inventory & Budget vs. Actual Variance (18 Sales, KES, Multi-Tab)
// Inventory Tab: Row 4 Headers, Row 5 Example, Rows 6..22 Sales (18 rows)
//   SKU Catalog: I4:J8 (Row 4 Header, Rows 5..8 SKUs)
// BudgetVariance Tab: Row 4 Headers, Row 5 Example, Rows 6..8 Categories, Row 9 Total
// ---------------------------------------------------------------------------
function generateSolarInventoryVarianceTask() {
  const catalog = [
    { sku: 'SOL-101', category: 'Panels', unitCost: randInt(15, 22) * 1000 },
    { sku: 'SOL-102', category: 'Inverters', unitCost: randInt(48, 68) * 1000 },
    { sku: 'SOL-103', category: 'Batteries', unitCost: randInt(80, 108) * 1000 },
    { sku: 'SOL-104', category: 'Mounts', unitCost: randInt(5, 11) * 1000 },
  ];
  const branches = ['Nairobi', 'Mombasa', 'Nakuru'];
  const highUsageThreshold = 20;

  // 18 pre-loaded solar sales / stock dispatches
  const movements = Array.from({ length: 18 }, (_, idx) => {
    const item = catalog[idx % catalog.length];
    const branch = branches[idx % branches.length];
    const qty = idx % 3 === 0 ? randInt(20, 34) : randInt(6, 19);
    const actualCost = qty * item.unitCost;
    const stockFlag = qty >= highUsageThreshold ? 'HIGH USAGE' : 'NORMAL';
    return {
      sku: item.sku,
      branch,
      category: item.category,
      qty,
      unitCost: item.unitCost,
      actualCost,
      stockFlag,
    };
  });

  const categories = catalog.map((c, idx) => {
    const actualSpend = movements.filter((m) => m.category === c.category).reduce((s, m) => s + m.actualCost, 0);
    const budget =
      idx % 2 === 0
        ? Math.round((actualSpend * 1.12) / 10000) * 10000
        : Math.round((actualSpend * 0.88) / 10000) * 10000;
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
  const highUsageCount = movements.filter((m) => m.stockFlag === 'HIGH USAGE').length;

  const expectedCells = [];

  // Inventory tab: Row 5 worked example; Rows 6..22 graded
  for (let i = 1; i < movements.length; i++) {
    const r = i + 5;
    expectedCells.push(
      {
        sheet: 'Inventory',
        cell: `E${r}`,
        label: `Row ${r} Unit Cost (INDEX/MATCH)`,
        expected: movements[i].unitCost,
        type: 'number',
        tolerance: 0.01,
        requiredFns: ['INDEX', 'MATCH'],
        exampleFormula: `=INDEX($J$5:$J$8,MATCH(A${r},$I$5:$I$8,0))`,
      },
      {
        sheet: 'Inventory',
        cell: `F${r}`,
        label: `Row ${r} Actual Cost (KES)`,
        expected: movements[i].actualCost,
        type: 'number',
        tolerance: 0.01,
        exampleFormula: `=D${r}*E${r}`,
      },
      {
        sheet: 'Inventory',
        cell: `G${r}`,
        label: `Row ${r} Usage Alert`,
        expected: movements[i].stockFlag,
        type: 'string',
        requiredFn: 'IF',
        exampleFormula: `=IF(D${r}>=${highUsageThreshold},"HIGH USAGE","NORMAL")`,
      }
    );
  }

  // BudgetVariance tab: Row 5 worked example; Rows 6..8 + Total Row 9 graded
  for (let i = 1; i < categories.length; i++) {
    const r = i + 5;
    expectedCells.push(
      {
        sheet: 'BudgetVariance',
        cell: `C${r}`,
        label: `${categories[i].category} Actual Spend (KES)`,
        expected: categories[i].actualSpend,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'SUMIFS',
        exampleFormula: `=SUMIFS(Inventory!$F$5:$F$22,Inventory!$C$5:$C$22,A${r})`,
      },
      {
        sheet: 'BudgetVariance',
        cell: `D${r}`,
        label: `${categories[i].category} Variance (KES)`,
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
        label: `${categories[i].category} Budget Status`,
        expected: categories[i].status,
        type: 'string',
        requiredFn: 'IF',
        exampleFormula: `=IF(D${r}>=0,"FAVORABLE","OVER BUDGET")`,
      }
    );
  }

  expectedCells.push(
    { sheet: 'BudgetVariance', cell: 'C9', label: 'Total Actual Spend (KES)', expected: totalActual, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(C5:C8)' },
    { sheet: 'BudgetVariance', cell: 'D9', label: 'Total Variance (KES)', expected: totalVar, type: 'number', tolerance: 0.01, exampleFormula: '=B9-C9' },
    { sheet: 'BudgetVariance', cell: 'E9', label: 'Total Variance %', expected: totalVarPct, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(D9/B9,0)' },
    { sheet: 'BudgetVariance', cell: 'F9', label: 'Overall Budget Status', expected: totalStatus, type: 'string', requiredFn: 'IF', exampleFormula: '=IF(D9>=0,"FAVORABLE","OVER BUDGET")' }
  );

  const guide = {
    overview:
      'Price 18 solar stock dispatches across Nairobi, Mombasa, and Nakuru using INDEX/MATCH, aggregate category actuals onto BudgetVariance with SUMIFS, and compute IFERROR Variance % and FAVORABLE/OVER BUDGET status flags.',
    tabs: [
      { name: 'Inventory', purpose: '18 solar stock dispatches (A5:G22) + SKU Unit Cost table (I4:J8)' },
      { name: 'BudgetVariance', purpose: 'Category Budget vs. Actual Spend & Variance % report (A4:F9)' },
      { name: 'Plan & Checklist', purpose: 'Interactive 6-step checklist with Yes/No dropdowns and live progress %' },
    ],
    steps: [
      {
        step: 1,
        tab: 'Inventory',
        title: 'Look Up SKU Unit Cost with INDEX/MATCH',
        targetRange: 'E6:E22',
        formulaHint: 'E5 (example): =INDEX($J$5:$J$8,MATCH(A5,$I$5:$I$8,0)) → drag down to E22',
        instruction:
          'Open Inventory and inspect E5. Notice both $J$5:$J$8 and $I$5:$I$8 are locked with F4. Drag E5 down to E22 to pull exact KES unit costs for all 18 rows.',
      },
      {
        step: 2,
        tab: 'Inventory',
        title: 'Fill Actual Cost & High Usage Alerts',
        targetRange: 'F6:G22',
        formulaHint: 'F5: =D5*E5   |   G5: =IF(D5>=20,"HIGH USAGE","NORMAL")',
        instruction:
          'Select F5:G5 together and drag down to Row 22 (Ctrl+D). Column G uses General format so WPS Spreadsheets evaluates the IF status immediately.',
      },
      {
        step: 3,
        tab: 'BudgetVariance',
        title: 'Pull Actual Spend Across Tabs with SUMIFS',
        targetRange: 'C6:C8',
        formulaHint: 'C5 (example): =SUMIFS(Inventory!$F$5:$F$22,Inventory!$C$5:$C$22,A5) → drag to C8',
        instruction:
          'Switch to BudgetVariance. Click C5 to verify the cross-sheet SUMIFS, then drag C5 down through C8 (Inverters, Batteries, Mounts).',
      },
      {
        step: 4,
        tab: 'BudgetVariance',
        title: 'Compute Variance, IFERROR % & Budget Status',
        targetRange: 'D6:F8',
        formulaHint: 'D5: =B5-C5  |  E5: =IFERROR(D5/B5,0)  |  F5: =IF(D5>=0,"FAVORABLE","OVER BUDGET")',
        instruction:
          'Select D5:F5 together and drag down to Row 8. Positive variance (>= 0) flags "FAVORABLE"; negative flags "OVER BUDGET".',
      },
      {
        step: 5,
        tab: 'BudgetVariance',
        title: 'Complete the Total Row (Row 9)',
        targetRange: 'C9:F9',
        formulaHint: 'C9: =SUM(C5:C8)  |  D9: =B9-C9  |  E9: =IFERROR(D9/B9,0)  |  F9: =IF(D9>=0,"FAVORABLE","OVER BUDGET")',
        instruction:
          'Fill C9 with =SUM(C5:C8), D9 with =B9-C9, E9 with =IFERROR(D9/B9,0) (never sum percentages!), and F9 with the IF status formula.',
      },
      {
        step: 6,
        tab: 'BudgetVariance',
        title: 'Polish: Budget vs. Actual Bar Chart & Checklist',
        targetRange: 'Chart + Plan & Checklist',
        formulaHint: 'WPS Tip: Select A5:C8 (skip Row 4 headers!) → Insert Clustered Bar/Column Chart',
        instruction:
          'Add a Budget vs. Actual comparison chart, apply Red/Green conditional formatting to F5:F9, check off Plan & Checklist, press Ctrl+S, and upload.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded SKU Costs & Category Budgets (KES)',
      headers: ['SKU', 'Category', 'Unit Cost (KES)', 'Category Budget (KES)'],
      rows: catalog.map((c, idx) => [
        c.sku,
        c.category,
        formatQuickValue(c.unitCost),
        formatQuickValue(categories[idx].budget),
      ]),
    },
    quickCheck: [
      { label: 'Total Budget (KES)', sheet: 'BudgetVariance', cell: 'B9', formatted: formatQuickValue(totalBudget) },
      { label: 'Total Actual Spend (KES)', sheet: 'BudgetVariance', cell: 'C9', formatted: formatQuickValue(totalActual) },
      { label: 'Total Variance (KES)', sheet: 'BudgetVariance', cell: 'D9', formatted: formatQuickValue(totalVar) },
      { label: 'Total Variance %', sheet: 'BudgetVariance', cell: 'E9', formatted: formatQuickValue(totalVarPct, 'number', true) },
      { label: 'Overall Budget Status', sheet: 'BudgetVariance', cell: 'F9', formatted: totalStatus },
      { label: 'High Usage Alerts (Inventory)', sheet: 'Inventory', cell: 'COUNTIF(G5:G22)', formatted: formatQuickValue(highUsageCount) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'solar-inventory-variance',
    tier: 'Pro',
    title: `Solar Inventory & Budget vs. Actual Variance #${batchTag}`,
    description:
      '18 Kenyan solar dispatches (KES). Look up SKU costs via INDEX/MATCH, aggregate category spend across tabs with SUMIFS, and build an IFERROR % Budget Variance report.',
    required_functions: ['INDEX', 'MATCH', 'SUMIFS', 'IFERROR', 'IF', 'SUM'],
    seed_data: {
      sheetName: 'Inventory',
      sheetNames: ['Inventory', 'BudgetVariance'],
      catalog,
      movements,
      categories,
      highUsageThreshold,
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
// 5. PRO 3: 40-Trip Fleet Analytics & Bank Loan Model (40 Trips, KES, Multi-Tab)
// FleetTrips Tab: Row 4 Headers, Row 5 Example, Rows 6..44 Trips (40 rows!)
//   Corridor Rate Lookup: J4:K7 (Row 4 Header, Rows 5..7 Corridors)
//   KPI Summary Block: J9:K13 (Row 9 Header, Rows 10..13 KPIs)
// LoanAndPnL Tab:
//   Assumptions: A4:B8 (B5 Principal, B6 Annual Rate, B7 Term Months, B8 Monthly Growth)
//   4-Month Bank Loan Schedule: A10:F14 (Row 10 Headers, Row 11 M1 Example, Rows 12..14 M2..M4)
//   Linked 4-Month P&L: A16:F22 (Row 16 Headers, Col B M1 Example, Cols C..F M2..M4 & Total)
// ---------------------------------------------------------------------------
function generateFleetAnalyticsLoanTask() {
  const corridors = [
    { name: 'Nairobi-Mombasa', ratePerKm: randInt(95, 118), minKm: 460, maxKm: 510 },
    { name: 'Nairobi-Kisumu', ratePerKm: randInt(82, 104), minKm: 320, maxKm: 380 },
    { name: 'Nairobi-Eldoret', ratePerKm: randInt(78, 98), minKm: 270, maxKm: 335 },
  ];
  const seenRevs = new Set();

  const trips = Array.from({ length: 40 }, (_, idx) => {
    const corr = corridors[idx % corridors.length];
    let distanceKm = randInt(corr.minKm, corr.maxKm);
    while (seenRevs.has(distanceKm * corr.ratePerKm)) {
      distanceKm += 1;
    }
    const revenue = distanceKm * corr.ratePerKm;
    seenRevs.add(revenue);
    const onTimePct = idx % 3 === 0 ? roundTo(randInt(92, 99) / 100, 2) : roundTo(randInt(84, 96) / 100, 2);
    const bonusStatus = distanceKm >= 300 && onTimePct >= 0.92 ? 'BONUS' : 'STANDARD';
    return {
      tripId: `FLT-${String(idx + 1).padStart(3, '0')}`,
      corridor: corr.name,
      distanceKm,
      onTimePct,
      ratePerKm: corr.ratePerKm,
      revenue,
      bonusStatus,
    };
  });

  const sortedRevs = [...trips.map((t) => t.revenue)].sort((a, b) => b - a);
  trips.forEach((t) => {
    t.rank = sortedRevs.indexOf(t.revenue) + 1;
  });

  const mombasaBonusCount = trips.filter(
    (t) => t.corridor === 'Nairobi-Mombasa' && t.bonusStatus === 'BONUS'
  ).length;
  const mombasaTrips = trips.filter((t) => t.corridor === 'Nairobi-Mombasa');
  const mombasaAvgRev = roundTo(
    mombasaTrips.reduce((s, t) => s + t.revenue, 0) / mombasaTrips.length,
    4
  );
  const totalFleetRev = trips.reduce((s, t) => s + t.revenue, 0);
  const totalBonusCount = trips.filter((t) => t.bonusStatus === 'BONUS').length;

  // Bank Loan Model (4-month amortization preview on 24-month Kenyan commercial truck loan)
  const principal = randInt(20, 32) * 100000; // 2.0M - 3.2M KES
  const annualRate = pickRandom([0.12, 0.14, 0.15]);
  const termMonths = 24;
  const monthlyGrowth = 0.06;
  const monthlyRate = annualRate / 12;
  const pmt = (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -termMonths));

  const loanSchedule = [];
  let openBal = principal;
  for (let m = 1; m <= 4; m++) {
    const interest = openBal * monthlyRate;
    const principalPaid = pmt - interest;
    const closeBal = openBal - principalPaid;
    loanSchedule.push({
      month: m,
      opening: roundTo(openBal, 4),
      payment: roundTo(pmt, 4),
      interest: roundTo(interest, 4),
      principalPaid: roundTo(principalPaid, 4),
      closing: roundTo(closeBal, 4),
    });
    openBal = closeBal;
  }

  // Linked 4-Month P&L (Month 1 Revenue = FleetTrips!$K$12, growing 6%/mo; Fuel/Direct = 45%; Interest = IPMT)
  const pnlMonths = [];
  let rev = totalFleetRev;
  for (let m = 0; m < 4; m++) {
    if (m > 0) rev = roundTo(rev * (1 + monthlyGrowth), 4);
    const directCost = roundTo(rev * 0.45, 4);
    const grossProfit = roundTo(rev - directCost, 4);
    const loanInterest = loanSchedule[m].interest;
    const netProfit = roundTo(grossProfit - loanInterest, 4);
    const netMargin = roundTo(netProfit / rev, 6);
    pnlMonths.push({ rev, directCost, grossProfit, loanInterest, netProfit, netMargin });
  }

  const totRev4m = roundTo(pnlMonths.reduce((s, p) => s + p.rev, 0), 4);
  const totDirect4m = roundTo(pnlMonths.reduce((s, p) => s + p.directCost, 0), 4);
  const totGp4m = roundTo(pnlMonths.reduce((s, p) => s + p.grossProfit, 0), 4);
  const totInt4m = roundTo(pnlMonths.reduce((s, p) => s + p.loanInterest, 0), 4);
  const totNet4m = roundTo(pnlMonths.reduce((s, p) => s + p.netProfit, 0), 4);
  const totMargin4m = roundTo(totNet4m / totRev4m, 6);

  const expectedCells = [];

  // FleetTrips: Row 5 worked example; Rows 6..44 graded (39 rows)
  for (let i = 1; i < trips.length; i++) {
    const r = i + 5;
    expectedCells.push(
      {
        sheet: 'FleetTrips',
        cell: `E${r}`,
        label: `${trips[i].tripId} Corridor Rate (INDEX/MATCH)`,
        expected: trips[i].ratePerKm,
        type: 'number',
        tolerance: 0.01,
        requiredFns: ['INDEX', 'MATCH'],
        exampleFormula: `=INDEX($K$5:$K$7,MATCH(B${r},$J$5:$J$7,0))`,
      },
      {
        sheet: 'FleetTrips',
        cell: `F${r}`,
        label: `${trips[i].tripId} Trip Revenue (KES)`,
        expected: trips[i].revenue,
        type: 'number',
        tolerance: 0.01,
        exampleFormula: `=C${r}*E${r}`,
      },
      {
        sheet: 'FleetTrips',
        cell: `G${r}`,
        label: `${trips[i].tripId} Bonus Status (IF+AND)`,
        expected: trips[i].bonusStatus,
        type: 'string',
        requiredFns: ['IF', 'AND'],
        exampleFormula: `=IF(AND(C${r}>=300,D${r}>=0.92),"BONUS","STANDARD")`,
      },
      {
        sheet: 'FleetTrips',
        cell: `H${r}`,
        label: `${trips[i].tripId} Revenue Rank`,
        expected: trips[i].rank,
        type: 'number',
        tolerance: 0.01,
        requiredFn: 'RANK',
        exampleFormula: `=RANK(F${r},$F$5:$F$44)`,
      }
    );
  }

  // FleetTrips KPI Block (K10:K13)
  expectedCells.push(
    { sheet: 'FleetTrips', cell: 'K10', label: 'Mombasa Bonus Trips', expected: mombasaBonusCount, type: 'number', tolerance: 0.01, requiredFn: 'COUNTIFS', exampleFormula: '=COUNTIFS(B5:B44,"Nairobi-Mombasa",G5:G44,"BONUS")' },
    { sheet: 'FleetTrips', cell: 'K11', label: 'Mombasa Avg Trip Revenue (KES)', expected: mombasaAvgRev, type: 'number', tolerance: 1, requiredFn: 'AVERAGEIF', exampleFormula: '=AVERAGEIF(B5:B44,"Nairobi-Mombasa",F5:F44)' },
    { sheet: 'FleetTrips', cell: 'K12', label: 'Total 40-Trip Revenue (KES)', expected: totalFleetRev, type: 'number', tolerance: 0.01, requiredFn: 'SUM', exampleFormula: '=SUM(F5:F44)' },
    { sheet: 'FleetTrips', cell: 'K13', label: 'Total Bonus Trips', expected: totalBonusCount, type: 'number', tolerance: 0.01, requiredFn: 'COUNTIF', exampleFormula: '=COUNTIF(G5:G44,"BONUS")' }
  );

  // LoanAndPnL Tab: Loan Schedule Rows 12..14 (Row 11 Month 1 is worked example)
  for (let i = 1; i < loanSchedule.length; i++) {
    const r = i + 11;
    const prevR = r - 1;
    expectedCells.push(
      { sheet: 'LoanAndPnL', cell: `B${r}`, label: `Month ${i + 1} Loan Opening`, expected: loanSchedule[i].opening, type: 'number', tolerance: 2, exampleFormula: `=F${prevR}` },
      { sheet: 'LoanAndPnL', cell: `C${r}`, label: `Month ${i + 1} Payment (PMT)`, expected: loanSchedule[i].payment, type: 'number', tolerance: 2, requiredFn: 'PMT', exampleFormula: '=-PMT($B$6/12,$B$7,$B$5)' },
      { sheet: 'LoanAndPnL', cell: `D${r}`, label: `Month ${i + 1} Interest (IPMT)`, expected: loanSchedule[i].interest, type: 'number', tolerance: 2, requiredFn: 'IPMT', exampleFormula: `=-IPMT($B$6/12,A${r},$B$7,$B$5)` },
      { sheet: 'LoanAndPnL', cell: `E${r}`, label: `Month ${i + 1} Principal (PPMT)`, expected: loanSchedule[i].principalPaid, type: 'number', tolerance: 2, requiredFn: 'PPMT', exampleFormula: `=-PPMT($B$6/12,A${r},$B$7,$B$5)` },
      { sheet: 'LoanAndPnL', cell: `F${r}`, label: `Month ${i + 1} Closing Balance`, expected: loanSchedule[i].closing, type: 'number', tolerance: 2, exampleFormula: `=B${r}-E${r}` }
    );
  }

  // Linked 4-Month P&L (Cols C, D, E = Months 2..4; Col F = 4-Month Total; Col B is worked example)
  const pnlCols = ['C', 'D', 'E'];
  pnlCols.forEach((col, idx) => {
    const mIdx = idx + 1;
    const prevCol = idx === 0 ? 'B' : pnlCols[idx - 1];
    const loanRow = 12 + idx;
    expectedCells.push(
      { sheet: 'LoanAndPnL', cell: `${col}17`, label: `Month ${mIdx + 1} Fleet Revenue`, expected: pnlMonths[mIdx].rev, type: 'number', tolerance: 5, exampleFormula: `=${prevCol}17*(1+$B$8)` },
      { sheet: 'LoanAndPnL', cell: `${col}18`, label: `Month ${mIdx + 1} Fuel & Direct Costs`, expected: pnlMonths[mIdx].directCost, type: 'number', tolerance: 5, exampleFormula: `=${col}17*0.45` },
      { sheet: 'LoanAndPnL', cell: `${col}19`, label: `Month ${mIdx + 1} Gross Profit`, expected: pnlMonths[mIdx].grossProfit, type: 'number', tolerance: 5, exampleFormula: `=${col}17-${col}18` },
      { sheet: 'LoanAndPnL', cell: `${col}20`, label: `Month ${mIdx + 1} Loan Interest`, expected: pnlMonths[mIdx].loanInterest, type: 'number', tolerance: 2, exampleFormula: `=D${loanRow}` },
      { sheet: 'LoanAndPnL', cell: `${col}21`, label: `Month ${mIdx + 1} Net Operating Profit`, expected: pnlMonths[mIdx].netProfit, type: 'number', tolerance: 5, exampleFormula: `=${col}19-${col}20` },
      { sheet: 'LoanAndPnL', cell: `${col}22`, label: `Month ${mIdx + 1} Net Margin %`, expected: pnlMonths[mIdx].netMargin, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: `=IFERROR(${col}21/${col}17,0)` }
    );
  });

  // 4-Month P&L Totals (Col F)
  expectedCells.push(
    { sheet: 'LoanAndPnL', cell: 'F17', label: '4-Month Total Revenue', expected: totRev4m, type: 'number', tolerance: 10, requiredFn: 'SUM', exampleFormula: '=SUM(B17:E17)' },
    { sheet: 'LoanAndPnL', cell: 'F18', label: '4-Month Fuel & Direct Costs', expected: totDirect4m, type: 'number', tolerance: 10, requiredFn: 'SUM', exampleFormula: '=SUM(B18:E18)' },
    { sheet: 'LoanAndPnL', cell: 'F19', label: '4-Month Gross Profit', expected: totGp4m, type: 'number', tolerance: 10, requiredFn: 'SUM', exampleFormula: '=SUM(B19:E19)' },
    { sheet: 'LoanAndPnL', cell: 'F20', label: '4-Month Loan Interest', expected: totInt4m, type: 'number', tolerance: 5, requiredFn: 'SUM', exampleFormula: '=SUM(B20:E20)' },
    { sheet: 'LoanAndPnL', cell: 'F21', label: '4-Month Net Operating Profit', expected: totNet4m, type: 'number', tolerance: 10, requiredFn: 'SUM', exampleFormula: '=SUM(B21:E21)' },
    { sheet: 'LoanAndPnL', cell: 'F22', label: '4-Month Net Margin %', expected: totMargin4m, type: 'number', tolerance: 0.005, requiredFn: 'IFERROR', exampleFormula: '=IFERROR(F21/F17,0)' }
  );

  const guide = {
    overview:
      'Analyze 40 pre-loaded Kenyan highway fleet trips (KES) using INDEX/MATCH, IF+AND, RANK, COUNTIFS, and AVERAGEIF, then build a 4-month commercial truck loan schedule (PMT/IPMT/PPMT) linked to a 4-Month Fleet P&L.',
    tabs: [
      { name: 'FleetTrips', purpose: '40 highway trips (A5:H44), Corridor Rate table (J4:K7), and Fleet KPIs (J9:K13)' },
      { name: 'LoanAndPnL', purpose: 'Bank Loan assumptions (A4:B8), 4-Month Loan Schedule (A10:F14), and Linked 4-Month P&L (A16:F22)' },
      { name: 'Plan & Checklist', purpose: 'Interactive 6-step checklist with Yes/No dropdowns and live progress %' },
    ],
    steps: [
      {
        step: 1,
        tab: 'FleetTrips',
        title: 'Fill Corridor Rate, Revenue, Bonus & Rank Across All 40 Trips',
        targetRange: 'E6:H44',
        formulaHint: 'E5: =INDEX($K$5:$K$7,MATCH(B5,$J$5:$J$7,0))  |  G5: =IF(AND(C5>=300,D5>=0.92),"BONUS","STANDARD")  |  H5: =RANK(F5,$F$5:$F$44)',
        instruction:
          'Inspect Row 5 (E5:H5) to see INDEX/MATCH, Trip Revenue (=C5*E5), IF+AND Bonus Status, and RANK. Select E5:H5 together and double-click the fill handle (or drag down to Row 44).',
      },
      {
        step: 2,
        tab: 'FleetTrips',
        title: 'Build the 4 Fleet KPIs (COUNTIFS, AVERAGEIF, SUM, COUNTIF)',
        targetRange: 'K10:K13',
        formulaHint: 'K10: =COUNTIFS(B5:B44,"Nairobi-Mombasa",G5:G44,"BONUS")  |  K11: =AVERAGEIF(B5:B44,"Nairobi-Mombasa",F5:F44)',
        instruction:
          'Fill K10 (Mombasa Bonus Trips), K11 (Mombasa Avg Revenue), K12 (=SUM(F5:F44) for Total 40-Trip Revenue), and K13 (=COUNTIF(G5:G44,"BONUS")).',
      },
      {
        step: 3,
        tab: 'LoanAndPnL',
        title: 'Complete the 4-Month Truck Loan Schedule (PMT, IPMT, PPMT)',
        targetRange: 'B12:F14',
        formulaHint: 'B12: =F11 | C12: =-PMT($B$6/12,$B$7,$B$5) | D12: =-IPMT($B$6/12,A12,$B$7,$B$5) | E12: =-PPMT($B$6/12,A12,$B$7,$B$5)',
        instruction:
          'Switch to LoanAndPnL. Inspect Month 1 (Row 11). Link B12 = F11 for Month 2 Opening, drag C11:F11 down through Row 14, and confirm Closing Balance = Opening − Principal.',
      },
      {
        step: 4,
        tab: 'LoanAndPnL',
        title: 'Link 4-Month Fleet Revenue, Costs & Loan Interest',
        targetRange: 'C17:E21',
        formulaHint: 'C17: =B17*(1+$B$8)  |  C18: =C17*0.45  |  C20: =D12 (links to Month 2 IPMT!)',
        instruction:
          'Month 1 (B17:B22) already pulls FleetTrips!$K$12 and Month 1 Interest (=D11). Enter C17 = B17*(1+$B$8) and drag right to E17. Link C20=D12, D20=D13, E20=D14, then fill Gross & Net Profit across C18:E21.',
      },
      {
        step: 5,
        tab: 'LoanAndPnL',
        title: 'Add 4-Month P&L Totals & IFERROR Net Margin %',
        targetRange: 'F17:F22 & C22:E22',
        formulaHint: 'F17:F21 =SUM(B17:E17)  |  C22:F22 =IFERROR(C21/C17,0)',
        instruction:
          'Sum Rows 17–21 across Months 1–4 in Column F. Fill Net Margin % across C22:F22 using IFERROR(NetProfit/Revenue,0).',
      },
      {
        step: 6,
        tab: 'LoanAndPnL',
        title: 'Polish: 4-Month Revenue vs. Net Profit Chart & Checklist',
        targetRange: 'Chart + Plan & Checklist',
        formulaHint: 'WPS Tip: Select B16:E16, hold Ctrl, select B17:E17 & B21:E21 (skip Col A labels) → Insert Combo/Column Chart',
        instruction:
          'Add a 4-Month Revenue vs. Net Profit chart, mark steps "Yes" on Plan & Checklist, press Ctrl+S, and upload to Auto-Grader.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Pre-Loaded Corridor Rates & Commercial Truck Loan Assumptions (KES)',
      headers: ['Parameter / Corridor', 'Sheet & Cell', 'Input Value'],
      rows: [
        ...corridors.map((c, idx) => [`${c.name} Rate/Km`, `FleetTrips!K${idx + 5}`, `${formatQuickValue(c.ratePerKm)} KES/km`]),
        ['Truck Loan Principal', 'LoanAndPnL!B5', `${formatQuickValue(principal)} KES`],
        ['Annual Interest Rate & Term', 'LoanAndPnL!B6:B7', `${formatQuickValue(annualRate, 'number', true)} over ${termMonths} months`],
        ['Monthly Fleet Growth Rate', 'LoanAndPnL!B8', formatQuickValue(monthlyGrowth, 'number', true)],
      ],
    },
    quickCheck: [
      { label: 'Mombasa Bonus Trips', sheet: 'FleetTrips', cell: 'K10', formatted: formatQuickValue(mombasaBonusCount) },
      { label: 'Mombasa Avg Trip Revenue (KES)', sheet: 'FleetTrips', cell: 'K11', formatted: formatQuickValue(mombasaAvgRev) },
      { label: 'Total 40-Trip Revenue (KES)', sheet: 'FleetTrips', cell: 'K12', formatted: formatQuickValue(totalFleetRev) },
      { label: 'Total Bonus Trips', sheet: 'FleetTrips', cell: 'K13', formatted: formatQuickValue(totalBonusCount) },
      { label: 'Monthly Loan Payment (PMT)', sheet: 'LoanAndPnL', cell: 'C12', formatted: formatQuickValue(loanSchedule[1].payment) },
      { label: 'Month 4 Loan Closing Balance', sheet: 'LoanAndPnL', cell: 'F14', formatted: formatQuickValue(loanSchedule[3].closing) },
      { label: '4-Month Total Revenue (KES)', sheet: 'LoanAndPnL', cell: 'F17', formatted: formatQuickValue(totRev4m) },
      { label: '4-Month Net Operating Profit (KES)', sheet: 'LoanAndPnL', cell: 'F21', formatted: formatQuickValue(totNet4m) },
      { label: '4-Month Net Margin %', sheet: 'LoanAndPnL', cell: 'F22', formatted: formatQuickValue(totMargin4m, 'number', true) },
    ],
  };

  const batchTag = randInt(100, 999);
  return {
    id: makeUuid(),
    template_id: 'fleet-analytics-loan',
    tier: 'Pro',
    title: `40-Trip Fleet Analytics & Bank Loan Model #${batchTag}`,
    description:
      '40 Kenyan highway trips (KES). Master INDEX/MATCH, IF+AND, RANK, COUNTIFS, and AVERAGEIF, then build a PMT/IPMT/PPMT Bank Loan schedule linked to a 4-Month Fleet P&L.',
    required_functions: ['INDEX', 'MATCH', 'AND', 'RANK', 'COUNTIFS', 'AVERAGEIF', 'PMT', 'IPMT', 'PPMT', 'IFERROR', 'SUM'],
    seed_data: {
      sheetName: 'FleetTrips',
      sheetNames: ['FleetTrips', 'LoanAndPnL'],
      corridors,
      trips,
      loanAssumptions: { principal, annualRate, termMonths, monthlyGrowth },
      loanSchedule,
      pnlMonths,
      guide,
    },
    grading_spec: {
      sheetName: 'FleetTrips',
      sheetNames: ['FleetTrips', 'LoanAndPnL'],
      requiredFunctions: ['INDEX', 'MATCH', 'AND', 'RANK', 'COUNTIFS', 'AVERAGEIF', 'PMT', 'IPMT', 'PPMT', 'IFERROR', 'SUM'],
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
  const firstCell = expected[0]?.cell || 'B5';
  const lastCell = expected[expected.length - 1]?.cell || 'B12';

  return {
    overview: task?.description || 'Follow the worked example row and complete all live Excel formulas.',
    tabs: [
      ...sheetNames.map((name) => ({ name, purpose: 'Working spreadsheet tab' })),
      { name: 'Plan & Checklist', purpose: 'Interactive 6-step checklist with Yes/No dropdowns' },
    ],
    steps: [
      {
        step: 1,
        tab: sheetNames[0],
        title: 'Inspect the Pre-Filled Worked Example',
        targetRange: 'Example Row / Column',
        formulaHint: expected[0]?.exampleFormula || '=SUM(...)',
        instruction:
          'Open the downloaded .xlsx file in Excel or WPS Spreadsheets and click the pre-filled worked example cells to inspect their syntax.',
      },
      {
        step: 2,
        tab: sheetNames[0],
        title: 'Drag Row-Level Formulas Down the Table',
        targetRange: `${firstCell} – ${lastCell}`,
        formulaHint: (task?.required_functions || []).map((f) => `${f}()`).join(', '),
        instruction:
          'Fill the row-level formulas down using the fill handle or Ctrl+D, locking lookup tables with F4 where needed.',
      },
      {
        step: 3,
        tab: sheetNames[0],
        title: 'Build Summary KPI & Subtotal Formulas',
        targetRange: 'Summary Block',
        formulaHint: expected.slice(-3).map((c) => `${c.cell}: ${c.exampleFormula}`).join('  |  '),
        instruction:
          'Enter live summary formulas (SUM, SUMIF/SUMIFS, COUNTIF, AVERAGE) for every KPI cell without hardcoding numbers.',
      },
      {
        step: 4,
        tab: sheetNames[0],
        title: 'Audit Formula Errors & Format',
        targetRange: 'Ctrl + `',
        formulaHint: 'Verify 0 #REF!, #NAME?, #VALUE!, #DIV/0!, or #N/A errors',
        instruction:
          'Press Ctrl+` to inspect all live formulas, verify zero Excel errors, and confirm Status cells evaluate cleanly.',
      },
      {
        step: 5,
        tab: sheetNames[0],
        title: 'Save & Upload to Auto-Grader',
        targetRange: 'Ctrl + S',
        formulaHint: 'Score 80%+ with 0 errors to auto-tick Done ✓',
        instruction:
          'Press Ctrl+S so Excel or WPS Spreadsheets saves recalculated cached values, then upload the .xlsx file in the Auto-Grader tab.',
      },
    ],
    wpsShortcuts: STANDARD_WPS_SHORTCUTS,
    dataSummary: {
      title: 'Task Specification Summary',
      headers: ['Target Cell', 'Metric', 'Example Formula'],
      rows: expected.slice(-6).map((c) => [c.cell, c.label, c.exampleFormula || 'Live formula']),
    },
    quickCheck: expected.slice(-5).map((c) => ({
      label: c.label,
      sheet: c.sheet || sheetNames[0],
      cell: c.cell,
      formatted: formatQuickValue(c.expected, c.type),
    })),
  };
}

export function generateTaskByTemplate(templateId) {
  switch (templateId) {
    case 'nairobi-mini-shop':
    case 'mini-shop-profit':
      return generateNairobiMiniShopTask();
    case 'nairobi-delivery-riders':
    case 'delivery-rider-kpi':
    case 'student-gradebook':
      return generateNairobiDeliveryRidersTask();
    case 'wholesale-commission-cashflow':
    case 'pnl-3month-forecast':
    case 'multi-branch-matrix':
      return generateWholesaleCommissionCashFlowTask();
    case 'solar-inventory-variance':
      return generateSolarInventoryVarianceTask();
    case 'fleet-analytics-loan':
      return generateFleetAnalyticsLoanTask();
    default:
      return generateNairobiMiniShopTask();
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
