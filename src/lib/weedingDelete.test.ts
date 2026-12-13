import assert from 'node:assert/strict';
import test from 'node:test';
import { weedingRecordsToDelete } from './weedingDelete.ts';

test('delete targets the global event the list rendered, not that id in weeding_events', () => {
  const targets = weedingRecordsToDelete({
    id: 'global-1',
    sourceId: 'weed-9',
    sourceCategory: 'weeding_events',
  });
  assert.deepEqual(targets, [
    { collection: 'global_events', id: 'global-1' },
    { collection: 'weeding_events', id: 'weed-9' },
  ]);
});

test('a list row with no linked source only removes the global event', () => {
  assert.deepEqual(weedingRecordsToDelete({ id: 'global-2' }), [
    { collection: 'global_events', id: 'global-2' },
  ]);
});

test('does not treat the list id as a weeding_events id when source metadata is missing', () => {
  const targets = weedingRecordsToDelete({ id: 'global-3', sourceCategory: 'calendar_events' });
  assert.equal(targets.some((t) => t.collection === 'weeding_events'), false);
  assert.equal(targets[0].id, 'global-3');
});
