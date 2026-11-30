import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import icon from "leaflet/dist/images/marker-icon.png";
import shadow from "leaflet/dist/images/marker-shadow.png";
import { useAppStore } from "../state/appStore.js";
import { getAllProperties, propertyTitle, searchProperties, geocode } from "../data/propertyStore.js";

L.Icon.Default.mergeOptions({ iconUrl: icon, shadowUrl: shadow });

function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    if (target.bounds) map.flyToBounds(target.bounds, { maxZoom: 17, padding: [60, 60] });
    else map.flyTo(target.pos, target.zoom || 18);
  }, [target]);
  return null;
}

export default function MapScreen() {
  const [all] = useState(() => getAllProperties());
  const [shown, setShown] = useState([]); // pins appear ONLY for search results
  const [q, setQ] = useState("");
  const [target, setTarget] = useState(null);
  const [results, setResults] = useState([]);
  const [unregistered, setUnregistered] = useState(null); // {lat,lng,label}
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const focusId = useAppStore((s) => s.mapFocusId);
  const submitPropertyQuery = useAppStore((s) => s.submitPropertyQuery);
  const goToStart = useAppStore((s) => s.goToStart);
  const goToAddProperty = useAppStore((s) => s.goToAddProperty);

  useEffect(() => {
    if (!focusId) return;
    const p = all.find((x) => x.id === focusId);
    if (p) {
      setShown([p]);
      setTarget({ pos: [p.lat, p.lng], zoom: 18, t: Date.now() });
    }
  }, [focusId]);

  function fly(p) {
    setShown([p]);
    setResults([]);
    setUnregistered(null);
    setMessage("");
    setTarget({ pos: [p.lat, p.lng], zoom: 18, t: Date.now() });
  }

  async function search() {
    const text = q.trim();
    if (!text) return;
    setBusy(true);
    setMessage("");
    setUnregistered(null);
    const found = searchProperties(text);
    if (found.length === 1) {
      fly(found[0]);
    } else if (found.length > 1) {
      setResults(found);
      setShown(found);
      setTarget({ bounds: found.map((p) => [p.lat, p.lng]), t: Date.now() });
    } else {
      setResults([]);
      setShown([]);
      const geo = await geocode(text);
      if (geo) {
        setUnregistered(geo);
        setTarget({ pos: [geo.lat, geo.lng], zoom: 17, t: Date.now() });
      } else {
        setMessage("Koi property ya address nahi mila.");
      }
    }
    setBusy(false);
  }

  const box = {
    background: "rgba(17,24,35,0.96)",
    border: "1px solid #223042",
    borderRadius: 8,
    padding: 10,
    color: "#e8edf2",
    fontSize: 12.5,
    maxWidth: 360,
  };

  return (
    <div style={{ height: "calc(100vh - 56px)", position: "relative" }}>
      <div style={{ position: "absolute", zIndex: 1000, top: 12, left: 60, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="ULPIN / khasra / building no. / address"
            style={{ padding: 8, width: 290 }}
            onKeyDown={(e) => e.key === "Enter" && search()}
          />
          <button onClick={search} disabled={busy}>
            {busy ? "..." : "Search"}
          </button>
          <button onClick={() => goToAddProperty()}>+ Add</button>
          <button onClick={goToStart}>Home</button>
        </div>

        {message && <div style={box}>{message}</div>}

        {results.length > 0 && (
          <div style={box}>
            <div style={{ marginBottom: 6, color: "#9fb0c2" }}>{results.length} properties mili:</div>
            {results.map((p) => (
              <button
                key={p.id}
                onClick={() => fly(p)}
                style={{ display: "block", width: "100%", textAlign: "left", marginBottom: 4, padding: 6 }}
              >
                {propertyTitle(p)} — {p.address}
              </button>
            ))}
          </div>
        )}

        {unregistered && (
          <div style={box}>
            <div style={{ marginBottom: 6 }}>
              📍 Ye location mili, par yahan koi registered property nahi hai.
            </div>
            <div style={{ color: "#5f7185", marginBottom: 8, fontSize: 11 }}>{unregistered.label}</div>
            <button onClick={() => goToAddProperty({ address: q, lat: unregistered.lat, lng: unregistered.lng })}>
              ➕ Yahan apni property add karo
            </button>
          </div>
        )}
      </div>

      <MapContainer center={[26.9124, 75.7873]} zoom={13} style={{ height: "100%" }}>
        <TileLayer attribution="© OpenStreetMap contributors" url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <FlyTo target={target} />
        {shown.map((p) => (
          <Marker key={p.id} position={[p.lat, p.lng]}>
            <Popup>
              <b>{propertyTitle(p)}</b>
              <br />
              {p.address}
              <br />
              ULPIN: {p.ulpin}
              <br />
              <button onClick={() => submitPropertyQuery({ mode: "ulpin", value: p.ulpin }, p)}>
                3D me dekho
              </button>
            </Popup>
          </Marker>
        ))}
        {unregistered && <Marker position={[unregistered.lat, unregistered.lng]} />}
      </MapContainer>
    </div>
  );
}