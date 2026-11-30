// Helpers shared by the procedural 3D scene.
// Scene units = metres (same as the Blender file). Blender axes are used
// inside the scene (X = width, Y = depth, Z = up) — see ProceduralBuilding.

export const M = 0.3048; // 1 ft in metres

const COLORS = [
  [/living|hall|lounge|drawing/i, "#f2c28b"],
  [/kitchen|pantry/i, "#f3d77a"],
  [/dining/i, "#e6a77a"],
  [/master|bed/i, "#8fbcf0"],
  [/bath|toilet|wc|washroom/i, "#7dd6d2"],
  [/study|office|work/i, "#b5a9f5"],
  [/pooja|puja|temple/i, "#f5a9c4"],
  [/balcony|terrace|garden|lawn/i, "#9bd69e"],
  [/store|utility|laundry/i, "#b9bec7"],
  [/parking|garage|porch/i, "#9aa5b3"],
  [/passage|common|corridor|stair|lobby/i, "#d4d8de"],
];

export function roomColor(name = "") {
  for (const [re, c] of COLORS) if (re.test(name)) return c;
  return "#b4c3d9";
}

/** Outer size [x, y] of one floor in metres. Uses the entered length x width (ft). */
export function buildingDims(floor) {
  if (floor.lengthFt && floor.widthFt) return [floor.lengthFt * M, floor.widthFt * M];
  // old saved records that only have an area
  const areaM2 = (floor.areaSqFt || 1200) * 0.092903;
  const y = Math.sqrt(areaM2 * 1.04);
  return [areaM2 / y, y];
}

export function floorAreaSqFt(floor) {
  if (floor.lengthFt && floor.widthFt) return floor.lengthFt * floor.widthFt;
  return floor.areaSqFt || 0;
}

function slice(items, x, y, w, d, out) {
  if (items.length === 1) {
    out.push({ room: items[0], x, y, w, d });
    return;
  }
  const total = items.reduce((s, r) => s + r._a, 0);
  let acc = 0;
  let k = 0;
  while (k < items.length - 1 && acc + items[k]._a / 2 < total / 2) {
    acc += items[k]._a;
    k++;
  }
  if (k === 0) {
    acc = items[0]._a;
    k = 1;
  }
  const frac = acc / total;
  const a = items.slice(0, k);
  const b = items.slice(k);
  if (w >= d) {
    slice(a, x, y, w * frac, d, out);
    slice(b, x + w * frac, y, w * (1 - frac), d, out);
  } else {
    slice(a, x, y, w, d * frac, out);
    slice(b, x, y + d * frac, w, d * (1 - frac), out);
  }
}

/**
 * Rooms laid out exactly as entered (no invented rooms). Their combined area is
 * drawn to scale inside the w x d floor; any unassigned area stays as bare floor.
 * Returns [{room,cx,cy,w,d}] centred on (0,0).
 */
export function layoutRooms(floor, w, d) {
  const rooms = (floor.rooms || []).map((r) => ({ ...r, _a: Math.max(r.areaSqFt || 1, 1) }));
  if (!rooms.length) return [];
  const total = rooms.reduce((s, r) => s + r._a, 0);
  const area = floorAreaSqFt(floor) || total;
  const frac = Math.min(1, total / area);
  rooms.sort((a, b) => b._a - a._a);

  let rx = -w / 2, ry = -d / 2, rw = w, rd = d;
  if (w >= d) rw = w * frac;
  else rd = d * frac;

  const out = [];
  slice(rooms, rx, ry, rw, rd, out);
  return out.map((o) => ({ room: o.room, cx: o.x + o.w / 2, cy: o.y + o.d / 2, w: o.w, d: o.d }));
}