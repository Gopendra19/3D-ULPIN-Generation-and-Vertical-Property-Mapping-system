import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { useAppStore } from "../state/appStore.js";
import { M, buildingDims, layoutRooms, roomColor } from "./roomLayout.js";
import Surroundings from "./Surroundings.jsx";

/**
 * Scene generated ONLY from the entered property data:
 *   - plot (length x width)            -> plot + boundary + measurement arrows
 *   - floors (length, width, height)   -> one box per floor, stacked
 *   - rooms (name, area)               -> coloured room blocks + partitions
 * Building look (as in the Blender model): glass windows, front door, balconies
 * on upper floors, roof with parapet + water tank, ULPIN pin. No extra rooms are
 * invented. Optional context (roads + neighbouring plots) can be switched off.
 *
 * Inside <group rotation={[-PI/2,0,0]}> the axes are X = length, Y = width, Z = up.
 */

const H_DEFAULT = 3; // metres, only for old records that have no height
const EXPLODE_GAP = 4;
const noRay = { raycast: () => null };

const Box = ({ p, s, color, opacity = 1, emissive, ei = 0, ...rest }) => (
  <mesh position={p} {...rest}>
    <boxGeometry args={s} />
    <meshStandardMaterial
      color={color}
      transparent={opacity < 1}
      opacity={opacity}
      depthWrite={opacity >= 1}
      emissive={emissive || "#000000"}
      emissiveIntensity={ei}
    />
  </mesh>
);

function Tag({ children, p, strong, size = 12 }) {
  return (
    <Html position={p} center distanceFactor={32} style={{ pointerEvents: "none" }}>
      <div
        style={{
          background: strong ? "rgba(9,12,16,0.9)" : "rgba(9,12,16,0.75)",
          color: "#e8f0ff",
          padding: "2px 8px",
          borderRadius: 4,
          fontSize: size,
          whiteSpace: "nowrap",
          border: "1px solid #2f4a6b",
        }}
      >
        {children}
      </div>
    </Html>
  );
}

function Floor({ floor, index, z0, H, selectedFloorId, selectedRoomId, exploded, onFloor, onRoom }) {
  const [bx, by] = buildingDims(floor);
  const cx = bx / 2;
  const cy = by / 2;
  const ref = useRef();
  const selected = selectedFloorId === floor.id;
  const any = !!selectedFloorId;
  const faded = any && !selected;
  const targetZ = exploded ? index * EXPLODE_GAP : 0;

  const rooms = useMemo(() => layoutRooms(floor, bx - 0.5, by - 0.5), [floor, bx, by]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.position.z = THREE.MathUtils.damp(ref.current.position.z, targetZ, 6, dt);
  });

  const wallOp = selected ? 0.16 : faded ? 0.1 : 1;
  const slabOp = faded ? 0.3 : 1;
  const click = {
    onClick: (e) => {
      e.stopPropagation();
      onFloor(floor.id);
    },
    onPointerOver: (e) => {
      e.stopPropagation();
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => (document.body.style.cursor = "auto"),
  };
  const wallI = any ? noRay : click;
  const slabI = faded ? noRay : click;

  const wz = z0 + H / 2;
  const wy = cy - 0.125;
  const wx = cx - 0.125;

  // windows / door / balcony sizes follow the floor size and height
  const glassOp = Math.min(wallOp, 0.6);
  const winW = Math.min(1.2, bx * 0.14);
  const winH = Math.min(1.3, H * 0.45);
  const winZ = z0 + H * 0.52;
  const xs = [-0.41, 0, 0.41].map((f) => f * bx);
  const ys = [-0.41, 0.41].map((f) => f * by);
  const doorH = Math.min(2.05, H * 0.72);
  const hasBalcony = index > 0 && floor.balcony !== false;
  const bw = Math.min(3.2, bx * 0.3);
  const railH = Math.min(1.0, H * 0.35);

  return (
    <group ref={ref}>
      {/* slab (floor plate) */}
      <Box
        p={[0, 0, z0 - 0.1]}
        s={[bx + 0.3, by + 0.3, 0.2]}
        color={selected ? "#2f9bff" : "#c3c7cd"}
        emissive={selected ? "#0b4a8a" : undefined}
        ei={selected ? 0.7 : 0}
        opacity={slabOp}
        castShadow
        receiveShadow
        {...slabI}
      />

      {/* rooms exactly as entered */}
      {rooms.map((r) => {
        const isSel = selected && selectedRoomId === r.room.id;
        const col = roomColor(r.room.name);
        return (
          <group key={r.room.id}>
            <Box
              p={[r.cx, r.cy, z0 + 0.04]}
              s={[Math.max(r.w - 0.06, 0.05), Math.max(r.d - 0.06, 0.05), 0.08]}
              color={isSel ? "#ff9f43" : col}
              emissive={isSel ? "#a85a00" : selected ? col : undefined}
              ei={isSel ? 0.6 : selected ? 0.15 : 0}
              opacity={faded ? 0.3 : 1}
              receiveShadow
              {...(selected
                ? {
                    onClick: (e) => {
                      e.stopPropagation();
                      onRoom(floor.id, r.room.id);
                    },
                    onPointerOver: (e) => {
                      e.stopPropagation();
                      document.body.style.cursor = "pointer";
                    },
                    onPointerOut: () => (document.body.style.cursor = "auto"),
                  }
                : noRay)}
            />
            {[[0, r.d / 2, r.w, 0.1], [0, -r.d / 2, r.w, 0.1], [r.w / 2, 0, 0.1, r.d], [-r.w / 2, 0, 0.1, r.d]].map(
              ([ox, oy, sw, sd], k) => (
                <Box
                  key={k}
                  p={[r.cx + ox, r.cy + oy, z0 + H / 2 - 0.05]}
                  s={[sw, sd, Math.max(H - 0.2, 0.3)]}
                  color="#f4efe6"
                  opacity={selected ? 0.85 : faded ? 0.08 : 1}
                  {...noRay}
                />
              )
            )}
            {selected && (
              <Tag p={[r.cx, r.cy, z0 + Math.min(1.2, H * 0.4)]} size={11}>
                {r.room.name}
              </Tag>
            )}
          </group>
        );
      })}

      {/* outer walls */}
      <Box p={[0, -wy, wz]} s={[bx, 0.25, H]} color="#f1ebe0" opacity={wallOp} castShadow {...wallI} />
      <Box p={[0, wy, wz]} s={[bx, 0.25, H]} color="#f1ebe0" opacity={wallOp} castShadow {...wallI} />
      <Box p={[-wx, 0, wz]} s={[0.25, by, H]} color="#f1ebe0" opacity={wallOp} castShadow {...wallI} />
      <Box p={[wx, 0, wz]} s={[0.25, by, H]} color="#f1ebe0" opacity={wallOp} castShadow {...wallI} />


      {/* front door (ground floor) */}
      {index === 0 && (
        <Box p={[0, -cy - 0.02, z0 + doorH / 2]} s={[1.15, 0.08, doorH]} color="#6b4a2f" opacity={wallOp} {...noRay} />
      )}

      {/* glass windows */}
      {xs.map((x, i) =>
        index === 0 && i === 1 ? null : (
          <Box key={`wf${i}`} p={[x, -cy - 0.02, winZ]} s={[winW, 0.05, winH]} color="#86c9ee" opacity={glassOp} {...noRay} />
        )
      )}
      {xs.map((x, i) => (
        <Box key={`wb${i}`} p={[x, cy + 0.02, winZ]} s={[winW, 0.05, winH]} color="#86c9ee" opacity={glassOp} {...noRay} />
      ))}
      {ys.map((y, i) => (
        <React.Fragment key={`ws${i}`}>
          <Box p={[-cx - 0.02, y, winZ]} s={[0.05, winW, winH]} color="#86c9ee" opacity={glassOp} {...noRay} />
          <Box p={[cx + 0.02, y, winZ]} s={[0.05, winW, winH]} color="#86c9ee" opacity={glassOp} {...noRay} />
        </React.Fragment>
      ))}

      {/* balcony (upper floors) */}
      {hasBalcony && (
        <group>
          <Box p={[0, -cy - 0.65, z0 + 0.075]} s={[bw, 1.3, 0.15]} color="#b9bec6" opacity={slabOp} castShadow {...noRay} />
          <Box p={[0, -cy - 1.27, z0 + railH / 2 + 0.15]} s={[bw, 0.05, railH]} color="#2b2f36" opacity={slabOp} {...noRay} />
          <Box p={[-bw / 2, -cy - 0.65, z0 + railH / 2 + 0.15]} s={[0.05, 1.3, railH]} color="#2b2f36" opacity={slabOp} {...noRay} />
          <Box p={[bw / 2, -cy - 0.65, z0 + railH / 2 + 0.15]} s={[0.05, 1.3, railH]} color="#2b2f36" opacity={slabOp} {...noRay} />
        </group>
      )}

      {selected && <Box p={[0, 0, wz]} s={[bx + 0.6, by + 0.6, H + 0.2]} color="#2f9bff" opacity={0.12} {...noRay} />}

      <Tag p={[cx + 2.2, -cy, wz]} strong>
        {floor.label} · {Math.round(H / M)} ft
      </Tag>
    </group>
  );
}

function Roof({ n, zTop, dims, exploded }) {
  const [bx, by] = dims;
  const ref = useRef();
  const target = exploded ? n * EXPLODE_GAP : 0;
  useFrame((_, dt) => {
    if (ref.current) ref.current.position.z = THREE.MathUtils.damp(ref.current.position.z, target, 6, dt);
  });
  const tank = Math.min(1.4, bx * 0.12, by * 0.12);
  return (
    <group ref={ref}>
      <Box p={[0, 0, zTop + 0.125]} s={[bx + 0.3, by + 0.3, 0.25]} color="#b0b5bc" castShadow {...noRay} />
      <Box p={[0, 0, zTop + 0.28]} s={[bx + 0.2, by + 0.2, 0.05]} color="#8f949b" {...noRay} />
      <Box p={[0, by / 2 + 0.05, zTop + 0.6]} s={[bx + 0.2, 0.15, 0.6]} color="#c9ced4" {...noRay} />
      <Box p={[0, -by / 2 - 0.05, zTop + 0.6]} s={[bx + 0.2, 0.15, 0.6]} color="#c9ced4" {...noRay} />
      <Box p={[bx / 2 + 0.05, 0, zTop + 0.6]} s={[0.15, by + 0.2, 0.6]} color="#c9ced4" {...noRay} />
      <Box p={[-bx / 2 - 0.05, 0, zTop + 0.6]} s={[0.15, by + 0.2, 0.6]} color="#c9ced4" {...noRay} />
      <Box p={[bx * 0.27, by * 0.22, zTop + 0.3 + (tank * 1.2) / 2]} s={[tank, tank, tank * 1.2]} color="#3d6fa5" castShadow {...noRay} />
    </group>
  );
}

function Pin({ x, y, zBase, offset, exploded, ulpin }) {
  const ref = useRef();
  const target = exploded ? offset : 0;
  useFrame((_, dt) => {
    if (ref.current) ref.current.position.z = THREE.MathUtils.damp(ref.current.position.z, target, 6, dt);
  });
  return (
    <group ref={ref}>
      <mesh position={[x, y, zBase + 1.3]} rotation={[-Math.PI / 2, 0, 0]} {...noRay}>
        <coneGeometry args={[0.45, 1.2, 16]} />
        <meshStandardMaterial color="#ff4d4d" emissive="#ff2222" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[x, y, zBase + 2.3]} {...noRay}>
        <sphereGeometry args={[0.55, 20, 20]} />
        <meshStandardMaterial color="#ff4d4d" emissive="#ff2222" emissiveIntensity={0.4} />
      </mesh>
      <Tag p={[x, y, zBase + 3.7]} strong>
        <span style={{ color: "#8fc4ff" }}>ULPIN</span> {ulpin}
      </Tag>
    </group>
  );
}

function Measure({ W, D, zTop, totalFt, plotLenFt, plotWidFt, hx, showHeight }) {
  const col = "#ffcc33";
  const xl = W / 2;
  const yl = D / 2;
  const yLen = -(yl + 2.2);
  const xWid = -(xl + 2.2);
  const xH = hx / 2 + 2.2;
  const yH = yl + 1.1;
  const cone = (pos, rot) => (
    <mesh position={pos} rotation={rot} {...noRay}>
      <coneGeometry args={[0.3, 0.8, 12]} />
      <meshStandardMaterial color={col} />
    </mesh>
  );
  return (
    <group>
      <Box p={[0, yLen, 0.15]} s={[Math.max(W - 0.8, 0.3), 0.12, 0.1]} color={col} {...noRay} />
      {cone([-xl + 0.4, yLen, 0.15], [0, 0, Math.PI / 2])}
      {cone([xl - 0.4, yLen, 0.15], [0, 0, -Math.PI / 2])}
      <Tag p={[0, yLen - 1.2, 0.6]}>Plot length {plotLenFt} ft</Tag>

      <Box p={[xWid, 0, 0.15]} s={[0.12, Math.max(D - 0.8, 0.3), 0.1]} color={col} {...noRay} />
      {cone([xWid, -yl + 0.4, 0.15], [0, 0, Math.PI])}
      {cone([xWid, yl - 0.4, 0.15], [0, 0, 0])}
      <Tag p={[xWid - 1.6, 0, 0.6]}>Plot width {plotWidFt} ft</Tag>

      {showHeight && (
        <>
          <Box p={[xH, yH, zTop / 2]} s={[0.1, 0.1, Math.max(zTop - 0.8, 0.3)]} color={col} {...noRay} />
          {cone([xH, yH, 0.4], [-Math.PI / 2, 0, 0])}
          {cone([xH, yH, zTop - 0.4], [Math.PI / 2, 0, 0])}
          <Tag p={[xH + 2.2, yH, zTop / 2]}>Height {totalFt} ft</Tag>
        </>
      )}
    </group>
  );
}

export default function ProceduralBuilding({ property }) {
  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const selectedRoomId = useAppStore((s) => s.selectedRoomId);
  const isExploded = useAppStore((s) => s.isExploded);
  const showSurroundings = useAppStore((s) => s.showSurroundings);
  const selectFloor = useAppStore((s) => s.selectFloor);
  const selectRoom = useAppStore((s) => s.selectRoom);

  const floors = property?.floors || [];
  const n = floors.length;

  // per-floor height + base level
  const levels = useMemo(() => {
    let z = 0;
    return floors.map((f) => {
      const H = f.heightFt ? f.heightFt * M : H_DEFAULT;
      const item = { z0: z, H };
      z += H;
      return item;
    });
  }, [floors]);
  const zTop = n ? levels[n - 1].z0 + levels[n - 1].H : 0;
  const totalFt = Math.round(zTop / M);

  const maxDims = useMemo(() => {
    const ds = floors.map(buildingDims);
    return [Math.max(0, ...ds.map((d) => d[0])), Math.max(0, ...ds.map((d) => d[1]))];
  }, [floors]);
  const topDims = n ? buildingDims(floors[n - 1]) : [0, 0];

  const [W, D] = useMemo(() => {
    if (property?.plotLengthFt && property?.plotWidthFt) {
      return [property.plotLengthFt * M, property.plotWidthFt * M];
    }
    // old records without plot size
    return [Math.max(16, maxDims[0] + 2.4), Math.max(15.7, maxDims[1] + 2.4)];
  }, [property, maxDims]);

  const plotLenFt = property?.plotLengthFt ?? Math.round(W / M);
  const plotWidFt = property?.plotWidthFt ?? Math.round(D / M);

  const handleRoom = (floorId, roomId) => {
    if (useAppStore.getState().selectedFloorId !== floorId) selectFloor(floorId);
    selectRoom(roomId);
  };

  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <Surroundings W={W} D={D} showContext={showSurroundings} />
      <Measure
        W={W}
        D={D}
        zTop={zTop}
        totalFt={totalFt}
        plotLenFt={plotLenFt}
        plotWidFt={plotWidFt}
        hx={maxDims[0] || W}
        showHeight={n > 0}
      />
      {floors.map((f, i) => (
        <Floor
          key={f.id}
          floor={f}
          index={i}
          z0={levels[i].z0}
          H={levels[i].H}
          selectedFloorId={selectedFloorId}
          selectedRoomId={selectedRoomId}
          exploded={isExploded}
          onFloor={selectFloor}
          onRoom={handleRoom}
        />
      ))}
      {n > 0 && <Roof n={n} zTop={zTop} dims={topDims} exploded={isExploded} />}
      <Pin
        x={n ? -topDims[0] * 0.2 : 0}
        y={n ? -topDims[1] * 0.12 : 0}
        zBase={n ? zTop + 0.7 : 0.1}
        offset={n * EXPLODE_GAP}
        exploded={isExploded && n > 0}
        ulpin={property?.ulpin || ""}
      />
    </group>
  );
}