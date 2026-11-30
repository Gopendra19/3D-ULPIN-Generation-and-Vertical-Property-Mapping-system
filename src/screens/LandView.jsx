import React from "react";
import { useAppStore } from "../state/appStore.js";
import SceneViewer from "../three/SceneViewer.jsx";

export default function LandView() {
  const ulpin = useAppStore((s) => s.ulpin);
  const goToStart = useAppStore((s) => s.goToStart);
  const goToBuildingSearch = useAppStore((s) => s.goToBuildingSearch);

  if (!ulpin) return null;

  return (
    <div className="dashboard">
      <div className="panel-left">
        <button className="back-link" onClick={goToStart}>
          ← Back to start
        </button>

        <div className="ulpin-card">
          <p className="section-label" style={{ margin: 0 }}>
            ULPIN
          </p>
          <div className="code">{ulpin.ulpin}</div>
          <div className="status-ok">✓ Land parcel successfully identified and mapped</div>
        </div>

        <p className="section-label">Navigation</p>
        <button className="action-btn" onClick={goToBuildingSearch}>
          Look up BUILDING / PROPERTY on this ULPIN →
        </button>
      </div>

      <div className="panel-center">
        <SceneViewer hint="Land parcel view — drag to orbit, scroll to zoom" />
      </div>

      <div className="panel-right">
        <p className="section-label">Land Details</p>
        <Row k="ULPIN" v={ulpin.ulpin} />
        <Row k="Plot Area" v={`${ulpin.plotAreaSqFt} sq.ft`} />
        <Row k="Dimensions" v={ulpin.dimensions || "—"} />
        <Row k="Location" v={`${ulpin.village}, ${ulpin.district}, ${ulpin.state}`} />
        <Row k="Khasra No." v={ulpin.khasraNumber || "—"} />
        <Row k="Land-use Type" v={ulpin.landUseType} />
        <Row k="Owner" v={ulpin.ownerName || "—"} />
        <Row k="Registration" v={ulpin.registrationStatus} />
        <Row
          k="Coordinates"
          v={`${ulpin.coordinates.lat.toFixed(5)}, ${ulpin.coordinates.lng.toFixed(5)}`}
        />

        <p className="section-label" style={{ marginTop: 18 }}>
          Documents <span className="demo-tag">DEMO DATA</span>
        </p>
        {ulpin.documents.map((doc) => (
          <button className="action-btn" key={doc.name} disabled>
            📄 {doc.name}
          </button>
        ))}
      </div>
    </div>
  );
}

function Row({ k, v }) {
  return (
    <div className="detail-row">
      <span className="k">{k}</span>
      <span className="v">{v}</span>
    </div>
  );
}
