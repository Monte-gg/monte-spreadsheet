import * as XLSX from 'xlsx';

const EXCEL_ERROR_TOKENS = [
  '#REF!',
  '#NAME?',
  '#VALUE!',
  '#DIV/0!',
  '#N/A',
  '#NUM!',
  '#NULL!',
];

const ERROR_CODE_MAP = {
  0x00: '#NULL!',
  0x07: '#DIV/0!',
  0x0f: '#VALUE!',
  0x17: '#REF!',
  0x1d: '#NAME?',
  0x24: '#NUM!',
  0x2a: '#N/A',
};

function normalizeFormula(raw) {
  if (!raw) return '';
  return String(raw).trim().replace(/^=/, '');
}

function formulaUsesFunction(formula, fnName) {
  if (!formula) return false;
  const escaped = fnName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(^|[^A-Z0-9_])(_XLFN\\.)?${escaped}\\s*\\(`, 'i');
  return regex.test(formula);
}

function hasNestedIf(formula) {
  if (!formula) return false;
  const matches = formula.match(/(^|[^A-Z0-9_])IF\s*\(/gi);
  return Boolean(matches && matches.length >= 2);
}

function hasMixedDollarLocks(formula) {
  if (!formula) return false;
  const hasColLock = /(^|[^A-Z0-9_$])\$[A-Z]{1,3}\d+(?![A-Z0-9_$])/i.test(formula);
  const hasRowLock = /(^|[^A-Z0-9_$])[A-Z]{1,3}\$\d+(?![A-Z0-9_$])/i.test(formula);
  return hasColLock && hasRowLock;
}

function getCellErrorToken(cell) {
  if (!cell) return null;
  if (cell.t === 'e') {
    if (typeof cell.w === 'string' && cell.w.startsWith('#')) return cell.w;
    if (typeof cell.v === 'string' && cell.v.startsWith('#')) return cell.v;
    if (typeof cell.v === 'number' && ERROR_CODE_MAP[cell.v]) {
      return ERROR_CODE_MAP[cell.v];
    }
    return '#ERROR!';
  }
  if (typeof cell.v === 'string') {
    const upper = cell.v.trim().toUpperCase();
    if (EXCEL_ERROR_TOKENS.includes(upper)) return upper;
  }
  if (typeof cell.w === 'string') {
    const upper = cell.w.trim().toUpperCase();
    if (EXCEL_ERROR_TOKENS.includes(upper)) return upper;
  }
  return null;
}

function formatDisplayValue(val, type) {
  if (val === undefined || val === null || val === '') return '—';
  if (type === 'number' && typeof val === 'number') {
    if (Math.abs(val) < 1 && val !== 0) {
      return `${(val * 100).toFixed(1)}% (${val.toFixed(4)})`;
    }
    return Number.isInteger(val) ? String(val) : val.toFixed(2);
  }
  return String(val);
}

/**
 * Grade an uploaded .xlsx ArrayBuffer (or Uint8Array) against a SheetTrack task.
 * Supports both single-tab and multi-tab Pro workbooks.
 */
export function gradeWorkbookBuffer(buffer, task, fileName = 'submission.xlsx') {
  const wb = XLSX.read(buffer, {
    type: 'array',
    cellFormula: true,
    cellNF: true,
    cellText: true,
  });

  const spec = task.grading_spec;
  const expectedSheets =
    Array.isArray(spec.sheetNames) && spec.sheetNames.length > 0
      ? spec.sheetNames
      : [spec.sheetName];
  const isMultiTab = expectedSheets.length > 1;

  if (!wb.SheetNames || wb.SheetNames.length === 0) {
    return {
      fileName,
      sheetName: expectedSheets.join(', '),
      score: 0,
      passed: false,
      passedCount: 0,
      totalCells: spec.expectedCells.length,
      formulaErrors: [],
      functionChecks: spec.requiredFunctions.map((fn) => ({ fn, used: false })),
      diagnostics: [],
      summaryMessage: 'The uploaded workbook contains no readable worksheets.',
    };
  }

  // Resolve target worksheets (for single-tab tasks, allow fallback to first sheet if renamed)
  const resolvedSheetMap = {};
  for (const sName of expectedSheets) {
    if (wb.SheetNames.includes(sName)) {
      resolvedSheetMap[sName] = wb.Sheets[sName];
    } else if (!isMultiTab) {
      resolvedSheetMap[sName] = wb.Sheets[wb.SheetNames[0]];
    }
  }

  // 1. Scan all graded sheets for Excel formula errors
  const formulaErrors = [];
  for (const [sName, ws] of Object.entries(resolvedSheetMap)) {
    if (!ws) continue;
    for (const key of Object.keys(ws)) {
      if (key.startsWith('!')) continue;
      const errToken = getCellErrorToken(ws[key]);
      if (errToken) {
        formulaErrors.push({
          sheet: sName,
          cell: isMultiTab ? `${sName}!${key}` : key,
          error: errToken,
        });
      }
    }
  }

  // 2. Grade each expected cell across single or multiple sheets
  const gradedFormulas = [];
  const diagnostics = [];
  let passedCount = 0;

  for (const item of spec.expectedCells) {
    const targetSheet = item.sheet || expectedSheets[0];
    const ws = resolvedSheetMap[targetSheet];
    const cellRefLabel = isMultiTab ? `${targetSheet}!${item.cell}` : item.cell;
    const cell = ws ? ws[item.cell] : null;
    const rawFormula = cell?.f ? normalizeFormula(cell.f) : '';
    const hasFormula = rawFormula.length > 0;
    const cellErr = getCellErrorToken(cell);
    const actualVal = cell?.v;

    if (hasFormula) {
      gradedFormulas.push(rawFormula);
    }

    const reqFns = item.requiredFns
      ? item.requiredFns
      : item.requiredFn
      ? [item.requiredFn]
      : [];
    const missingFn = reqFns.find((fn) => !formulaUsesFunction(rawFormula, fn));

    let status = 'PASS';
    let issue = 'Formula & value verified';

    if (!ws) {
      status = 'FIX';
      issue = `Missing worksheet tab "${targetSheet}".`;
    } else if (!cell || (!hasFormula && (actualVal === undefined || actualVal === ''))) {
      status = 'FIX';
      issue = 'Cell is empty — enter a live Excel formula.';
    } else if (cellErr) {
      status = 'FIX';
      issue = `Formula error (${cellErr}) detected in cell.`;
    } else if (!hasFormula) {
      status = 'FIX';
      issue = 'Hardcoded value detected — live formula required (cell.f missing).';
    } else if (missingFn) {
      status = 'FIX';
      issue = `Formula must use the ${missingFn}() function.`;
    } else if (item.requireNestedIf && !hasNestedIf(rawFormula)) {
      status = 'FIX';
      issue = 'Formula must use a nested IF (at least two IF() calls).';
    } else if (item.requireMixedLocks && !hasMixedDollarLocks(rawFormula)) {
      status = 'FIX';
      issue = 'Use mixed $ cell locks in SUMIFS (e.g., $F8 for branch and G$7 for product).';
    } else if (actualVal === undefined || actualVal === null || actualVal === '') {
      status = 'FIX';
      issue = 'Formula found, but cached value is missing — open and save (Ctrl+S) in Excel/WPS to recalculate.';
    } else if (item.type === 'number') {
      const numericActual = typeof actualVal === 'number' ? actualVal : Number(actualVal);
      const tol = item.tolerance ?? 0.02;
      if (Number.isNaN(numericActual)) {
        status = 'FIX';
        issue = `Expected a numeric result, got "${actualVal}".`;
      } else if (Math.abs(numericActual - item.expected) > tol) {
        status = 'FIX';
        issue = `Value mismatch (expected ${formatDisplayValue(item.expected, 'number')}, got ${formatDisplayValue(numericActual, 'number')}).`;
      }
    } else if (item.type === 'string') {
      const strActual = String(actualVal).trim().toUpperCase();
      const strExpected = String(item.expected).trim().toUpperCase();
      if (strActual !== strExpected) {
        status = 'FIX';
        issue = `Text mismatch (expected "${item.expected}", got "${actualVal}").`;
      }
    }

    if (status === 'PASS') {
      passedCount += 1;
    }

    diagnostics.push({
      sheet: targetSheet,
      cell: cellRefLabel,
      label: item.label,
      formula: hasFormula ? `=${rawFormula}` : '— (No formula)',
      actual: formatDisplayValue(actualVal, item.type),
      expected: formatDisplayValue(item.expected, item.type),
      status,
      issue,
      hint: item.exampleFormula,
    });
  }

  // 3. Check required functions across graded formulas
  const functionChecks = spec.requiredFunctions.map((fn) => ({
    fn,
    used: gradedFormulas.some((f) => formulaUsesFunction(f, fn)),
  }));

  const totalCells = spec.expectedCells.length;
  const score = totalCells > 0 ? Math.round((passedCount / totalCells) * 100) : 0;
  const allFunctionsUsed = functionChecks.every((c) => c.used);
  const passed = score >= 80 && formulaErrors.length === 0;

  let summaryMessage = '';
  if (passed) {
    summaryMessage = `Passed with ${score}% accuracy and zero formula errors! Task automatically marked Done ✓.`;
  } else if (formulaErrors.length > 0) {
    summaryMessage = `Scored ${score}%, but ${formulaErrors.length} Excel error(s) were found. Fix all errors to pass.`;
  } else if (!allFunctionsUsed) {
    const missing = functionChecks.filter((c) => !c.used).map((c) => c.fn).join(', ');
    summaryMessage = `Scored ${score}% (80% required). Missing required function(s): ${missing}.`;
  } else {
    summaryMessage = `Scored ${score}% (80% required to pass). Review the Fix rows below and re-upload.`;
  }

  return {
    fileName,
    sheetName: expectedSheets.join(', '),
    score,
    passed,
    passedCount,
    totalCells,
    formulaErrors,
    functionChecks,
    diagnostics,
    summaryMessage,
  };
}
