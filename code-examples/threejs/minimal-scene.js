// Original example for AI-Skills (threejs-webgl skill).
// Minimal direct Three.js scene with lifecycle discipline: shared
// geometry/material, capped DPR, resize handling, disposal on teardown.
// Requires: three (matching @types/three for TypeScript projects).
import * as THREE from 'three';

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // cap DPR

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 4);

  // Share geometry/material instances across meshes (draw-call + memory discipline).
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial({ color: 0x6688ff, roughness: 0.45 });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const light = new THREE.DirectionalLight(0xffffff, 2);
  light.position.set(2, 3, 4);
  scene.add(light, new THREE.AmbientLight(0xffffff, 0.35));

  const clock = new THREE.Clock();
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  renderer.setAnimationLoop(() => {
    const dt = clock.getDelta();
    mesh.rotation.y += dt * 0.6; // mutate; never re-create objects per frame
    renderer.render(scene, camera);
  });

  // Teardown: stop loop, remove listener, dispose GPU resources.
  return function dispose() {
    renderer.setAnimationLoop(null);
    window.removeEventListener('resize', resize);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
