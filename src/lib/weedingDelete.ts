/**
 * The weeding page lists `global_events` rows (eventType Weeding).
 * Those document ids are not `weeding_events` ids. Delete the row the
 * gardener sees, plus the category record logEvent linked via sourceId.
 */
export interface WeedingListEvent {
  id: string;
  sourceId?: string | null;
  sourceCategory?: string | null;
}

export function weedingRecordsToDelete(
  event: WeedingListEvent
): { collection: string; id: string }[] {
  const targets = [{ collection: 'global_events', id: event.id }];
  if (
    event.sourceCategory === 'weeding_events' &&
    typeof event.sourceId === 'string' &&
    event.sourceId.length > 0 &&
    event.sourceId !== event.id
  ) {
    targets.push({ collection: 'weeding_events', id: event.sourceId });
  }
  return targets;
}
