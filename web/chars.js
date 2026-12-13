// Original chunky pixel witches & wizards: walking legs, swinging arms, swaying capes, wand sparkles.
import * as THREE from 'three';

// hair: long | bun | bob | short | bald ; hat: pointy | wide | hood | none ; beard: none | short | long
export const LOOKS = [
  { name: 'Wren', slim: true, lore: 'Keeper of the library. She knows where every book hides and never loses her glasses.', robe: '#6e1a2b', trim: '#e0b04a', hair: '#5a3520', skin: '#f1c9a5', hairStyle: 'long', hat: 'pointy', glasses: true, beard: 'none' }, // main: brunette, glasses, maroon & gold
  { name: 'Alder', lore: 'Eldest of the circle. He has read every scroll twice and remembers the parts that matter.', robe: '#7a7a8c', trim: '#c9a24a', hair: '#e8e4dc', skin: '#f0c9a8', hairStyle: 'short', hat: 'pointy', glasses: false, beard: 'long' },
  { name: 'Mira', lore: 'Star reader. She charts tidy paths through the most tangled code.', robe: '#5b3a7a', trim: '#d6b8ff', hair: '#f0c04a', skin: '#f6d7bd', hairStyle: 'long', hat: 'pointy', glasses: false, beard: 'none' },
  { name: 'Oren', lore: 'Wandering scholar and collector of rare spells from faraway repos.', robe: '#2f6f6a', trim: '#efe3c2', hair: '#1f1a17', skin: '#8d5a3b', hairStyle: 'short', hat: 'wide', glasses: false, beard: 'short' },
  { name: 'Sable', lore: 'Hooded potion brewer. Her remedies cure bugs no one else can find.', robe: '#8a3b22', trim: '#f2c14e', hair: '#1f1a17', skin: '#c68a5e', hairStyle: 'long', hat: 'hood', glasses: false, beard: 'none' },
  { name: 'Finch', lore: 'Apprentice tinkerer who tests every spell twice before it is cast.', tall: 1, robe: '#243a66', trim: '#d08a4a', hair: '#7a4a2a', skin: '#f0c19c', hairStyle: 'short', hat: 'none', glasses: true, beard: 'none' },
  { name: 'Ivy', lore: 'Greenhouse witch who grows big features from tiny seeds.', robe: '#4a5d7a', trim: '#f3e6c8', hair: '#a8402a', skin: '#f7d9c4', hairStyle: 'bob', hat: 'wide', glasses: false, beard: 'none' },
  { name: 'Bram', lore: 'Gentle giant of the archives and guardian of the old branches.', tall: 5, broad: true, robe: '#5e6b2f', trim: '#e8b04a', hair: '#3b2a1e', skin: '#a8714a', hairStyle: 'bald', hat: 'none', glasses: true, beard: 'short' },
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
  const body = new THREE.Group(); body.scale.set(1.45 * (look.broad ? 1.15 : 1), 1.45 * (1 + 0.07 * (look.tall || 0)), 1.45 * (look.broad ? 1.1 : 1)); g.add(body); // tall: Finch 1, Bram 2
  const M = (geo, c, x, y, z, p = body) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const pivot = (x, y, z) => { const p = new THREE.Group(); p.position.set(x, y, z); body.add(p); return p; };
  const cap = (r, frac, c, y, tilt = -0.35) => { const m = M(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI * frac), c, 0, y, 0); m.rotation.x = tilt; return m; };
  // legs: short, mostly under the robe
  const legs = [-0.13, 0.13].map((x) => { const p = pivot(x, 0.38, 0); M(new THREE.CylinderGeometry(0.08, 0.09, 0.3, 6), '#2a1d17', 0, -0.15, 0, p); M(new THREE.SphereGeometry(0.11, 6, 4), '#1a1210', 0, -0.32, 0.05, p).scale.set(1, 0.6, 1.4); return p; });
  // bell-shaped robe
  M(new THREE.CylinderGeometry(0.27, 0.52, 1.0, 10), look.robe, 0, 0.78, 0);
  M(new THREE.CylinderGeometry(0.53, 0.54, 0.08, 10), look.trim, 0, 0.3, 0);
  M(new THREE.CylinderGeometry(0.35, 0.36, 0.07, 10), look.trim, 0, 1.0, 0);
  M(new THREE.SphereGeometry(0.31, 10, 6), look.robe, 0, 1.12, 0).scale.set(1.15, 0.42, 0.9); // shoulders sit below the chin
  // curved cape (open half-shell behind the body)
  const cape = pivot(0, 1.27, -0.04);
  const capeMat = new THREE.MeshLambertMaterial({ color: darker(look.robe, 0.72), flatShading: true, side: THREE.DoubleSide });
  const cm = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.6, 1.0, 10, 1, true, Math.PI * 0.6, Math.PI * 0.8), capeMat); cm.position.y = -0.5; cm.castShadow = true; cape.add(cm);
  // arms: flared sleeves + round hands
  const arms = [-1, 1].map((s) => { const p = pivot(0.36 * s, 1.2, 0); M(new THREE.CylinderGeometry(0.08, 0.15, 0.5, 7), look.robe, 0, -0.24, 0, p); M(new THREE.SphereGeometry(0.075, 6, 4), look.skin, 0, -0.52, 0, p); return p; });
  const wand = M(new THREE.CylinderGeometry(0.025, 0.03, 0.55, 5), '#3a2418', 0, -0.56, 0.24, arms[1]); wand.rotation.x = Math.PI / 2;
  const tip = new THREE.Object3D(); tip.position.set(0, 0.3, 0); wand.add(tip);
  // round head
  const hy = 1.62;
  M(new THREE.SphereGeometry(0.31, 12, 10), look.skin, 0, hy, 0).scale.set(look.slim ? 0.86 : 0.95, 1, 0.92); // smaller, smoother head
  for (const x of [-0.12, 0.12]) M(new THREE.BoxGeometry(0.06, 0.09, 0.03), '#1b1414', x, hy + 0.02, 0.3);
  M(new THREE.SphereGeometry(0.05, 5, 4), darker(look.skin, 0.85), 0, hy - 0.07, 0.31);
  if (look.glasses) {
    for (const x of [-0.12, 0.12]) M(new THREE.TorusGeometry(0.085, 0.018, 4, 10), '#151515', x, hy + 0.02, 0.325);
    M(new THREE.BoxGeometry(0.08, 0.018, 0.02), '#151515', 0, hy + 0.04, 0.33);
  }
  // hair
  const H = look.hair, hs = look.hairStyle;
  if (hs === 'bald') { const fringe = M(new THREE.TorusGeometry(0.3, 0.07, 4, 10, Math.PI), H, 0, hy - 0.02, -0.02); fringe.rotation.set(Math.PI / 2, 0, Math.PI); }
  else cap(0.355, hs === 'bob' ? 0.68 : 0.55, H, hy + 0.02);
  if (hs === 'long') { M(new THREE.CylinderGeometry(0.3, 0.38, 0.85, 9, 1, true, Math.PI * 0.55, Math.PI * 0.9), H, 0, hy - 0.38, -0.02).material = new THREE.MeshLambertMaterial({ color: H, flatShading: true, side: THREE.DoubleSide }); }
  if (hs === 'bun') M(new THREE.SphereGeometry(0.16, 8, 6), H, 0, hy + 0.05, -0.38);
  // beard: tapered cone pointing down
  if (look.beard !== 'none') {
    const len = look.beard === 'long' ? 0.8 : 0.36;
    const b = M(new THREE.ConeGeometry(0.27, len, 8), H, 0, hy - 0.12 - len / 2, 0.17); b.rotation.x = Math.PI + 0.12;
    M(new THREE.SphereGeometry(0.1, 6, 4), H, 0, hy - 0.11, 0.3).scale.set(1.8, 0.55, 0.7); // moustache
  }
  // hat
  if (look.hat === 'pointy' || look.hat === 'wide') {
    const wide = look.hat === 'wide';
    M(new THREE.CylinderGeometry(wide ? 0.72 : 0.56, wide ? 0.76 : 0.6, 0.05, 12), look.robe, 0, hy + 0.27, 0);
    const cone = M(new THREE.ConeGeometry(wide ? 0.38 : 0.33, wide ? 1.05 : 0.95, 10), look.robe, 0, hy + (wide ? 0.78 : 0.72), -0.03);
    cone.rotation.x = -0.18; cone.rotation.z = wide ? -0.38 : 0.18; // wide = tall crooked witch hat, leaning over
    M(new THREE.CylinderGeometry(0.35, 0.36, 0.08, 10), look.trim, 0, hy + 0.33, 0);
  } else if (look.hat === 'hood') {
    const hood = M(new THREE.SphereGeometry(0.42, 10, 7, Math.PI * 0.75, Math.PI * 1.5, 0, Math.PI * 0.62), look.robe, 0, hy, -0.03);
    hood.material = new THREE.MeshLambertMaterial({ color: look.robe, flatShading: true, side: THREE.DoubleSide });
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
