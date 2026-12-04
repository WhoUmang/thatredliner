'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const MODEL_URL = 'https://tevy.dev/models/sport-motorcycle/v1/lod1.glb';
const THREE_VERSION = '0.180.0';

export default function MotorcycleScene() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    let alive = true;
    let frame = 0;
    let model: THREE.Group | null = null;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(3.2, 1.9, 4.5);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(root.clientWidth, root.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    root.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xcbd8e6, 0x171015, 2.1));
    const key = new THREE.DirectionalLight(0xffffff, 3.1);
    key.position.set(3, 5, 4);
    scene.add(key);
    const red = new THREE.PointLight(0xff2636, 32, 8);
    red.position.set(-3, 1.4, -1);
    scene.add(red);
    const rim = new THREE.PointLight(0x8bb8ff, 18, 7);
    rim.position.set(2, 2, -3);
    scene.add(rim);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.8, 64),
      new THREE.MeshBasicMaterial({ color: 0x17191d, transparent: true, opacity: 0.52 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.03;
    scene.add(floor);

    // Tevy GLBs use Meshopt-compressed geometry and KTX2 textures.
    // Both decoders must be registered for GLTFLoader to render the model.
    const ktx2 = new KTX2Loader()
      .setTranscoderPath(`https://cdn.jsdelivr.net/npm/three@${THREE_VERSION}/examples/jsm/libs/basis/`)
      .detectSupport(renderer);
    const loader = new GLTFLoader()
      .setKTX2Loader(ktx2)
      .setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      MODEL_URL,
      (gltf) => {
        if (!alive) return;
        model = gltf.scene;
        // Scale first, then calculate the bounds in the scaled coordinate space.
        // This keeps the bike centred even when the source GLB uses a large world origin.
        const sourceBounds = new THREE.Box3().setFromObject(model);
        const sourceSize = sourceBounds.getSize(new THREE.Vector3());
        const scale = 3.4 / Math.max(sourceSize.x, sourceSize.y, sourceSize.z);
        model.scale.setScalar(scale);

        const scaledBounds = new THREE.Box3().setFromObject(model);
        const scaledCenter = scaledBounds.getCenter(new THREE.Vector3());
        model.position.set(
          -scaledCenter.x,
          -scaledBounds.min.y,
          -scaledCenter.z,
        );
        model.rotation.y = -0.48;
        scene.add(model);
        setLoaded(true);
      },
      undefined,
      (error) => {
        console.error('That Redliner 3D model failed to load:', error);
        if (alive) setFailed(true);
      },
    );

    const resize = () => {
      const w = root.clientWidth || 1;
      const h = root.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    const pointer = { x: 0, y: 0 };
    const move = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 0.32;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 0.12;
    };
    root.addEventListener('pointermove', move);
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (model) {
        model.rotation.y += ((-0.48 + pointer.x) - model.rotation.y) * 0.025;
        model.rotation.x += (pointer.y - model.rotation.x) * 0.025;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener('pointermove', move);
      ktx2.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === root) root.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="motorcycle-scene" ref={host} aria-label="Interactive 3D sport motorcycle">
      {failed && <div className="scene-fallback">THAT REDLINER <span>— BEYOND THE RIDE</span></div>}
      {!loaded && !failed && <div className="scene-loading">LOADING THE MACHINE<span>...</span></div>}
    </div>
  );
}
