// Magical Library server: receives Claude Code hook events, keeps agent state,
// streams it to the browser over Server-Sent Events. Node built-ins only.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

const PORT = Number(process.env.MAGICAL_LIBRARY_PORT || process.env.PORT) || 4747;
const WEB = path.join(__dirname, '..', 'web');
const agents = new Map(); // session_id -> agent
// usage left, 0..1, set via POST /api/usage (click the potion); saved so it survives restarts
const USAGE_FILE = path.join(os.homedir(), '.claude', 'magical-library-usage.json');
let usage = { remaining: null };
try { usage = JSON.parse(fs.readFileSync(USAGE_FILE, 'utf8')); } catch {}
const clients = new Set();
// library: every repo an agent has worked in (remembered), with its branches + tags read from git
const LIB_FILE = path.join(os.homedir(), '.claude', 'magical-library-repos.json');
let library = {}; try { library = JSON.parse(fs.readFileSync(LIB_FILE, 'utf8')); } catch {}
const git = (cwd, args) => new Promise((res) => execFile('git', ['-C', cwd, ...args], { timeout: 3000 }, (e, out) => res(e ? '' : String(out))));
const refreshing = new Set();
async function refreshRepo(name) {
  const r = library[name]; if (!r || refreshing.has(name)) return; refreshing.add(name);
  try {
    const heads = await git(r.cwd, ['for-each-ref', '--sort=-committerdate', '--count=12', '--format=%(refname:short)%09%(committerdate:unix)%09%(subject)', 'refs/heads']);
    r.branches = heads.trim().split('\n').filter(Boolean).map((l) => { const [name, date, subject] = l.split('\t'); return { name, date: +date, subject: (subject || '').slice(0, 80) }; });
    r.tags = (await git(r.cwd, ['tag', '--sort=-creatordate'])).trim().split('\n').filter(Boolean).slice(0, 8);
    fs.writeFile(LIB_FILE, JSON.stringify(library), () => {});
    broadcast();
  } finally { refreshing.delete(name); }
}
for (const n of Object.keys(library)) refreshRepo(n);
// spells = skills agents actually cast: name -> { count, last, repos[] }
const CAST_FILE = path.join(os.homedir(), '.claude', 'magical-library-spells.json');
let cast = {}; try { cast = JSON.parse(fs.readFileSync(CAST_FILE, 'utf8')); } catch {}

const STATUS = {
  SessionStart: 'idle',
  UserPromptSubmit: 'working',
  PreToolUse: 'working',
  Notification: 'waiting',
  Stop: 'done',
};

// Real skills = folders that contain a SKILL.md (searched a few levels deep, so synced/<id>/<skill> works too).
function skills() {
  const found = new Set();
  const walk = (dir, depth) => {
    let entries = []; try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    if (entries.some((e) => e.isFile() && e.name === 'SKILL.md')) { found.add(path.basename(dir)); return; }
    if (depth > 0) for (const e of entries) if (e.isDirectory() && !e.name.startsWith('.')) walk(path.join(dir, e.name), depth - 1);
  };
  walk(path.join(os.homedir(), '.claude', 'skills'), 3);
  return [...found].sort();
}

function state() {
  const list = [...agents.values()].sort((a, b) => a.started - b.started);
  const repos = [...new Set(list.map((a) => a.repo))];
  const lib = Object.entries(library).map(([name, r]) => ({ name, active: list.some((a) => a.repo === name), lastSeen: r.lastSeen, branches: r.branches || [], tags: r.tags || [] }))
    .sort((a, b) => b.active - a.active || b.lastSeen - a.lastSeen);
  return { agents: list, repos, library: lib, skills: skills(), cast, usage };
}

function broadcast() {
  const data = `data: ${JSON.stringify(state())}\n\n`;
  for (const res of clients) res.write(data);
}

function handleEvent(ev, headers) {
  const id = ev.session_id || 'unknown';
  const name = ev.hook_event_name;
  if (name === 'SessionEnd') { agents.delete(id); return; }
  if (name === 'PreToolUse' && ev.tool_name === 'Skill' && ev.tool_input?.skill) {
    const k = String(ev.tool_input.skill).slice(0, 80), repo = path.basename(ev.cwd || '') || '?';
    const c = (cast[k] ||= { count: 0, last: 0, repos: [] });
    c.count++; c.last = Date.now(); if (!c.repos.includes(repo)) c.repos.push(repo);
    fs.writeFile(CAST_FILE, JSON.stringify(cast), () => {});
  }
  const cwd = ev.cwd || '';
  const a = agents.get(id) || { id, started: Date.now() };
  Object.assign(a, {
    cwd,
    repo: path.basename(cwd) || 'unknown',
    branch: headers['x-ml-branch'] || a.branch || '',
    term: headers['x-ml-term'] || a.term || '',
    app: headers['x-ml-app'] || a.app || '',
    status: STATUS[name] || a.status || 'idle',
    updated: Date.now(),
  });
  if (name === 'Notification') a.message = ev.message || 'Needs your attention';
  else if (name === 'UserPromptSubmit') a.message = '';
  else if (name === 'Stop') a.message = 'Finished, your turn';
  agents.set(id, a);
  if (cwd && a.branch) { // a git repo: remember it on the shelf, refresh its branches when something happens
    const known = library[a.repo];
    if (known) Object.assign(known, { cwd, lastSeen: Date.now() }); // update in place: a git read may be in flight for this object
    else library[a.repo] = { cwd, lastSeen: Date.now() };
    if (!known || name === 'SessionStart' || name === 'Stop') refreshRepo(a.repo);
  }
}

function readBody(req) {
  return new Promise((resolve) => {
    let b = '';
    req.on('data', (c) => { b += c; if (b.length > 1e6) req.destroy(); });
    req.on('end', () => resolve(b));
  });
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST' && (url.pathname === '/api/event' || url.pathname === '/api/usage')) {
    try {
      const body = JSON.parse((await readBody(req)) || '{}');
      if (url.pathname === '/api/usage') { usage = { remaining: Math.max(0, Math.min(1, Number(body.remaining))), at: Date.now() }; fs.writeFile(USAGE_FILE, JSON.stringify(usage), () => {}); console.log('usage left set to', Math.round(usage.remaining * 100) + '%'); }
      else handleEvent(body, req.headers);
      broadcast();
      res.writeHead(204).end();
    } catch (e) { res.writeHead(400).end(String(e.message)); }
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/limits') { // from hooks/statusline.js: Claude Code's rate_limits
    try {
      const rl = JSON.parse((await readBody(req)) || '{}');
      const left = (w) => (w && w.used_percentage != null ? Math.max(0, Math.min(1, 1 - w.used_percentage / 100)) : null);
      const week = left(rl.seven_day), five = left(rl.five_hour);
      if (week != null || five != null) {
        usage = { remaining: week ?? five, week, five, weekResets: rl.seven_day?.resets_at ?? null, fiveResets: rl.five_hour?.resets_at ?? null, source: 'claude', at: Date.now() };
        fs.writeFile(USAGE_FILE, JSON.stringify(usage), () => {});
        broadcast();
      }
    } catch {}
    res.writeHead(204).end();
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/focus') {
    try { const { id } = JSON.parse((await readBody(req)) || '{}'); const a = agents.get(id); console.log('focus click:', a ? a.repo + ' ' + a.term + ' ' + a.app : 'unknown familiar'); focusTerminal(a); } catch {}
    res.writeHead(204).end();
    return;
  }
  if (url.pathname === '/api/state') {
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(state()));
    return;
  }
  if (url.pathname === '/api/stream') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
    res.write(`data: ${JSON.stringify(state())}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  const file = path.normalize(path.join(WEB, url.pathname === '/' ? 'index.html' : url.pathname));
  if (!file.startsWith(WEB)) { res.writeHead(403).end(); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end('not found'); return; }
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''); // audio needs byte ranges to stream and loop
    if (m) {
      const start = m[1] ? +m[1] : Math.max(0, data.length - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], data.length - 1) : data.length - 1;
      if (start > end || start >= data.length) { res.writeHead(416, { 'content-range': `bytes */${data.length}` }).end(); return; }
      res.writeHead(206, { 'content-type': type, 'cache-control': 'no-cache', 'accept-ranges': 'bytes', 'content-range': `bytes ${start}-${end}/${data.length}`, 'content-length': end - start + 1 }).end(data.subarray(start, end + 1));
      return;
    }
    res.writeHead(200, { 'content-type': type, 'cache-control': 'no-cache', 'accept-ranges': 'bytes', 'content-length': data.length }).end(data);
  });
}).listen(PORT, '127.0.0.1', () => console.log(`Magical Library on http://localhost:${PORT}`));

// Drop agents we have not heard from in 12 hours.
setInterval(() => {
  const cutoff = Date.now() - 12 * 3600e3;
  for (const [id, a] of agents) if (a.updated < cutoff) agents.delete(id);
  broadcast();
}, 60e3);

// Bring the agent's terminal tab to the front (macOS: iTerm2 or Terminal), found by its tty.
function focusTerminal(a) {
  if (!a || !/^ttys\d+$/.test(a.term || '') || process.platform !== 'darwin') return;
  const tty = '/dev/' + a.term;
  const iterm = `tell application "iTerm2"
  repeat with w in windows
    repeat with t in tabs of w
      repeat with s in sessions of t
        if tty of s is "${tty}" then
          select w
          tell t to select
          tell s to select
          activate
          return
        end if
      end repeat
    end repeat
  end repeat
end tell`;
  const term = `tell application "Terminal"
  repeat with w in windows
    repeat with t in tabs of w
      if tty of t is "${tty}" then
        set selected of t to true
        set index of w to 1
        activate
        return
      end if
    end repeat
  end repeat
end tell`;
  execFile('osascript', ['-e', /iterm/i.test(a.app) ? iterm : term], (err, out, se) => { if (err) console.log('focus failed:', String(se || err.message).trim().slice(0, 200)); });
}
