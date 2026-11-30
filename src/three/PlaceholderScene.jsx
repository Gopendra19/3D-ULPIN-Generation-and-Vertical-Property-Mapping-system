import React from "react";

/**
 * Temporary stand-in ONLY for local dev before you've exported/dropped in
 * building.glb. This is never shown once the real file exists at
 * /public/models/building.glb — it exists purely so `npm run dev` shows
 * something other than a blank canvas on first run.
 */
export default function PlaceholderScene() {
  return (
    <group>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[2, 1, 2]} />
        <meshStandardMaterial color="#22304a" wireframe />
      </mesh>
      <gridHelper args={[20, 20, "#223042", "#152030"]} />
    </group>
  );
}
