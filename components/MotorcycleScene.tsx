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

        // Keep source transforms intact, but normalize the complete model as one unit.
        const machine = new THREE.Group();
        model = machine;
        machine.add(gltf.scene);

        const initialBounds = new THREE.Box3().setFromObject(machine);
        const initialSize = initialBounds.getSize(new THREE.Vector3());
        const maxDimension = Math.max(initialSize.x, initialSize.y, initialSize.z);
        if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
          throw new Error('The motorcycle model has invalid dimensions.');
        }

        machine.scale.setScalar(3.0 / maxDimension);
        machine.rotation.y = -0.48;

        // Recalculate bounds after rotation, then centre the rotated model itself.
        const rotatedBounds = new THREE.Box3().setFromObject(machine);
        const rotatedCenter = rotatedBounds.getCenter(new THREE.Vector3());
        machine.position.set(
          -rotatedCenter.x,
          -rotatedBounds.min.y,
          -rotatedCenter.z,
        );
        scene.add(machine);

        // Fit the camera to the actual model bounds, with extra breathing room.
        const fittedBounds = new THREE.Box3().setFromObject(machine);
        const sphere = fittedBounds.getBoundingSphere(new THREE.Sphere());
        const verticalFov = THREE.MathUtils.degToRad(camera.fov);
        const horizontalFov = 2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);
        const limitingFov = Math.min(verticalFov, horizontalFov);
        const distance = (sphere.radius / Math.sin(limitingFov / 2)) * 1.45;
        camera.position.set(
          sphere.center.x + distance * 0.72,
          sphere.center.y + distance * 0.28,
          sphere.center.z + distance,
        );
        camera.near = Math.max(0.01, distance / 100);
        camera.far = distance * 20;
        camera.lookAt(sphere.center);
        camera.updateProjectionMatrix();

        setLoaded(true);
      }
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
      if (model) {
        const bounds = new THREE.Box3().setFromObject(model);
        const sphere = bounds.getBoundingSphere(new THREE.Sphere());
        const vFov = THREE.MathUtils.degToRad(camera.fov);
        const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);
        const distance = (sphere.radius / Math.sin(Math.min(vFov, hFov) / 2)) * 1.45;
        camera.position.set(sphere.center.x + distance * 0.72, sphere.center.y + distance * 0.28, sphere.center.z + distance);
        camera.lookAt(sphere.center);
      }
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
