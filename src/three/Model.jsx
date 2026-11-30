import React, { useEffect, useMemo, useRef } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";
import { useAppStore } from "../state/appStore.js";
import {
  FLOOR_IDS,
  ROOF_ID,
  floorActionName,
  highlightObjectName,
  MODEL_URL,
} from "./blenderNaming.js";

/**
 * Renders your actual Blender export (building.glb).
 *
 * What this does right now (Module 1):
 *  - Loads the real model, keeps its materials/hierarchy intact.
 *  - Click on any mesh -> resolves which floor it belongs to (by walking up
 *    to the ancestor named e.g. "GROUND_FLOOR") -> selects that floor in
 *    the global store.
 *  - Shows/hides that floor's "<FLOOR>_Highlight" mesh to give visual
 *    feedback, using the highlight material you already authored per floor.
 *  - If the model has an action named "<FLOOR>Action" for each floor
 *    (your explode animation), pressing "Explode Floors" in the right
 *    panel scrubs those clips to their last frame; "Reassemble" scrubs
 *    them back to frame 0. This assumes each floor's own action *is* the
 *    vertical separation — confirm that's right once you see it move; if
 *    it turns out to animate something else, this is the only file that
 *    needs to change.
 *
 * Not wired yet (later modules): room-level picking, camera fly-through on
 * "Enter Building", ULPIN/info-card 3D overlays.
 */
export default function Model() {
  const group = useRef();
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, group);

  const selectedFloorId = useAppStore((s) => s.selectedFloorId);
  const isExploded = useAppStore((s) => s.isExploded);
  const selectFloor = useAppStore((s) => s.selectFloor);

  // Clone so multiple mounts (if any) don't fight over the same scene graph.
  const cloned = useMemo(() => scene.clone(true), [scene]);

  // Build a lookup: object name -> which floor it belongs to, by walking
  // up the parent chain until we hit a name in FLOOR_IDS or ROOF_ID.
  const floorOf = useMemo(() => {
    const map = new Map();
    const allIds = [...FLOOR_IDS, ROOF_ID];
    cloned.traverse((obj) => {
      let node = obj;
      while (node) {
        if (allIds.includes(node.name)) {
          map.set(obj.uuid, node.name);
          break;
        }
        node = node.parent;
      }
    });
    return map;
  }, [cloned]);

  const highlightMeshes = useMemo(() => {
    const map = new Map();
    cloned.traverse((obj) => {
      FLOOR_IDS.forEach((floorId) => {
        if (obj.name === highlightObjectName(floorId)) {
          map.set(floorId, obj);
        }
      });
    });
    return map;
  }, [cloned]);

  // Highlight visibility follows selection.
  useEffect(() => {
    highlightMeshes.forEach((mesh, floorId) => {
      mesh.visible = floorId === selectedFloorId;
    });
  }, [highlightMeshes, selectedFloorId]);

  // Drive the explode/reassemble animation per floor, if present.
  useEffect(() => {
    if (!actions) return;
    [...FLOOR_IDS, ROOF_ID].forEach((floorId) => {
      const clip = actions[floorActionName(floorId)];
      if (!clip) return;
      clip.play();
      clip.paused = true;
      const duration = clip.getClip().duration;
      clip.time = isExploded ? duration : 0;
    });
  }, [actions, isExploded]);

  function handleClick(event) {
    event.stopPropagation();
    const floorId = floorOf.get(event.object.uuid);
    if (floorId && FLOOR_IDS.includes(floorId)) {
      selectFloor(floorId);
    }
  }

  return (
    <primitive
      ref={group}
      object={cloned}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = floorOf.get(e.object.uuid)
          ? "pointer"
          : "auto";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
      }}
    />
  );
}

useGLTF.preload(MODEL_URL);
