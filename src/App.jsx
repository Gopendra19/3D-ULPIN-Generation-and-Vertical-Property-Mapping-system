import React from "react";
import { useAppStore } from "./state/appStore.js";
import StartScreen from "./screens/StartScreen.jsx";
import BuildingSearch from "./screens/BuildingSearch.jsx";
import BuildingView from "./screens/BuildingView.jsx";
import MapScreen from "./screens/MapScreen.jsx";
import AddProperty from "./screens/AddProperty.jsx";

export default function App() {
  const screen = useAppStore((s) => s.screen);
  const property = useAppStore((s) => s.property);

  return (
    <div className="app-shell">
      <div className="topbar">
        <div className="topbar-title">
          3D ULPIN &amp; Vertical Property Mapping <span>System</span>
        </div>
        <div className="topbar-right">
          {property && <span className="pill">ULPIN: {property.ulpin}</span>}
        </div>
      </div>

      {screen === "start" && <StartScreen />}
      {screen === "buildingSearch" && <BuildingSearch />}
      {screen === "buildingView" && <BuildingView />}
      {screen === "map" && <MapScreen />}
      {screen === "addProperty" && <AddProperty />}
    </div>
  );
}