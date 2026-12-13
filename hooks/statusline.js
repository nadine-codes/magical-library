#!/usr/bin/env node
// Claude Code status line: forwards plan usage (rate_limits) to Magical Library and prints a short line.
// Must be fast and never fail: short timeout, always prints something.
const fs = require('fs'), os = require('os'), path = require('path');
let raw = '';
process.stdin.on('data', (c) => (raw += c)).on('end', async () => {
  let j = {}; try { j = JSON.parse(raw); } catch {}
  const rl = j.rate_limits || null;
  // debug: remember which fields arrived (no values except rate_limits) so we can check the shape
  try { fs.writeFileSync(path.join(os.homedir(), '.claude', 'magical-library-statusline.json'), JSON.stringify({ at: Date.now(), keys: Object.keys(j), rate_limits: rl }, null, 2)); } catch {}
  if (rl) {
    try {
      await fetch(`http://127.0.0.1:${process.env.MAGICAL_LIBRARY_PORT || 4747}/api/limits`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(rl), signal: AbortSignal.timeout(800) });
    } catch {}
  }
  const pct = (w) => (w && w.used_percentage != null ? Math.max(0, Math.round(100 - w.used_percentage)) + '%' : null);
  const wk = pct(rl?.seven_day), fh = pct(rl?.five_hour);
  const dir = path.basename(j.workspace?.current_dir || j.cwd || '');
  process.stdout.write(`✦ ${dir}` + (wk ? ` · ${wk} weekly left` : '') + (fh ? ` · ${fh} 5h left` : ''));
});
