# 3D ULPIN & Vertical Property Mapping System

SIH prototype — React + `react-three-fiber` (Three.js) + Zustand, built around
your Blender building model.

## Run it

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. Works immediately — the 3D viewer shows a
temporary wireframe placeholder box until you drop in your real model (see
below), so you can already click through the whole app flow.

## Add your Blender model

1. In Blender: `File > Export > glTF 2.0`, format **glTF Binary (.glb)**,
   with **Animation** export on (all actions as separate clips, not merged),
   **+Y Up** on, **Apply Modifiers** on.
2. Save the result as `public/models/building.glb`.
3. Reload the app — the real model replaces the placeholder automatically,
   and floor click-selection / highlight / explode start working against it.

## What's implemented (Module 1)

- Start screen → LAND / BUILDING choice
- **Land flow:** intake form → mock ULPIN generation → 3D viewer + land
  details panel
- **Building flow:** search by ULPIN or address → 3D viewer with:
  - Left panel: floor list (Ground/First/Second/Third), Explode/Reassemble
  - Clicking a floor **in the 3D view itself** or in the left list selects
    it, shows its per-floor highlight mesh, and opens its details
  - Right panel: property details → floor details → room details, drilling
    down as you click
  - `EXPLODE FLOORS` / `REASSEMBLE BUILDING` scrub each floor's own
    `<FLOOR>Action` clip from your Blender file to its start/end frame —
    confirm in Blender that each floor's action really is the vertical
    separation before relying on this in a live demo
  - `ENTER BUILDING` is present but only flips a placeholder state for now

## Not built yet (next modules)

- Animated camera fly-through on "Enter Building" (needs the `CAMERA` /
  `CAMERA_TARGET` actions wired to a dedicated animation controller,
  triggered rather than autoplaying)
- The 3D "info card" / "ULPIN card" / "location pin" overlay groups already
  in your Blender file (`GRPROPERTY_INFORMATION`, `GRULPIN_LABEL`,
  `GRLOCATION_MARKER`) aren't triggered yet — right now those details show
  as plain HTML panels only
- Owner detail / document viewer modals (currently disabled buttons)
- Swapping `src/data/mockULPIN.js` for a real ULPIN/property API

## Where things live

```
src/
  state/appStore.js       Zustand store — all navigation + selection state
  data/mockULPIN.js        Mock ULPIN/property data (swap this for a real API later)
  three/
    blenderNaming.js       Every object/action name from the .blend, in one place
    Model.jsx              Loads building.glb, wires floor click + highlight + explode
    SceneViewer.jsx         Canvas/lighting/orbit controls + missing-model fallback
    PlaceholderScene.jsx   Temporary dev-only placeholder (never shown once glb exists)
  screens/                 One file per screen in the flow
```
