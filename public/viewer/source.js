import * as THREE from 'three';
import { GLTFLoader } from './GLTFLoader.js';
import { OrbitControls } from './OrbitControls.js';

const stage = document.getElementById('stage');
const statusEl = document.getElementById('status');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.01, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;

scene.add(new THREE.HemisphereLight(0xffffff, 0xb8c6cf, 2.0));
const key = new THREE.DirectionalLight(0xffffff, 2.4);
key.position.set(3, 5, 6);
scene.add(key);
const fill = new THREE.DirectionalLight(0xdbe7f0, 1.1);
fill.position.set(-4, 1, -3);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xffffff, 0.9);
rim.position.set(0, -3, 4);
scene.add(rim);

let mixer = null, animOn = true, spinOn = false, root = null;
const Home = { pos: new THREE.Vector3(0.18, 0.06, 0.82), target: new THREE.Vector3(0, 0, 0) };

function resize(){
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
resize();
camera.position.copy(Home.pos);
controls.target.copy(Home.target);
controls.update();

new GLTFLoader().load('./R1.glb', gltf => {
  statusEl.remove();
  root = gltf.scene;
  scene.add(root);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  root.position.sub(center);
  const maxDim = Math.max(size.x, size.y, size.z);
  const scale = 0.62 / maxDim;
  root.scale.setScalar(scale);
  Home.pos.set(0.12 * scale * maxDim + 0.36, 0.08, 1.35);
  camera.position.copy(Home.pos);
  controls.target.set(0, 0, 0);
  controls.update();
  if (gltf.animations && gltf.animations.length) {
    mixer = new THREE.AnimationMixer(root);
    mixer.clipAction(gltf.animations[0]).play();
  }
}, undefined, err => {
  statusEl.textContent = '模型加载失败：' + err.message;
});

const btnAnim = document.getElementById('btn-anim');
btnAnim.onclick = () => {
  animOn = !animOn;
  btnAnim.textContent = '动画：' + (animOn ? '播放' : '暂停');
  btnAnim.classList.toggle('on', animOn);
  if (mixer) mixer.timeScale = animOn ? 1 : 0;
};
const btnSpin = document.getElementById('btn-spin');
btnSpin.onclick = () => {
  spinOn = !spinOn;
  btnSpin.classList.toggle('on', spinOn);
  controls.autoRotate = spinOn;
  controls.autoRotateSpeed = 1.6;
};
document.getElementById('btn-reset').onclick = () => {
  camera.position.copy(Home.pos);
  controls.target.set(0, 0, 0);
  controls.update();
};

const clock = new THREE.Clock();
function tick(){
  requestAnimationFrame(tick);
  const dt = clock.getDelta();
  if (mixer && animOn) mixer.update(dt);
  controls.update();
  renderer.render(scene, camera);
}
tick();
