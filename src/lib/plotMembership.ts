import { arrayRemove, deleteField, type FieldValue } from 'firebase/firestore';

/**
 * Remove one uid from a shared plot without rewriting the member lists.
 *
 * A read-modify-write of collaboratorUids / collaboratorNames loses any
 * join or leave that commits between the read and the write: the stale
 * snapshot is stored whole and the other change disappears. arrayRemove
 * and a single map-key delete apply on the server against the current
 * document, so concurrent membership updates are kept.
 *
 * The resulting document still matches isSelfLeave (self) and the owner
 * update rule (removing someone else).
 */
export function leavePlotPatch(uid: string): Record<string, FieldValue> {
  return {
    collaboratorUids: arrayRemove(uid),
    [`collaboratorNames.${uid}`]: deleteField(),
  };
}
