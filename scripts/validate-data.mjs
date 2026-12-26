import { DAYS, FAIL_DEX, UI, SAMPLES, ER } from '../src/data/days.js';
import { CAPSTONE } from '../src/data/capstone.js';
import { RESCUE } from '../src/data/rescue.js';
import { GLOSS } from '../src/data/glossary.js';

const errors = [];
if (DAYS.length !== 8) errors.push(`Expected 8 days, got ${DAYS.length}`);
DAYS.forEach((d, idx) => {
  if (d.id !== idx) errors.push(`Day id mismatch at index ${idx}: ${d.id}`);
  if (!d.title || !d.plain?.length || !d.skills?.length || !d.strip?.length) errors.push(`Day ${idx} missing core sections`);
  if (!Array.isArray(d.drama) || d.drama.length !== 3) errors.push(`Day ${idx} expected 3 drama acts`);
  d.drama.forEach((sc, ai) => {
    const goods = sc.opts.filter((o) => o.r === 'good');
    if (goods.length !== 1) errors.push(`Day ${idx} act ${ai} expected exactly 1 good option, got ${goods.length}`);
  });
});

if (FAIL_DEX.length !== 16) errors.push(`Expected 16 FAIL_DEX cards, got ${FAIL_DEX.length}`);
const fidSet = new Set(FAIL_DEX.map((f) => f.id));
if (fidSet.size !== FAIL_DEX.length) errors.push('Duplicate fid in FAIL_DEX');

if (CAPSTONE.steps.length !== 8) errors.push(`Expected 8 capstone steps, got ${CAPSTONE.steps.length}`);
if (RESCUE.length < 10) errors.push(`Expected >=10 rescue items, got ${RESCUE.length}`);
if (GLOSS.length < 20) errors.push(`Expected >=20 glossary items, got ${GLOSS.length}`);
if (Object.keys(UI).length < 15) errors.push('UI dictionary incomplete');
if (SAMPLES.length < 4 || ER.length < 3) errors.push('SAMPLES or ER incomplete');

if (errors.length) {
  console.error('❌ Data validation failed:\n' + errors.map((e) => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log(`✅ Data valid: ${DAYS.length} days, ${CAPSTONE.steps.length} capstone steps, ${FAIL_DEX.length} fail cards, ${RESCUE.length} rescue guides, ${GLOSS.length} glossary terms.`);
