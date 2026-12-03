import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const holder = document.querySelector(".circle-art");
const canvas = document.getElementById("bottle-canvas");
const fallback = document.querySelector(".leaf-fallback");

function showFallback() {
  canvas.remove();
  fallback.style.display = "block";
}

try {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 1.5, 7.6);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xfff8ee, 0.35));

  const key = new THREE.DirectionalLight(0xfff2dd, 2.4);
  key.position.set(4, 6, 4);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.9);
  fill.position.set(-4, 2, -3);
  scene.add(fill);

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x9c5411,
    roughness: 0.06,
    metalness: 0,
    transmission: 0.9,
    thickness: 0.8,
    ior: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide
  });

  const capMat = new THREE.MeshStandardMaterial({
    color: 0x1c1c1c,
    roughness: 0.35,
    metalness: 0.4
  });

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0x242424,
    roughness: 0.7
  });

  function makeLabelTexture() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f7f1e6";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#c8a45c";
    ctx.lineWidth = 6;
    ctx.strokeRect(60, 60, c.width - 120, c.height - 120);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#5a7152";
    ctx.font = "600 88px Georgia, serif";
    ctx.fillText("ESSENTIA", c.width / 2, 170);
    ctx.fillStyle = "#c8a45c";
    ctx.font = "italic 44px Georgia, serif";
    ctx.fillText("Huile essentielle", c.width / 2, 260);
    ctx.fillStyle = "#2f3a2f";
    ctx.font = "500 58px Georgia, serif";
    ctx.fillText("Lavande vraie", c.width / 2, 340);
    ctx.fillStyle = "#5c6657";
    ctx.font = "28px Georgia, serif";
    ctx.fillText("100% pure & naturelle — 10 ml", c.width / 2, 410);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  const labelMat = new THREE.MeshStandardMaterial({
    map: makeLabelTexture(),
    roughness: 0.85,
    side: THREE.DoubleSide
  });

  const bottle = new THREE.Group();

  const profile = [
    [0.0, 0.0],
    [0.55, 0.0],
    [0.68, 0.04],
    [0.74, 0.14],
    [0.75, 0.35],
    [0.75, 1.35],
    [0.72, 1.58],
    [0.55, 1.82],
    [0.32, 1.96],
    [0.22, 2.06],
    [0.2, 2.2],
    [0.2, 2.5]
  ].map(([x, y]) => new THREE.Vector2(x, y));

  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), glass);
  bottle.add(body);

  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.756, 0.756, 0.72, 72, 1, true),
    labelMat
  );
  label.position.y = 0.85;
  bottle.add(label);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.42, 48), capMat);
  cap.position.y = 2.71;
  bottle.add(cap);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 24), bulbMat);
  bulb.scale.set(1, 1.15, 1);
  bulb.position.y = 3.03;
  bottle.add(bulb);

  bottle.position.y = -1.65;
  scene.add(bottle);

  function resize() {
    const w = holder.clientWidth || 1;
    const h = holder.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  new ResizeObserver(resize).observe(holder);
  resize();

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const spinSpeed = reduceMotion ? 0.0015 : 0.008;
  const clock = new THREE.Clock();

  let revealed = false;
  renderer.setAnimationLoop(() => {
    const t = clock.getElapsedTime();
    bottle.rotation.y += spinSpeed;
    bottle.position.y = -1.65 + Math.sin(t * 1.2) * 0.05;
    renderer.render(scene, camera);
    if (!revealed) {
      revealed = true;
      canvas.style.opacity = "1";
    }
  });
} catch (err) {
  showFallback();
}