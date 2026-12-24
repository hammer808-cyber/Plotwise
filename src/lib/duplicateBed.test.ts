import { pickDuplicateSpot } from './bedPlacement';

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}

const originBed = { gridPosition: { x: 0, y: 0 }, size: { w: 4, h: 2 } };

// Callers omit the source bed from siblings. The copy must still not land on it.
const nextToOrigin = pickDuplicateSpot(originBed, [], 30, 20);
assert(nextToOrigin, 'expected a free spot beside the origin bed');
assert(
  nextToOrigin!.x !== 0 || nextToOrigin!.y !== 0,
  `copy stacked on the source bed at (${nextToOrigin!.x}, ${nextToOrigin!.y})`
);
assert(nextToOrigin!.x === 4 && nextToOrigin!.y === 0, `expected (4, 0), got (${nextToOrigin!.x}, ${nextToOrigin!.y})`);

// Including the source in siblings must not change the result.
const withSourceListed = pickDuplicateSpot(originBed, [originBed], 30, 20);
assert(
  withSourceListed?.x === nextToOrigin!.x && withSourceListed?.y === nextToOrigin!.y,
  'listing the source bed twice should not change the chosen spot'
);

// A neighbor to the right of the origin bed pushes the copy further along.
const neighbor = { gridPosition: { x: 4, y: 0 }, size: { w: 4, h: 2 } };
const afterNeighbor = pickDuplicateSpot(originBed, [neighbor], 30, 20);
assert(afterNeighbor?.x === 8 && afterNeighbor?.y === 0, `expected (8, 0), got (${afterNeighbor?.x}, ${afterNeighbor?.y})`);

// No room left: 4x2 bed in a 4x2 plot cannot be copied.
const full = pickDuplicateSpot(originBed, [], 4, 2);
assert(full === null, 'full plot should refuse the copy');

console.log('duplicateBed placement tests passed');
