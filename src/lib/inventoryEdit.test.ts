import assert from 'node:assert/strict';
import test from 'node:test';
import { buildInventoryPlantUpdate } from './inventoryEdit.ts';

test('omits assignment fields that were never stored', () => {
  const data = buildInventoryPlantUpdate({
    name: 'Basil',
    scientific: 'Ocimum basilicum',
    type: 'Herb',
    waterFreq: 'Regular',
    sunExposure: 'Full Sun',
    notes: 'Pinch flowers',
    plotId: 'plot-1',
  });
  assert.equal(data.name, 'Basil');
  assert.equal(data.plotId, 'plot-1');
  assert.equal('planterId' in data, false);
  assert.equal(Object.values(data).includes(undefined), false);
});

test('omits both assignment fields when the plant is not on a plot', () => {
  const data = buildInventoryPlantUpdate({
    name: 'Mint',
    type: 'Herb',
  });
  assert.equal('plotId' in data, false);
  assert.equal('planterId' in data, false);
  assert.equal(data.scientific, '');
  assert.equal(data.notes, '');
});

test('keeps an explicit null bed so the plant can leave a bed', () => {
  const data = buildInventoryPlantUpdate({
    name: 'Basil',
    type: 'Herb',
    plotId: 'plot-1',
    planterId: null,
  });
  assert.equal(data.plotId, 'plot-1');
  assert.equal(data.planterId, null);
});
