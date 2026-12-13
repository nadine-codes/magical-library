// Cathedral architecture: taller walls with gothic arches, balcony + staircase, round clock windows, chandelier.
import * as THREE from 'three';

const cache = {};
const mat = (c, e) => cache[c + (e || '')] ||= new THREE.MeshLambertMaterial({ color: c, flatShading: true, emissive: e || 0x000000 });
function box(p, w, h, d, c, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m;
}
const STONE = '#c3b190', STONE_D = '#a89474', RIB = '#8f7d60', WOOD = '#4a2e1e', WOOD_L = '#6b4426';
const BOOKC = ['#7a2233', '#2f5d50', '#2b3f73', '#8a5a2b', '#5b3a7a', '#a68a3c', '#3c6e7a'];
const GLASS = ['#d65a6e', '#e0b04a', '#5aa3d6', '#8a6bd1', '#5ec29a'];

// pointed (gothic) arch made of two arcs, in the XY plane, spanning x0..x1 at height y
function gothicArch(p, x0, x1, y, z, color = RIB, tube = 0.28) {
  const span = x1 - x0;
  const geo = new THREE.TorusGeometry(span, tube, 4, 10, Math.PI / 3);
  const right = new THREE.Mesh(geo, mat(color)); right.position.set(x0, y, z); p.add(right); // centre at left foot -> right half
  const left = new THREE.Mesh(geo, mat(color)); left.position.set(x1, y, z); left.rotation.z = (2 * Math.PI) / 3; p.add(left);
}

export function addArchitecture(scene) {
  const g = new THREE.Group(); scene.add(g);
  // taller back + left walls (upper storey)
  box(g, 24, 6, 1, STONE_D, 0, 15, -10.5);
  box(g, 1, 6, 18, STONE_D, -12.5, 15, -1);
  for (const x of [-9, -3, 3, 9]) box(g, 1.2, 6, 1.2, STONE, x, 15, -9.7);
  for (const [a, b] of [[-12, -9], [-9, -3], [-3, 3], [3, 9], [9, 12]]) gothicArch(g, a, b, 12, -9.6, RIB, 0.25);
  // ribs on the left wall
  g.add(Object.assign(new THREE.Group(), {}));
  const side = new THREE.Group(); side.rotation.y = Math.PI / 2; side.position.set(-12, 0, -1); g.add(side);
  for (const [a, b] of [[-9, -3], [-3, 3], [3, 9]]) gothicArch(side, a, b, 12, 0, RIB, 0.22);
  // cornice
  box(g, 24.4, 0.5, 1.4, RIB, 0, 18.2, -10.2); box(g, 1.4, 0.5, 18.4, RIB, -12.2, 18.2, -1);

  // balcony along the left wall
  box(g, 3, 0.4, 17.3, WOOD_L, -10.5, 5.2, -0.85);
  box(g, 3.1, 0.25, 17.4, '#c9973c', -10.5, 4.95, -0.85); // gilded edge
  for (let z = -9.2; z <= 7.6; z += 0.8) box(g, 0.12, 1.0, 0.12, WOOD, -9.1, 5.9, z);
  box(g, 0.2, 0.15, 17.3, WOOD_L, -9.1, 6.45, -0.85);
  for (const z of [-9, -3.5, 2, 7.4]) box(g, 0.35, 5, 0.35, WOOD, -9.2, 2.5, z);
  // shelves up on the balcony
  for (const z of [-7, -2.5, 2]) {
    box(g, 0.8, 3, 3.4, WOOD, -11.6, 6.9, z);
    for (let s = 0; s < 2; s++) for (let bz = -1.5; bz < 1.5; bz += 0.3) box(g, 0.5, 0.7 + ((bz * 7) % 3) * 0.06, 0.24, BOOKC[Math.abs(Math.round(bz * 10 + s)) % 7], -11.25, 5.9 + s * 1.3, z + bz);
  }
  // staircase down to the floor at the front
  for (let i = 0; i < 10; i++) {
    const h = (5.2 * (10 - i)) / 10;
    box(g, 0.66, h, 1.3, i % 2 ? STONE : STONE_D, -9.3 + i * 0.66, h / 2, 7.15);
  }
  for (let i = 0; i < 10; i += 2) box(g, 0.1, 0.9, 0.1, WOOD, -9.3 + i * 0.66, (5.2 * (10 - i)) / 10 + 0.45, 6.55);

  // round clock windows on the upper left wall
  for (const z of [-5, 3]) {
    const c = new THREE.Group(); c.position.set(-11.95, 14.5, z); c.rotation.y = Math.PI / 2; g.add(c);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.15, 20), mat('#f3ead8', '#6b604c')); disc.rotation.x = Math.PI / 2; c.add(disc);
    for (let k = 0; k < 4; k++) {
      const petal = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.6, 0.18), mat(GLASS[k + 1], GLASS[k + 1]));
      petal.rotation.z = (k / 4) * Math.PI * 2 + Math.PI / 4; petal.translateY(0.9); petal.position.z = 0.03; c.add(petal);
    }
    for (let k = 0; k < 12; k++) { const tick = new THREE.Mesh(new THREE.BoxGeometry(0.12, k % 3 ? 0.25 : 0.45, 0.2), mat('#4a3b2a')); tick.rotation.z = (k / 12) * Math.PI * 2; tick.translateY(1.95); c.add(tick); }
    const frame = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.2, 4, 20), mat(WOOD)); c.add(frame);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.3, 0.22), mat('#2a1d17')); hand.geometry.translate(0, 0.65, 0); c.add(hand);
    c.userData.hand = hand;
  }

  // gold chandelier
  const ch = new THREE.Group(); ch.position.set(0, 13, -2.5); g.add(ch);
  ch.add(new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.12, 4, 12), mat('#c9973c'))).rotation.x = Math.PI / 2;
  ch.add(new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.1, 4, 10), mat('#c9973c'))).rotation.x = Math.PI / 2;
  for (let y = 0.4; y < 5; y += 0.45) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 4, 8), mat('#c9973c')); l.position.y = y; l.rotation.y = (y * 2.2) % Math.PI; ch.add(l); } // gold chain
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, x = Math.cos(a) * 1.9, z = Math.sin(a) * 1.9;
    box(ch, 0.18, 0.45, 0.18, '#ffe27a', x, 0.32, z).material = new THREE.MeshBasicMaterial({ color: '#ffe27a' });
    box(ch, 0.04, 0.08, 0.04, '#2a1a10', x, 0.58, z);
    box(ch, 0.1, 0.2, 0.1, '#fff3b0', x, 0.72, z).material = new THREE.MeshBasicMaterial({ color: '#fff3b0' });
  }
  const light = new THREE.PointLight('#ffc070', 14, 16, 1.4); light.position.set(0, 12.5, -2.5); scene.add(light);

  const hands = g.children.filter((c) => c.userData.hand).map((c) => c.userData.hand);
  return function update() {
    const d = new Date();
    for (const h of hands) h.rotation.z = -((d.getHours() % 12) / 12 + d.getMinutes() / 720) * Math.PI * 2;
  };
}
