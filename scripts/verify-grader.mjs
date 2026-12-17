import * as XLSX from 'xlsx';
import { TEMPLATES, generateTaskByTemplate } from '../src/lib/taskGenerator.js';
import { buildStarterWorkbook } from '../src/lib/xlsxExporter.js';
import { gradeWorkbookBuffer } from '../src/lib/autoGrader.js';

function assert(cond, msg) {
  if (!cond) {
    console.error(`FAIL: ${msg}`);
    process.exit(1);
  }
}

console.log('Running SheetTrack Auto-Grader verification across all templates...\n');

for (const tpl of TEMPLATES) {
  const task = generateTaskByTemplate(tpl.id);
  const starterWb = buildStarterWorkbook(task);

  // 1. Starter workbook should score 0% (blank formula cells)
  const starterBuf = XLSX.write(starterWb, { type: 'array', bookType: 'xlsx' });
  const starterRes = gradeWorkbookBuffer(starterBuf, task, 'starter.xlsx');
  assert(
    starterRes.score === 0 && !starterRes.passed,
    `${tpl.id}: starter workbook expected 0% / fail, got ${starterRes.score}%`
  );

  // 2. Hardcoded values (no formulas) should score 0% and flag hardcoded values
  const hcWb = buildStarterWorkbook(task);
  const hcWs = hcWb.Sheets[task.grading_spec.sheetName];
  for (const spec of task.grading_spec.expectedCells) {
    hcWs[spec.cell] = {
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

  // 3. Valid live formulas + cached expected values should score 100% & pass
  const solvedWb = buildStarterWorkbook(task);
  const solvedWs = solvedWb.Sheets[task.grading_spec.sheetName];
  for (const spec of task.grading_spec.expectedCells) {
    solvedWs[spec.cell] = {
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

  // 4. Injecting a #DIV/0! error anywhere on the sheet must block passing
  solvedWs['Z99'] = { t: 'e', v: 0x07, w: '#DIV/0!' };
  solvedWs['!ref'] = 'A1:Z99';
  const errBuf = XLSX.write(solvedWb, { type: 'array', bookType: 'xlsx' });
  const errRes = gradeWorkbookBuffer(errBuf, task, 'with-error.xlsx');
  assert(
    errRes.formulaErrors.length >= 1 && !errRes.passed,
    `${tpl.id}: workbook with #DIV/0! should fail`
  );

  console.log(
    `PASS [${tpl.tier.padEnd(12)}] ${tpl.name} (${task.grading_spec.expectedCells.length} graded cells)`
  );
}

console.log('\nAll 5 templates passed every Auto-Grader check!');
