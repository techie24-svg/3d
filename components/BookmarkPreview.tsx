"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildBookmark, disposeGroup, loadFont3d } from "@/lib/bookmark3d";
import type { ColorName } from "@/lib/colors";
import type { FontKey } from "@/lib/fonts";

type BookmarkPreviewProps = {
  text: string;
  font: FontKey;
  baseColor: ColorName;
  textColor: ColorName;
};

type Stage = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  model: THREE.Group | null;
};

const PLACEHOLDER_TEXT = "Name";
const FIELD_OF_VIEW = 35;

// Moves the camera so the whole model fits, keeping the angle the user chose.
function frameModel(stage: Stage, model: THREE.Group) {
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const distance = (Math.max(size.x, size.y) / 2 / Math.tan(THREE.MathUtils.degToRad(FIELD_OF_VIEW / 2))) * 1.15;
  const direction = stage.camera.position.clone().sub(stage.controls.target).normalize();
  stage.controls.target.copy(center);
  stage.camera.position.copy(center).addScaledVector(direction, distance);
  stage.controls.update();
}

export function BookmarkPreview({ text, font, baseColor, textColor }: BookmarkPreviewProps) {
  const holder = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Scene, camera, controls, lights and the print bed. Created once.
  useEffect(() => {
    const el = holder.current;
    if (!el) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#eef0f3");

    const camera = new THREE.PerspectiveCamera(FIELD_OF_VIEW, 1, 1, 2000);
    camera.up.set(0, 0, 1); // z is up, like the slicer
    camera.position.set(0, -60, 90);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = false;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;

    scene.add(new THREE.HemisphereLight("#ffffff", "#9aa3ad", 1.6));
    const sun = new THREE.DirectionalLight("#ffffff", 2.2);
    sun.position.set(-40, -60, 120);
    scene.add(sun);

    const bed = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ color: "#dde1e6", roughness: 1 }),
    );
    bed.position.z = -0.05;
    scene.add(bed);
    const grid = new THREE.GridHelper(600, 60, "#b9c0c8", "#cdd3d9");
    grid.rotation.x = Math.PI / 2;
    grid.position.z = -0.03;
    scene.add(grid);

    const stage: Stage = { renderer, scene, camera, controls, model: null };
    stageRef.current = stage;

    const render = () => renderer.render(scene, camera);
    controls.addEventListener("change", render);

    const resize = () => {
      const size = el.clientWidth;
      renderer.setSize(size, size);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    return () => {
      observer.disconnect();
      controls.removeEventListener("change", render);
      controls.dispose();
      if (stage.model) disposeGroup(stage.model);
      renderer.dispose();
      el.removeChild(renderer.domElement);
      stageRef.current = null;
    };
  }, []);

  // Rebuilds the bookmark whenever the customer changes something.
  useEffect(() => {
    let cancelled = false;
    setError(null);
    loadFont3d(font)
      .then((loaded) => {
        const stage = stageRef.current;
        if (cancelled || !stage) return;
        const model = buildBookmark(loaded, text || PLACEHOLDER_TEXT, baseColor, textColor);
        if (stage.model) {
          stage.scene.remove(stage.model);
          disposeGroup(stage.model);
        }
        stage.model = model;
        stage.scene.add(model);
        frameModel(stage, model);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setError("Could not draw the 3D preview. The photo is still available.");
      });
    return () => {
      cancelled = true;
    };
  }, [text, font, baseColor, textColor]);

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-[2rem] bg-[#eef0f3]">
      <div ref={holder} className="h-full w-full cursor-grab active:cursor-grabbing" />
      {!ready && !error && (
        <div className="absolute inset-0 grid place-items-center text-sm font-medium text-ink/50">Loading 3D preview…</div>
      )}
      {error && <div className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-rose">{error}</div>}
    </div>
  );
}
