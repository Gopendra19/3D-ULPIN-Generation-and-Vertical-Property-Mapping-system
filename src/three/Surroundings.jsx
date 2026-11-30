import React from "react";

// Same surroundings as the Blender file: grass terrain, selected plot, 6 other
// plots with buildings, main road + cross road with dashes, boundary wall.
// Coordinates are Blender-style (X, Y, Z-up) — parent group rotates to Y-up.

const Box = ({ p, s, color, opacity = 1, ...rest }) => (
  <mesh position={p} {...rest}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={color} transparent={opacity < 1} opacity={opacity} />
  </mesh>
);

// [dx sign, dy sign, width, depth, height]  (from the Blender SURROUND_Bldg_1..6)
const NEIGHBORS = [
  [-1, 0, 9, 10, 6],
  [1, 0, 8, 9, 8],
  [0, -1, 10, 8, 5],
  [0, 1, 9, 9, 7],
  [-1, -1, 7, 8, 6],
  [1, 1, 8, 7, 9],
];
const TINTS = ["#cfc4b1", "#c4c9cf", "#d2c0b4", "#bfc8bd", "#cdc6d4", "#d0cbb2"];

export default function Surroundings({ W, D, showContext = true }) {
  const xo = W / 2 + 16;
  const yo = D / 2 + 14.15;
  const roadX = -(W / 2 + 6.5);
  const roadY = -(D / 2 + 6.5);
  const dashes = Array.from({ length: 16 }, (_, i) => -60 + i * 8 + 4);

  return (
    <group>
      <Box p={[0, 0, -0.1]} s={[140, 140, 0.2]} color="#34603a" receiveShadow />

      {/* plots */}
      <Box p={[0, 0, 0.02]} s={[W, D, 0.05]} color="#e3d49b" receiveShadow />
      {showContext && NEIGHBORS.map(([sx, sy], i) => (
        <Box key={`pl${i}`} p={[sx * xo, sy * yo, 0.015]} s={[17, 16, 0.05]} color="#9fae92" receiveShadow />
      ))}

      {/* roads */}
      {showContext && <Box p={[roadX, 0, 0.05]} s={[7, 140, 0.1]} color="#2b2d33" receiveShadow />}
      {showContext && <Box p={[0, roadY, 0.05]} s={[140, 7, 0.1]} color="#2b2d33" receiveShadow />}
      {showContext && dashes.map((v, i) => (
        <React.Fragment key={`d${i}`}>
          <Box p={[roadX, v, 0.11]} s={[0.25, 3, 0.02]} color="#f2f2f2" />
          <Box p={[v, roadY, 0.11]} s={[3, 0.25, 0.02]} color="#f2f2f2" />
        </React.Fragment>
      ))}

      {/* boundary wall + corner posts */}
      <Box p={[W / 2, 0, 0.3]} s={[0.15, D, 0.6]} color="#e8e2d0" castShadow />
      <Box p={[-W / 2, 0, 0.3]} s={[0.15, D, 0.6]} color="#e8e2d0" castShadow />
      <Box p={[0, D / 2, 0.3]} s={[W, 0.15, 0.6]} color="#e8e2d0" castShadow />
      <Box p={[0, -D / 2, 0.3]} s={[W, 0.15, 0.6]} color="#e8e2d0" castShadow />
      {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b], i) => (
        <mesh key={`c${i}`} position={[a * W / 2, b * D / 2, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.8, 10]} />
          <meshStandardMaterial color="#f4efe2" />
        </mesh>
      ))}

      {/* surrounding buildings (context only, can be hidden) */}
      {showContext && NEIGHBORS.map(([sx, sy, w, d, h], i) => (
        <group key={`b${i}`} position={[sx * xo, sy * yo, 0]}>
          <Box p={[0, 0, h / 2]} s={[w, d, h]} color={TINTS[i]} castShadow receiveShadow />
          <Box p={[0, 0, h + 0.1]} s={[w + 0.3, d + 0.3, 0.2]} color="#8c9097" castShadow />
        </group>
      ))}
    </group>
  );
}