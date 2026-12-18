import * as XLSX from 'xlsx';
import { TEMPLATES, generateTaskByTemplate, getTaskGuide } from '../src/lib/taskGenerator.js';
import { buildStarterWorkbook } from '../src/lib/xlsxExporter.js';
import { gradeWorkbookBuffer } from '../src/lib/autoGrader.js';
import { buildTaskGuidePdf } from '../src/lib/pdfExporter.js';

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
}

console.log('Running SheetTrack Auto-Grader + Multi-Tab + 2-Page PDF verification across all 8 templates...\n');

for (const tpl of TEMPLATES) {
  const task = generateTaskByTemplate(tpl.id);
  const guide = getTaskGuide(task);
  assert(guide.steps.length >= 3, `${tpl.id}: guide should have at least 3 steps`);
  assert(guide.quickCheck.length >= 3, `${tpl.id}: guide should have Quick Check totals`);

  // 1. Starter workbook should score 0% (blank formula cells) & never use Text (@) format on IF cells
  const starterWb = buildStarterWorkbook(task);
  for (const spec of task.grading_spec.expectedCells) {
    const sName = spec.sheet || task.grading_spec.sheetName;
    const cell = starterWb.Sheets[sName]?.[spec.cell];
    if (cell && cell.z) {
      assert(cell.z !== '@', `${tpl.id}: ${sName}!${spec.cell} must not be formatted as Text (@)`);
    }
  }
  const starterBuf = XLSX.write(starterWb, { type: 'array', bookType: 'xlsx' });
  const starterRes = gradeWorkbookBuffer(starterBuf, task, 'starter.xlsx');
  assert(
    starterRes.score === 0 && !starterRes.passed,
    `${tpl.id}: starter workbook expected 0% / fail, got ${starterRes.score}%`
  );

  // 2. Hardcoded values (no formulas) should score 0% and fail
  const hcWb = buildStarterWorkbook(task);
  for (const spec of task.grading_spec.expectedCells) {
    const sName = spec.sheet || task.grading_spec.sheetName;
    hcWb.Sheets[sName][spec.cell] = {
      t: spec.type === 'number' ? 'n' : 's',
      v: spec.expected,
    };
  }
  const hcBuf = XLSX.write(hcWb, { type: 'array', bookType: 'xlsx' });
  const hcRes = gradeWorkbookBuffer(hcBuf, task, 'hardcoded.xlsx');
  assert(
    hcRes.score === 0 && !hcRes.passed,
    `${tpl.id}: hardcoded workbook expected 0% / fail, got ${hcRes.score}%`
  );

  // 3. Valid live formulas + cached expected values across all tabs should score 100% & pass
  const solvedWb = buildStarterWorkbook(task);
  for (const spec of task.grading_spec.expectedCells) {
    const sName = spec.sheet || task.grading_spec.sheetName;
    solvedWb.Sheets[sName][spec.cell] = {
      t: spec.type === 'number' ? 'n' : 's',
      f: spec.exampleFormula.replace(/^=/, ''),
      v: spec.expected,
    };
  }
  const solvedBuf = XLSX.write(solvedWb, { type: 'array', bookType: 'xlsx' });
  const solvedRes = gradeWorkbookBuffer(solvedBuf, task, 'solved.xlsx');
  assert(
    solvedRes.score === 100 && solvedRes.passed && solvedRes.formulaErrors.length === 0,
    `${tpl.id}: solved workbook expected 100% / pass, got ${solvedRes.score}% (errors: ${solvedRes.formulaErrors.length})`
  );

  // 4. Injecting a #DIV/0! error on the last graded tab must block passing
  const sheets = task.grading_spec.sheetNames || [task.grading_spec.sheetName];
  const lastSheet = solvedWb.Sheets[sheets[sheets.length - 1]];
  lastSheet['Z99'] = { t: 'e', v: 0x07, w: '#DIV/0!' };
  lastSheet['!ref'] = 'A1:Z99';
  const errBuf = XLSX.write(solvedWb, { type: 'array', bookType: 'xlsx' });
  const errRes = gradeWorkbookBuffer(errBuf, task, 'with-error.xlsx');
  assert(
    errRes.formulaErrors.length >= 1 && !errRes.passed,
    `${tpl.id}: workbook with #DIV/0! should fail`
  );

  // 5. Printable 2-page PDF guide generation
  const pdfDoc = buildTaskGuidePdf(task);
  assert(
    pdfDoc.getNumberOfPages() === 2,
    `${tpl.id}: PDF guide expected exactly 2 pages, got ${pdfDoc.getNumberOfPages()}`
  );

  console.log(
    `PASS [${tpl.tier.padEnd(12)}] ${tpl.name} (${sheets.length} tab${sheets.length > 1 ? 's' : ''}, ${task.grading_spec.expectedCells.length} cells, 2-page PDF ✓)`
  );
}

console.log('\nAll 8 templates passed every Auto-Grader, Multi-Tab, General-Format, and 2-Page PDF check!');
