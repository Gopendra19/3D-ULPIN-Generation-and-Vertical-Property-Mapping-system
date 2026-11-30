import React, { Suspense, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Model from "./Model.jsx";
import PlaceholderScene from "./PlaceholderScene.jsx";
import ProceduralBuilding from "./ProceduralBuilding.jsx";
import { MODEL_URL } from "./blenderNaming.js";

/** Catches the useGLTF load failure (file not present yet) without crashing the app. */
class ModelBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

export default function SceneViewer({ hint, property }) {
  // Default: generate the building from data. Use the Blender model only if property.modelType === "blender".
  const useBlender = property?.modelType === "blender";
  const [modelMissing, setModelMissing] = useState(false);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Canvas
        shadows
        camera={{ position: [26, 22, 38], fov: 45, near: 0.1, far: 600 }}
        onCreated={({ gl }) => {
          gl.setClearColor("#090c10");
        }}
      >
        <fog attach="fog" args={["#090c10", 140, 320]} />
        <ambientLight intensity={0.7} />
        <hemisphereLight args={["#bcd4ff", "#2a3a2a", 0.5]} />
        <directionalLight
          position={[-20, 30, 15]}
          intensity={1.1}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-45}
          shadow-camera-right={45}
          shadow-camera-top={45}
          shadow-camera-bottom={-45}
          shadow-camera-near={1}
          shadow-camera-far={120}
        />

        <Suspense fallback={null}>
          {useBlender ? (
            <ModelBoundary
              fallback={<PlaceholderScene />}
              onError={() => setModelMissing(true)}
            >
              <Model />
            </ModelBoundary>
          ) : (
            <ProceduralBuilding property={property} />
          )}
        </Suspense>

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.08}
          target={[0, 5, 0]}
          minDistance={4}
          maxDistance={200}
        />
      </Canvas>

      {useBlender && modelMissing && (
        <div className="model-missing">
          <span className="badge">Model not found</span>
          <p>
            Couldn't load <code>{MODEL_URL}</code>. Export your Blender file
            to glTF 2.0 (.glb) and place it at{" "}
            <code>public/models/building.glb</code> — showing a temporary
            placeholder grid until then.
          </p>
        </div>
      )}

      {hint && <div className="viewer-hint">{hint}</div>}
    </div>
  );
}
