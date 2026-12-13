// The Shelf: ornate books = repos (remembered), ribbon bookmarks = branches, click a book for its branch list.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const LEATHER = ['#7a2233', '#2f5d50', '#2b3f73', '#6b3f22', '#5b3a7a', '#7a6a2c', '#2f6470'];
const RIBBON = ['#d65a6e', '#5aa3d6', '#8a6bd1', '#5ec29a', '#e08a4a', '#c9c2b0'];
const ago = (t) => { if (!t) return ''; const m = (Date.now() / 1000 - t) / 60; return m < 60 ? Math.round(m) + 'm ago' : m < 1440 ? Math.round(m / 60) + 'h ago' : Math.round(m / 1440) + 'd ago'; };

export function renderBooks(el, st, lookOf) {
  const lib = st.library || st.repos.map((name) => ({ name, active: true, branches: [], tags: [] }));
  // only rebuild when something on the shelf changed, so hovering a book or charm isn't interrupted by live updates
  const sig = JSON.stringify([lib, st.agents.map((a) => [a.repo, a.branch, a.status])]);
  if (el.dataset.sig === sig) return; el.dataset.sig = sig;
  if (!lib.length) { el.innerHTML = '<span class="cap">no repos yet: start Claude Code in a repo</span>'; return; }
  el.innerHTML = '';
  const MAX = 8; // the shelf holds 8: open repos first, then the most recently used
  if (lib.length > MAX) { const more = document.createElement('span'); more.className = 'book-more'; more.textContent = '+' + (lib.length - MAX); more.title = lib.slice(MAX).map((r) => r.name).join(', '); queueMicrotask(() => el.append(more)); }
  lib.slice(0, MAX).forEach((r, i) => {
    const onBranch = new Set(st.agents.filter((a) => a.repo === r.name).map((a) => a.branch));
    const busy = st.agents.some((a) => a.repo === r.name && (a.status === 'working' || a.status === 'waiting'));
    const b = document.createElement('button');
    b.className = 'book' + (r.active ? '' : ' shelved') + (busy ? ' busy' : '');
    b.style.setProperty('--leather', LEATHER[i % LEATHER.length]);
    b.style.height = 96 + (r.name.length % 4) * 5 + 'px';
    b.title = r.name + (r.active ? '' : ' (no window open)');
    const ribbons = (r.branches.length ? r.branches : [...onBranch].map((name) => ({ name }))).slice(0, 5)
      .map((br, k) => `<i class="ribbon${onBranch.has(br.name) ? ' live' : ''}" style="--rib:${RIBBON[k % RIBBON.length]};left:${3 + k * 5}px;height:${22 + (k % 3) * 5}px"></i>`).join('');
    b.innerHTML = `${ribbons}<span class="band top"></span><span class="spine-title">${esc(r.name)}</span><span class="band bottom"></span>${r.tags.length ? '<span class="charm" data-tags="' + esc('Tags: ' + r.tags.join(', ')) + '">✦</span>' : ''}`;
    b.onclick = (e) => { e.stopPropagation(); openBook(r, st, lookOf, b); };
    el.append(b);
  });
}

function openBook(r, st, lookOf, anchor) {
  document.querySelector('.book-pop')?.remove();
  const pop = document.createElement('div'); pop.className = 'book-pop';
  const rows = r.branches.map((br) => {
    const who = st.agents.filter((a) => a.repo === r.name && a.branch === br.name);
    const names = who.map((a) => `<b class="who ${a.status}">${esc(lookOf(a.id)?.name || 'agent')}</b>`).join(' ');
    return `<li class="${who.length ? 'live' : ''}"><span class="br">${who.length ? '✦ ' : ''}${esc(br.name)}</span>${names ? ' ' + names : ''}<small>${esc(br.subject || '')}${br.date ? ' · ' + ago(br.date) : ''}</small></li>`;
  }).join('') || '<li><small>branches appear once a window in this repo reports in</small></li>';
  pop.innerHTML = `<button class="x" title="close">×</button><h3>${esc(r.name)}</h3><p class="cap">repo · ${r.active ? 'open now' : 'no window open'}</p><h4>Branches <small>(✦ = a familiar is on it now)</small></h4><ul>${rows}</ul>${r.tags.length ? '<h4>Tags <small>(saved versions)</small></h4><p class="tags">' + r.tags.map(esc).join(' · ') + '</p>' : ''}`;
  document.getElementById('shelf').append(pop);
  pop.style.left = Math.min(anchor.offsetLeft, 120) + 'px';
  pop.querySelector('.x').onclick = () => pop.remove();
  setTimeout(() => addEventListener('click', function close(e) { if (!pop.contains(e.target)) { pop.remove(); removeEventListener('click', close); } }), 0);
}
