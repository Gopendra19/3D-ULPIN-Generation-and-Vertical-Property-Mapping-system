// ---------------------------------------------------------------------------
// Single source of truth for the object/action names that come out of the
// Blender file (confirmed by inspecting the .blend's internal name tables).
//
// If you rename anything in Blender before re-exporting, update it here —
// nowhere else in the app hardcodes these strings.
// ---------------------------------------------------------------------------

export const FLOOR_IDS = [
  "GROUND_FLOOR",
  "FIRST_FLOOR",
  "SECOND_FLOOR",
  "THIRD_FLOOR",
];

export const ROOF_ID = "ROOF";

// Each floor's parent object carries its own Action, named "<FLOOR_ID>Action".
// This is the animation we drive for the explode / reassemble feature.
export function floorActionName(floorId) {
  return `${floorId}Action`;
}

// Each floor has a dedicated highlight mesh + material for click feedback,
// e.g. "GROUND_FLOOR_Highlight" using material "MAT_Highlight_GROUND_FLOOR".
export function highlightObjectName(floorId) {
  return `${floorId}_Highlight`;
}

export const CAMERA_OBJECT_NAME = "CAMERA";
export const CAMERA_TARGET_OBJECT_NAME = "CAMERA_TARGET";
export const CAMERA_ACTION_NAME = "CAMERAAction";
export const CAMERA_TARGET_ACTION_NAME = "CAMERA_TARGETAction";

export const MODEL_URL = "/models/building.glb";
