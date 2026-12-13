// Light & atmosphere: stained-glass light shafts, floating candles, dust motes, glows, day/night from the real clock.
import * as THREE from 'three';

const GLASS = ['#d65a6e', '#e0b04a', '#5aa3d6', '#8a6bd1', '#5ec29a'];

function gradientTexture(stops, radial = false) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = radial ? g.createRadialGradient(32, 32, 0, 32, 32, 32) : g.createLinearGradient(0, 0, 0, 64);
  stops.forEach(([o, col]) => grad.addColorStop(o, col));
  g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; return t;
}
const add = (o) => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...o });

export function addAtmosphere({ scene, sun, hemi, candles, wallZ = -10 }) {
  const glowTex = gradientTexture([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']], true);
  const shaftTex = gradientTexture([[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
  const glows = [], shafts = [], floaters = [];

  const glow = (pos, color, size) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial(add({ map: glowTex, color, opacity: 0.7 })));
    s.position.copy(pos); s.scale.setScalar(size); scene.add(s); glows.push(s); return s;
  };

  // light shafts: slanted additive slabs from each window down onto the floor + coloured pools
  for (const [x, y, w, cols] of [[-6, 5.5, 2.8, GLASS], [6, 5.5, 2.8, GLASS], [0, 8, 4, [GLASS[1], GLASS[2], GLASS[0]]]]) {
    const len = 13;
    const mat = new THREE.MeshBasicMaterial(add({ map: shaftTex, color: cols[1], opacity: 0.28, side: THREE.DoubleSide }));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), mat);
    m.position.set(x, y / 2 + 0.6, wallZ + 3.6);
    m.rotation.x = -Math.atan2(7, y) - Math.PI / 2 + 0.25;
    m.rotation.order = 'YXZ';
    scene.add(m); shafts.push(m);
    for (let i = 0; i < 6; i++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w / 3, 1.1), new THREE.MeshBasicMaterial(add({ color: cols[i % cols.length], opacity: 0.22 })));
      p.rotation.x = -Math.PI / 2; p.position.set(x - w / 3 + (i % 3) * (w / 3), 0.04, wallZ + 6 + Math.floor(i / 3) * 1.1);
      scene.add(p); shafts.push(p);
    }
  }
  // windows glow
  for (const [x, y, s] of [[-6, 5.5, 5], [6, 5.5, 5], [0, 8, 7]]) glow(new THREE.Vector3(x, y, wallZ + 0.4), '#ffd9a0', s);

  // candle flame glows
  for (const c of candles) glow(c.position.clone().add(new THREE.Vector3(0, 0.1, 0)), '#ffb347', 1.6);

  // floating candles under the vault
  const wax = new THREE.MeshBasicMaterial({ color: '#ffe27a' }); // bright yellow candles (unlit, so they never shade to brown)
  const wick = new THREE.MeshBasicMaterial({ color: '#2a1a10' });
  const flame = new THREE.MeshBasicMaterial({ color: '#fff3b0' });
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group();
    const h = 0.5 + Math.random() * 0.4;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, h, 6), wax); body.position.y = h / 2; g.add(body);
    const wk = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.04), wick); wk.position.y = h + 0.05; g.add(wk);
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 5), flame); f.position.y = h + 0.2; g.add(f);
    let fx = -10 + Math.random() * 20; const fz = -8 + Math.random() * 14;
    if (Math.hypot(fx, fz + 2.5) < 3.8) fx += fx < 0 ? -4.5 : 4.5; // keep clear of the chandelier
    g.position.set(fx, 8.5 + Math.random() * 2.5, fz);
    scene.add(g);
    const gl = glow(g.position.clone().setY(g.position.y + h + 0.15), '#ffc061', 1.3);
    floaters.push({ g, gl, base: g.position.y, p: Math.random() * 6, h });
  }

  // dust motes drifting in the light
  const N = 220, pos = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) { seeds.push([-11 + Math.random() * 22, Math.random() * 9, -9.5 + Math.random() * 16, Math.random() * 6]); }
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial(add({ color: '#ffe7b0', size: 0.09, opacity: 0.8 })));
  scene.add(dust);

  // day / night from the real clock (override with ?time=day|dusk|night)
  const tp = new URLSearchParams(location.search).get('time') || 'day'; const forced = tp === 'auto' ? null : tp; // bright day by default; ?time=auto follows the clock
  const DAY = { bg: '#2c4a30', hemi: 1.55, sun: 2.1, sunC: '#ffe2b4', glow: 0.4, shaft: 1.5 };
  const DUSK = { bg: '#28302a', hemi: 0.8, sun: 1.0, sunC: '#ff9a6a', glow: 0.8, shaft: 0.7 };
  const NIGHT = { bg: '#0c1612', hemi: 0.45, sun: 0.35, sunC: '#8fa6ff', glow: 1.0, shaft: 0.35 };
  function mood() {
    if (forced) return { day: DAY, dusk: DUSK, night: NIGHT }[forced] || DAY;
    const h = new Date().getHours();
    return h >= 7 && h < 17 ? DAY : h >= 17 && h < 20 ? DUSK : h >= 5 && h < 7 ? DUSK : NIGHT;
  }
  let lastMood = null;
  function applyMood() {
    const m = mood(); if (m === lastMood) return; lastMood = m;
    scene.background = new THREE.Color(m.bg); if (scene.fog) scene.fog.color.set(m.bg);
    hemi.intensity = m.hemi; sun.intensity = m.sun; sun.color.set(m.sunC);
    for (const s of glows) s.material.opacity = 0.7 * m.glow;
    for (const s of shafts) s.material.opacity = (s.geometry.parameters.height > 2 ? 0.28 : 0.22) * m.shaft;
  }
  applyMood(); setInterval(applyMood, 60e3);

  return function update(t) {
    for (const f of floaters) {
      f.g.position.y = f.base + Math.sin(t * 0.8 + f.p) * 0.25;
      f.gl.position.y = f.g.position.y + f.h + 0.15;
      f.gl.scale.setScalar(1.2 + Math.sin(t * 9 + f.p) * 0.12);
    }
    for (let i = 0; i < N; i++) {
      const [x, y, z, p] = seeds[i];
      pos[i * 3] = x + Math.sin(t * 0.2 + p) * 0.6;
      pos[i * 3 + 1] = (y + t * 0.15 + p) % 9;
      pos[i * 3 + 2] = z + Math.cos(t * 0.17 + p) * 0.6;
    }
    dustGeo.attributes.position.needsUpdate = true;
  };
}
