import React, { useState } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import icon from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";
import { useAppStore } from "../state/appStore.js";
import {
  addUserProperty,
  deleteUserProperty,
  exportBackup,
  geocode,
  getAllProperties,
  importBackup,
  loadUserProperties,
  propertyTitle,
  ulpinFor,
} from "../data/propertyStore.js";

L.Icon.Default.mergeOptions({ iconUrl: icon, shadowUrl: shadow });

const FLOOR_NAMES = [
  ["GROUND_FLOOR", "Ground Floor"],
  ["FIRST_FLOOR", "First Floor"],
  ["SECOND_FLOOR", "Second Floor"],
  ["THIRD_FLOOR", "Third Floor"],
  ["FOURTH_FLOOR", "Fourth Floor"],
  ["FIFTH_FLOOR", "Fifth Floor"],
  ["SIXTH_FLOOR", "Sixth Floor"],
  ["SEVENTH_FLOOR", "Seventh Floor"],
];

const ROOM_PRESETS = [
  "Living Room", "Dining Area", "Kitchen", "Master Bedroom", "Bedroom", "Bathroom",
  "Pooja Room", "Study Room", "Store Room", "Balcony", "Terrace", "Porch", "Passage",
];

const num = (v) => Number(v) || 0;
const row2 = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 };
const row3 = { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 };
const inputStyle = { padding: 8, borderRadius: 6, border: "1px solid #223042", background: "#17202c", color: "#e8edf2" };
const chip = {
  padding: "3px 9px", borderRadius: 12, border: "1px solid #223042", background: "transparent",
  color: "#9fb0c2", fontSize: 11, cursor: "pointer", marginRight: 6, marginBottom: 6,
};
const newFloor = () => ({ lengthFt: "", widthFt: "", heightFt: "10", rooms: [] });

function FlyTo({ pos, k }) {
  const map = useMap();
  React.useEffect(() => {
    if (pos) map.flyTo(pos, 17);
  }, [k]);
  return null;
}

function Picker({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function AddProperty() {
  const draft = useAppStore((s) => s.addDraft);
  const goToStart = useAppStore((s) => s.goToStart);
  const goToMap = useAppStore((s) => s.goToMap);
  const submitPropertyQuery = useAppStore((s) => s.submitPropertyQuery);

  const [view, setView] = useState("form"); // form | saved | done
  const [saved, setSaved] = useState(null);
  const [errors, setErrors] = useState([]);
  const [geoMsg, setGeoMsg] = useState("");
  const [flyKey, setFlyKey] = useState(0);
  const [mine, setMine] = useState(() => loadUserProperties());

  const [form, setForm] = useState({
    state: "Rajasthan",
    district: "Jaipur",
    village: "",
    address: draft?.address || "",
    khasra: "",
    ownerName: "",
    plotLengthFt: "",
    plotWidthFt: "",
    hasBuilding: false,
    buildingNumber: "",
    propertyType: "Residential — Independent House",
    constructionYear: "",
    lat: draft?.lat ?? "",
    lng: draft?.lng ?? "",
  });
  const [floors, setFloors] = useState([newFloor()]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setFloor = (i, patch) => setFloors((fs) => fs.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const setRoom = (i, k, patch) =>
    setFloors((fs) =>
      fs.map((f, j) => (j === i ? { ...f, rooms: f.rooms.map((r, m) => (m === k ? { ...r, ...patch } : r)) } : f))
    );
  const addRoom = (i, name = "") =>
    setFloors((fs) => fs.map((f, j) => (j === i ? { ...f, rooms: [...f.rooms, { name, areaSqFt: "" }] } : f)));
  const removeRoom = (i, k) =>
    setFloors((fs) => fs.map((f, j) => (j === i ? { ...f, rooms: f.rooms.filter((_, m) => m !== k) } : f)));
  const addFloor = () => setFloors((fs) => (fs.length >= FLOOR_NAMES.length ? fs : [...fs, newFloor()]));
  const removeFloor = () => setFloors((fs) => (fs.length > 1 ? fs.slice(0, -1) : fs));
  const copyPrev = (i) =>
    setFloors((fs) => fs.map((f, j) => (j === i && i > 0 ? { ...fs[i - 1], rooms: fs[i - 1].rooms.map((r) => ({ ...r })) } : f)));

  async function findLocation() {
    const text = [form.address, form.village, form.district, form.state].filter(Boolean).join(", ");
    setGeoMsg("Dhundh rahe hain...");
    const geo = await geocode(text);
    if (geo) {
      set("lat", geo.lat.toFixed(6));
      set("lng", geo.lng.toFixed(6));
      setFlyKey((k) => k + 1);
      setGeoMsg("Location mil gayi — map par click karke pin sahi jagah adjust kar sakte ho.");
    } else {
      setGeoMsg("Address se location nahi mili. Map par seedha click karke pin lagao.");
    }
  }

  const ulpinPreview =
    form.district.trim() && form.village.trim() && form.khasra.trim()
      ? ulpinFor({ state: form.state, district: form.district, village: form.village, khasra: form.khasra })
      : null;

  function validate() {
    const e = [];
    if (!form.district.trim()) e.push("District likho.");
    if (!form.village.trim()) e.push("City / Village likho.");
    if (!form.address.trim()) e.push("Address likho.");
    if (!form.khasra.trim()) e.push("Survey / Khasra number likho.");
    if (!form.ownerName.trim()) e.push("Owner ka naam likho.");
    if (num(form.plotLengthFt) <= 0) e.push("Plot ki length (ft) likho.");
    if (num(form.plotWidthFt) <= 0) e.push("Plot ki width (ft) likho.");
    if (!form.lat || !form.lng) e.push("Map par location chuno (pin lagao).");

    if (ulpinPreview && getAllProperties().some((p) => p.ulpin === ulpinPreview)) {
      e.push(`Is khasra par property pehle se registered hai (ULPIN ${ulpinPreview}). Search karke dekho.`);
    }

    if (form.hasBuilding) {
      floors.forEach((f, i) => {
        const nm = FLOOR_NAMES[i][1];
        if (num(f.lengthFt) <= 0 || num(f.widthFt) <= 0) e.push(`${nm}: length aur width (ft) likho.`);
        if (num(f.heightFt) <= 0) e.push(`${nm}: height (ft) likho.`);
        if (num(f.lengthFt) > num(form.plotLengthFt) || num(f.widthFt) > num(form.plotWidthFt)) {
          if (num(form.plotLengthFt) > 0 && num(form.plotWidthFt) > 0)
            e.push(`${nm}: floor plot (${form.plotLengthFt}×${form.plotWidthFt} ft) se bada hai.`);
        }
        const area = num(f.lengthFt) * num(f.widthFt);
        const sum = f.rooms.reduce((s, r) => s + num(r.areaSqFt), 0);
        f.rooms.forEach((r) => {
          if (r.name.trim() && num(r.areaSqFt) <= 0) e.push(`${nm}: "${r.name}" ka area likho.`);
          if (!r.name.trim() && num(r.areaSqFt) > 0) e.push(`${nm}: ek room ka naam likho.`);
        });
        if (area > 0 && sum > area) e.push(`${nm}: rooms ka total (${sum}) floor area (${area} sq.ft) se zyada hai.`);
      });
    }
    return e;
  }

  function save() {
    const e = validate();
    setErrors(e);
    if (e.length) return;

    const ulpin = ulpinFor({ state: form.state, district: form.district, village: form.village, khasra: form.khasra });
    const plotL = num(form.plotLengthFt);
    const plotW = num(form.plotWidthFt);

    const fl = form.hasBuilding
      ? floors.map((f, i) => {
          const [fid, label] = FLOOR_NAMES[i];
          return {
            id: fid,
            label,
            lengthFt: num(f.lengthFt),
            widthFt: num(f.widthFt),
            heightFt: num(f.heightFt),
            areaSqFt: num(f.lengthFt) * num(f.widthFt),
            usage: form.propertyType.split("—")[0].trim(),
            rooms: f.rooms
              .filter((r) => r.name.trim())
              .map((r, k) => ({ id: `${fid.toLowerCase()}-r${k}`, name: r.name.trim(), areaSqFt: num(r.areaSqFt) })),
          };
        })
      : [];

    const property = {
      id: `U${Date.now()}`,
      isUser: true,
      isDemoUlpin: true,
      createdAt: new Date().toISOString(),
      propertyId: `PROP-${ulpin.slice(-6)}`,
      ulpin,
      khasraNumber: form.khasra.trim(),
      buildingNumber: form.hasBuilding ? form.buildingNumber.trim() : "",
      address: form.address.trim(),
      village: form.village.trim(),
      city: form.village.trim(),
      district: form.district.trim(),
      state: form.state,
      lat: parseFloat(form.lat),
      lng: parseFloat(form.lng),
      ownerName: form.ownerName.trim(),
      propertyType: form.hasBuilding ? form.propertyType : "Vacant Land",
      plotLengthFt: plotL,
      plotWidthFt: plotW,
      plotAreaSqFt: plotL * plotW,
      builtUpAreaSqFt: fl.reduce((s, f) => s + f.areaSqFt, 0),
      numberOfFloors: fl.length,
      constructionYear: form.hasBuilding ? form.constructionYear || "—" : "—",
      registrationStatus: "Registered — Demo Record",
      landStatus: "Declared by owner — Demo Record",
      verificationStatus: "Unverified (owner submitted)",
      floors: fl,
    };

    if (!addUserProperty(property)) {
      setErrors(["Browser ne data save nahi kiya (storage full ya blocked)."]);
      return;
    }
    setMine(loadUserProperties());
    setSaved(property);
    setView("done");
  }

  function resetForm() {
    setSaved(null);
    setErrors([]);
    setGeoMsg("");
    setFloors([newFloor()]);
    setForm((f) => ({
      ...f, village: "", address: "", khasra: "", ownerName: "", plotLengthFt: "", plotWidthFt: "",
      hasBuilding: false, buildingNumber: "", constructionYear: "", lat: "", lng: "",
    }));
    setView("form");
  }

  function download() {
    const blob = new Blob([exportBackup()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "my-properties-backup.json";
    a.click();
  }

  function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const n = importBackup(String(reader.result));
        setMine(loadUserProperties());
        alert(`${n} property import hui.`);
      } catch {
        alert("File sahi nahi hai.");
      }
    };
    reader.readAsText(file);
  }

  const wrap = { maxWidth: 760, margin: "24px auto", borderRight: "none", width: "100%" };
  const tab = (id, label) => (
    <button
      onClick={() => setView(id)}
      style={{
        padding: "7px 14px", borderRadius: 7, marginRight: 8, cursor: "pointer", fontSize: 12.5,
        border: "1px solid " + (view === id ? "#3ea6ff" : "#223042"),
        background: view === id ? "#1f4a66" : "transparent", color: "#e8edf2",
      }}
    >
      {label}
    </button>
  );
  const tabs = (
    <div style={{ marginBottom: 16 }}>
      {tab("form", "➕ Add property")}
      {tab("saved", `📋 My properties (${mine.length})`)}
    </div>
  );

  // ------------------------------------------------------------------ done
  if (view === "done" && saved) {
    const hasF = saved.floors.length > 0;
    return (
      <div className="dashboard" style={{ gridTemplateColumns: "1fr" }}>
        <div className="panel-left" style={{ ...wrap, maxWidth: 520 }}>
          <p className="section-label">Property saved ✓</p>
          <div className="ulpin-card" style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11, color: "var(--text-low)" }}>
              ULPIN (land + building ka same) <span className="demo-tag">DEMO</span>
            </div>
            <div className="code">{saved.ulpin}</div>
            <div style={{ fontSize: 12, color: "var(--text-mid)", marginTop: 6 }}>
              {propertyTitle(saved)} — {saved.address}
            </div>
            <div style={{ fontSize: 12, color: "var(--text-mid)" }}>
              {hasF ? `${saved.floors.length} floor building` : "Khali zameen"} · Plot {saved.plotLengthFt}×{saved.plotWidthFt} ft
            </div>
          </div>
          <p style={{ fontSize: 12, color: "var(--text-mid)" }}>
            Is ULPIN, khasra number ya address se search karke ye property dekh sakte ho. Ye ULPIN demo hai (official nahi).
          </p>
          <button className="btn-primary" onClick={() => submitPropertyQuery({ mode: "ulpin", value: saved.ulpin }, saved)}>
            {hasF ? "🏢 3D me dekho" : "🗺️ 3D me plot dekho"}
          </button>
          <button className="btn-secondary" onClick={() => goToMap(saved.id)}>📍 Map par dekho</button>
          <button className="btn-secondary" onClick={resetForm}>➕ Ek aur property add karo</button>
          <button className="btn-secondary" onClick={goToStart}>Home</button>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------- saved
  if (view === "saved") {
    return (
      <div className="dashboard" style={{ gridTemplateColumns: "1fr" }}>
        <div className="panel-left" style={wrap}>
          <button className="back-link" onClick={goToStart}>← Back</button>
          {tabs}

          {mine.length === 0 && <div className="empty-state">Abhi tak koi property add nahi hui.</div>}
          {mine.map((p) => (
            <div key={p.id} className="ulpin-card" style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 13 }}>{propertyTitle(p)} — {p.address}</div>
              <div style={{ fontSize: 11, color: "var(--text-low)", margin: "4px 0 8px" }}>
                ULPIN: {p.ulpin} · {p.floors.length ? `${p.floors.length} floors` : "khali zameen"} · Owner: {p.ownerName}
              </div>
              <button className="action-btn" onClick={() => submitPropertyQuery({ mode: "ulpin", value: p.ulpin }, p)}>🏢 3D me dekho</button>
              <button className="action-btn" onClick={() => goToMap(p.id)}>📍 Map par dekho</button>
              <button
                className="action-btn"
                onClick={() => {
                  if (confirm("Is property ko delete karein?")) {
                    deleteUserProperty(p.id);
                    setMine(loadUserProperties());
                  }
                }}
              >
                🗑️ Delete
              </button>
            </div>
          ))}

          <p className="section-label" style={{ marginTop: 20 }}>Backup</p>
          <p style={{ fontSize: 11.5, color: "var(--text-low)" }}>
            Data sirf is browser me save hai. Dusre laptop par le jaane ke liye backup download karo aur wahan import karo.
          </p>
          <button className="btn-secondary" onClick={download}>⬇️ Backup download karo</button>
          <label className="btn-secondary" style={{ display: "block", textAlign: "center", cursor: "pointer" }}>
            ⬆️ Backup import karo
            <input type="file" accept="application/json" onChange={upload} style={{ display: "none" }} />
          </label>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------ form
  const mapCenter = form.lat && form.lng ? [parseFloat(form.lat), parseFloat(form.lng)] : [26.9124, 75.7873];

  return (
    <div className="dashboard" style={{ gridTemplateColumns: "1fr" }}>
      <div className="panel-left" style={wrap}>
        <button className="back-link" onClick={goToStart}>← Back</button>
        {tabs}

        <p className="section-label">1. Land record</p>
        <div style={row2}>
          <div className="field">
            <label>State *</label>
            <select value={form.state} onChange={(e) => set("state", e.target.value)}>
              <option>Rajasthan</option><option>Maharashtra</option><option>Karnataka</option>
              <option>Uttar Pradesh</option><option>Madhya Pradesh</option><option>Delhi</option><option>Gujarat</option>
            </select>
          </div>
          <div className="field">
            <label>District *</label>
            <input value={form.district} onChange={(e) => set("district", e.target.value)} placeholder="e.g. Jaipur" />
          </div>
          <div className="field">
            <label>City / Village *</label>
            <input value={form.village} onChange={(e) => set("village", e.target.value)} placeholder="e.g. Sanganer" />
          </div>
          <div className="field">
            <label>Survey / Khasra number *</label>
            <input value={form.khasra} onChange={(e) => set("khasra", e.target.value)} placeholder="e.g. 245/2" />
          </div>
        </div>
        <div className="field">
          <label>Location / Address * (plot / street / landmark)</label>
          <input value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="e.g. Plot 17, Shyam Nagar, Sodala" />
        </div>
        <div style={row3}>
          <div className="field">
            <label>Plot length (ft) *</label>
            <input type="number" value={form.plotLengthFt} onChange={(e) => set("plotLengthFt", e.target.value)} />
          </div>
          <div className="field">
            <label>Plot width (ft) *</label>
            <input type="number" value={form.plotWidthFt} onChange={(e) => set("plotWidthFt", e.target.value)} />
          </div>
          <div className="field">
            <label>Owner name *</label>
            <input value={form.ownerName} onChange={(e) => set("ownerName", e.target.value)} placeholder="Owner full name" />
          </div>
        </div>

        <div className="ulpin-card" style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: "var(--text-low)" }}>
            ULPIN (state + district + village + khasra se banta hai) <span className="demo-tag">DEMO</span>
          </div>
          <div className="code" style={{ fontSize: 15 }}>{ulpinPreview || "— district, village aur khasra bharo —"}</div>
          <div style={{ fontSize: 11, color: "var(--text-low)", marginTop: 4 }}>
            Land aur us par bani building ka yahi ek ULPIN rahega.
          </div>
        </div>

        <p className="section-label">2. Location (map par pin lagao) *</p>
        <button className="btn-secondary" style={{ marginTop: 0, marginBottom: 8 }} onClick={findLocation}>
          🔎 Address se location dhundo
        </button>
        {geoMsg && <div style={{ fontSize: 11.5, color: "var(--text-mid)", marginBottom: 8 }}>{geoMsg}</div>}
        <div style={{ height: 260, borderRadius: 8, overflow: "hidden", marginBottom: 8 }}>
          <MapContainer center={mapCenter} zoom={form.lat ? 17 : 12} style={{ height: "100%" }}>
            <TileLayer attribution="© OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Picker onPick={(la, ln) => { set("lat", la.toFixed(6)); set("lng", ln.toFixed(6)); }} />
            <FlyTo pos={mapCenter} k={flyKey} />
            {form.lat && form.lng && <Marker position={[parseFloat(form.lat), parseFloat(form.lng)]} />}
          </MapContainer>
        </div>
        <div style={row2}>
          <div className="field"><label>Latitude</label><input value={form.lat} onChange={(e) => set("lat", e.target.value)} /></div>
          <div className="field"><label>Longitude</label><input value={form.lng} onChange={(e) => set("lng", e.target.value)} /></div>
        </div>

        <p className="section-label" style={{ marginTop: 8 }}>3. Is zameen par building hai?</p>
        <div style={{ marginBottom: 14 }}>
          <button
            onClick={() => set("hasBuilding", false)}
            style={{ ...chip, padding: "7px 14px", fontSize: 12.5, borderColor: !form.hasBuilding ? "#3ea6ff" : "#223042", color: "#e8edf2", background: !form.hasBuilding ? "#1f4a66" : "transparent" }}
          >
            Nahi — khali zameen
          </button>
          <button
            onClick={() => set("hasBuilding", true)}
            style={{ ...chip, padding: "7px 14px", fontSize: 12.5, borderColor: form.hasBuilding ? "#3ea6ff" : "#223042", color: "#e8edf2", background: form.hasBuilding ? "#1f4a66" : "transparent" }}
          >
            Haan — building bani hai
          </button>
        </div>

        {form.hasBuilding && (
          <>
            <div style={row3}>
              <div className="field">
                <label>Building / House number</label>
                <input value={form.buildingNumber} onChange={(e) => set("buildingNumber", e.target.value)} placeholder="e.g. 17" />
              </div>
              <div className="field">
                <label>Property type</label>
                <select value={form.propertyType} onChange={(e) => set("propertyType", e.target.value)}>
                  <option>Residential — Independent House</option>
                  <option>Residential — Apartment Building</option>
                  <option>Commercial</option>
                  <option>Mixed Use</option>
                </select>
              </div>
              <div className="field">
                <label>Construction year</label>
                <input type="number" value={form.constructionYear} onChange={(e) => set("constructionYear", e.target.value)} placeholder="e.g. 2015" />
              </div>
            </div>

            <p className="section-label">4. Floors (jitni floors utna hi 3D me banega)</p>
            <datalist id="room-presets">{ROOM_PRESETS.map((r) => <option key={r} value={r} />)}</datalist>

            {floors.map((f, i) => {
              const area = num(f.lengthFt) * num(f.widthFt);
              const sum = f.rooms.reduce((s, r) => s + num(r.areaSqFt), 0);
              const over = area > 0 && sum > area;
              return (
                <div key={i} className="ulpin-card" style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{FLOOR_NAMES[i][1]}</div>
                    {i > 0 && (
                      <button style={chip} onClick={() => copyPrev(i)}>⧉ Pichhli floor jaisi copy karo</button>
                    )}
                  </div>
                  <div style={row3}>
                    <div className="field" style={{ marginBottom: 8 }}>
                      <label>Length (ft) *</label>
                      <input type="number" value={f.lengthFt} onChange={(e) => setFloor(i, { lengthFt: e.target.value })} />
                    </div>
                    <div className="field" style={{ marginBottom: 8 }}>
                      <label>Width (ft) *</label>
                      <input type="number" value={f.widthFt} onChange={(e) => setFloor(i, { widthFt: e.target.value })} />
                    </div>
                    <div className="field" style={{ marginBottom: 8 }}>
                      <label>Height (ft) *</label>
                      <input type="number" value={f.heightFt} onChange={(e) => setFloor(i, { heightFt: e.target.value })} />
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-low)" }}>
                    Floor area: {area} sq.ft
                  </div>

                  <div style={{ marginTop: 10, marginBottom: 6, fontSize: 12, color: "var(--text-mid)" }}>
                    Rooms (optional — jo daaloge wahi dikhega):
                  </div>
                  {f.rooms.map((r, k) => (
                    <div key={k} style={{ display: "grid", gridTemplateColumns: "1fr 100px 30px", gap: 6, marginBottom: 6 }}>
                      <input list="room-presets" value={r.name} onChange={(e) => setRoom(i, k, { name: e.target.value })} placeholder="Room name" style={inputStyle} />
                      <input type="number" value={r.areaSqFt} onChange={(e) => setRoom(i, k, { areaSqFt: e.target.value })} placeholder="sq.ft" style={inputStyle} />
                      <button onClick={() => removeRoom(i, k)} style={{ cursor: "pointer" }}>✕</button>
                    </div>
                  ))}
                  <div style={{ marginTop: 6 }}>
                    {["Living Room", "Bedroom", "Kitchen", "Bathroom", "Balcony", "Terrace"].map((n) => (
                      <button key={n} style={chip} onClick={() => addRoom(i, n)}>+ {n}</button>
                    ))}
                    <button style={chip} onClick={() => addRoom(i)}>+ Other</button>
                  </div>
                  {f.rooms.length > 0 && (
                    <div style={{ fontSize: 11, marginTop: 4, color: over ? "var(--warn)" : "var(--text-low)" }}>
                      Rooms ka total: {sum} / Floor area: {area} sq.ft{over ? " — rooms floor se bade hain" : ""}
                    </div>
                  )}
                </div>
              );
            })}

            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <button className="btn-secondary" style={{ marginTop: 0 }} onClick={addFloor} disabled={floors.length >= FLOOR_NAMES.length}>
                + Floor add karo
              </button>
              <button className="btn-secondary" style={{ marginTop: 0 }} onClick={removeFloor} disabled={floors.length <= 1}>
                − Last floor hatao
              </button>
            </div>
          </>
        )}

        {errors.length > 0 && (
          <div style={{ border: "1px solid var(--warn)", borderRadius: 8, padding: 10, marginBottom: 12, fontSize: 12.5, color: "var(--warn)" }}>
            {errors.map((e) => <div key={e}>• {e}</div>)}
          </div>
        )}

        <button className="btn-primary" onClick={save}>💾 SAVE & GENERATE ULPIN</button>
        <div style={{ height: 30 }} />
      </div>
    </div>
  );
}