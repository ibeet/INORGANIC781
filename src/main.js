import * as THREE from "three";
import { PointerLockControls } from "three/examples/jsm/controls/PointerLockControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// =====================
// 基本設定
// =====================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(0, 1.6, 6);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

renderer.domElement.style.position = "fixed";
renderer.domElement.style.left = "0";
renderer.domElement.style.top = "0";
renderer.domElement.style.width = "100vw";
renderer.domElement.style.height = "100vh";
renderer.domElement.style.zIndex = "1";
renderer.domElement.style.display = "block";

document.body.appendChild(renderer.domElement);



// =====================
// UI
// =====================

const startPanel = document.getElementById("start");
const message = document.getElementById("message");
const counter = document.getElementById("counter");

startPanel.style.zIndex = "20";
message.style.zIndex = "30";
counter.style.zIndex = "30";
document.getElementById("center-dot").style.zIndex = "30";

// =====================
// ライト
// =====================

const ambientLight = new THREE.AmbientLight(0xffffff, 2);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 1.5);
mainLight.position.set(4, 8, 4);
scene.add(mainLight);

const studioLight = new THREE.PointLight(0xffffff, 2, 10);
studioLight.position.set(0, 4, 0);
scene.add(studioLight);

const gridHelper = new THREE.GridHelper(12, 12);
scene.add(gridHelper);

const axesHelper = new THREE.AxesHelper(3);
scene.add(axesHelper);

const loader = new GLTFLoader();

loader.load(
  "/models/studio_world.glb",
  (gltf) => {
    const studio = gltf.scene;

    studio.position.set(0, 0, 0);
    studio.scale.set(1, 1, 1);

    scene.add(studio);

    console.log("Blenderのスタジオを読み込みました");
  },
  (progress) => {
    console.log("読み込み中:", progress);
  },
  (error) => {
    console.error("読み込みエラー:", error);
  }
);

const testGeometry = new THREE.BoxGeometry(2, 2, 2);
const testMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
const testBox = new THREE.Mesh(testGeometry, testMaterial);

testBox.position.set(0, 1.5, -5);
scene.add(testBox);

// =====================
// 操作設定
// =====================

const controls = new PointerLockControls(camera, renderer.domElement);

function startGame(event) {
  console.log("開始クリックされました");

  if (event) {
    event.preventDefault();
  }

  startPanel.style.display = "none";

  try {
    controls.lock();
    renderer.domElement.focus();
  } catch (error) {
    console.log("PointerLockエラー:", error);
  }
}

startPanel.addEventListener("click", startGame);
startPanel.addEventListener("mousedown", startGame);

controls.addEventListener("lock", () => {
  console.log("PointerLock成功");
  startPanel.style.display = "none";
});

controls.addEventListener("unlock", () => {
  console.log("PointerLock解除");
  startPanel.style.display = "flex";
});

scene.add(controls.object);

// 移動キー管理
const keys = {
  forward: false,
  backward: false,
  left: false,
  right: false,
};

document.addEventListener("keydown", (event) => {
  switch (event.code) {
    case "KeyW":
      keys.forward = true;
      break;
    case "KeyS":
      keys.backward = true;
      break;
    case "KeyA":
      keys.left = true;
      break;
    case "KeyD":
      keys.right = true;
      break;
  }
});

document.addEventListener("keyup", (event) => {
  switch (event.code) {
    case "KeyW":
      keys.forward = false;
      break;
    case "KeyS":
      keys.backward = false;
      break;
    case "KeyA":
      keys.left = false;
      break;
    case "KeyD":
      keys.right = false;
      break;
  }
});

// =====================
// 便利関数
// =====================

function createBox({ name, position, scale, color }) {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial({ color });
  const mesh = new THREE.Mesh(geometry, material);

  mesh.name = name;
  mesh.position.set(position.x, position.y, position.z);
  mesh.scale.set(scale.x, scale.y, scale.z);

  scene.add(mesh);
  return mesh;
}

function createCylinder({ name, position, radius, height, color }) {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, 32);
  const material = new THREE.MeshStandardMaterial({ color });
  const mesh = new THREE.Mesh(geometry, material);

  mesh.name = name;
  mesh.position.set(position.x, position.y, position.z);

  scene.add(mesh);
  return mesh;
}

// =====================
// スタジオ作成
// =====================

// 床
createBox({
  name: "floor",
  position: { x: 0, y: -0.05, z: 0 },
  scale: { x: 12, y: 0.1, z: 12 },
  color: 0x777777,
});

// 奥の壁
createBox({
  name: "backWall",
  position: { x: 0, y: 2.5, z: -6 },
  scale: { x: 12, y: 5, z: 0.2 },
  color: 0xdddddd,
});

// 左の壁
createBox({
  name: "leftWall",
  position: { x: -6, y: 2.5, z: 0 },
  scale: { x: 0.2, y: 5, z: 12 },
  color: 0xcccccc,
});

// 右の壁
createBox({
  name: "rightWall",
  position: { x: 6, y: 2.5, z: 0 },
  scale: { x: 0.2, y: 5, z: 12 },
  color: 0xcccccc,
});

// 背景セット
createBox({
  name: "backgroundSet",
  position: { x: 0, y: 1.5, z: -5.7 },
  scale: { x: 5, y: 3, z: 0.1 },
  color: 0x88ccee,
});

// テーブル
createBox({
  name: "table",
  position: { x: 0, y: 0.6, z: -2 },
  scale: { x: 2.4, y: 0.2, z: 1.2 },
  color: 0x8b5a2b,
});

// テーブル脚
createBox({
  name: "tableLeg1",
  position: { x: -0.9, y: 0.3, z: -1.6 },
  scale: { x: 0.15, y: 0.6, z: 0.15 },
  color: 0x5a381e,
});

createBox({
  name: "tableLeg2",
  position: { x: 0.9, y: 0.3, z: -1.6 },
  scale: { x: 0.15, y: 0.6, z: 0.15 },
  color: 0x5a381e,
});

createBox({
  name: "tableLeg3",
  position: { x: -0.9, y: 0.3, z: -2.4 },
  scale: { x: 0.15, y: 0.6, z: 0.15 },
  color: 0x5a381e,
});

createBox({
  name: "tableLeg4",
  position: { x: 0.9, y: 0.3, z: -2.4 },
  scale: { x: 0.15, y: 0.6, z: 0.15 },
  color: 0x5a381e,
});

// =====================
// 調べられるオブジェクト
// =====================

const interactObjects = [];

// 撮影カメラ
const studioCamera = createBox({
  name: "studioCamera",
  position: { x: -2.5, y: 1.2, z: 0 },
  scale: { x: 0.8, y: 0.5, z: 0.6 },
  color: 0x111111,
});
studioCamera.userData = {
  label: "撮影カメラ",
  text: "これは撮影用カメラです。アニメの1カットをここから撮影します。",
  checked: false,
};
interactObjects.push(studioCamera);

// カメラの三脚
createCylinder({
  name: "tripod",
  position: { x: -2.5, y: 0.55, z: 0 },
  radius: 0.06,
  height: 1.1,
  color: 0x222222,
});

// マイク
const microphone = createCylinder({
  name: "microphone",
  position: { x: 2.5, y: 1.2, z: -1 },
  radius: 0.2,
  height: 0.8,
  color: 0x333333,
});
microphone.rotation.z = Math.PI / 2;
microphone.userData = {
  label: "マイク",
  text: "これは収録用マイクです。声や効果音を録音します。",
  checked: false,
};
interactObjects.push(microphone);

// 監督席
const directorChair = createBox({
  name: "directorChair",
  position: { x: 2.5, y: 0.6, z: 2 },
  scale: { x: 0.8, y: 0.8, z: 0.8 },
  color: 0xaa4444,
});
directorChair.userData = {
  label: "監督席",
  text: "ここは監督席です。カメラワークや演技の方向性を決めます。",
  checked: false,
};
interactObjects.push(directorChair);

// =====================
// クリック判定
// =====================

const raycaster = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);

let checkedCount = 0;
let cleared = false;

document.addEventListener("click", () => {
  if (!controls.isLocked) return;

  raycaster.setFromCamera(center, camera);

  const hits = raycaster.intersectObjects(interactObjects);

  if (hits.length === 0) {
    message.textContent = "何もありません";
    return;
  }

  const object = hits[0].object;
  const distance = hits[0].distance;

  if (distance > 3) {
    message.textContent = "もう少し近づいてください";
    return;
  }

  message.textContent = object.userData.text;

  if (!object.userData.checked) {
    object.userData.checked = true;
    checkedCount += 1;
    counter.textContent = `調べたもの：${checkedCount} / 3`;

    object.material.color.set(0x44ff88);
  }

  if (checkedCount >= 3 && !cleared) {
    cleared = true;

    setTimeout(() => {
      message.textContent = "すべての準備ができました。撮影開始！";
      studioLight.intensity = 6;
      scene.background = new THREE.Color(0x304060);
    }, 800);
  }
});

// =====================
// 視線の先にある物を表示
// =====================

function checkLookTarget() {
  if (!controls.isLocked) return;

  raycaster.setFromCamera(center, camera);

  const hits = raycaster.intersectObjects(interactObjects);

  if (hits.length === 0) return;

  const object = hits[0].object;
  const distance = hits[0].distance;

  if (distance <= 3 && !object.userData.checked) {
    message.textContent = `クリック：${object.userData.label}を調べる`;
  }
}

// =====================
// 移動処理
// =====================

const clock = new THREE.Clock();

function updateMovement(delta) {
  const speed = 4.0;

  if (keys.forward) {
    controls.moveForward(speed * delta);
  }

  if (keys.backward) {
    controls.moveForward(-speed * delta);
  }

  if (keys.left) {
    controls.moveRight(-speed * delta);
  }

  if (keys.right) {
    controls.moveRight(speed * delta);
  }

  // 部屋の外に出ないようにする簡易制限
  const position = controls.object.position;
  position.x = Math.max(-5.3, Math.min(5.3, position.x));
  position.z = Math.max(-5.3, Math.min(5.3, position.z));
}

// =====================
// アニメーションループ
// =====================

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  updateMovement(delta);
  checkLookTarget();

  renderer.render(scene, camera);
}

animate();

// =====================
// 画面サイズ変更対応
// =====================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});