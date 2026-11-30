import React, { useState } from "react";
import { useAppStore } from "../state/appStore.js";
import { propertyTitle, searchProperties } from "../data/propertyStore.js";

export default function BuildingSearch() {
  const [text, setText] = useState("");
  const [results, setResults] = useState(null);
  const submitPropertyQuery = useAppStore((s) => s.submitPropertyQuery);
  const goToStart = useAppStore((s) => s.goToStart);
  const goToAddProperty = useAppStore((s) => s.goToAddProperty);

  function open(p) {
    submitPropertyQuery({ mode: "search", value: text }, p);
  }

  function handleSearch() {
    const found = searchProperties(text);
    if (found.length === 1) open(found[0]);
    else setResults(found);
  }

  return (
    <div className="dashboard" style={{ gridTemplateColumns: "1fr" }}>
      <div className="panel-left" style={{ maxWidth: 480, margin: "30px auto", borderRight: "none" }}>
        <button className="back-link" onClick={goToStart}>
          ← Back
        </button>
        <p className="section-label">Find a Property</p>

        <div className="field">
          <label>ULPIN, Khasra number, Building number ya Address</label>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && text && handleSearch()}
            placeholder="e.g. 08XXXXXXXXXXXX  /  245/2  /  Shyam Nagar"
          />
        </div>

        <button className="btn-primary" disabled={!text.trim()} onClick={handleSearch}>
          SEARCH PROPERTY
        </button>

        {results && results.length === 0 && (
          <div style={{ marginTop: 18 }}>
            <div className="empty-state">Is ULPIN / khasra / address se koi property nahi mili.</div>
            <button className="btn-secondary" onClick={() => goToAddProperty({ address: text })}>
              ➕ Is address ki property add karo
            </button>
          </div>
        )}

        {results && results.length > 1 && (
          <div style={{ marginTop: 18 }}>
            <p className="section-label">{results.length} properties mili — ek chuno</p>
            {results.map((p) => (
              <button key={p.id} className="action-btn" onClick={() => open(p)}>
                <div style={{ textAlign: "left" }}>
                  <div>
                    {propertyTitle(p)} — {p.address}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--text-low)" }}>ULPIN: {p.ulpin}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}