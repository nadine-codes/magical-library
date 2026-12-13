// Bottom-left "lineup": every agent as a pixel sprite standing on a stone ledge.
// In use (working / waiting) = bright, glowing, bobbing. Available (idle / done) = dimmed, "free".

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

// 16 x 24 pixel sprite drawn straight from the same look data as the 3D character
export function drawSprite(look, cv) {
  cv.width = 32; cv.height = 48; // drawn on a 16x24 grid at 2x, so faces can have finer detail
  const c = cv.getContext('2d'); c.clearRect(0, 0, 32, 48);
  const lift = look.tall || 0; c.save(); c.translate(0, -lift * 2); // taller characters: body moves up, robe gets longer
  const P = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x * 2, y * 2, w * 2, h * 2); };
  const F = (col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); }; // fine (half-size) pixels
  const H = look.hair, hs = look.hairStyle, R = look.robe;
  // hat
  if (look.hat === 'pointy') { P(R, 7, 0, 2, 1); P(R, 6, 1, 4, 1); P(R, 6, 2, 4, 1); P(R, 5, 3, 6, 1); P(look.trim, 4, 4, 8, 1); P(R, 2, 5, 12, 1); }
  if (look.hat === 'wide') { P(R, 10, 0, 2, 1); P(R, 9, 1, 2, 1); P(R, 7, 2, 4, 1); P(R, 6, 3, 5, 1); P(look.trim, 5, 4, 7, 1); P(R, 2, 5, 12, 1); P(R, 1, 6, 2, 1); P(R, 13, 6, 2, 1); } // crooked witch hat, drooping brim
  if (look.hat === 'hood') { P(R, 3, 3, 10, 3); P(R, 2, 5, 2, 7); P(R, 12, 5, 2, 7); }
  // hair top / back
  if (hs !== 'bald' && look.hat !== 'hood') P(H, 4, 5, 8, 2);
  if (hs === 'long') { P(H, 3, 6, 2, 9); P(H, 11, 6, 2, 9); }
  if (hs === 'bob') { P(H, 3, 6, 2, 5); P(H, 11, 6, 2, 5); }
  if (hs === 'bun' && look.hat !== 'pointy') P(H, 6, 3, 4, 2);
  if (hs === 'short') { P(H, 4, 6, 1, 2); P(H, 11, 6, 1, 2); }
  // face
  P(look.skin, 5, 6, 6, 6); if (hs === 'bald') P(shade(look.skin, 0.9), 5, 6, 6, 1);
  if (hs !== 'bald' && look.hat !== 'hood') P(H, 5, 6, 6, 1);
  if (look.glasses) { // thin round frames with skin showing inside, small eyes, bridge
    const G = '#2a1a14';
    for (const x0 of [10, 17]) { F(G, x0 + 1, 14, 3, 1); F(G, x0 + 1, 18, 3, 1); F(G, x0, 15, 1, 3); F(G, x0 + 4, 15, 1, 3); F('#1b1414', x0 + 2, 15, 1, 2); }
    F(G, 15, 15, 2, 1);
    F('#ffffffaa', 11, 15, 1, 1); F('#ffffffaa', 18, 15, 1, 1);
  } else { P('#1b1414', 6, 8); P('#1b1414', 9, 8); }
  const fem = ['long', 'bun', 'bob'].includes(hs) && look.beard === 'none';
  // rounded chin for everyone (face is fine-pixels x10..21, y12..23)
  for (const [x, y] of [[10, 23], [21, 23], [10, 22], [21, 22], [11, 23], [20, 23]]) { if (hs === 'long') F(H, x, y); else c.clearRect(x, y, 1, 1); }
  if (look.slim) { F(H, 10, 19, 1, 5); F(H, 21, 19, 1, 5); F(H, 11, 22, 1, 2); F(H, 20, 22, 1, 2); } // slimmer jaw
  if (fem) {
    F('#c25a66', 15, 20, 2, 1); // small pink lips
    F('#f2a0a0', 11, 19, 2, 1); F('#f2a0a0', 19, 19, 2, 1); // rosy cheeks
    if (!look.glasses) { F('#1b1414', 11, 15); F('#1b1414', 20, 15); } // lashes
    if (look.hat !== 'hood' && hs !== 'bun') { F(H, 10, 14, 5, 1); F(H, 10, 15, 3, 1); F(H, 10, 16, 1, 1); } // side-swept bangs
    F('#ffffff40', 13, 10, 4, 1); // hair shine
  } else P(shade(look.skin, 0.75), 7, 10, 2, 1);
  if (look.beard === 'short') { P(H, 5, 10, 6, 2); P(look.skin, 7, 10, 2, 1); }
  if (look.beard === 'long') { P(H, 5, 10, 6, 3); P(H, 6, 13, 4, 2); P(H, 7, 15, 2, 1); }
  // robe
  P(R, 4, 12, 8, 8); P(shade(R, 0.75), 3, 13, 1, 6); P(shade(R, 0.75), 12, 13, 1, 6);
  P(look.trim, 4, 15, 8, 1); P(look.trim, 7, 12, 2, 3);
  if (look.beard === 'long') { P(H, 6, 13, 4, 2); P(H, 7, 15, 2, 1); }
  P(look.skin, 3, 18); P(look.skin, 12, 18); P('#3a2418', 13, 14, 1, 5);
  c.restore(); if (lift) { const R2 = look.robe; c.fillStyle = R2; c.fillRect(8, (20 - lift) * 2, 16, lift * 2); }
  // legs & boots
  P('#2a1d17', 5, 20, 2, 2); P('#2a1d17', 9, 20, 2, 2); P('#1a1210', 4, 22, 3, 2); P('#1a1210', 9, 22, 3, 2);
}

const STATUS = { working: ['in use', 'casting…'], waiting: ['in use', 'needs you!'], done: ['free', 'done'], idle: ['free', 'ready'] };

// Show the whole roster. Characters with an agent in use (working / waiting) hover + glow;
// open-but-idle agents and unassigned characters stand still.
export function renderLineup(el, agents, lookOf, onPick, roster) {
  const inUse = (a) => a && (a.status === 'working' || a.status === 'waiting');
  const byLook = new Map(); const extra = [];
  for (const a of agents) { const L = lookOf(a.id); if (byLook.has(L)) extra.push([L, a]); else byLook.set(L, a); }
  const slots = [...roster.map((L) => [L, byLook.get(L)]), ...extra];
  slots.sort((x, y) => inUse(y[1]) - inUse(x[1]) || !!y[1] - !!x[1]);
  const busy = agents.filter(inUse).length;
  const sig = JSON.stringify([slots.map(([L, x]) => [L.name, x && [x.repo, x.branch, x.status, x.message]])]);
  if (el.dataset.sig === sig) return; el.dataset.sig = sig; // skip rebuild if nothing changed (keeps hovers working)
  el.innerHTML = `<div class="legend"><span class="dot on"></span>${busy} in use <span class="dot"></span>${agents.length - busy} open, idle <span class="dot off"></span>${Math.max(0, roster.length - agents.length)} free</div><div class="ledge"></div>`;
  const ledge = el.querySelector('.ledge');
  for (const [look, a] of slots) {
    const d = document.createElement('button');
    if (a) {
      const [, label] = STATUS[a.status] || STATUS.idle;
      d.className = `hero ${inUse(a) ? 'busy' : 'open'} ${a.status}`;
      d.title = `${look.name}: ${a.repo} · ${a.branch || ''} · ${a.app || ''} ${a.term || ''}${a.message ? '\n' + a.message : ''}`;
      d.innerHTML = `${a.status === 'waiting' ? '<span class="alert">!</span>' : ''}<canvas></canvas><span class="nm">${esc(a.repo)}</span><span class="br">${esc(a.branch || '-')}</span><span class="pill ${inUse(a) ? a.status : 'free'}">${label}</span>`;
      d.onclick = () => onPick(a.id);
    } else {
      d.className = 'hero free'; d.title = `${look.name}: ${look.lore || ''} (not assigned to an agent)`;
      d.innerHTML = `<canvas></canvas><span class="nm">${esc(look.name)}</span><span class="br">&nbsp;</span><span class="pill free">free</span>`;
    }
    drawSprite(look, d.querySelector('canvas'));
    ledge.append(d);
  }
}
