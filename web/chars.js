// Original chunky pixel witches & wizards: walking legs, swinging arms, swaying capes, wand sparkles.
import * as THREE from 'three';

// hair: long | bun | bob | short | bald ; hat: pointy | wide | hood | none ; beard: none | short | long
export const LOOKS = [
  { name: 'Wren', robe: '#6e1a2b', trim: '#e0b04a', hair: '#5a3520', skin: '#f1c9a5', hairStyle: 'long', hat: 'pointy', glasses: true, beard: 'none' }, // main: brunette, glasses, maroon & gold
  { name: 'Oren', robe: '#2f6f6a', trim: '#efe3c2', hair: '#1f1a17', skin: '#8d5a3b', hairStyle: 'short', hat: 'wide', glasses: false, beard: 'short' },
  { name: 'Mira', robe: '#5b3a7a', trim: '#d6b8ff', hair: '#e7c873', skin: '#f6d7bd', hairStyle: 'bun', hat: 'pointy', glasses: false, beard: 'none' },
  { name: 'Alder', robe: '#7a7a8c', trim: '#c9a24a', hair: '#e8e4dc', skin: '#f0c9a8', hairStyle: 'short', hat: 'pointy', glasses: false, beard: 'long' },
  { name: 'Sable', robe: '#8a3b22', trim: '#f2c14e', hair: '#1f1a17', skin: '#c68a5e', hairStyle: 'long', hat: 'hood', glasses: false, beard: 'none' },
  { name: 'Finch', robe: '#243a66', trim: '#d08a4a', hair: '#7a4a2a', skin: '#f0c19c', hairStyle: 'short', hat: 'none', glasses: true, beard: 'none' },
  { name: 'Ivy', robe: '#4a5d7a', trim: '#f3e6c8', hair: '#a8402a', skin: '#f7d9c4', hairStyle: 'bob', hat: 'wide', glasses: false, beard: 'none' },
  { name: 'Bram', robe: '#5e6b2f', trim: '#e8b04a', hair: '#3b2a1e', skin: '#a8714a', hairStyle: 'bald', hat: 'none', glasses: true, beard: 'short' },
];

const cache = {};
const mat = (c, e) => cache[c + (e || '')] ||= new THREE.MeshLambertMaterial({ color: c, flatShading: true, emissive: e || 0x000000 });
function box(p, w, h, d, c, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y, z); m.castShadow = true; p.add(m); return m;
}
const darker = (c, k = 0.6) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();

export function makeWizard(look, parent) {
  const g = new THREE.Group(); parent.add(g);
  const body = new THREE.Group(); body.scale.setScalar(1.45); g.add(body);
  const pivot = (x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); body.add(p); return p; };
  // legs (pivot at hip)
  const legs = [-0.15, 0.15].map((x) => { const p = pivot(x, 0.42, 0); box(p, 0.22, 0.42, 0.24, '#2a1d17', 0, -0.21, 0); box(p, 0.24, 0.1, 0.3, '#1a1210', 0, -0.37, 0.03); return p; });
  // robe
  box(body, 0.78, 0.85, 0.52, look.robe, 0, 0.85, 0);
  box(body, 0.88, 0.25, 0.6, look.robe, 0, 0.5, 0);
  box(body, 0.8, 0.08, 0.54, look.trim, 0, 0.92, 0);
  box(body, 0.1, 0.7, 0.04, look.trim, 0, 0.86, 0.27);
  // cape (pivot at shoulders)
  const cape = pivot(0, 1.25, -0.27); box(cape, 0.84, 0.95, 0.06, darker(look.robe, 0.75), 0, -0.47, 0);
  // arms (pivot at shoulder)
  const arms = [-1, 1].map((s) => { const p = pivot(0.5 * s, 1.22, 0); box(p, 0.2, 0.55, 0.24, look.robe, 0, -0.25, 0); box(p, 0.16, 0.14, 0.16, look.skin, 0, -0.58, 0); return p; });
  const wand = box(arms[1], 0.05, 0.05, 0.55, '#3a2418', 0, -0.62, 0.25);
  const tip = new THREE.Object3D(); tip.position.set(0, 0, 0.3); wand.add(tip);
  // head
  const hy = 1.62;
  box(body, 0.7, 0.64, 0.62, look.skin, 0, hy, 0);
  for (const x of [-0.15, 0.15]) box(body, 0.09, 0.11, 0.02, '#1b1414', x, hy + 0.02, 0.315);
  box(body, 0.14, 0.04, 0.02, darker(look.skin, 0.7), 0, hy - 0.17, 0.315);
  if (look.glasses) {
    for (const x of [-0.15, 0.15]) {
      box(body, 0.22, 0.03, 0.02, '#151515', x, hy + 0.1, 0.33); box(body, 0.22, 0.03, 0.02, '#151515', x, hy - 0.06, 0.33);
      box(body, 0.03, 0.16, 0.02, '#151515', x - 0.11, hy + 0.02, 0.33); box(body, 0.03, 0.16, 0.02, '#151515', x + 0.11, hy + 0.02, 0.33);
    }
  }
  // hair
  const H = look.hair, hs = look.hairStyle;
  if (hs !== 'bald') {
    box(body, 0.74, 0.16, 0.66, H, 0, hy + 0.36, 0);
    box(body, 0.74, 0.5, 0.14, H, 0, hy + 0.1, -0.32);
    for (const x of [-0.37, 0.37]) box(body, 0.06, 0.4, 0.5, H, x, hy + 0.14, -0.04);
    box(body, 0.6, 0.12, 0.05, H, 0, hy + 0.26, 0.32); // fringe
  } else box(body, 0.74, 0.25, 0.3, H, 0, hy + 0.02, -0.2);
  if (hs === 'long') { box(body, 0.78, 0.95, 0.16, H, 0, hy - 0.35, -0.32); for (const x of [-0.39, 0.39]) box(body, 0.08, 0.7, 0.18, H, x, hy - 0.2, 0.12); }
  if (hs === 'bob') for (const x of [-0.39, 0.39]) box(body, 0.1, 0.55, 0.62, H, x, hy - 0.05, 0);
  if (hs === 'bun' && look.hat !== 'pointy') box(body, 0.3, 0.3, 0.3, H, 0, hy + 0.55, -0.2);
  if (hs === 'bun') box(body, 0.3, 0.28, 0.28, H, 0, hy + 0.1, -0.45);
  // beard
  if (look.beard !== 'none') {
    const long = look.beard === 'long';
    box(body, 0.66, long ? 0.6 : 0.28, 0.14, H, 0, hy - (long ? 0.38 : 0.22), 0.3);
    box(body, 0.32, 0.06, 0.04, H, 0, hy - 0.08, 0.33); // moustache
  }
  // hat
  if (look.hat === 'pointy' || look.hat === 'wide') {
    const wide = look.hat === 'wide';
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(wide ? 0.78 : 0.6, wide ? 0.78 : 0.6, 0.06, 8), mat(look.robe)); brim.position.y = hy + 0.45; body.add(brim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(wide ? 0.42 : 0.38, wide ? 0.6 : 0.95, 8), mat(look.robe)); cone.position.set(0, hy + (wide ? 0.75 : 0.9), -0.03); cone.rotation.x = -0.18; cone.rotation.z = wide ? 0 : 0.14; body.add(cone);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.09, 8), mat(look.trim)); band.position.y = hy + 0.52; body.add(band);
    for (const m of [brim, cone, band]) m.castShadow = true;
  } else if (look.hat === 'hood') {
    box(body, 0.84, 0.2, 0.74, look.robe, 0, hy + 0.42, -0.02);
    for (const x of [-0.41, 0.41]) box(body, 0.08, 0.7, 0.72, look.robe, x, hy + 0.05, -0.02);
    box(body, 0.84, 0.8, 0.1, look.robe, 0, hy + 0.05, -0.38);
  }
  // selection / attention ring
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 16), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.05; ring.visible = false; g.add(ring);
  return { g, body, wand, tip, legs, arms, cape, ring, look };
}

// --- wand sparkles (shared pool) ---
let pool = null;
const tmp = new THREE.Vector3();
function sparkles(scene) {
  if (pool) return pool;
  const cols = ['#ffe98a', '#ffffff', '#ffb8e0', '#9fe8ff'];
  pool = { list: [], i: 0 };
  for (let k = 0; k < 80; k++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: cols[k % 4] }));
    m.visible = false; scene.add(m); pool.list.push({ m, v: new THREE.Vector3(), life: 0 });
  }
  return pool;
}

export function animateWizard(w, t, dt, moving, status, scene) {
  const walk = moving ? Math.sin(t * 11) : 0;
  w.legs[0].rotation.x = walk * 0.6; w.legs[1].rotation.x = -walk * 0.6;
  w.arms[0].rotation.x = -walk * 0.5;
  const casting = status === 'working' && !moving;
  w.arms[1].rotation.x = casting ? -1.3 + Math.sin(t * 8) * 0.3 : walk * 0.5;
  w.cape.rotation.x = -0.12 - (moving ? 0.25 + Math.abs(walk) * 0.15 : 0.05 + Math.sin(t * 1.7) * 0.05);
  w.ring.visible = status === 'waiting' || w.focused;
  if (w.ring.visible) w.ring.material.opacity = 0.55 + Math.sin(t * 5) * 0.3;
  const p = sparkles(scene);
  if (casting && Math.random() < 0.6) {
    const s = p.list[p.i++ % p.list.length];
    w.tip.getWorldPosition(tmp); s.m.position.copy(tmp); s.m.visible = true; s.life = 0.9;
    s.v.set((Math.random() - 0.5) * 1.5, 1 + Math.random() * 1.5, (Math.random() - 0.5) * 1.5);
  }
}
export function updateSparkles(dt) {
  if (!pool) return;
  for (const s of pool.list) {
    if (s.life <= 0) continue;
    s.life -= dt; s.m.position.addScaledVector(s.v, dt); s.v.y -= dt * 1.5;
    s.m.scale.setScalar(Math.max(0.01, s.life)); if (s.life <= 0) s.m.visible = false;
  }
}
