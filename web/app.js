// Magical Library: scene + live agent state. All art is drawn in code (original).
import * as THREE from 'three';
import { createFX } from './fx.js';
import { addAtmosphere } from './atmos.js';
import { LOOKS, makeWizard, animateWizard, updateSparkles } from './chars.js';
import { renderLineup, drawSprite } from './lineup.js';
import { addArchitecture } from './arch.js';
import { renderBooks } from './books.js';

const PIXEL = 3; // render at 1/PIXEL resolution, upscale with nearest-neighbour => 3D pixel art
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
const fx = createFX(renderer);
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1a1220');
scene.fog = new THREE.Fog('#1a1220', 75, 160); // only the far forest fades, never the library

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
camera.position.set(26, 26, 26);
camera.lookAt(5, 0, 6);

function resize() {
  const w = innerWidth, h = innerHeight, view = 17;
  renderer.setSize(Math.ceil(w / PIXEL), Math.ceil(h / PIXEL), false);
  fx.resize(Math.ceil(w / PIXEL), Math.ceil(h / PIXEL));
  const a = w / h;
  Object.assign(camera, { left: -view * a, right: view * a, top: view, bottom: -view });
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ---------- helpers ----------
const mats = {};
const mat = (c, e) => mats[c + (e || '')] ||= new THREE.MeshLambertMaterial({ color: c, flatShading: true, emissive: e || 0x000000 });
function box(w, h, d, c, x = 0, y = 0, z = 0, parent = scene) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
function mesh(geo, c, x = 0, y = 0, z = 0, parent = scene, e) {
  const m = new THREE.Mesh(geo, mat(c, e)); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m;
}
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------- light ----------
const hemi = new THREE.HemisphereLight('#ffe2b8', '#2a1a33', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffd7a0', 1.6);
sun.position.set(10, 30, 18); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 });
scene.add(sun);

// ---------- library hall (x -12..12, z -10..8) ----------
const FLOOR = { x0: -12, x1: 12, z0: -10, z1: 14 };
for (let x = FLOOR.x0; x < FLOOR.x1; x += 2)
  for (let z = FLOOR.z0; z < FLOOR.z1; z += 2)
    box(2, 0.3, 2, ((x + z) / 2) % 2 ? '#8a6a55' : '#9c7b62', x + 1, -0.15, z + 1).castShadow = false;
// central maroon carpet with gold edge
box(6.4, 0.32, 14.4, '#c9973c', 0, -0.12, -1);
box(6, 0.34, 14, '#6e1a2b', 0, -0.11, -1);

// back wall with arches + rose window
const WALL = '#cdbb9c';
box(24, 12, 1, WALL, 0, 6, FLOOR.z0 - 0.5);
box(1, 12, FLOOR.z1 - FLOOR.z0, WALL, FLOOR.x0 - 0.5, 6, (FLOOR.z0 + FLOOR.z1) / 2);
for (let x = -9; x <= 9; x += 6) { // pillars
  box(1.4, 12, 1.4, '#b9a585', x, 6, FLOOR.z0 + 0.3);
  box(1.8, 0.6, 1.8, '#a89474', x, 12, FLOOR.z0 + 0.3);
}
// stained glass: tall arched windows between pillars, rose window in centre
const glass = ['#d65a6e', '#e0b04a', '#5aa3d6', '#8a6bd1', '#5ec29a'];
function pointedTop(cx, z, parent = scene) { // stepped gothic point in glass, capped in gold, lined up with the 4-wide pane grid
  for (const [j, cols] of [[7, [0, 1, 2, 3]], [8, [1, 2]]]) for (const i of cols) { const c = glass[(i + j) % 5]; box(0.7, 0.7, 0.2, c, cx - 1.05 + i * 0.7, 3 + j * 0.7, z, parent).material = mat(c, c); }
  box(0.7, 0.7, 0.2, '#e0b04a', cx, 3 + 9 * 0.7, z, parent).material = mat('#e0b04a', '#7a5a10');
}
for (const x of [-6, 6]) {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++)
    box(0.7, 0.7, 0.2, glass[(i + j) % glass.length], x - 1.05 + i * 0.7, 3 + j * 0.7, FLOOR.z0 + 0.05).material = mat(glass[(i + j) % 5], glass[(i + j) % 5]);
  pointedTop(x, FLOOR.z0 + 0.05);
}
{
  const rose = new THREE.Group(); rose.position.set(0, 8, FLOOR.z0 + 0.1); scene.add(rose);
  mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.2, 16), '#e9dcc0', 0, 0, 0, rose).rotation.x = Math.PI / 2;
  for (let k = 0; k < 8; k++) {
    const p = mesh(new THREE.BoxGeometry(0.7, 1.9, 0.25), glass[k % 5], 0, 0, 0.05, rose, glass[k % 5]);
    p.rotation.z = (k / 8) * Math.PI * 2; p.translateY(1.1);
  }
  mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 8), '#e0b04a', 0, 0, 0.1, rose, '#7a5a10').rotation.x = Math.PI / 2;
}
{ // stained glass window on the front stretch of the left wall
  const wg = new THREE.Group(); wg.position.set(FLOOR.x0 + 0.06, 0, 10.5); wg.rotation.y = Math.PI / 2; scene.add(wg);
  box(3.4, 7.2, 0.1, '#b9a585', 0, 5.6, -0.05, wg);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const c = glass[(i + j) % glass.length]; box(0.7, 0.7, 0.2, c, -1.05 + i * 0.7, 3 + j * 0.7, 0, wg).material = mat(c, c); }
  pointedTop(0, 0, wg);
}
// banners (original sigil: gold star over open book)
for (const x of [-9, -3, 3, 9]) {
  box(1.2, 2.6, 0.1, '#6e1a2b', x, 9, FLOOR.z0 + 1.1);
  box(0.5, 0.5, 0.12, '#e0b04a', x, 9.4, FLOOR.z0 + 1.1).rotation.z = Math.PI / 4;
  box(0.8, 0.2, 0.12, '#e0b04a', x, 8.6, FLOOR.z0 + 1.1);
}

// bookshelves
const BOOKC = ['#7a2233', '#2f5d50', '#2b3f73', '#8a5a2b', '#5b3a7a', '#a68a3c', '#3c6e7a'];
function shelf(x, z, rotY = 0, w = 4) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
  box(w, 5, 1, '#4a2e1e', 0, 2.5, 0, g);
  for (let s = 0; s < 4; s++) {
    let bx = -w / 2 + 0.3;
    while (bx < w / 2 - 0.4) {
      const bw = rnd(0.18, 0.32), bh = rnd(0.7, 0.95);
      box(bw, bh, 0.7, pick(BOOKC), bx + bw / 2, 0.5 + s * 1.15 + bh / 2, 0.2, g);
      bx += bw + 0.03;
    }
  }
  return g;
}
for (const x of [-9, -3, 3, 9]) shelf(x, FLOOR.z0 + 1.2, 0, 3.6);
for (const z of [-6, -1, 4]) shelf(FLOOR.x0 + 0.8, z, Math.PI / 2, 3.6);
for (const [x, z] of [[-7, 1], [-7, 5], [7, 1], [7, 5]]) shelf(x, z, 0, 3.4);

// reading tables with candles + open books
const candles = [];
const DESK_SEATS = []; // {x, z, face}: stools around each desk where familiars sit and read
function table(x, z) {
  box(4.6, 0.3, 2.4, '#5a3a24', x, 1.4, z); box(4.8, 0.1, 2.6, '#c9973c', x, 1.26, z);
  for (const dx of [-2, 2]) for (const dz of [-1, 1]) box(0.3, 1.3, 0.3, '#3e2718', x + dx, 0.65, z + dz);
  for (const dx of [-1.1, 1.1]) for (const dz of [-1, 1]) {
    box(0.9, 0.7, 0.9, '#4a2e1e', x + dx, 0.35, z + dz * 2.1); box(0.9, 0.12, 0.9, '#6e1a2b', x + dx, 0.76, z + dz * 2.1);
    DESK_SEATS.push({ x: x + dx, z: z + dz * 1.95, face: dz > 0 ? Math.PI : 0 });
    if (Math.random() < 0.5) box(0.5, 0.05, 0.7, '#f1e4c4', x + dx, 1.58, z + dz * 0.55).rotation.y = rnd(-0.25, 0.25); // a sheet of paper at some places
  }
  if (Math.random() < 0.5) box(0.9, 0.08, 0.6, '#f1e4c4', x - 0.5, 1.6, z);
  box(0.16, 0.5, 0.16, '#ffe27a', x + 0.9, 1.8, z).material = new THREE.MeshBasicMaterial({ color: '#ffe27a' }); box(0.04, 0.1, 0.04, '#2a1a10', x + 0.9, 2.08, z);
  const f = mesh(new THREE.ConeGeometry(0.1, 0.25, 5), '#ffcf5a', x + 0.9, 2.15, z, scene, '#ffb030');
  candles.push(f);
  const l = new THREE.PointLight('#ffb347', 6, 7, 1.6); l.position.set(x + 0.9, 2.6, z); scene.add(l);
}
table(-3.5, -4); table(3.5, -4); table(0, 3.5); table(-4, 11.4); table(4, 11.4);

// ---------- secret garden out back (x 13..26) ----------
const garden = new THREE.Group(); scene.add(garden);
box(21, 0.4, 28, '#4f8a3c', 23, -0.2, 0, garden).castShadow = false;
for (let i = 0; i < 70; i++) box(0.5, rnd(0.2, 0.5), 0.5, pick(['#5f9e48', '#477a35', '#6cae52']), rnd(13, 33), 0.1, rnd(-14, 14), garden);
for (let x = 13.4; x < 15.6; x += 0.9) box(0.8, 0.12, 1.2, '#b8a98c', x, 0.06, -1 + Math.sin(x) * 0.2, garden); // stepping stones to the pond
for (const [x, z] of [[14.5, -4], [14.5, 2.5], [26, -7], [26, 5]]) { // stone lanterns
  box(0.6, 1.2, 0.6, '#9c9080', x, 0.6, z, garden); box(0.8, 0.5, 0.8, '#fff0b0', x, 1.45, z, garden).material = mat('#fff0b0', '#ffcf5a'); box(1, 0.25, 1, '#8b8070', x, 1.8, z, garden);
}
box(2.4, 0.25, 0.8, '#7a5236', 20, 0.75, 5.4, garden); for (const dx of [-1, 1]) box(0.25, 0.75, 0.6, '#5a3a24', 20 + dx, 0.37, 5.4, garden); // bench by the pond
// archway from the library into the garden
box(1, 7, 1, WALL, 12.5, 3.5, -3); box(1, 7, 1, WALL, 12.5, 3.5, 1); box(1.2, 1, 5, WALL, 12.5, 7.3, -1);
box(1, 4, 5, WALL, 12.5, 2, -7.5); box(1, 4, 12, WALL, 12.5, 2, 8);
// pond with koi
mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.5, 12), '#8b8070', 20, 0, -1, garden);
const water = mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.52, 12), '#3f8fb0', 20, 0.02, -1, garden, '#0b2a40');
water.material = new THREE.MeshLambertMaterial({ color: '#3f8fb0', emissive: '#0b2a40', transparent: true, opacity: 0.85, flatShading: true });
for (const [x, z] of [[18.3, 0.2], [21.5, -2.4], [20.4, 1.6]]) mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 8), '#5fae5a', x, 0.3, z, garden);
const koi = [];
for (let i = 0; i < 5; i++) {
  const k = new THREE.Group(); garden.add(k);
  box(0.6, 0.15, 0.25, i % 2 ? '#f08a3a' : '#f4f0e6', 0, 0, 0, k);
  box(0.2, 0.16, 0.26, i % 2 ? '#f4f0e6' : '#e0482f', 0.1, 0.01, 0, k);
  box(0.18, 0.1, 0.3, '#f08a3a', -0.38, 0, 0, k);
  koi.push({ k, r: rnd(1, 3.2), s: rnd(0.3, 0.7) * (i % 2 ? 1 : -1), p: rnd(0, 6) });
}
// trees + flowers
function tree(x, z, s = 1) {
  box(0.6 * s, 2.5 * s, 0.6 * s, '#5a3a24', x, 1.25 * s, z, garden);
  for (const [dx, dy, dz, r] of [[0, 3, 0, 1.6], [0.8, 2.5, 0.4, 1.1], [-0.7, 2.6, -0.3, 1.2], [0, 4, 0, 1.1]])
    mesh(new THREE.IcosahedronGeometry(r * s, 0), pick(['#3f7d3a', '#4d9443', '#356b31']), x + dx * s, dy * s, z + dz * s, garden);
}
tree(24, -8, 1.2); tree(27, 6, 1); tree(15, -9, 0.9); tree(16, 8, 1.1); tree(31, -12, 1.3); { // round stone hut with a tiled cone roof
  const hx = 29, hz = 10;
  mesh(new THREE.CylinderGeometry(2.6, 2.8, 4.5, 12), '#b39a7c', hx, 2.25, hz, garden);
  for (let i = 0; i < 18; i++) { const a = rnd(0, Math.PI * 2), y = rnd(0.4, 4.2); box(0.5, 0.3, 0.2, pick(['#9c8466', '#c4ab8a', '#8a7358']), hx + Math.cos(a) * 2.72, y, hz + Math.sin(a) * 2.72, garden).rotation.y = -a + Math.PI / 2; }
  mesh(new THREE.ConeGeometry(3.4, 3.2, 12), '#b5563a', hx, 6.1, hz, garden); mesh(new THREE.ConeGeometry(3.45, 0.6, 12), '#8f3f2a', hx, 4.7, hz, garden);
  box(1.1, 2, 0.3, '#5a3a24', hx - 1.9, 1, hz - 1.9, garden).rotation.y = Math.PI / 4; // door
  box(0.8, 0.8, 0.2, '#9fd0e8', hx - 2.6, 3, hz + 0.6, garden).rotation.y = Math.PI / 2; // window
  box(0.5, 1.4, 0.5, '#8a7358', hx + 1, 7.4, hz + 0.4, garden); // chimney
} tree(30, -2, 1); tree(20, 12, 0.9); tree(22, -13, 1);
const FLOWERS = ['#d65a9e', '#8a6bd1', '#f2f2f2', '#e0b04a', '#e85d5d'];
for (let i = 0; i < 110; i++) {
  const x = rnd(13.5, 33), z = rnd(-14, 14);
  if (Math.hypot(x - 20, z + 1) < 5) continue;
  box(0.25, 0.25, 0.25, pick(FLOWERS), x, 0.25, z, garden);
}
// floating name signs for places (HTML, projected every frame)
const SIGNS = [];
function placeSign(name, sub, x, y, z) {
  const el = document.createElement('div'); el.className = 'place-sign'; el.innerHTML = '<b>' + name + '</b>' + (sub ? '<small>' + sub + '</small>' : '');
  document.getElementById('labels').append(el); SIGNS.push({ el, p: new THREE.Vector3(x, y, z) });
}
// ---------- the wider world: forest ground, a stone courtyard out front, trees all around ----------
box(100, 0.4, 90, '#3a6431', 8, -0.45, 8).castShadow = false;
const court = new THREE.Group(); scene.add(court); court.position.x = 14; // front right, in front of library and garden
box(40, 0.3, 14, '#8f8070', -7, -0.15, 21, court).castShadow = false; // grout
{ // cobblestones, slightly varied in size and colour
  const STONES = ['#d9c8a8', '#cfbb98', '#e3d4b6', '#c4ae8a', '#d6c0a0', '#bfae96'];
  const N = 26 * 14 * 2, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.32, 1), new THREE.MeshLambertMaterial(), N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color(); let n = 0;
  for (let x = -26.75; x < 13; x += 1.5) for (let z = 14.4; z < 28; z += 1.05) {
    const ox = (Math.round(z / 1.05) % 2) * 0.75; // running bond
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd(-0.06, 0.06));
    m4.compose(new THREE.Vector3(x + ox, -0.14, z), q, new THREE.Vector3(rnd(1.25, 1.4), 1, rnd(0.85, 0.95)));
    im.setMatrixAt(n, m4); im.setColorAt(n, col.set(pick(STONES))); n++;
  }
  im.count = n; im.receiveShadow = true; court.add(im);
}
for (const z of [14.1, 27.9]) box(40.4, 0.4, 0.5, '#a8957a', -7, -0.1, z, court); // carved border
for (const x of [-27.1, 13.1]) box(0.5, 0.4, 14.3, '#a8957a', x, -0.1, 21, court);
for (let i = 0; i < 60; i++) box(rnd(0.2, 0.5), 0.33, rnd(0.2, 0.5), pick(['#6f9a52', '#7fa95e']), rnd(-26.5, 12.5), -0.13, rnd(14.5, 27.5), court); // moss between stones
for (const [x0, z] of [[-12, 27.2], [2, 27.2]]) { // flower beds along the far edge
  box(10, 0.5, 1, '#7a5236', x0 + 5, 0.25, z, court);
  for (let i = 0; i < 18; i++) box(0.3, rnd(0.3, 0.6), 0.3, pick(FLOWERS.concat(['#5f9e48', '#5f9e48'])), x0 + 0.3 + i * 0.53, 0.6, z + rnd(-0.25, 0.25), court);
}
{ // compass-star mosaic laid in square tiles on the grid, so its edges stay crisp in pixel art
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) {
    const d = Math.max(Math.abs(i), Math.abs(j)), md = Math.abs(i) + Math.abs(j);
    const c = d === 5 ? ((i + j) % 2 ? '#c9973c' : '#e3d4b6') : d === 4 ? '#6e6052'
      : md <= 1 ? '#f2c14e' : (i === 0 || j === 0) ? '#c9973c' : md <= 3 ? '#6e1a2b' : Math.abs(i) === Math.abs(j) ? '#2b3f73' : '#a8957a';
    box(0.96, 0.36, 0.96, c, i, -0.08, 20.5 + j, court).castShadow = false;
  }
}
for (const [x, z, r] of [[-8, 17, Math.PI / 2], [8, 17, Math.PI / 2], [-8, 24, Math.PI / 2], [8, 24, Math.PI / 2]]) { // benches
  const b = box(2.4, 0.25, 0.8, '#5b4a6e', x, 0.75, z, court); b.rotation.y = r; box(0.25, 0.75, 0.6, '#3d3350', x, 0.37, z - 0.9, court); box(0.25, 0.75, 0.6, '#3d3350', x, 0.37, z + 0.9, court);
}
for (const [x, z] of [[-11, 15], [11, 15], [-11, 26], [11, 26], [-4.5, 15], [4.5, 15]]) { // topiaries in planters
  box(1.2, 0.6, 1.2, '#9c8a70', x, 0.3, z, court);
  for (let i = 0; i < 3; i++) mesh(new THREE.ConeGeometry(0.75 - i * 0.18, 1.1, 7), pick(['#3f7d3a', '#4d9443']), x, 1.1 + i * 0.7, z, court);
}
{ // little café in the corner: stone shop with a striped awning, tables with parasols
  const C = court, cx = -24.9, cz = 19; // long and shallow, continuing the library's left wall straight out
  box(4.2, 4, 10, '#d8c7a8', cx, 2, cz, C); box(4.6, 0.4, 10.4, '#8f3f2a', cx, 4.2, cz, C);
  for (let i = 0; i < 3; i++) box(4.6 - i * 1.2, 0.5, 10.4 - i * 1.4, i % 2 ? '#a84a30' : '#b5563a', cx, 4.6 + i * 0.5, cz, C); // stepped tile roof
  const fx = cx + 2.1; // the long front, facing the square
  box(0.2, 2.2, 1.2, '#5a3a24', fx + 0.05, 1.1, cz - 3.2, C); // door
  box(0.2, 1.3, 2.2, '#ffe9b0', fx + 0.05, 2, cz - 0.6, C).material = mat('#ffe9b0', '#c9973c'); // warm lit window
  for (let i = 0; i < 7; i++) box(1, 0.15, 0.78, i % 2 ? '#f4ecd8' : '#6e1a2b', fx + 0.5, 3.05, cz + 0.75 - i * 0.78, C).rotation.z = -0.35; // striped awning
  { // coffee-cup logo painted on the front wall
    let layer = 0; const P = (w, h, c, x, y) => box(0.06, h, w, c, fx + 0.02 + 0.03 * layer++, y + 0.3, cz + 3 - x, C).castShadow = false; // each piece a hair in front of the last
    P(2.6, 2.6, '#2f5d50', 0, 2.1); P(2.3, 2.3, '#3c6e5e', 0, 2.1); // painted green badge
    P(1.2, 0.9, '#f4ecd8', -0.1, 1.85); P(0.9, 0.2, '#f4ecd8', -0.1, 1.32); // cup + its rounded base
    P(0.12, 0.46, '#f4ecd8', 0.78, 1.9); P(0.3, 0.12, '#f4ecd8', 0.65, 2.1); P(0.3, 0.12, '#f4ecd8', 0.65, 1.7); // C-shaped handle
    P(1.7, 0.14, '#e0b04a', -0.1, 1.16); // gold saucer
    P(0.5, 0.18, '#8fc46a', -0.1, 2.15); // matcha in the cup
    for (const [x, y] of [[-0.4, 2.55], [-0.3, 2.75], [-0.4, 2.95], [0.1, 2.6], [0.2, 2.8], [0.1, 3.0]]) { // two curls of white steam, painted flat on the badge
      const m = box(0.06, 0.18, 0.14, '#ffffff', fx + 0.075, y + 0.3, cz + 3 - x, C); m.castShadow = false; m.material = new THREE.MeshBasicMaterial({ color: '#ffffff' }); }
    P(0.16, 0.16, '#f2cf6b', 0.55, 2.95); // a little magic sparkle
  }
  for (const [tx, tz, pc] of [[-18.3, 17, '#6e1a2b'], [-18.3, 23.2, '#2f5d50'], [-13.8, 20.2, '#2b3f73']]) {
    mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.1, 10), '#f4ecd8', tx, 1.1, tz, C); box(0.15, 1.1, 0.15, '#3a2418', tx, 0.55, tz, C);
    box(0.08, 2.4, 0.08, '#3a2418', tx, 2.2, tz, C); mesh(new THREE.ConeGeometry(1.6, 0.7, 8), pc, tx, 3.3, tz, C); // parasol
    for (const [dx, dz] of [[1.1, 0], [-1.1, 0], [0, 1.1]]) box(0.6, 0.6, 0.6, '#5a3a24', tx + dx, 0.3, tz + dz, C);
    box(0.15, 0.18, 0.15, '#f4ecd8', tx + 0.3, 1.24, tz, C); // a cup
  }
}
for (const [x, z] of [[-27, 28], [13, 28]]) { box(0.3, 3.2, 0.3, '#3d3350', x, 1.6, z, court); box(0.7, 0.7, 0.7, '#fff0b0', x, 3.4, z, court).material = mat('#fff0b0', '#ffcf5a'); }
// forest all around, so the world fills the screen
for (let i = 0; i < 40; i++) {
  const x = rnd(-30, 46), z = rnd(-28, 42);
  if (x > -16 && x < 36 && z > -18 && z < 31) continue; // keep the library, courtyard and garden clear
  const s = rnd(1.1, 2.2), m = new THREE.Group(); scene.add(m); m.position.set(x, 0, z);
  box(0.6 * s, 2.5 * s, 0.6 * s, '#5a3a24', 0, 1.25 * s, 0, m);
  for (const [dx, dy, dz, r] of [[0, 3, 0, 1.6], [0.8, 2.5, 0.4, 1.1], [-0.7, 2.6, -0.3, 1.2], [0, 4, 0, 1.1]])
    mesh(new THREE.IcosahedronGeometry(r * s, 0), pick(['#3f7d3a', '#4d9443', '#356b31', '#2f5e2c']), dx * s, dy * s, dz * s, m);
}
for (let i = 0; i < 120; i++) { const x = rnd(-25, 42), z = rnd(-24, 38); if (x > -14 && x < 34 && z > -16 && z < 29) continue; box(0.3, 0.3, 0.3, pick(FLOWERS), x, -0.15, z); }
// fireflies
const flies = [];
for (let i = 0; i < 25; i++) flies.push({ m: mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), '#fff3a0', rnd(13, 26), rnd(0.5, 4), rnd(-10, 8), garden, '#fff3a0'), p: rnd(0, 6) });

// ---------- characters (original witches & wizards) ----------

// flying witches on brooms (decor)
const fliers = [];
for (const [i, look] of [[0, LOOKS[2]], [1, LOOKS[3]]]) {
  const w = makeWizard(look, scene);
  const broom = new THREE.Group(); w.g.add(broom);
  box(2.2, 0.1, 0.1, '#6b4426', 0, 0.35, 0, broom);
  mesh(new THREE.ConeGeometry(0.3, 0.8, 6), '#c9a24a', -1.4, 0.35, 0, broom).rotation.z = -Math.PI / 2;
  w.body.rotation.y = Math.PI / 2; w.body.scale.setScalar(1.3); w.body.position.y = 0.3;
  fliers.push({ w, r: 9 + i * 3, h: 13 + i * 2, s: 0.25 + i * 0.1, p: i * 3, cx: 8 + i * 6, cz: -1 });
}

// ---------- agents ----------
// where familiars stand when they need you: spread left-right across the screen (the camera looks along x = z)
const CALL_SPOTS = [[0, 0], [4.5, -4.5], [-4.5, 4.5], [1, -5.5], [-5.5, 1], [6.5, -1], [-1, 6.5]];
const WAYPOINTS = [[-5, -7], [5, -7], [0, -7], [-5, -1], [5, -1], [-2, 1], [2, 1], [-4, 6], [4, 6], [0, -2], [10, -3], [10, 3], [-10, -8], [10, -8]];
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ROUTES = { // how to walk into (and back out of) each zone
  balcony: [V3(-2.4, 0, 7.4), V3(-9.4, 5.4, 7.4), V3(-10.4, 5.4, 6.2)],
  garden: [V3(11, 0, -1), V3(14.5, 0, -1)],
  courtyard: [V3(7, 0, 13.5)],
};
function go(a, zone, dest, sit = null) { // queue a path from wherever the familiar is to dest
  const path = [];
  if (a.zone && a.zone !== zone && ROUTES[a.zone]) path.push(...[...ROUTES[a.zone]].reverse().map((p) => p.clone()));
  if (zone !== a.zone && ROUTES[zone]) path.push(...ROUTES[zone].map((p) => p.clone()));
  a.path = path; a.target.copy(dest); a.zone = zone; a.sit = sit;
}
function trip(a) { // a working familiar picks somewhere new to walk
  const r = Math.random();
  if (r < 0.25) go(a, 'balcony', V3(-10.4, 5.4, rnd(-8, 4)));
  else if (r < 0.45) { const t = rnd(0, Math.PI * 2); go(a, 'garden', V3(20 + Math.cos(t) * 5.6, 0, -1 + Math.sin(t) * 5.6)); }
  else if (r < 0.65) { const t = rnd(0, Math.PI * 2); go(a, 'courtyard', V3(14 + Math.cos(t) * 5.5, 0, 20.5 + Math.sin(t) * 4.5)); }
  else go(a, 'floor', V3(...xz(pick(WAYPOINTS))));
}
const seatFor = (i) => DESK_SEATS[i % DESK_SEATS.length];
function npcLife(a, t) { // a resting reader stretches their legs every so often, then sits back down
  a.wake ??= t + rnd(15, 40);
  if (a.status === 'idle' && t > a.wake) { a.status = 'stroll'; a.back = t + rnd(15, 30); trip(a); }
  else if (a.status === 'stroll' && t > a.back) { a.status = 'idle'; go(a, 'floor', V3(a.home.x, 0, a.home.z), a.home); a.wake = t + rnd(40, 90); }
}
const actors = new Map(); // id -> {w, look, target, idx}
let lookIdx = 0;
const mainIdx = () => Math.min(LOOKS.length - 1, Math.max(0, +localStorage.getItem('ml-main') || 0));
const lookOrder = () => [LOOKS[mainIdx()], ...LOOKS.filter((_, i) => i !== mainIdx())];
const npcs = lookOrder().slice(-3).map((look, k) => {
  const w = makeWizard(look, scene), s = DESK_SEATS[DESK_SEATS.length - 1 - k * 3];
  const a = { w, look, target: V3(s.x, 0, s.z), path: [], zone: 'floor', sit: k < 2 ? s : null, home: k < 2 ? s : null, status: k < 2 ? 'idle' : 'stroll' };
  w.g.position.copy(a.target); return a;
});
function syncActors(agents) {
  for (const [id, a] of actors) if (!agents.find((x) => x.id === id)) { scene.remove(a.w.g); actors.delete(id); a.tag.remove(); }
  agents.forEach((ag, i) => {
    let a = actors.get(ag.id);
    if (!a) {
      const look = lookOrder()[lookIdx++ % LOOKS.length];
      const w = makeWizard(look, scene);
      const [x, z] = pick(WAYPOINTS); w.g.position.set(x, 0, z);
      const tag = document.createElement('div'); tag.className = 'tag'; document.getElementById('labels').append(tag);
      a = { w, look, tag, target: new THREE.Vector3(x, 0, z), seat: i, path: [], zone: 'floor' };
      actors.set(ag.id, a);
    }
    if (a.status !== ag.status) {
      a.status = ag.status;
      if (ag.status === 'working') trip(a);
      else if (ag.status === 'waiting') { // each familiar that needs you gets its own spot in the middle, so they never pile up
        const used = new Set([...actors.values()].filter((o) => o !== a && o.status === 'waiting').map((o) => o.callSpot));
        a.callSpot = CALL_SPOTS.findIndex((_, k) => !used.has(k));
        const [cx, cz] = CALL_SPOTS[a.callSpot] || [rnd(-2, 2), rnd(-1, 1)];
        go(a, 'floor', V3(cx, 0, cz));
      }
      else { const s = seatFor(i); go(a, 'floor', V3(s.x, 0, s.z), s); }
    }
    a.data = ag;
    a.tag.className = 'tag ' + ag.status;
    a.tag.innerHTML = (ag.status === 'waiting' && ag.message ? '<div class="bubble">' + esc(ag.message) + '</div>' : '') + (ag.status === 'waiting' ? '<span class="bang">! </span>' : '') + esc(ag.repo) + (ag.branch ? ' · ' + esc(ag.branch) : '');
  });
}
const xz = ([x, z]) => [x, 0, z];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// ---------- UI panels ----------
function portrait(look, cv) {
  const c = cv.getContext('2d'), P = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  cv.width = 10; cv.height = 12; c.clearRect(0, 0, 10, 12);
  P(look.robe, 3, 0, 4, 2); P(look.robe, 2, 2, 6, 1); P(look.trim, 1, 3, 8, 1);
  P(look.hair, 2, 4, 6, 3); P(look.skin, 3, 5, 4, 3);
  if (look.long) { P(look.hair, 2, 7, 1, 3); P(look.hair, 7, 7, 1, 3); }
  if (look.glasses) { P('#111', 3, 6, 1, 1); P('#111', 6, 6, 1, 1); P('#111', 4, 6, 2, 1); }
  P(look.robe, 3, 8, 4, 4); P(look.trim, 4, 9, 2, 1);
}
const LABEL = { working: 'working…', waiting: 'waiting on you', done: 'done', idle: 'ready' };
let lastState = null;
function render(st) {
  const prev = lastState; lastState = st;
  syncActors(st.agents);
  if (!document.querySelector('.book-pop')) renderBooks(document.getElementById('books'), st, (id) => actors.get(id)?.look);
  const cast = Object.entries(st.cast || {}).sort((a, b) => b[1].last - a[1].last);
  document.getElementById('spells').innerHTML = cast.map(([k, c]) => `<span class="spell" title="cast ${c.count}× in ${esc(c.repos.join(', '))}">✦ ${esc(k)}${c.count > 1 ? ' ×' + c.count : ''}</span>`).join('') + `<span class="cap known" title="${esc(st.skills.join(', '))}">${cast.length ? '' : 'no spells cast yet · '}${st.skills.length} known</span>`;
  const u = st.usage?.remaining;
  drawPotion(document.getElementById('potion'), u == null ? 0 : 1 - u);
  checkUsageNotices(st.usage); usageSeen = true;
  if (!document.getElementById('usage-in')) document.getElementById('potion-text').textContent = u == null ? 'click to set' : st.usage.source === 'claude' ? [st.usage.week != null && Math.round((1 - st.usage.week) * 100) + '% weekly', st.usage.five != null && Math.round((1 - st.usage.five) * 100) + '% session'].filter(Boolean).join('\n') : Math.round((1 - u) * 100) + '% used';
  renderLineup(document.getElementById('cards'), st.agents, (id) => actors.get(id).look, focusAgent, lookOrder());
  // alert when an agent newly needs you
  const waiting = st.agents.filter((a) => a.status === 'waiting');
  const fresh = waiting.filter((a) => !prev?.agents.some((p) => p.id === a.id && p.status === 'waiting'));
  const banner = document.getElementById('banner');
  banner.hidden = !waiting.length;
  if (waiting.length) banner.textContent = `✦ ${waiting.map((a) => `${a.repo}${a.branch ? ' (' + a.branch + ')' : ''} ${a.term || ''}`).join(', ')} needs you`;
  document.title = waiting.length ? `(${waiting.length}) Magical Library` : 'Magical Library';
  // "done" fires instantly on Claude's Stop hook (turn ended, your move); "waiting" only on permission prompts / ~60s idle
  const finished = st.agents.filter((a) => a.status === 'done' && prev?.agents.some((p) => p.id === a.id && p.status !== 'done'));
  if (prev && !muted()) { if (fresh.length) chime(); else if (finished.length) chime(660, 880); } // never on first load
}
const muted = () => localStorage.getItem("ml-muted") === "1";
const muteBtn = document.getElementById("mute");
const showMute = () => { muteBtn.innerHTML = "<span>🔔</span> Chimes"; muteBtn.classList.toggle("off", muted()); muteBtn.title = muted() ? "Chimes off. Click to turn on" : "Chimes on. Click to turn off"; };
muteBtn.onclick = () => { localStorage.setItem("ml-muted", muted() ? "0" : "1"); showMute(); };
showMute();
// Browsers block sound until the page has been clicked once since loading: keep one AudioContext, unlock it on first click.
let ac = null;
const soundHint = document.createElement('div'); soundHint.id = 'sound-hint';
soundHint.innerHTML = '<div class="sound-card"><h2>✦ Welcome to the Magical Library ✦</h2><p>The candles are lit and your wizards are gathering. Each one tends a spellbook of code. When a wizard finishes a spell or needs your word, a little chime will ring.</p><h3>Choose your character</h3><p class="keys">← → to choose · Enter to begin</p><div class="pick"></div><div class="pick-name"></div><button id="sound-on">✨ Let the chimes ring</button><button id="sound-off" class="link">wander in silence</button></div>';
document.body.append(soundHint);
let splashDone = location.search.includes('nosplash');
function drawPicker() {
  const box = soundHint.querySelector('.pick'); box.innerHTML = '';
  LOOKS.forEach((L, i) => {
    const b = document.createElement('button'); b.className = 'pick-one' + (i === mainIdx() ? ' on' : ''); b.title = L.name;
    b.append(document.createElement('canvas')); drawSprite(L, b.firstChild);
    b.onclick = () => { localStorage.setItem('ml-main', i); drawPicker(); recastActors(); };
    box.append(b);
  });
  soundHint.querySelector('.pick-name').innerHTML = '<b>' + LOOKS[mainIdx()].name + '</b>: ' + LOOKS[mainIdx()].lore;
}
function recastActors() { // re-assign looks so the chosen character comes first
  for (const a of actors.values()) { scene.remove(a.w.g); a.tag.remove(); }
  actors.clear(); lookIdx = 0; if (lastState) render(lastState);
}
if (!splashDone) localStorage.setItem('ml-main', 0); // the welcome scroll always starts on Wren
drawPicker();
// demo site: the selection walks slowly through the characters (box, name and lore) so visitors see they can pick one;
// it keeps going until they click or press a key, and whoever is showing then is their pick
setTimeout(() => {
  if (!document.body.classList.contains('demo') || soundHint.hidden) return;
  let changed = false;
  const sweep = setInterval(() => { localStorage.setItem('ml-main', (mainIdx() + 1) % LOOKS.length); drawPicker(); changed = true; }, 1500);
  const stop = () => { clearInterval(sweep); if (changed) recastActors(); };
  soundHint.addEventListener('pointerdown', stop, { once: true }); soundHint.addEventListener('click', stop, { once: true, capture: true });
  addEventListener('keydown', stop, { once: true, capture: true });
}, 900);
addEventListener('keydown', (e) => { // scroll keys: arrows pick a character, Enter = "Let the chimes ring"
  if (soundHint.hidden) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    const n = (mainIdx() + (e.key === 'ArrowRight' ? 1 : LOOKS.length - 1)) % LOOKS.length;
    localStorage.setItem('ml-main', n); drawPicker(); recastActors();
  } else if (e.key === 'Enter') { e.preventDefault(); document.getElementById('sound-on').click(); }
});
soundHint.addEventListener('click', (e) => {
  if (!e.target.closest('button')) { document.getElementById('sound-on').click(); return; } // a tap anywhere else = "Let the chimes ring"
  if (e.target.id === 'sound-off') { localStorage.setItem('ml-muted', '1'); localStorage.setItem('ml-music', '0'); showMute(); showMusic(); splashDone = true; }
  if (e.target.id === 'sound-on') { localStorage.setItem('ml-muted', '0'); localStorage.setItem('ml-music', '1'); showMute(); showMusic(); splashDone = true; unlockAudio(); }
  unlockCheck();
});
function unlockAudio() { try { ac ||= new AudioContext(); ac.resume(); if (splashDone) setMusic(musicOn()); } catch {} }
// ---------- background music: two Pixabay tracks (free to use), played in turn, looping ----------
// "Castle Chime Dreams" by turning_pages, then "Moonlight on the Linen Veil" by Forgotten Hero Records
const musicOn = () => localStorage.getItem('ml-music') !== '0';
const TRACKS = ['music/castle-chime-dreams.mp3?v=3', 'music/moonlight-on-the-linen-veil.mp3?v=1'];
const trackData = [], trackBuf = [];
let musicSrc = null, musicGain = null, wantMusic = false, trackNo = 0;
const loadTrack = (i) => trackData[i] ||= fetch(TRACKS[i]).then((r) => r.arrayBuffer()).catch(() => null);
loadTrack(0).then(() => { if (wantMusic) setMusic(true); });
async function setMusic(on) {
  wantMusic = on;
  if (!ac) return;
  if (!musicGain) { musicGain = ac.createGain(); musicGain.gain.value = 0.22; musicGain.connect(ac.destination); }
  if (!on) { if (musicSrc) { const s = musicSrc; musicSrc = null; s.stop(); } return; }
  if (musicSrc) return;
  const i = trackNo, data = await loadTrack(i); if (!data) return;
  trackBuf[i] ||= await ac.decodeAudioData(data.slice(0));
  if (musicSrc || !wantMusic) return;
  const src = musicSrc = ac.createBufferSource(); src.buffer = trackBuf[i]; src.connect(musicGain);
  src.onended = () => { if (musicSrc !== src) return; musicSrc = null; trackNo = (i + 1) % TRACKS.length; setMusic(wantMusic); }; // next song, then back to the first
  src.start(); loadTrack((i + 1) % TRACKS.length); // fetch the next song while this one plays
  window.mlMusic = src; // for debugging
}
const musicBtn = document.getElementById('music');
const showMusic = () => { musicBtn.innerHTML = '<span>🎺</span> Music'; musicBtn.classList.toggle('off', !musicOn()); musicBtn.title = musicOn() ? 'Music on. Click to turn off' : 'Music off. Click to turn on'; };
musicBtn.onclick = () => { localStorage.setItem('ml-music', musicOn() ? '0' : '1'); showMusic(); unlockAudio(); setMusic(musicOn()); };
showMusic();
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, unlockAudio);
setInterval(unlockCheck, 1000); unlockCheck();
function unlockCheck() { soundHint.hidden = splashDone && !location.search.includes('soundprompt'); }
function chime(f1 = 880, f2 = 1320) {
  try {
    ac ||= new AudioContext(); if (ac.state !== 'running') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(f1, t); o.frequency.setValueAtTime(f2, t + 0.12);
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.5);
  } catch {}
}

// phones: minimize / restore the shelf (remembered)
{
  const shelf = document.getElementById('shelf'), btn = document.getElementById('shelf-min');
  const set = (min) => { shelf.classList.toggle('min', min); btn.textContent = min ? '+' : '–'; btn.title = min ? 'Show the shelf' : 'Minimize the shelf'; localStorage.setItem('ml-shelf-min', min ? '1' : '0'); };
  set(localStorage.getItem('ml-shelf-min') === '1');
  btn.onclick = () => set(!shelf.classList.contains('min'));
  document.getElementById('shelf-min2').onclick = () => set(true); // second, labelled button at the bottom
}
// click the potion to set how much usage is left (see /usage in Claude Code): inline input, no browser prompt
{
  const row = document.querySelector('.potion-row'), txt = document.getElementById('potion-text');
  row.style.cursor = 'pointer'; row.title = 'Plan usage used, synced from Claude Code. Click to set by hand.';
  row.addEventListener('click', () => {
    if (row.querySelector('input') || document.getElementById('demo-note')) return; // demo (e.g. Vercel) has no server to save to
    const cur = lastState?.usage?.remaining;
    txt.innerHTML = '<input id="usage-in" inputmode="numeric" placeholder="% used" size="5"><span class="cap" style="display:inline;margin-left:6px">enter ↵</span>';
    const inp = txt.querySelector('input'); inp.value = cur != null ? Math.round((1 - cur) * 100) : ''; inp.focus(); inp.select();
    const done = (msg) => { txt.textContent = msg; };
    inp.addEventListener('keydown', async (e) => {
      if (e.key === 'Escape') return render(lastState);
      if (e.key !== 'Enter') return;
      const n = parseFloat(inp.value.replace('%', ''));
      if (isNaN(n) || n < 0 || n > 100) { inp.style.outline = '2px solid #e85d5d'; return; }
      done('saving…');
      try {
        const r = await fetch('/api/usage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ remaining: 1 - n / 100 }) });
        if (!r.ok) throw new Error('server said ' + r.status);
        if (lastState) { lastState.usage = { remaining: 1 - n / 100 }; render(lastState); } // demo mode / instant feedback
      } catch (err) { done('could not save: ' + err.message); console.error(err); }
    });
  });
}
// pixel potion bottle: round flask, cork, glass shine, bubbles; liquid level = usage used
function drawPotion(cv, used) {
  const W = 22, H = 28; cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const liquid = used < 0.5 ? ['#3fd0b0', '#1f8f80'] : used < 0.8 ? ['#ffc04a', '#c9862a'] : ['#ff6b7d', '#b0243a'];
  const inFlask = (x, y) => (y >= 8 && Math.hypot(x - 10.5, y - 17.5) <= 9.5) || (y >= 3 && y < 10 && x >= 8 && x <= 13);
  const level = 27 - Math.round(used * 17); // y where liquid starts (flask body is y 8..27)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inFlask(x, y)) continue;
    const edge = !inFlask(x - 1, y) || !inFlask(x + 1, y) || !inFlask(x, y - 1) || !inFlask(x, y + 1);
    c.fillStyle = edge ? '#cfe7ffcc' : y >= level ? (x > 13 ? liquid[1] : liquid[0]) : '#ffffff22';
    c.fillRect(x, y, 1, 1);
  }
  c.fillStyle = '#8a5a2b'; c.fillRect(8, 0, 6, 3); c.fillStyle = '#b07a3e'; c.fillRect(9, 0, 2, 1); // cork
  c.fillStyle = '#e0b04a'; c.fillRect(7, 3, 8, 1); // gold band
  c.fillStyle = '#ffffffaa'; c.fillRect(5, 13, 1, 4); c.fillRect(6, 12, 1, 1); // shine
  if (used > 0.05) { const t = Date.now() / 400; c.fillStyle = '#ffffffcc'; c.fillRect(9 + Math.round(Math.sin(t) * 2), Math.max(level + 1, 25 - Math.floor(t % 6)), 1, 1); c.fillRect(13, Math.max(level + 1, 24 - Math.floor((t + 3) % 5)), 1, 1); }
}
setInterval(() => lastState && drawPotion(document.getElementById('potion'), lastState.usage?.remaining == null ? 0 : 1 - lastState.usage.remaining), 400);
// usage threshold notices (like Claude's own "you've used 85%" warnings), popping out of the potion
const LIMIT_STEPS = [50, 75, 85, 90, 95, 100];
let usageSeen = location.search.includes("noticetest");
function checkUsageNotices(u) {
  if (!u || u.source !== 'claude') return;
  for (const [kind, left, resets] of [['session', u.five, u.fiveResets], ['weekly', u.week, u.weekResets]]) {
    if (left == null) continue;
    const used = Math.round((1 - left) * 100), step = LIMIT_STEPS.filter((s) => used >= s).pop();
    if (!step) continue;
    const key = 'ml-notice-' + kind + '-' + (resets || 'x');
    if (+localStorage.getItem(key) >= step) continue;
    localStorage.setItem(key, step);
    if (!usageSeen) continue; // first load: remember silently, only pop on new crossings
    showUsageNotice(kind, used, resets);
  }
}
function showUsageNotice(kind, used, resets) {
  const when = resets ? new Date(resets * 1000).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }) : null;
  const n = document.createElement('div'); n.className = 'usage-notice' + (used >= 90 ? ' hot' : '');
  n.innerHTML = '<b>⚗ ' + used + '% of your ' + kind + ' limit used</b>' + (when ? '<span>refills ' + when + '</span>' : '') + '<button title="dismiss">×</button>';
  n.querySelector('button').onclick = () => n.remove();
  document.getElementById('shelf').append(n);
  if (!muted()) chime(523, 392);
  setTimeout(() => n.classList.add('fade'), 12000); setTimeout(() => n.remove(), 13000);
}
// lore scroll: every familiar with their story
{
  const ov = document.createElement('div'); ov.id = 'lore-overlay'; ov.hidden = true;
  ov.innerHTML = '<div class="sound-card lore-card"><h2>✦ The Familiars ✦</h2><div class="lore-list"></div><button id="lore-close">Close the scroll</button></div>';
  document.body.append(ov);
  const list = ov.querySelector('.lore-list');
  for (const L of LOOKS) {
    const row = document.createElement('div'); row.className = 'lore-row';
    row.innerHTML = '<canvas></canvas><div><b>' + esc(L.name) + '</b><p>' + esc(L.lore || '') + '</p></div>';
    drawSprite(L, row.querySelector('canvas')); list.append(row);
  }
  document.getElementById('lore-btn').onclick = () => { ov.hidden = false; };
  ov.addEventListener('click', (e) => { if (e.target === ov || e.target.id === 'lore-close') ov.hidden = true; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') ov.hidden = true; });
  if (location.search.includes('lore')) ov.hidden = false;
}
// ---------- data: live server, or demo mode ----------
function demo() {
  document.body.classList.add('demo'); // lets the welcome button bob for first-time visitors (style.css)
  const pr = document.querySelector('.potion-row'); pr.style.cursor = ''; pr.title = 'Plan usage used (demo numbers)';
  const note = document.createElement('div'); note.id = 'demo-note'; note.textContent = 'demo mode: fake agents'; document.body.append(note);
  const st = { library: [
    { name: 'magical-library', active: true, branches: [{ name: 'main', date: Date.now() / 1e3 - 3600, subject: 'Cozy v1' }, { name: 'style-v3', date: Date.now() / 1e3 - 600, subject: 'Familiars and lore' }], tags: ['v1-cozy', 'v3-familiars'] },
    { name: 'web-shop', active: true, branches: [{ name: 'feature/login', date: Date.now() / 1e3 - 900, subject: 'Login form' }, { name: 'main', date: Date.now() / 1e3 - 86400, subject: 'Initial shop' }], tags: [] },
    { name: 'notes-app', active: true, branches: [{ name: 'main', date: Date.now() / 1e3 - 7200, subject: 'Search notes' }], tags: [] },
    { name: 'api-server', active: true, branches: [{ name: 'fix/timeouts', date: Date.now() / 1e3 - 300, subject: 'Retry slow calls' }, { name: 'main', date: Date.now() / 1e3 - 172800, subject: 'v2 API' }], tags: ['v2.0'] },
    { name: 'old-blog', active: false, branches: [{ name: 'main', date: Date.now() / 1e3 - 864000, subject: 'Last post' }], tags: [] }],
    agents: [], repos: [], skills: ['commit-helper', 'test-runner', 'deploy', 'code-review'], cast: { 'code-review': { count: 3, last: 2, repos: ['web-shop'] }, 'test-runner': { count: 1, last: 1, repos: ['api-server'] } }, usage: { remaining: 0.15, week: 0.15, five: 0.9, weekResets: Math.floor(Date.now() / 1000) + 400000, source: 'claude' } };
  const repos = [['magical-library', 'main'], ['web-shop', 'feature/login'], ['notes-app', 'main'], ['api-server', 'fix/timeouts']];
  repos.forEach(([repo, branch], i) => st.agents.push({ id: 'd' + i, repo, branch, app: 'iTerm', term: 'ttys00' + (i + 1), status: 'working', message: '' }));
  const msgs = ['Want to commit and push?', 'Claude needs your permission to use Bash', 'Should I run the tests?'];
  const tick = () => {
    const a = pick(st.agents);
    a.status = pick(['working', 'working', 'waiting', 'done']);
    a.message = a.status === 'waiting' ? pick(msgs) : a.status === 'done' ? 'Finished, your turn' : '';
    st.usage.remaining = Math.max(0.05, st.usage.remaining - 0.01);
    st.repos = [...new Set(st.agents.map((x) => x.repo))];
    render(structuredClone(st));
  };
  tick(); setInterval(tick, 4000);
  const fq = new URLSearchParams(location.search).get('focus'); if (fq) setTimeout(() => focusAgent('d' + fq), 300); // ?focus=N zooms on demo agent N
}
if (new URLSearchParams(location.search).has('demo') || location.protocol === 'file:' || !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { // hosted copies (e.g. Vercel) have no local server: show the demo
  demo();
  const tell = document.getElementById('tell-agent'); tell.hidden = false;
  document.getElementById('award').hidden = false; // hackathon award + copyright, demo site only
  document.getElementById('newtv').hidden = false; // link back to the NewTV.Dev stream (desktop only, see style.css)
  document.getElementById('tell-toggle').onclick = (e) => { const open = tell.classList.toggle('open'); e.target.textContent = open ? '✕' : '📋 Copy'; }; // phones: collapsed to a small button // the "install it yourself" prompt, for visitors to the demo
  document.getElementById('tell-copy').onclick = async (e) => { await navigator.clipboard.writeText(document.getElementById('tell-text').textContent); e.target.textContent = '✅ Copied'; setTimeout(() => e.target.textContent = '📋 Copy', 1800); };
}
else {
  let got = false;
  const es = new EventSource('api/stream');
  es.onmessage = (e) => { got = true; render(JSON.parse(e.data)); };
  es.onerror = () => { if (!got) { es.close(); demo(); } };
}

const atmos = addAtmosphere({ scene, sun, hemi, candles });
const archUpdate = addArchitecture(scene);

// ---------- click a character (3D or lineup) to zoom in and bring its terminal window to the front ----------
const camLook = new THREE.Vector3(5, 0, 6), camHome = camLook.clone(), camOff = new THREE.Vector3(22, 26, 28);
let focusId = null;
function focusAgent(id) {
  for (const a of actors.values()) a.w.focused = false;
  focusId = id;
  const a = id && actors.get(id); if (!a) return;
  a.w.focused = true;
  fetch('api/focus', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id }) }).catch(() => {});
}
function updateCamera(dt) {
  const a = focusId && actors.get(focusId);
  camLook.lerp(a ? a.w.g.position : camHome, Math.min(1, dt * 4));
  camera.position.copy(camLook).add(camOff); camera.lookAt(camLook);
  const z = a ? 2.2 : userZoom; if (Math.abs(camera.zoom - z) > 0.001) { camera.zoom += (z - camera.zoom) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
}
// drag to look around, scroll / pinch to zoom, Esc to reset
const START_ZOOM = new URLSearchParams(location.search).get("zoom") ? +new URLSearchParams(location.search).get("zoom") : (innerWidth < 640 ? 0.8 : 1.45); let userZoom = START_ZOOM, drag = null, dragged = false;
camHome.set(1, 0, 2); camLook.copy(camHome);
const HOME = camHome.clone(), right = new THREE.Vector3(), up = new THREE.Vector3();
canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; dragged = false; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!dragged && Math.hypot(dx, dy) < 5) return;
  if (!dragged && focusId) focusAgent(null);
  dragged = true; drag = { x: e.clientX, y: e.clientY };
  const k = (2 * 17 / camera.zoom) / innerHeight;
  right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
  camHome.addScaledVector(right, -dx * k).addScaledVector(up, dy * k);
  camHome.x = Math.max(-25, Math.min(40, camHome.x)); camHome.z = Math.max(-25, Math.min(40, camHome.z));
  camLook.copy(camHome);
});
addEventListener('pointerup', () => { drag = null; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); userZoom = Math.max(0.6, Math.min(2.5, userZoom * Math.exp(-e.deltaY * 0.0015))); }, { passive: false });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !focusId) { camHome.copy(HOME); userZoom = START_ZOOM; } });
{ // + / - zoom buttons, bottom left
  const z = document.createElement('div'); z.id = 'zoom';
  z.innerHTML = '<button data-z="1.25" title="Zoom in">+</button><button data-z="0.8" title="Zoom out">−</button>';
  z.onclick = (e) => { const k = +e.target.dataset.z; if (k) userZoom = Math.max(0.6, Math.min(2.5, userZoom * k)); };
  document.body.append(z);
}
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('click', (e) => {
  if (dragged) { dragged = false; return; } // end of a drag, not a click
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  let hit = null, best = Infinity;
  for (const [id, a] of actors) { const h = ray.intersectObject(a.w.g, true)[0]; if (h && h.distance < best) { best = h.distance; hit = id; } }
  focusAgent(hit && hit !== focusId ? hit : null);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') focusAgent(null); });

// ---------- animate ----------
const clock = new THREE.Clock();
const v = new THREE.Vector3();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  for (const a of [...actors.values(), ...npcs]) {
    if (a.home) npcLife(a, t);
    const g = a.w.g, goal = a.path[0] || a.target, d = v.copy(goal).sub(g.position);
    const dist = d.length(); let moving = dist > 0.1;
    if (!moving && a.path.length) { a.path.shift(); moving = true; }
    if (moving && dist > 0.01) {
      g.position.addScaledVector(d.normalize(), Math.min(dist, dt * 2.4));
      if (Math.hypot(d.x, d.z) > 0.2) g.rotation.y = Math.atan2(d.x, d.z);
    } else if (a.status === 'working' || a.status === 'stroll') trip(a);
    const sitting = !moving && a.sit && a.status !== 'waiting';
    a.w.body.position.y = moving ? Math.abs(Math.sin(t * 10)) * 0.12 : a.status === 'waiting' ? 0.4 + Math.sin(t * 4) * 0.25 : sitting ? -0.3 : 0;
    if (a.status === 'waiting') g.rotation.y = Math.PI / 4;
    else if (sitting) g.rotation.y = a.sit.face;
    animateWizard(a.w, t, dt, moving, a.status === 'stroll' ? 'idle' : a.status, scene);
    if (!a.tag) continue;
    // label above head
    v.copy(g.position); v.y += 4.6; v.project(camera);
    a.tag.style.left = ((v.x + 1) / 2) * innerWidth + 'px';
    a.tag.style.top = ((1 - v.y) / 2) * innerHeight + 'px';
  }
  for (const sg of SIGNS) { v.copy(sg.p).project(camera); sg.el.style.left = ((v.x + 1) / 2) * innerWidth + 'px'; sg.el.style.top = ((1 - v.y) / 2) * innerHeight + 'px'; }
  for (const f of fliers) {
    const ang = t * f.s + f.p;
    f.w.g.position.set(f.cx + Math.cos(ang) * f.r, f.h + Math.sin(t * 1.5 + f.p) * 0.6, f.cz + Math.sin(ang) * f.r);
    f.w.g.rotation.y = -ang;
  }
  for (const k of koi) {
    const ang = t * k.s + k.p;
    k.k.position.set(20 + Math.cos(ang) * k.r, 0.3, -1 + Math.sin(ang) * k.r);
    k.k.rotation.y = -ang + (k.s > 0 ? -Math.PI / 2 : Math.PI / 2);
  }
  for (const f of flies) { f.m.position.y += Math.sin(t * 2 + f.p) * 0.005; f.m.visible = Math.sin(t * 3 + f.p * 5) > -0.3; }
  for (const c of candles) c.scale.y = 1 + Math.sin(t * 13 + c.position.x) * 0.2;
  atmos(t); archUpdate(); updateSparkles(dt); updateCamera(dt); fx.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();

// ---------- ?record=<url>: capture ~6s of the scene and POST it (used to make preview clips) ----------
const recTo = new URLSearchParams(location.search).get('record');
if (recTo) {
  const rec = new MediaRecorder(canvas.captureStream(30), { mimeType: 'video/webm' });
  const parts = [];
  rec.ondataavailable = (e) => parts.push(e.data);
  rec.onstop = () => fetch(recTo, { method: 'POST', mode: 'no-cors', body: new Blob(parts, { type: 'text/plain' }) });
  setTimeout(() => { rec.start(); setTimeout(() => rec.stop(), 6000); }, 1500);
}
if (location.search.includes('openbook')) setTimeout(() => document.querySelector('.book')?.click(), 1500); // screenshot helper
