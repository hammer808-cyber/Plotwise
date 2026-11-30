import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function inhabitantStatuses() {
  const rules = fs.readFileSync(path.join(root, 'firestore.rules'), 'utf8');
  const start = rules.indexOf('function isValidInhabitant');
  const end = rules.indexOf('function isValidSpatialPlot');
  const body = rules.slice(start, end);
  const match = body.match(/data\.status in \[([^\]]+)\]/);
  assert.ok(match, 'isValidInhabitant status allowlist not found');
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

function plantDetailStatusOptions() {
  const source = fs.readFileSync(path.join(root, 'src/components/PlantDetail.tsx'), 'utf8');
  const start = source.indexOf('>Status</label>');
  const end = source.indexOf('Vigor Index', start);
  assert.ok(start !== -1 && end > start, 'PlantDetail status select not found');
  const select = source.slice(start, end);
  return [...select.matchAll(/<option value="([^"]+)">/g)].map((m) => m[1]);
}

test('every plant-detail status is accepted by isValidInhabitant', () => {
  const allowed = new Set(inhabitantStatuses());
  const offered = plantDetailStatusOptions();
  assert.ok(offered.includes('Harvested'), 'Harvested should stay available in the plant editor');
  for (const status of offered) {
    assert.ok(allowed.has(status), `${status} is offered in PlantDetail but isValidInhabitant rejects it, so the whole plant save fails`);
  }
});
