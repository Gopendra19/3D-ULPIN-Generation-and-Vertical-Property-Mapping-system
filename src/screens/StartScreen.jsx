import React from "react";
import { useAppStore } from "../state/appStore.js";

export default function StartScreen() {
  const goToBuildingSearch = useAppStore((s) => s.goToBuildingSearch);
  const goToMap = useAppStore((s) => s.goToMap);
  const goToAddProperty = useAppStore((s) => s.goToAddProperty);

  return (
    <div className="start-screen">
      <div className="start-heading">
        <h1>3D ULPIN &amp; Vertical Property Mapping System</h1>
        <p>What do you want to do?</p>
      </div>

      <div className="start-options" style={{ flexWrap: "wrap", justifyContent: "center" }}>
        <button className="start-option" onClick={() => goToAddProperty()}>
          <span className="icon">➕</span>
          <span className="label">ADD PROPERTY</span>
          <span className="sub">Land record + building (optional) — one ULPIN</span>
        </button>

        <button className="start-option" onClick={goToBuildingSearch}>
          <span className="icon">🔎</span>
          <span className="label">FIND PROPERTY</span>
          <span className="sub">Search by ULPIN, khasra, building number or address</span>
        </button>

        <button className="start-option" onClick={() => goToMap()}>
          <span className="icon">📍</span>
          <span className="label">MAP SEARCH</span>
          <span className="sub">Search a property and see it on the map</span>
        </button>
      </div>
    </div>
  );
}