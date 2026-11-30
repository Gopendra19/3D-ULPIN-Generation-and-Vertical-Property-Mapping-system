// ---------------------------------------------------------------------------
// Property storage + search.
//
// Buildings added through the "ADD MY BUILDING" form are saved in this
// browser's localStorage (so they survive refresh / restart of the app).
// The built-in demo building (properties.json, building no. 42) is always
// available too.
//
// Later, to make data available to everyone, replace the functions that touch
// localStorage (loadUserProperties / writeUser) with calls to a backend such
// as Supabase — nothing else in the app needs to change.
// ---------------------------------------------------------------------------
import seed from "./properties.json";

const KEY = "ulpin_user_properties_v1";

export function loadUserProperties() {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeUser(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function getAllProperties() {
  return [...loadUserProperties(), ...seed];
}

const compact = (s) => String(s ?? "").toLowerCase().replace(/[^a-z0-9\u0900-\u097f]/g, "");
const words = (s) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);

const STATE_CODE = {
  Rajasthan: "08",
  Maharashtra: "27",
  Karnataka: "29",
  "Uttar Pradesh": "09",
  "Madhya Pradesh": "23",
  Delhi: "07",
  Gujarat: "24",
};

// small deterministic hash -> 12 digits
function hash12(str) {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const n = 4294967296 * (2097151 & h2) + (h1 >>> 0);
  return String(n % 1e12).padStart(12, "0");
}

/**
 * Demo ULPIN (14 digits) = state code + 12 digits made from
 * state + district + village + khasra number.
 * Same land -> always the same ULPIN, for the land AND the building on it.
 */
export function ulpinFor({ state, district, village, khasra }) {
  const key = [state, district, village, khasra].map(compact).join("|");
  return (STATE_CODE[state] || "00") + hash12(key);
}

export function ulpinExists(ulpin) {
  return getAllProperties().some((p) => compact(p.ulpin) === compact(ulpin));
}

/** "Building 17" / "Khasra 245/2" / property id */
export function propertyTitle(p) {
  if (p.buildingNumber) return `Building ${p.buildingNumber}`;
  if (p.khasraNumber) return `Khasra ${p.khasraNumber}`;
  return p.propertyId || "Property";
}

export function addUserProperty(property) {
  const list = loadUserProperties();
  list.unshift(property);
  return writeUser(list);
}

export function deleteUserProperty(id) {
  return writeUser(loadUserProperties().filter((p) => p.id !== id));
}

/**
 * Finds buildings by ULPIN, Property ID, building number or any part of the
 * address (every word you type must appear in the address).
 */
export function searchProperties(text) {
  const c = compact(text);
  if (!c) return [];
  const all = getAllProperties();

  const exact = all.filter(
    (p) => compact(p.ulpin) === c || compact(p.propertyId) === c || compact(p.buildingNumber) === c || compact(p.khasraNumber) === c
  );

  const ws = words(text);
  const byAddress = all.filter((p) => {
    const hay = words(`${p.address} ${p.buildingNumber || ""} ${p.khasraNumber || ""} ${p.village || ""} ${p.city || ""} ${p.district || ""} ${p.ulpin}`).join(" ");
    return ws.every((w) => hay.includes(w));
  });

  const seen = new Set();
  return [...exact, ...byAddress].filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)));
}

/** Looks an address up on OpenStreetMap (Nominatim). Returns {lat,lng,label} or null. */
export async function geocode(text) {
  try {
    const url =
      "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=" +
      encodeURIComponent(text);
    const res = await fetch(url, { headers: { Accept: "application/json" } });
    const data = await res.json();
    if (!data.length) return null;
    return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon), label: data[0].display_name };
  } catch {
    return null;
  }
}

export function exportBackup() {
  return JSON.stringify(loadUserProperties(), null, 2);
}

export function importBackup(jsonText) {
  const incoming = JSON.parse(jsonText);
  if (!Array.isArray(incoming)) throw new Error("Invalid file");
  const current = loadUserProperties();
  const ids = new Set(current.map((p) => p.id));
  const merged = [...incoming.filter((p) => p && p.id && !ids.has(p.id)), ...current];
  writeUser(merged);
  return merged.length - current.length;
}