import React, { useState } from "react";
import { useAppStore } from "../state/appStore.js";
import { generateULPIN } from "../data/mockULPIN.js";

const initial = {
  state: "Rajasthan",
  district: "",
  village: "",
  address: "",
  khasraNumber: "",
  dimensions: "",
  ownerName: "",
};

export default function LandForm() {
  const [form, setForm] = useState(initial);
  const submitLandForm = useAppStore((s) => s.submitLandForm);
  const goToStart = useAppStore((s) => s.goToStart);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const canSubmit = form.district && form.village && form.khasraNumber;

  function handleGenerate() {
    const record = generateULPIN(form);
    submitLandForm(form, record);
  }

  return (
    <div className="dashboard" style={{ gridTemplateColumns: "1fr" }}>
      <div
        className="panel-left"
        style={{ maxWidth: 480, margin: "30px auto", borderRight: "none" }}
      >
        <button className="back-link" onClick={goToStart}>
          ← Back
        </button>
        <p className="section-label">Land / Property Information</p>

        <div className="field">
          <label>State</label>
          <select value={form.state} onChange={(e) => update("state", e.target.value)}>
            <option>Rajasthan</option>
            <option>Maharashtra</option>
            <option>Karnataka</option>
          </select>
        </div>

        <div className="field">
          <label>District</label>
          <input
            value={form.district}
            onChange={(e) => update("district", e.target.value)}
            placeholder="e.g. Jaipur"
          />
        </div>

        <div className="field">
          <label>City / Village</label>
          <input
            value={form.village}
            onChange={(e) => update("village", e.target.value)}
            placeholder="e.g. Sanganer"
          />
        </div>

        <div className="field">
          <label>Location / Address</label>
          <input
            value={form.address}
            onChange={(e) => update("address", e.target.value)}
            placeholder="Plot / street / landmark"
          />
        </div>

        <div className="field">
          <label>Survey / Khasra Number</label>
          <input
            value={form.khasraNumber}
            onChange={(e) => update("khasraNumber", e.target.value)}
            placeholder="e.g. 245/2"
          />
        </div>

        <div className="field">
          <label>Plot / Land Dimensions</label>
          <input
            value={form.dimensions}
            onChange={(e) => update("dimensions", e.target.value)}
            placeholder="e.g. 40ft x 60ft"
          />
        </div>

        <div className="field">
          <label>Owner Information</label>
          <input
            value={form.ownerName}
            onChange={(e) => update("ownerName", e.target.value)}
            placeholder="Owner full name"
          />
        </div>

        <button
          className="btn-primary"
          disabled={!canSubmit}
          onClick={handleGenerate}
        >
          GENERATE ULPIN
        </button>
      </div>
    </div>
  );
}
