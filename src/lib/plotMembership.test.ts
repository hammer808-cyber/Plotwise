import assert from 'node:assert/strict';
import { leavePlotPatch } from './plotMembership.ts';

const uid = 'gardener_1';
const patch = leavePlotPatch(uid);

assert.deepEqual(
  Object.keys(patch).sort(),
  ['collaboratorUids', `collaboratorNames.${uid}`].sort(),
);

// A plain array or map would replace the whole membership list and drop a
// concurrent join. These must be Firestore field transforms instead.
assert.equal(Array.isArray(patch.collaboratorUids), false);
assert.equal(patch.collaboratorUids instanceof Object, true);
assert.equal(Array.isArray(patch[`collaboratorNames.${uid}`]), false);
assert.notEqual(patch[`collaboratorNames.${uid}`], undefined);

console.log('plotMembership.test.ts ok');
