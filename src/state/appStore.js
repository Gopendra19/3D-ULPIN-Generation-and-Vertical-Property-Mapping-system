import { create } from "zustand";

/**
 * Central app state.
 *
 * "screen" drives top-level navigation:
 *   start -> buildingSearch -> buildingView
 *   start -> map -> buildingView
 *   start -> addProperty -> (saved) -> buildingView / map
 */
export const useAppStore = create((set, get) => ({
  screen: "start", // start | buildingSearch | buildingView | map | addProperty

  // (old 2D land flow removed — land and building are now one record with one ULPIN)
  ulpin: null,

  // ---- Building flow ----
  propertyQuery: null,
  property: null,
  previousScreen: "start", // where "Back" in the 3D view should go

  // ---- Map / add-property helpers ----
  mapFocusId: null, // property id the map should zoom to
  addDraft: null, // { address, lat, lng } to prefill the add form

  // ---- 3D building interaction ----
  isExploded: false,
  selectedFloorId: null,
  selectedRoomId: null,
  hasEnteredBuilding: false,
  showSurroundings: true, // roads / neighbouring plots around the property

  goToStart: () =>
    set({
      screen: "start",
      ulpin: null,
      propertyQuery: null,
      property: null,
      mapFocusId: null,
      addDraft: null,
      isExploded: false,
      selectedFloorId: null,
      selectedRoomId: null,
      hasEnteredBuilding: false,
    }),

  goToBuildingSearch: () => set({ screen: "buildingSearch" }),
  goToMap: (focusId = null) => set({ screen: "map", mapFocusId: focusId }),
  goToAddProperty: (draft = null) => set({ screen: "addProperty", addDraft: draft }),

  submitPropertyQuery: (query, propertyRecord) =>
    set({
      propertyQuery: query,
      property: propertyRecord,
      screen: "buildingView",
      isExploded: false,
      selectedFloorId: null,
      selectedRoomId: null,
      hasEnteredBuilding: false,
    }),

  selectFloor: (floorId) =>
    set((s) => ({
      selectedFloorId: s.selectedFloorId === floorId ? null : floorId,
      selectedRoomId: null,
    })),

  selectRoom: (roomId) => set({ selectedRoomId: roomId }),

  toggleExplode: () =>
    set((s) => ({ isExploded: !s.isExploded, selectedRoomId: null })),

  toggleSurroundings: () => set((s) => ({ showSurroundings: !s.showSurroundings })),

  enterBuilding: () => set({ hasEnteredBuilding: true }),
  exitBuilding: () =>
    set({ hasEnteredBuilding: false, selectedFloorId: null, selectedRoomId: null }),
}));