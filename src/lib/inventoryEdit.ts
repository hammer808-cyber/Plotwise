/**
 * Fields for an inventory plant edit.
 * Absent assignment fields must be omitted: Firestore's client throws on
 * `undefined`, which rejects the entire update (name and notes included).
 */
export interface InventoryPlantEdit {
  name: string;
  scientific?: string | null;
  type?: string | null;
  waterFreq?: string | null;
  sunExposure?: string | null;
  notes?: string | null;
  plotId?: string | null;
  planterId?: string | null;
}

export function buildInventoryPlantUpdate(plant: InventoryPlantEdit): Record<string, unknown> {
  const data: Record<string, unknown> = {
    name: plant.name,
    scientific: plant.scientific || '',
    notes: plant.notes || '',
  };
  if (plant.type != null) data.type = plant.type;
  if (plant.waterFreq != null) data.waterFreq = plant.waterFreq;
  if (plant.sunExposure != null) data.sunExposure = plant.sunExposure;
  // null is a real "unassigned" value. undefined means the document never
  // had the field — leave it alone instead of sending undefined.
  if (plant.plotId !== undefined) data.plotId = plant.plotId;
  if (plant.planterId !== undefined) data.planterId = plant.planterId;
  return data;
}
