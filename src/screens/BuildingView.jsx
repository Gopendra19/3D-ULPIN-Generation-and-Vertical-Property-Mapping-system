import React from "react";
import { useAppStore } from "../state/appStore.js";
import SceneViewer from "../three/SceneViewer.jsx";

export default function BuildingView() {
  const property = useAppStore((s) => s.property);
  const goToStart = useAppStore((s) => s.goToStart);
  const isExploded = useAppStore((s) => s.isExploded);
  const toggleExplode = useAppStore((s) => s.toggleExplode);
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const selectedRoomId = useAppStore((s) => s.selectedRoomId);
  const selectFloor = useAppStore((s) => s.selectFloor);
  const selectRoom = useAppStore((s) => s.selectRoom);
  const hasEnteredBuilding = useAppStore((s) => s.hasEnteredBuilding);
  const enterBuilding = useAppStore((s) => s.enterBuilding);
  const exitBuilding = useAppStore((s) => s.exitBuilding);
  const showSurroundings = useAppStore((s) => s.showSurroundings);
  const toggleSurroundings = useAppStore((s) => s.toggleSurroundings);

  if (!property) return null;

  const hasFloors = property.floors.length > 0;
  const floor = property.floors.find((f) => f.id === selectedFloorId);
  const room = floor?.rooms.find((r) => r.id === selectedRoomId);

  return (
    <div className="dashboard">
      <div className="panel-left">
        <button className="back-link" onClick={goToStart}>
          ← Back to start
        </button>

        <p className="section-label">{hasFloors ? "Property Found" : "Land Found"}</p>
        <div className="ulpin-card" style={{ marginBottom: 18 }}>
          <div className="code" style={{ fontSize: 15 }}>{property.propertyId}</div>
          <div style={{ fontSize: 12, color: "var(--text-mid)" }}>{property.ulpin}</div>
        </div>

        {hasFloors ? (
          <p className="section-label">Vertical Property Mapping</p>
        ) : (
          <p style={{ fontSize: 12, color: "var(--text-mid)" }}>
            Khali zameen — is plot par abhi koi building nahi hai.
          </p>
        )}
        <div className="floor-list">
          {[...property.floors].reverse().map((f) => (
            <button
              key={f.id}
              className={`floor-item ${selectedFloorId === f.id ? "active" : ""}`}
              onClick={() => selectFloor(f.id)}
            >
              <span>{f.label}</span>
              <span>{f.areaSqFt} sq.ft{f.heightFt ? ` · ${f.heightFt} ft` : ""}</span>
            </button>
          ))}
        </div>

        {hasFloors && (
          <button className="action-btn" style={{ marginTop: 14 }} onClick={toggleExplode}>
            {isExploded ? "REASSEMBLE BUILDING" : "⇕ EXPLODE FLOORS"}
          </button>
        )}
        <button className="action-btn" style={{ marginTop: 8 }} onClick={toggleSurroundings}>
          🌆 Aas-paas ka area: {showSurroundings ? "ON" : "OFF"}
        </button>
      </div>

      <div className="panel-center">
        <SceneViewer
          property={property}
          hint={
            hasEnteredBuilding
              ? "Inside the building (placeholder view)"
              : hasFloors
              ? "Click a floor to select it — drag to orbit"
              : "Drag to orbit — scroll to zoom"
          }
        />
        {hasEnteredBuilding && (
          <div className="viewer-hint" style={{ bottom: "auto", top: 14, left: 14 }}>
            You're "inside" — animated camera fly-through arrives once the
            CAMERA action is confirmed.{" "}
            <button
              onClick={exitBuilding}
              style={{
                background: "none",
                border: "none",
                color: "var(--accent)",
                cursor: "pointer",
                padding: 0,
                marginLeft: 4,
              }}
            >
              Exit
            </button>
          </div>
        )}
      </div>

      <div className="panel-right">
        {room ? (
          <RoomDetails room={room} floor={floor} onBack={() => selectRoom(null)} />
        ) : floor ? (
          <FloorDetails
            floor={floor}
            onSelectRoom={selectRoom}
            onBack={() => selectFloor(floor.id)}
          />
        ) : (
          <PropertyDetails property={property} hasFloors={hasFloors} onEnter={enterBuilding} />
        )}
      </div>
    </div>
  );
}

function PropertyDetails({ property, hasFloors, onEnter }) {
  const totalFt = property.floors.reduce((t, f) => t + (f.heightFt || 0), 0);
  return (
    <>
      <p className="section-label">Property Details</p>
      <Row k="ULPIN" v={property.ulpin} />
      <Row k="Property ID" v={property.propertyId} />
      {property.khasraNumber && <Row k="Khasra / Survey No." v={property.khasraNumber} />}
      {property.buildingNumber && <Row k="Building No." v={property.buildingNumber} />}
      <Row k="Address" v={property.address} />
      {property.village && <Row k="City / Village" v={property.village} />}
      {property.district && <Row k="District" v={property.district} />}
      {property.state && <Row k="State" v={property.state} />}
      {property.plotLengthFt && property.plotWidthFt && (
        <Row k="Plot Size" v={`${property.plotLengthFt} × ${property.plotWidthFt} ft`} />
      )}
      <Row k="Plot Area" v={`${property.plotAreaSqFt} sq.ft`} />
      {hasFloors && <Row k="Built-up Area" v={`${property.builtUpAreaSqFt} sq.ft`} />}
      {hasFloors && <Row k="Floors" v={property.numberOfFloors} />}
      {hasFloors && totalFt > 0 && <Row k="Total Height" v={`${totalFt} ft`} />}
      <Row k="Owner" v={property.ownerName} />
      <Row k="Type" v={property.propertyType} />
      {hasFloors && property.constructionYear && <Row k="Construction Year" v={property.constructionYear} />}
      <Row k="Registration" v={property.registrationStatus} />
      <Row k="Land Status" v={property.landStatus} />
      <Row k="Verification" v={property.verificationStatus} />

      {hasFloors && (
        <>
          <p className="section-label" style={{ marginTop: 18 }}>
            Actions
          </p>
          <button className="action-btn" onClick={onEnter}>
            🚪 ENTER BUILDING
          </button>
        </>
      )}
    </>
  );
}

function FloorDetails({ floor, onSelectRoom, onBack }) {
  return (
    <>
      <button className="back-link" onClick={onBack}>
        ← Deselect floor
      </button>
      <p className="section-label">{floor.label}</p>
      <Row k="Floor Area" v={`${floor.areaSqFt} sq.ft`} />
      <Row k="Usage" v={floor.usage} />
      <Row k="Rooms" v={floor.rooms.length} />

      <p className="section-label" style={{ marginTop: 18 }}>
        Rooms
      </p>
      {floor.rooms.map((room) => (
        <button
          key={room.id}
          className="action-btn"
          onClick={() => onSelectRoom(room.id)}
        >
          <span style={{ display: "flex", justifyContent: "space-between" }}>
            <span>{room.name}</span>
            <span>{room.areaSqFt} sq.ft</span>
          </span>
        </button>
      ))}
    </>
  );
}

function RoomDetails({ room, floor, onBack }) {
  return (
    <>
      <button className="back-link" onClick={onBack}>
        ← Back to {floor.label}
      </button>
      <p className="section-label">{room.name}</p>
      <Row k="Area" v={`${room.areaSqFt} sq.ft`} />
      <Row k="Floor" v={floor.label} />
      <Row k="Usage" v={floor.usage} />
    </>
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