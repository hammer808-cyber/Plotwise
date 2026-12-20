/**
 * Shared-plot bed updates must not require the caller to own the bed.
 * isValidPlanter used to demand ownerUid == request.auth.uid, which made
 * every collaborator (and plot-owner) edit of someone else's bed fail
 * even though the planters update rule already allows those writers.
 *
 * Run: npx tsx src/lib/planterRules.test.ts
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rules = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../../firestore.rules'),
  'utf8',
);

function extractFunction(name: string): string {
  const start = rules.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`missing function ${name}`);
  const brace = rules.indexOf('{', start);
  let depth = 0;
  for (let i = brace; i < rules.length; i++) {
    if (rules[i] === '{') depth++;
    else if (rules[i] === '}') {
      depth--;
      if (depth === 0) return rules.slice(start, i + 1);
    }
  }
  throw new Error(`unclosed function ${name}`);
}

function extractMatch(path: string): string {
  const start = rules.indexOf(`match ${path}`);
  if (start < 0) throw new Error(`missing match ${path}`);
  // Skip `{planterId}` in the match path; the rule body starts after it.
  const brace = rules.indexOf('{', start + `match ${path}`.length);
  let depth = 0;
  for (let i = brace; i < rules.length; i++) {
    if (rules[i] === '{') depth++;
    else if (rules[i] === '}') {
      depth--;
      if (depth === 0) return rules.slice(start, i + 1);
    }
  }
  throw new Error(`unclosed match ${path}`);
}

let failed = 0;
function assert(cond: unknown, msg: string) {
  if (!cond) {
    failed++;
    console.error(`FAIL: ${msg}`);
  } else {
    console.log(`ok: ${msg}`);
  }
}

const planterValidator = extractFunction('isValidPlanter');
const inhabitantValidator = extractFunction('isValidInhabitant');
const plantersMatch = extractMatch('/planters/{planterId}');

assert(
  !/data\.ownerUid\s*==\s*request\.auth\.uid/.test(planterValidator),
  'isValidPlanter does not require the caller to own the bed',
);
assert(
  /data\.ownerUid is string/.test(planterValidator),
  'isValidPlanter still requires ownerUid to be a string',
);
assert(
  !/data\.ownerUid\s*==\s*request\.auth\.uid/.test(inhabitantValidator),
  'isValidInhabitant already allows collaborator updates (pattern to match)',
);
assert(
  /allow create:[\s\S]*request\.resource\.data\.ownerUid == request\.auth\.uid/.test(plantersMatch),
  'planter create still requires the caller to own the new bed',
);
assert(
  /allow update:[\s\S]*uidNotModified\(\)/.test(plantersMatch),
  'planter update still forbids changing ownerUid',
);
assert(
  /isPlotMember\(resource\.data\.plotId\)/.test(plantersMatch),
  'planter update still allows plot collaborators',
);
assert(
  /plotDoc\(resource\.data\.plotId\)\.ownerUid == request\.auth\.uid/.test(plantersMatch),
  'planter update still allows the plot owner',
);

if (failed > 0) {
  console.error(`\n${failed} assertion(s) failed`);
  process.exit(1);
}
console.log('\nall planter rule checks passed');
